import asyncio
import sys
import os

# Add src to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from src.database.connection import AsyncSessionLocal
from src.database.models import User, UserField, Conversation

async def onboard_user():
    print("Starting user onboarding...")
    async with AsyncSessionLocal() as db:
        # Create user
        user = User(username="admin_user")
        db.add(user)
        await db.flush()
        
        # Add fields
        fields = [
            UserField(user_id=user.id, name="Budget", description="The budget mentioned by the customer"),
            UserField(user_id=user.id, name="Location", description="The preferred location of the property"),
            UserField(user_id=user.id, name="Email", description="Customer's email address")
        ]
        db.add_all(fields)
        
        # Add dummy conversations
        conv1 = Conversation(user_id=user.id, customer_phone="+1234567890")
        conv2 = Conversation(user_id=user.id, customer_phone="+0987654321")
        db.add_all([conv1, conv2])
        
        await db.commit()
        
        print(f"User {user.username} successfully onboarded!")
        print(f"USER ID: {user.id}")

if __name__ == "__main__":
    asyncio.run(onboard_user())
