from fastapi import APIRouter, FastAPI,UploadFile, File, Form
from typing import List, Optional
from fastapi.responses import JSONResponse
from fastapi import BackgroundTasks
from fastapi import Body
from app.model.Investor import Investor
from app.services import investorsrv

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/investor",
    tags=["Investor"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/getinvid', tags=['Investor'], response_model=List[Investor], status_code=200)
async def getinvid():
    return JSONResponse(status_code=200, content=investorsrv.getinvid())

@router.get('/getinv', tags=['Investor'], response_model=List[Investor], status_code=200)
async def getinv(invid: str):
    return JSONResponse(status_code=200, content=investorsrv.getinv(invid))

@router.get('/getinvestordetails', tags=['Investor'], response_model=List[Investor], status_code=200)
async def getinvestordetails(cpid: str):
    return JSONResponse(status_code=200, content=investorsrv.getinvestordetails(cpid))

@router.get('/listinv', tags=['Investor'], response_model=List[Investor], status_code=200)
async def listinv():
    return JSONResponse(status_code=200, content=investorsrv.listinv())


@router.put("/createinvestor", tags=["Investor"])
async def createinvestor(invId: str, invType: str, invName: str,
                         # invKycStatus: str, invAccountNumber: str, invBankName: str,  invIfscCode: str,
                         invSubscriptionAmt: str, invCurrency: str, invNotes: str, cpid: str, invstatus: str, assetid: str, signhash: str, background_tasks: BackgroundTasks):
    return investorsrv.createinvestor(invId, invType, invName,
                                      # invKycStatus, invAccountNumber, invBankName, invIfscCode,
        invSubscriptionAmt, invCurrency, invNotes, cpid, invstatus, assetid, signhash, background_tasks)


@router.post('/save_pdf', tags=['Network'])
async def save_pdf(file: UploadFile = File(...), pdfHash: str = Form(...),
                   cpid: str = Form(...)):
    result = await investorsrv.save_pdf(file, pdfHash, cpid)  # Pass the actual file object
    return JSONResponse(status_code=200, content=result)



@router.put("/updateinvestor", tags=["Investor"])
async def updateinvestor(invid: str, invtype: str, invname: str,
                         # invkycstatus: str, invaccountnumber: str, invbankname: str, invifsccode: str,
                          invsubscriptionamt: str, invcurrency: str,
                         invnotes: str, cpid: str, background_tasks: BackgroundTasks):
    return investorsrv.updateinvestor\
        (invid, invtype, invname,
                                      # invkycstatus, invaccountnumber, invbankname, invifsccode,
        invsubscriptionamt, invcurrency, invnotes, cpid, background_tasks)


@router.put("/updateinvestorstatus", tags=["Investor"])
async def updateinvestorstatus(cpid: str, invstatus: str, background_tasks: BackgroundTasks):
    return investorsrv.updateinvestorstatus(cpid, invstatus, background_tasks)


@router.delete("/deleteinvestor", tags=["Investor"])
async def deleteinvestor(invid: str):
    return investorsrv.deleteinvestor(invid)


@router.get('/agreementstatus', tags=['Investor'], response_model=List[Investor], status_code=200)
async def agreementstatus():
    return JSONResponse(status_code=200, content=investorsrv.agreementstatus())
