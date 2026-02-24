from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas.schemas import OrderCreate, OrderResponse, StandardResponse
from ..services.order_service import OrderService
from ..services.offer_service import OfferService
from ..services.delivery_service import DeliveryService
from ..middleware.auth import get_current_user, role_required
from ..models.models import UserRole, OrderStatus, Order
from ..repositories.repositories import OrderRepository

router = APIRouter(prefix="/orders", tags=["orders"])

@router.post("/", response_model=StandardResponse)
def place_order(order_in: OrderCreate, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    # Calculate order value for offer validation
    from ..repositories.repositories import DishRepository
    temp_total = 0
    for item in order_in.items:
        dish = DishRepository.get_by_id(db, item.dish_id)
        if dish:
            temp_total += dish.price * item.quantity
            
    discount = 0.0
    if order_in.offer_code:
        discount = OfferService.calculate_discount(db, order_in.offer_code, current_user.id, order_in.restaurant_id, temp_total)
        
    order = OrderService.create_order(db, current_user.id, order_in.restaurant_id, order_in.items, discount)
    return StandardResponse(
        success=True,
        message="Order placed successfully",
        data=OrderResponse.from_orm(order)
    )

@router.patch("/{order_id}/status", response_model=StandardResponse)
def update_order_status(
    order_id: int, 
    next_status: OrderStatus, 
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    order = OrderService.update_status(db, order_id, next_status, current_user.role)
    
    # Auto-assign delivery partner if accepted
    if next_status == OrderStatus.ACCEPTED:
        DeliveryService.assign_delivery_partner(db, order_id)
        
    return StandardResponse(
        success=True,
        message=f"Order status updated to {next_status}",
        data=OrderResponse.from_orm(order)
    )

@router.get("/my", response_model=StandardResponse)
def get_my_orders(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    if current_user.role == UserRole.CUSTOMER:
        orders = db.query(Order).filter(Order.customer_id == current_user.id).all()
    elif current_user.role == UserRole.DELIVERY_PARTNER:
        orders = db.query(Order).filter(Order.delivery_partner_id == current_user.id).all()
    elif current_user.role == UserRole.RESTAURANT_OWNER:
        # Complex join for restaurant owner
        from ..models.models import Restaurant
        orders = db.query(Order).join(Restaurant).filter(Restaurant.owner_id == current_user.id).all()
    else:
        orders = db.query(Order).all()
        
    return StandardResponse(
        success=True,
        message="Orders fetched successfully",
        data=[OrderResponse.from_orm(o) for o in orders]
    )

@router.get("/{order_id}", response_model=StandardResponse)
def get_order_details(order_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    order = OrderRepository.get_by_id(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    return StandardResponse(
        success=True,
        message="Order details fetched",
        data=OrderResponse.from_orm(order)
    )
