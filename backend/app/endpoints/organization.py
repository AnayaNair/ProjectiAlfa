from fastapi import APIRouter, FastAPI
from typing import List, Optional
from fastapi.responses import JSONResponse

from app.model.Organization import Organization
from app.services import organizationsrv
from fastapi import BackgroundTasks
# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/organization",
    tags=["Organization"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/getorgid', tags=['Organization'], response_model=List[Organization], status_code=200)
async def getorgid():
    return JSONResponse(status_code=200, content=organizationsrv.getorgid())

@router.get('/getorg', tags=['Organization'], response_model=List[Organization], status_code=200)
async def getorg(orgid: str):
    return JSONResponse(status_code=200, content=organizationsrv.getorg(orgid))


@router.get('/getorgname', tags=['Organization'], response_model=List[Organization], status_code=200)
async def getorgname(orgname: str):
    return JSONResponse(status_code=200, content=organizationsrv.getorgname(orgname))


@router.get('/listorg', tags=['Organization'], response_model=List[Organization], status_code=200)
async def listorg():
    return JSONResponse(status_code=200, content=organizationsrv.listorg())

@router.get('/listorgclient', tags=['Organization'], response_model=List[Organization], status_code=200)
async def listorgclient(org: str):
    return JSONResponse(status_code=200, content=organizationsrv.listorgclient(org))


@router.put("/createorganization", tags=["Organization"])
async def createorganization(orgid: str, orgname: str, tradingnm: str, email: str, address: str, city: str, state: str, country: str,
                             pincode: str, phoneno: str, compwebsite: str, regno: str, noofyrsinop: str, annualrev: str,
                             coresector: str, grossvalloandis: str,  grossperfloand: str, currsizeloan: str,
                             expfundingamt: str, status: str, orgkycstatus: str, orgaccountnumber: str, orgbankname: str,
                             orgifsccode: str, background_tasks: BackgroundTasks):
    return organizationsrv.createorganization(orgid, orgname, tradingnm, email, address, city, state, country, pincode, phoneno, compwebsite, regno,
                       noofyrsinop, annualrev, coresector, grossvalloandis,  grossperfloand, currsizeloan, expfundingamt,
                       status,orgkycstatus, orgaccountnumber, orgbankname, orgifsccode, background_tasks)

@router.put("/updateorganization", tags=["Organization"])
async def updateorganization(orgid: str, tradingnm: str, email: str, address: str, city: str, state: str, country: str,
                             pincode: str, phoneno: str, compwebsite: str, regno: str, noofyrsinop: str, annualrev: str,
                             coresector: str, grossvalloandis: str,  grossperfloand: str, currsizeloan: str,
                             expfundingamt: str, status: str, orgkycstatus: str, orgaccountnumber: str, orgbankname: str,
                             orgifsccode: str, background_tasks: BackgroundTasks):
    return organizationsrv.updateorganization(orgid, tradingnm, email, address, city, state, country, pincode, phoneno, compwebsite, regno,
                       noofyrsinop, annualrev, coresector, grossvalloandis,  grossperfloand, currsizeloan, expfundingamt, status,
                                              orgkycstatus, orgaccountnumber, orgbankname, orgifsccode, background_tasks)

@router.delete("/deleteorganization", tags=["Organization"])
async def deleteorganization(orgid: str):
    return organizationsrv.deleteorganization(orgid)