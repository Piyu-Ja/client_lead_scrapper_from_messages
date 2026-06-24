"""
WhatsApp Connection API Router

This module provides endpoints for frontend clients to interact with
the WAHA instance to start sessions and retrieve QR codes for WhatsApp Web pairing.
"""
from fastapi import APIRouter, HTTPException, Depends
import uuid
import json
import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from src.database.connection import get_db
from src.database.models import User
from src.services.waha_service import get_session_status, create_session, start_session, stop_session, get_qr_code
from src.utils.encryption import encrypt, decrypt
from pydantic import BaseModel

router = APIRouter()

class WahaConfigUpdate(BaseModel):
    endpoint: str | None = None
    api_key: str | None = None

@router.put("/whatsapp/session/{user_id}/config")
async def update_waha_config(user_id: uuid.UUID, config: WahaConfigUpdate, db: AsyncSession = Depends(get_db)):
    """
    Securely store the WAHA endpoint and API key for a client.
    Values are encrypted before being saved to the database.
    """
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.waha_endpoint = encrypt(config.endpoint) if config.endpoint else None
    user.waha_api_key = encrypt(config.api_key) if config.api_key else None
    await db.commit()
    return {"message": "WAHA config updated securely"}

async def _get_waha_config(user_id: uuid.UUID, db: AsyncSession):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    endpoint = decrypt(user.waha_endpoint) if user.waha_endpoint else os.getenv("WAHA_BASE_URL", "http://localhost:3050")
    api_key = decrypt(user.waha_api_key) if user.waha_api_key else os.getenv("WAHA_API_KEY", "")
    return endpoint, api_key

@router.post("/whatsapp/session/{user_id}")
async def init_whatsapp_session(user_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Initialize or start a WhatsApp session.
    Note: WAHA Core only supports a single session named 'default'.
    """
    waha_endpoint, waha_api_key = await _get_waha_config(user_id, db)
    session_name = str(user_id)
    
    status_info = await get_session_status(session_name, waha_endpoint, waha_api_key)
    current_status = status_info.get("status")
    
    # If not found, create it
    if current_status == "NOT_FOUND":
        await create_session(session_name, waha_endpoint, waha_api_key)
        return {"message": "Session created", "status": "STARTING"}
        
    # If stopped, start it
    if current_status == "STOPPED":
        await start_session(session_name, waha_endpoint, waha_api_key)
        return {"message": "Session started", "status": "STARTING"}
        
    # If failed, restart it
    if current_status == "FAILED":
        await stop_session(session_name, waha_endpoint, waha_api_key)
        await start_session(session_name, waha_endpoint, waha_api_key)
        return {"message": "Session restarted", "status": "STARTING"}
        
    return {"message": "Session already exists", "status": current_status}

@router.get("/whatsapp/session/{user_id}/status")
async def check_whatsapp_status(user_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Check the current connection status of the user's WhatsApp session.
    """
    waha_endpoint, waha_api_key = await _get_waha_config(user_id, db)
    session_name = str(user_id)
    
    status_info = await get_session_status(session_name, waha_endpoint, waha_api_key)
    return {"status": status_info.get("status", "NOT_FOUND")}

@router.get("/whatsapp/session/{user_id}/qr")
async def get_whatsapp_qr(user_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Retrieve the QR code for pairing the user's phone.
    Returns a base64 encoded PNG string in JSON.
    """
    waha_endpoint, waha_api_key = await _get_waha_config(user_id, db)
    session_name = str(user_id)
    
    try:
        qr_bytes = await get_qr_code(session_name, waha_endpoint, waha_api_key)
        qr_string = qr_bytes.decode("utf-8")
        qr_json = json.loads(qr_string)
        b64 = qr_json.get("data")
        return {"qr_code": b64}
    except Exception as e:
        print(f"QR Error: {e}")
        raise HTTPException(status_code=404, detail="QR code not available or session not in SCAN_QR_CODE state")
