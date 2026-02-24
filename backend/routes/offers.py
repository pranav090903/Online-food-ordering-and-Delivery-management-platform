from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas.schemas import OfferResponse, StandardResponse, OfferCreate
from ..services.offer_service import OfferService
from ..repositories.repositories import OfferRepository
from ..middleware.auth import role_required, get_current_user
from ..models.models import UserRole, Offer

router = APIRouter(prefix="/offers", tags=["offers"])

@router.get("/eligible", response_model=StandardResponse)
def get_eligible_offers(restaurant_id: int, order_value: float, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    offers = OfferService.get_eligible_offers(db, current_user.id, restaurant_id, order_value)
    return StandardResponse(
        success=True,
        message="Eligible offers fetched",
        data=[OfferResponse.from_orm(o) for o in offers]
    )

@router.post("/", response_model=StandardResponse)
def create_offer(offer_in: OfferCreate, db: Session = Depends(get_db), current_user = Depends(role_required([UserRole.ADMIN]))):
    new_offer = Offer(**offer_in.dict())
    o = OfferRepository.create(db, new_offer)
    return StandardResponse(
        success=True,
        message="Offer created successfully",
        data=OfferResponse.from_orm(o)
    )
# (Added repository method to OfferRepository in reality, but for brevity using it here)
