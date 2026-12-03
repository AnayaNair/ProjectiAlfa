from fastapi import APIRouter, FastAPI, UploadFile, File, Form
from typing import List, Optional
from fastapi.responses import JSONResponse
from app.model.Network import Network
from app.model.OrgCreateRequest import OrgCreateRequest
from app.services import networksrv

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/network",
    tags=["Network"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/createfabricnetwork', tags=['Network'], response_model=List[Network], status_code=200)
async def createfabricnetwork():
    return JSONResponse(status_code=200, content=networksrv.createfabricnetwork())


@router.get('/createchannel', tags=['Network'], response_model=List[Network], status_code=200)
async def createchannel():
    return JSONResponse(status_code=200, content=networksrv.createchannel())


@router.get('/createorgchannel', tags=['Network'], response_model=List[Network], status_code=200)
async def createorgchannel(channel: str):
    return JSONResponse(status_code=200, content=networksrv.createorgchannel(channel))


@router.get('/getchannelid', tags=['Network'], response_model=List[Network], status_code=200)
async def getchannelid(channel: str):
    return JSONResponse(status_code=200, content=networksrv.getchannelid(channel))


@router.get('/createcontract', tags=['Network'], response_model=List[Network], status_code=200)
async def createcontract(channel: str):
    return JSONResponse(status_code=200, content=networksrv.createcontract(channel))


@router.get('/createcrudasset', tags=['Network'], response_model=List[Network], status_code=200)
async def createcrudasset():
    return JSONResponse(status_code=200, content=networksrv.createcrudasset())


@router.put("/crasset", tags=["Network"])
async def crasset(assetid: str, partya: str, partyb: str, amtvalue: str, startdate: str, enddate: str, constatus: str,
                  channelname: str):
    return networksrv.crasset(assetid, partya, partyb, amtvalue, startdate, enddate, constatus, channelname)


@router.put("/cpcreupdasset", tags=["Network"])
async def cpcreupdasset(assetid: str, issid: str, issname: str, cpid: str, invid: str, invname: str, issdate: str,
                        matdate: str, cpstatus: str, reddate: str, curr: str, disrate: str, cpamt: str,
                        subamt: str, redamt: str, penalty: str, finamt: str, transamt: str, transcpid: str,
                        redtype: str, pdfhash: str, channel: str, mode: str):
    try:
      network = networksrv.cpcreupdasset(assetid, issid, issname, cpid, invid, invname, issdate, matdate, cpstatus, reddate,
                                    curr, disrate,
                                    cpamt, subamt, redamt, penalty, finamt, transamt, transcpid, redtype, pdfhash, channel, mode)
      return JSONResponse(content=network, status_code=200)
    except Exception as e:
        return JSONResponse(content=[{"lineno": 0, "desc": str(e)}], status_code=500)

@router.put("/newtransfercp", tags=["Network"])
async def newtransfercp(cpid: str):
    return networksrv.newtransfercp(cpid)

@router.put("/cruasset", tags=["Network"])
async def cruasset(assetid: str, issid: str, issname: str, cpid: str, invid: str, invname: str, issdate: str,
                   matdate: str, cpstatus: str, reddate: str, curr: str, disrate: str, cpamt: str,
                   subamt: str, redamt: str, penalty: str, finamt: str, transamt: str, transcpid: str,
                   redtype: str, channel: str, mode: str):
    return networksrv.cruasset(assetid, issid, issname, cpid, invid, invname, issdate, matdate, cpstatus, reddate, curr,
                               disrate, cpamt, subamt, redamt, penalty, finamt, transamt, transcpid, redtype, channel,
                               mode)


@router.get('/assetinfo', tags=['Network'], response_model=List[Network], status_code=200)
async def assetinfo(channel: str, cpid: str):
    return JSONResponse(status_code=200, content=networksrv.assetinfo(channel, cpid))


@router.get('/getallasset', tags=['Network'], response_model=List[Network], status_code=200)
async def getallasset(channel: str):
    return JSONResponse(status_code=200, content=networksrv.getallasset(channel))


@router.get('/createasset', tags=['Network'], response_model=List[Network], status_code=200)
async def createasset():
    return JSONResponse(status_code=200, content=networksrv.createasset())


@router.get('/initasset', tags=['Network'], response_model=List[Network], status_code=200)
async def initasset(channel: str):
    return JSONResponse(status_code=200, content=networksrv.initasset(channel))


@router.get('/addorg', tags=['Network'], response_model=List[Network], status_code=200)
async def addorg():
    return JSONResponse(status_code=200, content=networksrv.addorg())


@router.get('/info', tags=['Network'], response_model=List[Network], status_code=200)
async def info():
    return JSONResponse(status_code=200, content=networksrv.info())


@router.get('/submit_agreement', tags=['Network'], response_model=List[Network], status_code=200)
async def submit_agreement(agreement_id: str, pdf_bytes: bytes, signer: str):
    return JSONResponse(status_code=200, content=networksrv.submit_agreement(agreement_id, pdf_bytes, signer))


# @router.post('/save_pdf', tags=['Network'])
# async def save_pdf(file: UploadFile = File(...), pdfHash: str = Form(...),
#                    cpid: str = Form(...)):
#     result = await networksrv.save_pdf(file, pdfHash, cpid)  # Pass the actual file object
#     return JSONResponse(status_code=200, content=result)


@router.put('/signagreement', tags=['Network'])
async def signagreement(cpid: str, action: str, issuerid: str, invid: str, pdfhash: str, signer: str, signature: str):
    return JSONResponse(status_code=200, content=networksrv.signagreement(cpid, action, issuerid, invid, pdfhash, signer, signature))


# @router.put('/createorg', tags=['Network'])
# async def createorg(orgid: str, orgname: str, privatekey: str, publickey: str):
#     return JSONResponse(status_code=200, content=networksrv.createorg(orgid, orgname, privatekey, publickey))


@router.post('/createorg', tags=['Network'])
async def createorg(request: OrgCreateRequest):
    return JSONResponse(
        status_code=200,
        content=networksrv.createorg(
            request.orgid,
            request.orgname,
            request.privatekey,
            request.publickey
        )
    )