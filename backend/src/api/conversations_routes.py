from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List, Dict, Any
import uuid
import os
from datetime import datetime

from src.database.connection import get_db
from src.database.models import User, Conversation, UserField, ExtractedData, Message
from src.services.whatsapp import fetch_whatsapp_chat, sync_waha_chats
from src.services.ai_agent import extract_fields_from_chat
from src.utils.encryption import decrypt
from src.services.waha_service import get_session_status

router = APIRouter()

@router.get("/conversations/{user_id}")
async def get_conversations(user_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Retrieve all conversations for a specific user.
    """
    # Fetch user to get dynamic waha endpoint
    user_res = await db.execute(select(User).where(User.id == user_id))
    user = user_res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    waha_endpoint = decrypt(user.waha_endpoint) if user.waha_endpoint else os.getenv("WAHA_BASE_URL", "http://localhost:3050")
    waha_api_key = decrypt(user.waha_api_key) if user.waha_api_key else os.getenv("WAHA_API_KEY", "")

    # Sync live WAHA chats to the database first
    await sync_waha_chats(str(user_id), user_id, db, waha_endpoint, waha_api_key)
    
    result = await db.execute(select(Conversation).where(Conversation.user_id == user_id))
    conversations = result.scalars().all()
    return conversations

@router.post("/conversations/{conversation_id}/extract")
async def extract_data(conversation_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Trigger AI extraction for a specific conversation.
    Fetches the latest messages and processes them using the configured UserFields.
    """
    # 1. Fetch conversation
    result = await db.execute(
        select(Conversation)
        .options(selectinload(Conversation.user).selectinload(User.fields))
        .where(Conversation.id == conversation_id)
    )
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    user = conversation.user
    if not user or not user.fields:
        raise HTTPException(status_code=400, detail="User has no fields configured for extraction")
        
    waha_endpoint = decrypt(user.waha_endpoint) if user.waha_endpoint else os.getenv("WAHA_BASE_URL", "http://localhost:3050")
    waha_api_key = decrypt(user.waha_api_key) if user.waha_api_key else os.getenv("WAHA_API_KEY", "")
        
    # Pre-flight Check: Ensure WAHA session is connected
    status_info = await get_session_status(str(user.id), waha_endpoint, waha_api_key)
    if status_info.get("status") != "WORKING":
        raise HTTPException(status_code=400, detail="WhatsApp session is not connected. Please go to the WhatsApp Web tab and connect.")
        
    # 2. Logic for fetching chat
    conversation.extraction_count += 1
    
    fetch_since = None
    if conversation.extraction_count <= 3 and conversation.last_extracted_at:
        fetch_since = conversation.last_extracted_at
        
    # Fetch a large pool of new messages from WAHA
    new_messages = await fetch_whatsapp_chat(str(user.id), conversation.customer_phone, waha_endpoint, waha_api_key, limit=100, since=fetch_since)
    
    if not new_messages:
        return {"status": "no_new_messages", "message": "No new messages to extract"}
        
    # 3. Call AI Agent with Pagination (Token Optimization)
    fields_req = [{"name": f.name, "description": f.description} for f in user.fields]
    extracted_json = {}
    
    chunk_size = 20
    # Process from newest to oldest in chunks of 20
    for i in range(1, (len(new_messages) // chunk_size) + 2):
        start_idx = max(0, len(new_messages) - (i * chunk_size))
        # We pass the accumulated recent context (e.g. last 20, then last 40) 
        # so the AI has continuous context if the data spans multiple messages
        current_chunk = new_messages[start_idx:]
        if not current_chunk:
            continue
            
        chunk_extracted = await extract_fields_from_chat(current_chunk, fields_req)
        
        # Merge non-null results
        for key, val in chunk_extracted.items():
            if val is not None and extracted_json.get(key) is None:
                extracted_json[key] = val
                
        # Check if all configured fields are found
        all_found = True
        for f in user.fields:
            if extracted_json.get(f.name) is None:
                all_found = False
                break
                
        if all_found:
            break
    
    # 4. Save extracted data
    current_time = datetime.utcnow()
    for field in user.fields:
        if field.name in extracted_json and extracted_json[field.name] is not None:
            val = str(extracted_json[field.name])
            # Check if this field was already extracted for this conversation to update or create
            existing_data_res = await db.execute(
                select(ExtractedData)
                .where(ExtractedData.conversation_id == conversation.id, ExtractedData.field_id == field.id)
            )
            existing_data = existing_data_res.scalar_one_or_none()
            
            if existing_data:
                existing_data.value = val
                existing_data.extracted_at = current_time
            else:
                new_data = ExtractedData(
                    conversation_id=conversation.id,
                    field_id=field.id,
                    value=val,
                    extracted_at=current_time
                )
                db.add(new_data)

    # 5. Update conversation state
    conversation.last_extracted_at = current_time
    await db.commit()
    
    return {"status": "success", "extracted": extracted_json}

@router.get("/extracted-data/{user_id}")
async def get_extracted_data(user_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Retrieve all successfully extracted data fields across all conversations for a user.
    """
    result = await db.execute(
        select(ExtractedData)
        .join(Conversation)
        .options(selectinload(ExtractedData.field), selectinload(ExtractedData.conversation))
        .where(Conversation.user_id == user_id)
    )
    extracted_data = result.scalars().all()
    
    formatted = []
    for data in extracted_data:
        formatted.append({
            "id": data.id,
            "conversation_id": data.conversation_id,
            "customer_phone": data.conversation.customer_phone,
            "field_name": data.field.name,
            "value": data.value,
            "extracted_at": data.extracted_at
        })
    return formatted
