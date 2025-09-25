from fastapi import APIRouter
router = APIRouter()


@router.get("/by-server/{server_id}")
async def list_channels(server_id: int):
    return [
{"id": 1, "name": "general", "serverId": server_id},
{"id": 2, "name": "random", "serverId": server_id},
]