from sqlalchemy.orm import Session
from ..models.models import User, Restaurant, Dish, Order, OrderItem, Offer, Complaint
from ..schemas.schemas import UserCreate, RestaurantCreate, DishCreate, OrderCreate, OfferCreate, ComplaintCreate

class UserRepository:
    @staticmethod
    def get_by_id(db: Session, user_id: int):
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def get_by_username(db: Session, username: str):
        return db.query(User).filter(User.username == username).first()

    @staticmethod
    def create(db: Session, user: User):
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

class RestaurantRepository:
    @staticmethod
    def get_all_active(db: Session, pin_code: str = None):
        query = db.query(Restaurant).filter(Restaurant.is_active == True)
        if pin_code:
            query = query.filter(Restaurant.pin_code == pin_code)
        return query.order_by(Restaurant.rating.desc()).all()

    @staticmethod
    def get_top_rated(db: Session, pin_code: str = None, limit: int = 5):
        query = db.query(Restaurant).filter(Restaurant.is_active == True)
        if pin_code:
            query = query.filter(Restaurant.pin_code == pin_code)
        return query.order_by(Restaurant.rating.desc()).limit(limit).all()

    @staticmethod
    def get_by_id(db: Session, restaurant_id: int):
        return db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()

    @staticmethod
    def create(db: Session, restaurant: Restaurant):
        db.add(restaurant)
        db.commit()
        db.refresh(restaurant)
        return restaurant

class DishRepository:
    @staticmethod
    def get_by_restaurant(db: Session, restaurant_id: int):
        return db.query(Dish).filter(Dish.restaurant_id == restaurant_id, Dish.is_available == True).all()

    @staticmethod
    def get_by_id(db: Session, dish_id: int):
        return db.query(Dish).filter(Dish.id == dish_id).first()

    @staticmethod
    def create(db: Session, dish: Dish):
        db.add(dish)
        db.commit()
        db.refresh(dish)
        return dish

class OrderRepository:
    @staticmethod
    def create(db: Session, order: Order):
        db.add(order)
        db.commit()
        db.refresh(order)
        return order

    @staticmethod
    def get_by_id(db: Session, order_id: int):
        return db.query(Order).filter(Order.id == order_id).first()

    @staticmethod
    def get_active_orders_count(db: Session, partner_id: int):
        from ..models.models import OrderStatus
        return db.query(Order).filter(
            Order.delivery_partner_id == partner_id,
            Order.status.in_([OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.OUT_FOR_DELIVERY])
        ).count()

class OfferRepository:
    @staticmethod
    def create(db: Session, offer: Offer):
        db.add(offer)
        db.commit()
        db.refresh(offer)
        return offer

    @staticmethod
    def get_active_offers(db: Session, restaurant_id: int = None):
        query = db.query(Offer).filter(Offer.is_active == True)
        if restaurant_id:
            from sqlalchemy import or_
            query = query.filter(or_(Offer.restaurant_id == restaurant_id, Offer.is_platform_wide == True))
        return query.all()

    @staticmethod
    def get_by_code(db: Session, code: str):
        return db.query(Offer).filter(Offer.code == code, Offer.is_active == True).first()
