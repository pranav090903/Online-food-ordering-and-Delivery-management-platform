from sqlalchemy.orm import Session
from ..models.models import Offer, Order, User
from ..repositories.repositories import OfferRepository, OrderRepository
from fastapi import HTTPException

class OfferService:
    @staticmethod
    def get_eligible_offers(db: Session, user_id: int, restaurant_id: int, order_value: float):
        all_offers = OfferRepository.get_active_offers(db, restaurant_id)
        eligible = []
        
        # Check if first time user
        previous_orders_count = db.query(Order).filter(Order.customer_id == user_id).count()
        is_first_time = previous_orders_count == 0
        
        for offer in all_offers:
            # Check min order value
            if order_value < offer.min_order_value:
                continue
            
            # Check first time constraint
            if offer.is_first_time_only and not is_first_time:
                continue
                
            eligible.append(offer)
            
        return eligible

    @staticmethod
    def calculate_discount(db: Session, offer_code: str, user_id: int, restaurant_id: int, order_value: float):
        offer = OfferRepository.get_by_code(db, offer_code)
        if not offer:
            raise HTTPException(status_code=400, detail="Invalid offer code")
            
        # Re-validate eligibility
        if offer.min_order_value > order_value:
            raise HTTPException(status_code=400, detail="Minimum order value not met")
            
        if offer.is_first_time_only:
            previous_orders_count = db.query(Order).filter(Order.customer_id == user_id).count()
            if previous_orders_count > 0:
                raise HTTPException(status_code=400, detail="Offer valid for first-time users only")
                
        if not offer.is_platform_wide and offer.restaurant_id != restaurant_id:
            raise HTTPException(status_code=400, detail="Offer not valid for this restaurant")
            
        # Calculate discount
        discount = 0.0
        if offer.discount_percentage:
            discount = (offer.discount_percentage / 100) * order_value
        elif offer.flat_discount:
            discount = min(offer.flat_discount, order_value)
            
        return discount
