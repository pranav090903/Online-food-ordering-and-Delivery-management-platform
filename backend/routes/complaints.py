from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas.schemas import ComplaintCreate, ComplaintResponse, StandardResponse
from ..repositories.repositories import OrderRepository
from ..middleware.auth import get_current_user, role_required
from ..models.models import UserRole, Complaint, ComplaintStatus

router = APIRouter(prefix="/complaints", tags=["complaints"])

@router.post("/", response_model=StandardResponse)
def raise_complaint(complaint_in: ComplaintCreate, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    new_complaint = Complaint(
        **complaint_in.model_dump(),
        customer_id=current_user.id
    )
    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)
    return StandardResponse(
        success=True,
        message="Complaint submitted successfully",
        data=ComplaintResponse.from_orm(new_complaint)
    )

@router.get("/", response_model=StandardResponse)
def list_complaints(db: Session = Depends(get_db), current_user = Depends(role_required([UserRole.SUPPORT, UserRole.ADMIN]))):
    complaints = db.query(Complaint).all()
    return StandardResponse(
        success=True,
        message="Complaints fetched successfully",
        data=[ComplaintResponse.from_orm(c) for c in complaints]
    )

@router.get("/my", response_model=StandardResponse)
def list_my_complaints(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    complaints = db.query(Complaint).filter(Complaint.customer_id == current_user.id).all()
    return StandardResponse(
        success=True,
        message="Complaints fetched successfully",
        data=[ComplaintResponse.from_orm(c) for c in complaints]
    )

@router.patch("/{complaint_id}/resolve", response_model=StandardResponse)
def resolve_complaint(
    complaint_id: int, 
    resolution_notes: str, 
    db: Session = Depends(get_db),
    current_user = Depends(role_required([UserRole.SUPPORT]))
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if complaint:
        complaint.status = ComplaintStatus.RESOLVED
        complaint.resolution_notes = resolution_notes
        db.commit()
        db.refresh(complaint)
    return StandardResponse(
        success=True,
        message="Complaint resolved",
        data=ComplaintResponse.from_orm(complaint)
    )
