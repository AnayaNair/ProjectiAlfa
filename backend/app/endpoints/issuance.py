from fastapi import APIRouter, FastAPI
from typing import List, Optional
from fastapi.responses import JSONResponse
from fastapi import BackgroundTasks
from fastapi import Body
from app.model.Issuance import Issuance
from app.services import issuancesrv

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/issuance",
    tags=["Issuance"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/getissid', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def getissid():
    return JSONResponse(status_code=200, content=issuancesrv.getissid())

@router.get('/getcpid', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def getcpid():
    return JSONResponse(status_code=200, content=issuancesrv.getcpid())


@router.get('/getiss', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def getiss(issid: str):
    return JSONResponse(status_code=200, content=issuancesrv.getiss(issid))

@router.get('/getcpdata', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def getcpdata(cpid: str):
    return JSONResponse(status_code=200, content=issuancesrv.getcpdata(cpid))

@router.get('/listiss', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def listiss():
    return JSONResponse(status_code=200, content=issuancesrv.listiss())

@router.get('/listissadminappr', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def listissadminappr():
    return JSONResponse(status_code=200, content=issuancesrv.listissadminappr())


@router.get('/listisssubsc', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def listisssubsc():
    return JSONResponse(status_code=200, content=issuancesrv.listisssubsc())

@router.get('/listisssubscclient', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def listisssubscclient(org: str):
    return JSONResponse(status_code=200, content=issuancesrv.listisssubscclient(org))


@router.get('/listississuance', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def listississuance():
    return JSONResponse(status_code=200, content=issuancesrv.listississuance())

@router.get('/listissredemp', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def listissredemp():
    return JSONResponse(status_code=200, content=issuancesrv.listissredemp())

@router.get('/listissclient', tags=['Issuance'], response_model=List[Issuance], status_code=200)
async def listissclient(org: str):
    return JSONResponse(status_code=200, content=issuancesrv.listissclient(org))


@router.put("/createissuer", tags=["Issuance"])
async def createissuer(issid: str, issName: str, issAddress: str, issCity: str, issStates: str, issCountry: str,
        issPincode: str, issPhoneno: str, issEmail: str, issCreditrating: str, issCreditratingAgency: str,
        issAccountNumber: str, issBankName: str, issIfscCode: str, cpId: str, cpAmount: str,
        cpDiscountRate: str, cpIssueDate: str, cpMaturityDate: str, cpTenure: str, cpCurrency: str,
        cpIssuancePurpose: str, cptotalvalue: str, cppaymentfreq: str, cppaymentterms: str, cpstatus: str, background_tasks: BackgroundTasks):
    return issuancesrv.createissuer(issid, issName, issAddress, issCity, issStates, issCountry, issPincode, issPhoneno, issEmail,
        issCreditrating, issCreditratingAgency, issAccountNumber, issBankName, issIfscCode, cpId, cpAmount,
        cpDiscountRate, cpIssueDate, cpMaturityDate, cpTenure, cpCurrency, cpIssuancePurpose, cptotalvalue, cppaymentfreq,
        cppaymentterms, cpstatus, background_tasks)

# @router.put("/createissuer", tags=["Issuance"])
# async def createissuer(
#     issuer: Issuance = Body(...)
# ):
#     return issuancesrv.createissuer(issuer)


@router.put("/updateissuer", tags=["Issuance"])
async def updateissuer(issid: str, issName: str, issAddress: str, issCity: str, issStates: str, issCountry: str, issPincode: str, issPhoneno: str,
        issEmail: str, issCreditrating: str, issCreditratingAgency: str, issAccountNumber: str, issBankName: str, issIfscCode: str,
        cpId: str, cpAmount: str, cpDiscountRate: str, cpIssueDate: str, cpMaturityDate: str, cpTenure: str, cpCurrency: str,
        cpIssuancePurpose: str, cptotalvalue: str, cppaymentfreq: str, cppaymentterms: str, cpstatus: str, background_tasks: BackgroundTasks):
    return issuancesrv.updateissuer(issid, issName, issAddress, issCity, issStates, issCountry, issPincode, issPhoneno, issEmail,
        issCreditrating, issCreditratingAgency, issAccountNumber, issBankName, issIfscCode, cpId, cpAmount,
        cpDiscountRate, cpIssueDate, cpMaturityDate, cpTenure, cpCurrency, cpIssuancePurpose, cptotalvalue,
        cppaymentfreq, cppaymentterms, cpstatus, background_tasks)

@router.delete("/deleteissuer", tags=["Issuance"])
async def deleteissuer(issid: str):
    return issuancesrv.deleteissuer(issid)

@router.put("/updatecpstatus", tags=["Issuance"])
async def updatecpstatus(cpid: str, status: str, background_tasks: BackgroundTasks):
    return issuancesrv.updatecpstatus(cpid, status, background_tasks)
