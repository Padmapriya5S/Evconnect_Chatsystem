from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models import Message


async def list_messages(db: AsyncSession, channel_id: int, limit: int = 50):
    result = await db.execute(
        select(Message).where(Message.channel_id == channel_id).order_by(Message.id.desc()).limit(limit)
    )
    return list(reversed(result.scalars().all()))


async def create_message(db: AsyncSession, channel_id: int, author_id: int, content: str):
    msg = Message(channel_id=channel_id, author_id=author_id, content=content)
    db.add(msg)
    await db.commit()
    await db.refresh(msg)
    return msg