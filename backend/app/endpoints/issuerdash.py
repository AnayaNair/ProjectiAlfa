from fastapi import APIRouter, FastAPI
from fastapi.responses import JSONResponse
from app.model.Reports import Reports
from app.services import issuerdashsrv
from typing import List

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/issuer",
    tags=["Issuer"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get("/cp_volume_over_time", tags=["Issuer"])
async def cp_volume_over_time():
    return issuerdashsrv.cp_volume_over_time()

@router.get("/cp_subscriptions_trend", tags=["Issuer"])
async def cp_subscriptions_trend():
    return issuerdashsrv.cp_subscriptions_trend()

@router.get("/cp_upcoming_maturities", tags=["Issuer"])
async def cp_upcoming_maturities():
    return issuerdashsrv.cp_upcoming_maturities()

@router.get("/cp_total_issued", tags=["Issuer"])
async def cp_total_issued():
    return issuerdashsrv.cp_total_issued()

@router.get("/get_total_cp_value", tags=["Issuer"])
async def get_total_cp_value():
    return issuerdashsrv.get_total_cp_value()


@router.get("/cp_maturing_this_month", tags=["Issuer"])
async def cp_maturing_this_month():
    return issuerdashsrv.cp_maturing_this_month()


@router.get("/cp_successfully_redeemed", tags=["Issuer"])
async def cp_successfully_redeemed():
    return issuerdashsrv.cp_successfully_redeemed()


@router.get("/cp_by_status", tags=["Issuer"])
async def cp_by_status():
    return issuerdashsrv.cp_by_status()


@router.get("/cp_timeline_analysis", tags=["Issuer"])
async def cp_timeline_analysis():
    return issuerdashsrv.cp_timeline_analysis()

@router.get("/cp_by_industry_sector", tags=["Issuer"])
async def cp_by_industry_sector():
    return issuerdashsrv.cp_by_industry_sector()


@router.get("/maturity_distribution", tags=["Issuer"])
async def maturity_distribution():
    return issuerdashsrv.maturity_distribution()


@router.get("/cp_risk_assessment", tags=["Issuer"])
async def cp_risk_assessment():
    return issuerdashsrv.cp_risk_assessment()

@router.get("/cp_performance_region_sector", tags=["Issuer"])
async def cp_performance_region_sector():
    return issuerdashsrv.cp_performance_region_sector()
