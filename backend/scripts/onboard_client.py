import asyncio
import sys
import os

# Ensure the parent directory is in the sys.path so we can import src
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.database.connection import AsyncSessionLocal
from src.database.models import User
from src.utils.encryption import encrypt

async def main():
    print("==============================")
    print("  Client Onboarding Wizard  ")
    print("==============================\n")
    
    username = input("Enter new client username (e.g., Client B): ").strip()
    if not username:
        print("Username is required. Aborting.")
        return
        
    endpoint = input("Enter WAHA endpoint [default: http://localhost:3050]: ").strip()
    if not endpoint:
        endpoint = "http://localhost:3050"
        
    api_key = input("Enter WAHA API Key [default: empty]: ").strip()
    
    print("\nEncrypting credentials and provisioning client...")
    
    async with AsyncSessionLocal() as db:
        new_user = User(
            username=username,
            waha_endpoint=encrypt(endpoint),
            waha_api_key=encrypt(api_key) if api_key else None
        )
        db.add(new_user)
        await db.commit()
        await db.refresh(new_user)
        
    print("\n✅ Client successfully provisioned!")
    print("--------------------------------------------------")
    print(f"Username: {new_user.username}")
    print(f"User ID:  {new_user.id}")
    print("--------------------------------------------------")
    print("You can now log into the frontend dashboard.")
    print("The backend will automatically create a secure WAHA session")
    print(f"inside the container using the session name: {new_user.id}")
    print("\nGo to the 'WhatsApp Web' tab on the frontend and scan the QR code to connect their phone!")

if __name__ == "__main__":
    asyncio.run(main())
