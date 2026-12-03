from fastapi import APIRouter, FastAPI
from fastapi.responses import JSONResponse
from app.model.Analytics import Analytics
from app.services import analyticssrv
from typing import List

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/investor_portfolio', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def investor_portfolio():
    return JSONResponse(status_code=200, content=analyticssrv.investor_portfolio())


@router.get('/getactivecp', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def getactivecp():
    return JSONResponse(status_code=200, content=analyticssrv.getactivecp())


@router.get('/getredeemed', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def getredeemed():
    return JSONResponse(status_code=200, content=analyticssrv.getredeemed())


@router.get('/getredeemed', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def getredeemed():
    return JSONResponse(status_code=200, content=analyticssrv.getredeemed())


@router.get('/gettotalissue', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def gettotalissue():
    return JSONResponse(status_code=200, content=analyticssrv.gettotalissue())


@router.get('/gettotalorg', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def gettotalorg():
    return JSONResponse(status_code=200, content=analyticssrv.gettotalorg())


@router.get('/gettotalredeemed', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def gettotalredeemed():
    return JSONResponse(status_code=200, content=analyticssrv.gettotalredeemed())


@router.get('/gettotalcp', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def gettotalcp():
    return JSONResponse(status_code=200, content=analyticssrv.gettotalcp())

@router.get('/last5months_redemption', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def last5months_redemption():
    return JSONResponse(status_code=200, content=analyticssrv.last5months_redemption())

@router.get('/last5months_subscription', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def last5months_subscription():
    return JSONResponse(status_code=200, content=analyticssrv.last5months_subscription())


@router.get('/last5months_issuance', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def last5months_issuance():
    return JSONResponse(status_code=200, content=analyticssrv.last5months_issuance())

@router.get('/gettotals', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def gettotals():
    return JSONResponse(status_code=200, content=analyticssrv.gettotals())


@router.get('/get_issuances', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def get_issuances():
    return JSONResponse(status_code=200, content=analyticssrv.get_issuances())

@router.get('/orgs_by_country', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def orgs_by_country(country: str = None):
    return JSONResponse(status_code=200, content=analyticssrv.orgs_by_country(country))

@router.get('/portfolio_summary', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def portfolio_summary():
    return JSONResponse(status_code=200, content=analyticssrv.portfolio_summary())

@router.get('/portfolio_summary', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def portfolio_summary():
    return JSONResponse(status_code=200, content=analyticssrv.portfolio_summary())


@router.get('/yield_tracking_cpamount', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def yield_tracking_cpamount():
    return JSONResponse(status_code=200, content=analyticssrv.yield_tracking_cpamount())


@router.get('/market_opportunities', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def market_opportunities():
    return JSONResponse(status_code=200, content=analyticssrv.market_opportunities())


@router.get('/total_investments', tags=['Analytics'], response_model=List[Analytics], status_code=200)
async def total_investments():
    return JSONResponse(status_code=200, content=analyticssrv.total_investments())

@router.get("/average_yield", tags=["Analytics"])
async def average_yield():
    return analyticssrv.average_yield()  # ✅ FastAPI will auto-convert dict → JSON

@router.get("/average_maturity", tags=["Analytics"])
async def average_maturity():
    return analyticssrv.average_maturity()  # ✅ FastAPI will auto-convert dict → JSON

@router.get("/monthly_returns", tags=["Analytics"])
async def monthly_returns():
    return analyticssrv.monthly_returns()  # ✅ FastAPI will auto-convert dict → JSON

@router.get("/portfolio_allocation", tags=["Analytics"])
async def portfolio_allocation():
    return analyticssrv.portfolio_allocation()  # ✅ FastAPI will auto-convert dict → JSON

@router.get("/return_analysis", tags=["Analytics"])
async def return_analysis():
    return analyticssrv.return_analysis()

@router.get("/sector_investment", tags=["Analytics"])
async def sector_investment():
    return analyticssrv.sector_investment()

@router.get("/maturity_profile", tags=["Analytics"])
async def maturity_profile():
    return analyticssrv.maturity_profile()

@router.get("/risk_return_profile", tags=["Analytics"])
async def risk_return_profile():
    return analyticssrv.risk_return_profile()

@router.get("/investment_performance_region_market", tags=["Analytics"])
async def investment_performance_region_market():
    return analyticssrv.investment_performance_region_market()


@router.get("/investor_portfolio_report", tags=["Analytics"])
async def investor_portfolio_report(investor: str = None):
    return analyticssrv.investor_portfolio_report(investor)


@router.get("/yield_tracking_report", tags=["Analytics"])
async def yield_tracking_report(month: str):
    return analyticssrv.yield_tracking_report(month)

@router.get("/market_opportunities_report", tags=["Analytics"])
async def market_opportunities_report(month: str):
    return analyticssrv.market_opportunities_report(month)

@router.get("/sector_investment_report/{sector}", tags=["Analytics"])
async def sector_investment_report(sector: str):
    return analyticssrv.sector_investment_report(sector)

@router.get("/maturity_profile_report", tags=["Analytics"])
async def maturity_profile_report(range: str):
    return analyticssrv.maturity_profile_report(range)
