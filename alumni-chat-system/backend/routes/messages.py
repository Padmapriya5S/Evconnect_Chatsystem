from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from db.database import get_db
from services import list_messages


router = APIRouter()


@router.get("/by-channel/{channel_id}")
async def messages(channel_id: int, db: AsyncSession = Depends(get_db)):
    items = await list_messages(db, channel_id)
    return [{"id": m.id, "content": m.content, "authorId": m.author_id, "channelId": m.channel_id, "createdAt": m.created_at.isoformat()} for m in items]