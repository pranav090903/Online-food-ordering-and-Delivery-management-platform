import sys
import os

# Add the current directory to sys.path to allow imports from 'backend'
sys.path.append(os.getcwd())

from backend.database import SessionLocal, engine, Base
from backend.models.models import User, UserRole, Restaurant, Dish, Offer
from backend.utils.security import get_password_hash

def seed():
    print("Initializing Database...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    print("Creating Roles and Users...")
    # Create Users
    try:
        users = [
            User(username="admin", email="admin@test.com", hashed_password=get_password_hash("admin123"), role=UserRole.ADMIN, pin_code="123456"),
            User(username="owner1", email="owner1@test.com", hashed_password=get_password_hash("owner123"), role=UserRole.RESTAURANT_OWNER, pin_code="123456"),
            User(username="customer1", email="customer1@test.com", hashed_password=get_password_hash("customer123"), role=UserRole.CUSTOMER, pin_code="123456"),
            User(username="delivery1", email="delivery1@test.com", hashed_password=get_password_hash("delivery123"), role=UserRole.DELIVERY_PARTNER, pin_code="123456"),
            User(username="support1", email="support1@test.com", hashed_password=get_password_hash("support123"), role=UserRole.SUPPORT, pin_code="123456"),
        ]
        for u in users: db.add(u)
        db.commit()
    except Exception as e:
        print(f"Error creating users: {e}")
        db.rollback()
        return

    # Create Restaurant
    restaurant = Restaurant(name="Smart Gourmet", owner_id=2, pin_code="123456", rating=4.8, delivery_fee=30.0)
    db.add(restaurant)
    db.commit()

    # Create Dishes
    dishes = [
        Dish(name="Truffle Burger", description="Signature beef burger with truffle oil", price=450.0, restaurant_id=1),
        Dish(name="Avocado Toast", description="Sourdough with fresh avocado & eggs", price=320.0, restaurant_id=1),
        Dish(name="Artisan Pizza", description="Wood-fired with fresh mozzarella", price=550.0, restaurant_id=1),
    ]
    for d in dishes: db.add(d)
    db.commit()

    # Create Offers
    offers = [
        Offer(code="WELCOME50", description="Flat 50 off on first order", flat_discount=50.0, is_platform_wide=True, is_first_time_only=True),
        Offer(code="SMARTDINE20", description="20% off on your meal", discount_percentage=20, restaurant_id=1, min_order_value=500.0),
    ]
    for o in offers: db.add(o)
    db.commit()

    print("Database seeded successfully!")
    db.close()

if __name__ == "__main__":
    seed()
