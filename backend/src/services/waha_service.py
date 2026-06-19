"""
WAHA (WhatsApp HTTP API) Service

This module provides async functions to interact with the local WAHA Docker instance.
It handles session creation, status polling, and QR code retrieval.
"""
import os
import httpx
import logging

logger = logging.getLogger(__name__)

WAHA_BASE_URL = os.getenv("WAHA_BASE_URL", "http://localhost:3000")
WAHA_API_KEY = os.getenv("WAHA_API_KEY", "")


def _get_headers():
    headers = {"Accept": "application/json"}
    if WAHA_API_KEY:
        headers["X-Api-Key"] = WAHA_API_KEY
    return headers

async def get_session_status(session_name: str) -> dict:
    """
    Retrieve the status of a specific WAHA session.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.get(
                f"{WAHA_BASE_URL}/api/sessions/{session_name}",
                headers=_get_headers()
            )
            if response.status_code == 200:
                return response.json()
            elif response.status_code == 404:
                return {"status": "NOT_FOUND"}
            else:
                response.raise_for_status()
        except Exception as e:
            logger.error(f"Error fetching session status for {session_name}: {e}")
            return {"status": "ERROR", "detail": str(e)}

async def create_session(session_name: str) -> dict:
    """
    Create a new WAHA session.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.post(
                f"{WAHA_BASE_URL}/api/sessions",
                json={"name": session_name},
                headers=_get_headers()
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error creating session {session_name}: {e}")
            raise

async def start_session(session_name: str) -> dict:
    """
    Start an existing WAHA session (if STOPPED).
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.post(
                f"{WAHA_BASE_URL}/api/sessions/{session_name}/start",
                headers=_get_headers()
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error starting session {session_name}: {e}")
            raise

async def stop_session(session_name: str) -> dict:
    """
    Stop an existing WAHA session (useful if it's FAILED).
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.post(
                f"{WAHA_BASE_URL}/api/sessions/{session_name}/stop",
                headers=_get_headers()
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Error stopping session {session_name}: {e}")
            raise

async def get_qr_code(session_name: str) -> str:
    """
    Retrieve the QR code image for a specific WAHA session.
    Returns the raw image bytes or base64 (depending on the API format usage).
    We request the image format and return it as bytes.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            # We fetch it as image directly to proxy it to frontend
            response = await client.get(
                f"{WAHA_BASE_URL}/api/{session_name}/auth/qr?format=image",
                headers=_get_headers()
            )
            response.raise_for_status()
            return response.content
        except Exception as e:
            logger.error(f"Error fetching QR code for {session_name}: {e}")
            raise
