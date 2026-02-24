from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Enum, Table, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from ..database import Base

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    RESTAURANT_OWNER = "restaurant_owner"
    CUSTOMER = "customer"
    DELIVERY_PARTNER = "delivery_partner"
    SUPPORT = "support"

class OrderStatus(str, enum.Enum):
    PLACED = "placed"
    ACCEPTED = "accepted"
    PREPARING = "preparing"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class ComplaintStatus(str, enum.Enum):
    PENDING = "pending"
    RESOLVED = "resolved"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default=UserRole.CUSTOMER)
    pin_code = Column(String, index=True)
    is_active = Column(Boolean, default=True)

    restaurants = relationship("Restaurant", back_populates="owner")
    orders = relationship("Order", back_populates="customer", foreign_keys="Order.customer_id")
    deliveries = relationship("Order", back_populates="delivery_partner", foreign_keys="Order.delivery_partner_id")

class Restaurant(Base):
    __tablename__ = "restaurants"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    pin_code = Column(String, index=True)
    rating = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    delivery_fee = Column(Float, default=0.0)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    owner = relationship("User", back_populates="restaurants")
    dishes = relationship("Dish", back_populates="restaurant")
    orders = relationship("Order", back_populates="restaurant")

class Dish(Base):
    __tablename__ = "dishes"
    id = Column(Integer, primary_key=True, index=True)
    restaurant_id = Column(Integer, ForeignKey("restaurants.id"))
    name = Column(String)
    description = Column(String)
    price = Column(Float)
    image_url = Column(String, nullable=True)
    category = Column(String, default="General")
    is_available = Column(Boolean, default=True)

    restaurant = relationship("Restaurant", back_populates="dishes")

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"))
    restaurant_id = Column(Integer, ForeignKey("restaurants.id"))
    delivery_partner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    status = Column(String, default=OrderStatus.PLACED, index=True)
    total_amount = Column(Float)
    discount_amount = Column(Float, default=0.0)
    final_amount = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    customer = relationship("User", back_populates="orders", foreign_keys=[customer_id])
    restaurant = relationship("Restaurant", back_populates="orders")
    delivery_partner = relationship("User", back_populates="deliveries", foreign_keys=[delivery_partner_id])
    items = relationship("OrderItem", back_populates="order")
    complaints = relationship("Complaint", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    dish_id = Column(Integer, ForeignKey("dishes.id"))
    quantity = Column(Integer)
    price_at_time = Column(Float)

    order = relationship("Order", back_populates="items")
    dish = relationship("Dish")

class Offer(Base):
    __tablename__ = "offers"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True)
    description = Column(String)
    discount_percentage = Column(Integer, nullable=True)
    flat_discount = Column(Float, nullable=True)
    min_order_value = Column(Float, default=0.0)
    restaurant_id = Column(Integer, ForeignKey("restaurants.id"), nullable=True)
    is_platform_wide = Column(Boolean, default=False)
    is_first_time_only = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

class Complaint(Base):
    __tablename__ = "complaints"
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    customer_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String, default=ComplaintStatus.PENDING)
    issue = Column(String)
    resolution_notes = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    order = relationship("Order", back_populates="complaints")

# Indexes
Index('idx_user_id', Order.customer_id)
Index('idx_restaurant_id', Order.restaurant_id)
Index('idx_order_status', Order.status)
Index('idx_pin_code', Restaurant.pin_code)
