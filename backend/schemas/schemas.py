from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Any
from datetime import datetime
from ..models.models import UserRole, OrderStatus, ComplaintStatus

# Standard Response Wrapper
class StandardResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Any] = None
    errors: List[str] = []

# Auth & User
class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: UserRole
    pin_code: str

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=72)

class UserResponse(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

# Restaurant
class DishBase(BaseModel):
    name: str
    description: str
    price: float
    image_url: Optional[str] = None
    category: Optional[str] = "General"
    is_available: bool = True

class DishCreate(DishBase):
    pass

class DishResponse(DishBase):
    id: int
    restaurant_id: int

    class Config:
        from_attributes = True

class RestaurantBase(BaseModel):
    name: str
    pin_code: str
    delivery_fee: float = 0.0
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class RestaurantCreate(RestaurantBase):
    pass

class RestaurantResponse(RestaurantBase):
    id: int
    owner_id: int
    rating: float
    is_active: bool

    class Config:
        from_attributes = True

# Order
class OrderItemCreate(BaseModel):
    dish_id: int
    quantity: int

class OrderCreate(BaseModel):
    restaurant_id: int
    items: List[OrderItemCreate]
    offer_code: Optional[str] = None

class OrderItemResponse(BaseModel):
    dish_id: int
    quantity: int
    price_at_time: float
    dish_name: Optional[str] = None

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    status: OrderStatus
    total_amount: float
    discount_amount: float
    final_amount: float
    created_at: datetime
    restaurant_name: Optional[str] = None
    delivery_partner_id: Optional[int] = None

    class Config:
        from_attributes = True

# Offer
class OfferBase(BaseModel):
    code: str
    description: str
    discount_percentage: Optional[int] = None
    flat_discount: Optional[float] = None
    min_order_value: float = 0.0
    restaurant_id: Optional[int] = None
    is_platform_wide: bool = False
    is_first_time_only: bool = False

class OfferCreate(OfferBase):
    pass

class OfferResponse(OfferBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

# Complaint
class ComplaintCreate(BaseModel):
    order_id: int
    issue: str

class ComplaintResponse(BaseModel):
    id: int
    order_id: int
    status: ComplaintStatus
    issue: str
    resolution_notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
