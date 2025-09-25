from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from passlib.context import CryptContext
from sqlalchemy.ext.asyncio import AsyncSession


from db.database import get_db
from utils.jwt_handler import create_access_token
from models import User
from sqlalchemy import select


router = APIRouter()


pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


class RegisterDTO(BaseModel):
    email: str
    username: str
    password: str


class LoginDTO(BaseModel):
    email: str
    password: str


@router.post("/register")
async def register(payload: RegisterDTO, db: AsyncSession = Depends(get_db)):
    exists = await db.execute(select(User).where(User.email==payload.email))
    if exists.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already used")
    user = User(email=payload.email, username=payload.username, password_hash=pwd.hash(payload.password))
    db.add(user)
    await db.commit()
    await db.refresh(user)
    token = create_access_token({"sub": str(user.id), "username": user.username})
    return {"access_token": token}


@router.post("/login")
async def login(payload: LoginDTO, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.email==payload.email))
    user = res.scalar_one_or_none()
    if not user or not pwd.verify(payload.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid credentials")
    token = create_access_token({"sub": str(user.id), "username": user.username})
    return {"access_token": token}