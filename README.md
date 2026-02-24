# Smart Food Delivery Platform

A production-grade, enterprise-level online food ordering and smart delivery platform.

## Features
- **Strict Layered Architecture**: Routes → Services → Repositories → Models.
- **Smart Order State Machine**: Prevents invalid transitions and modifies only safe states.
- **Intelligent Assignment**: Load-balanced delivery partner allocation based on geolocation.
- **Offer Engine**: Real-time eligibility validation for discounts.
- **Multi-Role Dashboards**: Custom interfaces for Customers, Restaurant Owners, Delivery Partners, Admin, and Support.

## Tech Stack
- **Backend**: FastAPI, SQLAlchemy, SQLite, JWT.
- **Frontend**: React (Vite), Axios, Lucide Icons, Vanilla CSS (Premium Design).

## Setup Instructions

### Backend
1. `cd backend`
2. `pip install -r requirements.txt` (or install FastAPI, SQLAlchemy, passlib, python-jose)
3. `python -m backend.seed_db` (to initialize database)
4. `uvicorn backend.main:app --reload`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Default Credentials (for testing)
- **Admin**: admin / admin123
- **Owner**: owner1 / owner123
- **Customer**: customer1 / customer123
- **Partner**: delivery1 / delivery123
