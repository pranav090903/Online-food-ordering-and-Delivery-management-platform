from fastapi import FastAPI
from datetime import datetime
import threading
import time
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .routes import auth, restaurants, orders, offers, complaints
from .models.models import Order, OrderStatus, Complaint, ComplaintStatus
from .services.order_service import OrderService

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Food Delivery Platform")

AUTO_STATUS_STEP_SECONDS = 30
AUTO_STATUS_POLL_SECONDS = 5
AUTO_COMPLAINT_RESOLVE_SECONDS = 30
AUTO_COMPLAINT_DEFAULT_NOTE = "Apologies for the inconvenience. We have resolved your issue and initiated necessary action."
_auto_status_stop = threading.Event()

def _run_auto_status_progression(stop_event: threading.Event):
    while not stop_event.is_set():
        db = SessionLocal()
        try:
            now = datetime.utcnow()

            transitions = {
                OrderStatus.PLACED: OrderStatus.ACCEPTED,
                OrderStatus.ACCEPTED: OrderStatus.PREPARING,
                OrderStatus.PREPARING: OrderStatus.OUT_FOR_DELIVERY,
                OrderStatus.OUT_FOR_DELIVERY: OrderStatus.DELIVERED,
            }

            for current_status, next_status in transitions.items():
                orders = db.query(Order).filter(Order.status == current_status).all()
                for order in orders:
                    reference_time = order.updated_at or order.created_at
                    if reference_time and (now - reference_time).total_seconds() >= AUTO_STATUS_STEP_SECONDS:
                        OrderService.update_status(db, order.id, next_status, "system")

            pending_complaints = db.query(Complaint).filter(Complaint.status == ComplaintStatus.PENDING).all()
            for complaint in pending_complaints:
                if complaint.created_at and (now - complaint.created_at).total_seconds() >= AUTO_COMPLAINT_RESOLVE_SECONDS:
                    complaint.status = ComplaintStatus.RESOLVED
                    complaint.resolution_notes = AUTO_COMPLAINT_DEFAULT_NOTE
            if pending_complaints:
                db.commit()
        except Exception as exc:
            print(f"auto-status error: {exc}")
        finally:
            db.close()

        stop_event.wait(AUTO_STATUS_POLL_SECONDS)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, specify frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(restaurants.router)
app.include_router(orders.router)
app.include_router(offers.router)
app.include_router(complaints.router)

@app.on_event("startup")
def start_auto_status_thread():
    if not _auto_status_stop.is_set():
        worker = threading.Thread(
            target=_run_auto_status_progression,
            args=(_auto_status_stop,),
            daemon=True
        )
        worker.start()

@app.on_event("shutdown")
def stop_auto_status_thread():
    _auto_status_stop.set()

@app.get("/")
def root():
    return {"message": "Welcome to Smart Food Delivery API"}
