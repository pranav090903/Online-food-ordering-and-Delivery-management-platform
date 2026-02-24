from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from ..database import get_db
from ..schemas.schemas import UserCreate, UserResponse, Token, StandardResponse
from ..models.models import User
from ..services.auth_service import AuthService
from ..middleware.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=StandardResponse)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    user = AuthService.register_user(db, user_in)
    return StandardResponse(
        success=True,
        message="User registered successfully",
        data={"user": UserResponse.from_orm(user)}
    )

@router.post("/login", response_model=StandardResponse)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = AuthService.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token_data = AuthService.create_token_for_user(user)
    return StandardResponse(
        success=True,
        message="Login successful",
        data=token_data
    )

@router.get("/me", response_model=StandardResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return StandardResponse(
        success=True,
        message="User profile fetched",
        data=UserResponse.from_orm(current_user)
    )
