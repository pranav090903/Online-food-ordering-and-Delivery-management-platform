from sqlalchemy.orm import Session
from datetime import datetime
from ..models.models import Order, OrderStatus, User, Restaurant, OrderItem, UserRole
from ..repositories.repositories import OrderRepository, UserRepository, RestaurantRepository, DishRepository
from fastapi import HTTPException, status

class OrderService:
    @staticmethod
    def validate_transition(current_status: OrderStatus, next_status: OrderStatus):
        transitions = {
            OrderStatus.PLACED: [OrderStatus.ACCEPTED, OrderStatus.CANCELLED],
            OrderStatus.ACCEPTED: [OrderStatus.PREPARING],
            OrderStatus.PREPARING: [OrderStatus.OUT_FOR_DELIVERY],
            OrderStatus.OUT_FOR_DELIVERY: [OrderStatus.DELIVERED],
        }
        
        if current_status == OrderStatus.DELIVERED:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cannot modify delivered orders")
            
        allowed = transitions.get(current_status, [])
        if next_status not in allowed:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, 
                detail=f"Invalid transition from {current_status} to {next_status}"
            )

    @staticmethod
    def create_order(db: Session, user_id: int, restaurant_id: int, item_data: list, discount_amount: float = 0.0):
        # Calculate totals
        total_amount = 0
        order_items = []
        
        for item in item_data:
            dish = DishRepository.get_by_id(db, item.dish_id)
            if not dish or dish.restaurant_id != restaurant_id:
                raise HTTPException(status_code=400, detail=f"Invalid dish ID {item.dish_id}")
            
            price = dish.price * item.quantity
            total_amount += price
            order_items.append(OrderItem(
                dish_id=item.dish_id,
                quantity=item.quantity,
                price_at_time=dish.price
            ))
            
        final_amount = total_amount - discount_amount
        
        new_order = Order(
            customer_id=user_id,
            restaurant_id=restaurant_id,
            total_amount=total_amount,
            discount_amount=discount_amount,
            final_amount=final_amount,
            status=OrderStatus.PLACED,
            items=order_items,
            updated_at=datetime.utcnow()
        )
        
        return OrderRepository.create(db, new_order)

    @staticmethod
    def update_status(db: Session, order_id: int, next_status: OrderStatus, user_role: str):
        order = OrderRepository.get_by_id(db, order_id)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
            
        OrderService.validate_transition(order.status, next_status)
        
        # Role-based restriction on transitions could be added here
        # e.g. only restaurant can accept, only delivery partner can deliver
        
        order.status = next_status
        order.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(order)
        return order
