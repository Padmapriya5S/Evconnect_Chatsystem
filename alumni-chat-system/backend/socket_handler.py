import os
import jwt
import socketio
from dotenv import load_dotenv
from utils.jwt_handler import decode_token
from db.redis import redis_client


load_dotenv()


# Socket.IO server (ASGI)
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
app = socketio.ASGIApp(sio)


# Expose for FastAPI mount
sio_app = app


# Room naming helpers
ROOM_SERVER = lambda sid: f"server:{sid}"
ROOM_CHANNEL = lambda cid: f"channel:{cid}"


@sio.event
async def connect(sid, environ, auth):
    token = None
    if auth and 'token' in auth:
        token = auth['token']
    elif environ.get('HTTP_AUTHORIZATION'):
        token = environ.get('HTTP_AUTHORIZATION').replace('Bearer ', '')
    user = None
    if token:
        try:
            user = decode_token(token)
        except Exception:
            pass


    if not user:
        await sio.disconnect(sid)
        return
    # Presence: mark online
    await redis_client.hset("presence", user['sub'], "online")
    await sio.save_session(sid, {"user": user})
    await sio.emit("presence:update", {"userId": user['sub'], "status": "online"}, skip_sid=sid)



@sio.event
async def disconnect(sid):
    session = await sio.get_session(sid)
    user = session.get("user") if session else None
    if user:
        await redis_client.hset("presence", user['sub'], "offline")
        await sio.emit("presence:update", {"userId": user['sub'], "status": "offline"}, skip_sid=sid)


@sio.event
async def join_server(sid, data):
    """data: { serverId }"""
    await sio.enter_room(sid, ROOM_SERVER(data['serverId']))


@sio.event
async def leave_server(sid, data):
    await sio.leave_room(sid, ROOM_SERVER(data['serverId']))


@sio.event
async def join_channel(sid, data):
    """data: { channelId }"""
    await sio.enter_room(sid, ROOM_CHANNEL(data['channelId']))


@sio.event
async def leave_channel(sid, data):
    await sio.leave_room(sid, ROOM_CHANNEL(data['channelId']))


@sio.event
async def typing(sid, data):
    # data: { channelId, isTyping }
    await sio.emit("typing", data, room=ROOM_CHANNEL(data['channelId']), skip_sid=sid)


@sio.event
async def message_new(sid, data):
# data: { channelId, content, attachments? }
# Normally insert into DB here; keeping minimal for scaffold
    payload = {"id": data.get("tempId"), **data}
    await sio.emit("message:new", payload, room=ROOM_CHANNEL(data['channelId']))                                   