"""
WhatsApp Connection API Router

This module provides endpoints for frontend clients to interact with
the WAHA instance to start sessions and retrieve QR codes for WhatsApp Web pairing.
"""
from fastapi import APIRouter, HTTPException, Response
import uuid
import json

from src.services.waha_service import get_session_status, create_session, start_session, stop_session, get_qr_code

router = APIRouter()

@router.post("/whatsapp/session/{user_id}")
async def init_whatsapp_session(user_id: uuid.UUID):
    """
    Initialize or start a WhatsApp session.
    Note: WAHA Core only supports a single session named 'default'.
    """
    session_name = "default"
    status_info = await get_session_status(session_name)
    current_status = status_info.get("status")
    
    # If not found, create it
    if current_status == "NOT_FOUND":
        await create_session(session_name)
        return {"message": "Session created", "status": "STARTING"}
        
    # If stopped, start it
    if current_status == "STOPPED":
        await start_session(session_name)
        return {"message": "Session started", "status": "STARTING"}
        
    # If failed, restart it
    if current_status == "FAILED":
        await stop_session(session_name)
        await start_session(session_name)
        return {"message": "Session restarted", "status": "STARTING"}
        
    return {"message": "Session already exists", "status": current_status}

@router.get("/whatsapp/session/{user_id}/status")
async def check_whatsapp_status(user_id: uuid.UUID):
    """
    Check the current connection status of the user's WhatsApp session.
    """
    session_name = "default"
    status_info = await get_session_status(session_name)
    return {"status": status_info.get("status", "NOT_FOUND")}

import base64

@router.get("/whatsapp/session/{user_id}/qr")
async def get_whatsapp_qr(user_id: uuid.UUID):
    """
    Retrieve the QR code for pairing the user's phone.
    Returns a base64 encoded PNG string in JSON.
    """
    session_name = "default"
    try:
        qr_bytes = await get_qr_code(session_name)
        qr_string = qr_bytes.decode("utf-8")
        qr_json = json.loads(qr_string)
        b64 = qr_json.get("data")
        return {"qr_code": b64}
    except Exception as e:
        print(f"QR Error: {e}")
        raise HTTPException(status_code=404, detail="QR code not available or session not in SCAN_QR_CODE state")
