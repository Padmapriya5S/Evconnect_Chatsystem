from fastapi import APIRouter
router = APIRouter()


@router.get("")
async def list_servers():
    return [{"id": 1, "name": "General"}]