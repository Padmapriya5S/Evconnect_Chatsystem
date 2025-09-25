import os
import aioredis
from dotenv import load_dotenv

load_dotenv()

# Get the Redis URL from your .env file
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

# Create a single Redis client object
redis_client = aioredis.from_url(
    REDIS_URL,
    encoding="utf-8",
    decode_responses=True
)

async def get_redis():
    """Returns the Redis client object."""
    return redis_client

async def publish_message(channel: str, message: str):
    """Publishes a message to a Redis channel."""
    await redis_client.publish(channel, message)

async def subscribe_channel(channel: str):
    """Subscribes to a Redis channel and returns the pubsub object."""
    pubsub = redis_client.pubsub()
    await pubsub.subscribe(channel)
    return pubsub