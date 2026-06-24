import httpx
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from src.database.models import Conversation
import logging
import uuid

logger = logging.getLogger(__name__)

def _get_headers(waha_api_key: str | None = None) -> dict:
    headers = {"Accept": "application/json"}
    if waha_api_key:
        headers["X-Api-Key"] = waha_api_key
    return headers

async def sync_waha_chats(session_name: str, user_id: uuid.UUID, db: AsyncSession, waha_endpoint: str, waha_api_key: str | None = None):
    """
    Fetch chats from WAHA and sync them into the database for this user.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.get(
                f"{waha_endpoint}/api/{session_name}/chats",
                headers=_get_headers(waha_api_key)
            )
            if response.status_code != 200:
                logger.error(f"Failed to fetch chats from WAHA: {response.text}")
                return
            
            chats = response.json()
            
            for chat in chats:
                chat_id_raw = chat.get("id")
                if not chat_id_raw:
                    continue
                
                if isinstance(chat_id_raw, dict):
                    chat_id = chat_id_raw.get("_serialized")
                else:
                    chat_id = str(chat_id_raw)
                    
                if not chat_id:
                    continue
                
                # Check if it exists
                result = await db.execute(
                    select(Conversation).where(
                        Conversation.user_id == user_id, 
                        Conversation.customer_phone == chat_id
                    )
                )
                existing = result.scalar_one_or_none()
                
                if not existing:
                    new_conv = Conversation(
                        user_id=user_id,
                        customer_phone=chat_id,
                        extraction_count=0
                    )
                    db.add(new_conv)
            
            await db.commit()
        except Exception as e:
            logger.error(f"Error syncing WAHA chats: {e}")

async def fetch_whatsapp_chat(session_name: str, customer_phone: str, waha_endpoint: str, waha_api_key: str | None = None, limit: int = 50, since: datetime = None):
    """
    Fetch chat history from WAHA.
    Returns a list of dicts: [{"sender": "customer" | "user", "content": "message", "timestamp": datetime}]
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.get(
                f"{waha_endpoint}/api/{session_name}/chats/{customer_phone}/messages?limit={limit}",
                headers=_get_headers(waha_api_key)
            )
            if response.status_code != 200:
                logger.error(f"Failed to fetch messages for {customer_phone}: {response.text}")
                return []
                
            messages_data = response.json()
            parsed_chat = []
            
            for msg in messages_data:
                # We only process text messages for now
                body = msg.get("body")
                if not body:
                    continue
                    
                sender = "user" if msg.get("fromMe") else "customer"
                ts = msg.get("timestamp", 0)
                msg_time = datetime.fromtimestamp(ts, tz=timezone.utc).replace(tzinfo=None)
                
                if since and msg_time <= since:
                    continue
                    
                parsed_chat.append({
                    "sender": sender,
                    "content": body,
                    "timestamp": msg_time
                })
                
            # WAHA might return newest first or oldest first. We want oldest first (chronological)
            parsed_chat.sort(key=lambda x: x["timestamp"])
            return parsed_chat
            
        except Exception as e:
            logger.error(f"Error fetching WAHA messages for {customer_phone}: {e}")
            return []
