from sqlalchemy.orm import Session
from .database import SessionLocal, engine, Base
from .models.models import User, UserRole, Restaurant, Dish, Offer
from .utils.security import get_password_hash

def seed():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Create Users
    users = [
        User(username="admin", email="admin@test.com", hashed_password=get_password_hash("admin123"), role=UserRole.ADMIN, pin_code="123456"),
        User(username="owner1", email="owner1@test.com", hashed_password=get_password_hash("owner123"), role=UserRole.RESTAURANT_OWNER, pin_code="123456"),
        User(username="owner2", email="owner2@test.com", hashed_password=get_password_hash("owner234"), role=UserRole.RESTAURANT_OWNER, pin_code="560001"),
        User(username="owner3", email="owner3@test.com", hashed_password=get_password_hash("owner345"), role=UserRole.RESTAURANT_OWNER, pin_code="110001"),
        User(username="customer1", email="customer1@test.com", hashed_password=get_password_hash("customer123"), role=UserRole.CUSTOMER, pin_code="123456"),
        User(username="customer2", email="customer2@test.com", hashed_password=get_password_hash("customer234"), role=UserRole.CUSTOMER, pin_code="560001"),
        User(username="delivery1", email="delivery1@test.com", hashed_password=get_password_hash("delivery123"), role=UserRole.DELIVERY_PARTNER, pin_code="123456"),
        User(username="support1", email="support1@test.com", hashed_password=get_password_hash("support123"), role=UserRole.SUPPORT, pin_code="123456"),
    ]
    for u in users: db.add(u)
    db.commit()

    # Create Restaurants
    restaurants = [
        Restaurant(name="Smart Gourmet", owner_id=2, pin_code="123456", rating=4.8, delivery_fee=30.0, latitude=28.6289, longitude=77.3769),
        Restaurant(name="Spice Route", owner_id=3, pin_code="123456", rating=4.5, delivery_fee=20.0, latitude=28.6234, longitude=77.3654),
        Restaurant(name="Ocean's Delight", owner_id=4, pin_code="560001", rating=4.9, delivery_fee=40.0, latitude=12.9716, longitude=77.5946),
        Restaurant(name="Burger Haven", owner_id=2, pin_code="560001", rating=4.2, delivery_fee=15.0, latitude=12.9778, longitude=77.5779),
        Restaurant(name="The Pizza Hub", owner_id=3, pin_code="110001", rating=4.6, delivery_fee=25.0, latitude=28.6315, longitude=77.2167),
        Restaurant(name="Vegan House", owner_id=4, pin_code="110001", rating=4.7, delivery_fee=35.0, latitude=28.6356, longitude=77.2245),
    ]
    for r in restaurants: db.add(r)
    db.commit()

    # Create Dishes
    dishes = [
        # Dishes for Smart Gourmet (ID 1)
        Dish(name="Truffle Burger", description="Signature beef burger with truffle oil", price=450.0, restaurant_id=1, category="Main Course"),
        Dish(name="Avocado Toast", description="Sourdough with fresh avocado & eggs", price=320.0, restaurant_id=1, category="Starters"),
        Dish(name="Artisan Pizza", description="Wood-fired with fresh mozzarella", price=550.0, restaurant_id=1, category="Main Course"),
        
        # Dishes for Spice Route (ID 2)
        Dish(name="Butter Chicken", description="Classic creamy tomato curry with tender chicken", price=380.0, restaurant_id=2, category="Main Course"),
        Dish(name="Garlic Naan", description="Soft clay oven bread with garlic butter", price=60.0, restaurant_id=2, category="Sides"),
        Dish(name="Lamb Biryani", description="Slow-cooked aromatic rice with succulent lamb", price=420.0, restaurant_id=2, category="Main Course"),

        # Dishes for Ocean's Delight (ID 3)
        Dish(name="Grilled Salmon", description="Fresh salmon with lemon butter sauce", price=650.0, restaurant_id=3, category="Main Course"),
        Dish(name="Prawn Tempura", description="Crispy fried prawns with dipping sauce", price=480.0, restaurant_id=3, category="Starters"),

        # Dishes for Burger Haven (ID 4)
        Dish(name="Classic Cheeseburger", description="Juicy patty with melted cheddar", price=250.0, restaurant_id=4, category="Main Course"),
        Dish(name="Spicy Zinger", description="Crispy chicken with hot sauce", price=280.0, restaurant_id=4, category="Main Course"),

        # Dishes for The Pizza Hub (ID 5)
        Dish(name="Pepperoni Feast", description="Loaded with spicy pepperoni & cheese", price=499.0, restaurant_id=5, category="Main Course"),
        Dish(name="Farmhouse Pizza", description="Fresh veggies and mushrooms", price=450.0, restaurant_id=5, category="Main Course"),

        # Dishes for Vegan House (ID 6)
        Dish(name="Quinoa Salad", description="Healthy mix of quinoa, kale, and nuts", price=350.0, restaurant_id=6, category="Salads"),
        Dish(name="Vegan Sushi", description="Fresh veggies wrapped in seaweed and rice", price=420.0, restaurant_id=6, category="Starters"),
    ]
    for d in dishes: db.add(d)
    db.commit()

    # Create Offers
    offers = [
        Offer(code="WELCOME50", description="Flat 50 off on first order", flat_discount=50.0, is_platform_wide=True, is_first_time_only=True),
        Offer(code="SMARTDINE20", description="20% off on your meal", discount_percentage=20, restaurant_id=1, min_order_value=500.0),
        Offer(code="SPICE10", description="10% off on Spice Route", discount_percentage=10, restaurant_id=2),
    ]
    for o in offers: db.add(o)
    db.commit()

    print("Database seeded successfully!")
    db.close()

if __name__ == "__main__":
    seed()
