import os
from cryptography.fernet import Fernet
import logging

logger = logging.getLogger(__name__)

def get_cipher():
    key = os.getenv("ENCRYPTION_KEY")
    if not key:
        logger.warning("ENCRYPTION_KEY environment variable is not set. Encryption will fail.")
        return None
    return Fernet(key.encode())

def encrypt(text: str | None) -> str | None:
    if not text:
        return text
    cipher = get_cipher()
    if not cipher:
        return text
    return cipher.encrypt(text.encode()).decode()

def decrypt(text: str | None) -> str | None:
    if not text:
        return text
    cipher = get_cipher()
    if not cipher:
        return text
    try:
        return cipher.decrypt(text.encode()).decode()
    except Exception:
        # Fallback if the text isn't encrypted (e.g. backward compatibility)
        return text
