from fastapi import APIRouter, FastAPI
from typing import List, Optional
from fastapi.responses import JSONResponse
from fastapi import BackgroundTasks
from fastapi import Body
from app.model.Redemption import Redemption
from app.services import redemptionsrv

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/redemption",
    tags=["Redemption"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/getmaxredid', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def getmaxredid():
    return JSONResponse(status_code=200, content=redemptionsrv.getmaxredid())

@router.get('/getredid', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def getredid(invid: str):
    return JSONResponse(status_code=200, content=redemptionsrv.getredid(invid))

@router.get('/listred', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def listred():
    return JSONResponse(status_code=200, content=redemptionsrv.listred())

@router.get('/getinvred', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def getinvred(cpid: str):
    return JSONResponse(status_code=200, content=redemptionsrv.getinvred(cpid))

@router.get('/getinvdetails', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def getinvdetails(cpid: str):
    return JSONResponse(status_code=200, content=redemptionsrv.getinvdetails(cpid))

@router.get('/getreddetails', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def getreddetails(cpid: str):
    return JSONResponse(status_code=200, content=redemptionsrv.getreddetails(cpid))

@router.put("/createredemption", tags=["Redemption"])
async def createredemption(redid: str, cpid: str, redamount: str, reddate: str, redstatus: str,
                     redpenalty: str, redfinamount: str, redtransferinvid: str, redtransferamt: str,
                           redmaturitydate: str, redtransfercpid: str, redtype: str, background_tasks: BackgroundTasks):
    return redemptionsrv.createredemption(redid, cpid, redamount, reddate, redstatus,
                     redpenalty, redfinamount, redtransferinvid, redtransferamt, redmaturitydate,
                                          redtransfercpid, redtype, background_tasks)


@router.put("/updateredemption", tags=["Redemption"])
async def updateredemption(redid: str, cpid: str, redamount: str, reddate: str, redstatus: str, redinvpayconf: str, background_tasks: BackgroundTasks):
    return redemptionsrv.updateredemption(redid, cpid, redamount, reddate, redstatus, redinvpayconf, background_tasks)


@router.put("/updateredstatus", tags=["Redemption"])
async def updateredstatus(cpid: str, redstatus: str, background_tasks: BackgroundTasks):
    return redemptionsrv.updateredstatus(cpid, redstatus, background_tasks)

@router.delete("/deleteredemption", tags=["Redemption"])
async def deleteredemption(redid: str):
    return redemptionsrv.deleteredemption(redid)


@router.get('/calculate_cptotalvalue', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def calculate_cptotalvalue(partialAmount: str, interestRate: str, redemptionDate: str, maturityDate: str):
    return JSONResponse(status_code=200, content=redemptionsrv.calculate_cptotalvalue(partialAmount, interestRate, redemptionDate, maturityDate))


@router.put('/createnewcp', tags=['Redemption'], response_model=List[Redemption], status_code=200)
async def createnewcp(redtransferamt, reddate, redtype, redtransfercpid, redtransferinvid, cpid, assetid, background_tasks: BackgroundTasks):
    return JSONResponse(status_code=200, content=redemptionsrv.createnewcp(redtransferamt, reddate, redtype, redtransfercpid,
                                                                           redtransferinvid, cpid, assetid, background_tasks))

