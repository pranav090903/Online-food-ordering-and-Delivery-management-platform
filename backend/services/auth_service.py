from sqlalchemy.orm import Session
from ..models.models import User, UserRole
from ..schemas.schemas import UserCreate
from ..utils.security import get_password_hash, create_access_token, verify_password
from ..repositories.repositories import UserRepository
from fastapi import HTTPException, status

class AuthService:
    @staticmethod
    def register_user(db: Session, user_in: UserCreate):
        if UserRepository.get_by_username(db, user_in.username):
            raise HTTPException(status_code=400, detail="Username already registered")
            
        hashed_password = get_password_hash(user_in.password)
        db_user = User(
            username=user_in.username,
            email=user_in.email,
            hashed_password=hashed_password,
            role=user_in.role,
            pin_code=user_in.pin_code
        )
        return UserRepository.create(db, db_user)

    @staticmethod
    def authenticate_user(db: Session, username: str, password: str):
        user = UserRepository.get_by_username(db, username)
        if not user or not verify_password(password, user.hashed_password):
            return None
        return user

    @staticmethod
    def create_token_for_user(user: User):
        access_token = create_access_token(data={"sub": user.username, "role": user.role})
        return {
            "access_token": access_token, 
            "token_type": "bearer", 
            "role": user.role,
            "pin_code": user.pin_code
        }
