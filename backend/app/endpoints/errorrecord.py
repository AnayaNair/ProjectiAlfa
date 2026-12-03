from fastapi import APIRouter, FastAPI
from typing import List, Optional
from fastapi.responses import JSONResponse
from app.model.Errorrecord import Errorrecord
from app.services import errorrecordsrv

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/errorrecord",
    tags=["Error record"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/geterrorid', tags=['Error record'], response_model=List[Errorrecord], status_code=200)
async def geterrorid():
    return JSONResponse(status_code=200, content=errorrecordsrv.geterrorid())


@router.get('/geterror', tags=['Error record'], response_model=List[Errorrecord], status_code=200)
async def geterror(errorid: str):
    return JSONResponse(status_code=200, content=errorrecordsrv.geterror(errorid))


@router.put("/createerrorrecord", tags=["Error record"])
async def createerrorrecord(errorid: str, errordesc: str, errorpage: str, username: str):
    return errorrecordsrv.createerrorrecord(errorid, errordesc, errorpage, username)


@router.get('/listerrorrec', tags=['Error record'], response_model=List[Errorrecord], status_code=200)
async def listerrorrec():
    return JSONResponse(status_code=200, content=errorrecordsrv.listerrorrec())
