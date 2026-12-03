from fastapi import APIRouter, FastAPI, Query
from fastapi.responses import JSONResponse

from app.model.CPAnalysisReport import CPAnalysisReport
from app.model.Reports import Reports
from app.services import reportssrv
from typing import List, Optional

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()

@router.get('/listsubscription', tags=['Reports'], response_model=List[Reports], status_code=200)
async def listsubscription():
    return JSONResponse(status_code=200, content=reportssrv.listsubscription())

@router.get('/listredemption', tags=['Reports'], response_model=List[Reports], status_code=200)
async def listredemption():
    return JSONResponse(status_code=200, content=reportssrv.listredemption())





@router.get(
    "/cp_analysis",
    tags=["Reports"],
    response_model=List[CPAnalysisReport],
    status_code=200
)
async def cp_analysis(
        start_date: Optional[str] = Query(None),
        end_date: Optional[str] = Query(None),
        rating: Optional[str] = Query(None),
        investor: Optional[str] = Query(None)
):
    """
    CP Issuance Analysis filtered by date, rating, investor
    """
    # Call your service function and pass filters
    data = reportssrv.cp_analysis(start_date=start_date, end_date=end_date, rating=rating, investor=investor)

    return JSONResponse(status_code=200, content=data)

