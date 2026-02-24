from sqlalchemy.orm import Session
from ..models.models import User, UserRole, Order, OrderStatus
from ..repositories.repositories import UserRepository, OrderRepository
from fastapi import HTTPException

class DeliveryService:
    @staticmethod
    def assign_delivery_partner(db: Session, order_id: int):
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            return None
            
        restaurant = order.restaurant
        pin_code = restaurant.pin_code
        
        # Find available delivery partners in the same pin code
        partners = db.query(User).filter(
            User.role == UserRole.DELIVERY_PARTNER,
            User.pin_code == pin_code,
            User.is_active == True
        ).all()
        
        if not partners:
            return None # Keep in accepted state, retry later
            
        # Select partner with least active orders (load balancing)
        best_partner = None
        min_load = float('inf')
        
        for partner in partners:
            load = OrderRepository.get_active_orders_count(db, partner.id)
            if load < min_load:
                min_load = load
                best_partner = partner
        
        if best_partner:
            order.delivery_partner_id = best_partner.id
            db.commit()
            db.refresh(order)
            return best_partner
            
        return None
