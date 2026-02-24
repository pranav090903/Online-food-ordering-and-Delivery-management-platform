from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas.schemas import RestaurantResponse, DishResponse, StandardResponse, RestaurantCreate, DishCreate
from ..repositories.repositories import RestaurantRepository, DishRepository
from ..middleware.auth import role_required
from ..models.models import UserRole, Restaurant, Dish

router = APIRouter(prefix="/restaurants", tags=["restaurants"])

@router.get("/", response_model=StandardResponse)
def list_restaurants(pin_code: str = None, db: Session = Depends(get_db)):
    restaurants = RestaurantRepository.get_all_active(db, pin_code)
    return StandardResponse(
        success=True,
        message="Restaurants fetched successfully",
        data=[RestaurantResponse.from_orm(r) for r in restaurants]
    )

@router.get("/top", response_model=StandardResponse)
def get_top_restaurants(pin_code: str = None, limit: int = 5, db: Session = Depends(get_db)):
    restaurants = RestaurantRepository.get_top_rated(db, pin_code, limit)
    return StandardResponse(
        success=True,
        message="Top restaurants fetched successfully",
        data=[RestaurantResponse.from_orm(r) for r in restaurants]
    )

@router.get("/{restaurant_id}", response_model=StandardResponse)
def get_restaurant(restaurant_id: int, db: Session = Depends(get_db)):
    restaurant = RestaurantRepository.get_by_id(db, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return StandardResponse(
        success=True,
        message="Restaurant fetched successfully",
        data=RestaurantResponse.from_orm(restaurant)
    )

@router.get("/{restaurant_id}/menu", response_model=StandardResponse)
def get_menu(restaurant_id: int, db: Session = Depends(get_db)):
    dishes = DishRepository.get_by_restaurant(db, restaurant_id)
    return StandardResponse(
        success=True,
        message="Menu fetched successfully",
        data=[DishResponse.from_orm(d) for d in dishes]
    )

@router.post("/", response_model=StandardResponse)
def create_restaurant(
    restaurant_in: RestaurantCreate, 
    db: Session = Depends(get_db),
    current_user = Depends(role_required([UserRole.RESTAURANT_OWNER, UserRole.ADMIN]))
):
    new_restaurant = Restaurant(
        **restaurant_in.dict(),
        owner_id=current_user.id
    )
    r = RestaurantRepository.create(db, new_restaurant)
    return StandardResponse(
        success=True,
        message="Restaurant created successfully",
        data=RestaurantResponse.from_orm(r)
    )

@router.post("/{restaurant_id}/dishes", response_model=StandardResponse)
def add_dish(
    restaurant_id: int,
    dish_in: DishCreate,
    db: Session = Depends(get_db),
    current_user = Depends(role_required([UserRole.RESTAURANT_OWNER]))
):
    restaurant = RestaurantRepository.get_by_id(db, restaurant_id)
    if not restaurant or restaurant.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to manage this restaurant")
        
    new_dish = Dish(**dish_in.dict(), restaurant_id=restaurant_id)
    d = DishRepository.create(db, new_dish)
    return StandardResponse(
        success=True,
        message="Dish added successfully",
        data=DishResponse.from_orm(d)
    )
