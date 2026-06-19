"""
Fields API Router

This module provides endpoints for managing the custom data fields
that the AI Agent should extract from conversations.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from pydantic import BaseModel
import uuid

from src.database.connection import get_db
from src.database.models import User, UserField

router = APIRouter()

class FieldCreate(BaseModel):
    name: str
    description: str

@router.get("/fields/{user_id}")
async def get_fields(user_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Retrieve all active extraction fields for a specific user.
    """
    result = await db.execute(select(UserField).where(UserField.user_id == user_id))
    return result.scalars().all()

@router.post("/fields/{user_id}")
async def create_field(user_id: uuid.UUID, field: FieldCreate, db: AsyncSession = Depends(get_db)):
    """
    Create a new field for the AI Agent to extract during conversations.
    """
    # Check if user exists
    user_res = await db.execute(select(User).where(User.id == user_id))
    if not user_res.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="User not found")
        
    new_field = UserField(user_id=user_id, name=field.name, description=field.description)
    db.add(new_field)
    await db.commit()
    await db.refresh(new_field)
    return new_field

@router.delete("/fields/{field_id}")
async def delete_field(field_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Delete an existing extraction field.
    """
    result = await db.execute(select(UserField).where(UserField.id == field_id))
    field = result.scalar_one_or_none()
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")
        
    await db.delete(field)
    await db.commit()
    return {"status": "success", "message": "Field deleted"}
