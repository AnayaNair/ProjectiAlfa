import time
from fastapi import APIRouter, FastAPI, Request
from app.endpoints import network
from app.endpoints import user
from app.endpoints import organization
from app.endpoints import issuance
from app.endpoints import investor
from app.endpoints import redemption
from app.endpoints import errorrecord
from app.endpoints import analytics
from app.endpoints import reports
from app.endpoints import issuerdash
from app.endpoints import email
from fastapi.middleware.cors import CORSMiddleware
# origins = ['http://192.168.56.1:8000']
origins = [
    "*",
    "http://localhost",
    "http://127.0.0.1",
    "http://localhost:8000",
    "http://localhost:3000",
    "http://192.168.29.112:8000",
    "http://192.168.56.1:8000"
]
router = APIRouter()
# app = FastAPI()
# app.include_router(router)
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=origins,
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# @app.middleware("http")
# async def add_process_time_header(request: Request, call_next):
#     start_time = time.time()
#     response = await call_next(request)
#     process_time = time.time() - start_time
#     response.headers["X-Process-Time"] = str(process_time)
#     return response

# router.include_router(appointment.router)
router.include_router(network.router)
router.include_router(user.router)
router.include_router(organization.router)
router.include_router(issuance.router)
router.include_router(investor.router)
router.include_router(redemption.router)
router.include_router(errorrecord.router)
router.include_router(analytics.router)
router.include_router(reports.router)
router.include_router(issuerdash.router)
router.include_router(email.router)






