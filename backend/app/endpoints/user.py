from fastapi import APIRouter, FastAPI, Depends
from typing import List, Optional
from fastapi.responses import JSONResponse
from fastapi import BackgroundTasks
from app.model.Verify2FARequest import Verify2FARequest
from app.model.EmailRequest import EmailRequest
from app.model.User import User
from app.services import usersrv
# from app.utils.loggingsrv import LoggingService
# from app.utils.logging import logger

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/user",
    tags=["User"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()


@router.get('/getuser', tags=['User'], response_model=List[User], status_code=200)
async def getuser(useremail: str, userpassword: str):
    # log = LoggingService(logger)
    # log.info("Test endpoint hit")
    return JSONResponse(status_code=200, content=usersrv.getuser(useremail, userpassword))


@router.get('/getuserid', tags=['User'], response_model=List[User], status_code=200)
async def getuserid():
    return JSONResponse(status_code=200, content=usersrv.getuserid())

@router.get('/getuserdetails', tags=['User'], response_model=List[User], status_code=200)
async def getuserdetails(userid: str):
    return JSONResponse(status_code=200, content=usersrv.getuserdetails(userid))

@router.put("/createuser", tags=["User"])
async def createuser(userid: str, usertype: str, useremail: str, userpassword: str,
                     userrole: str, userstatus: str, userorgid: str, userfirstname: str, userlastname: str, background_tasks: BackgroundTasks):
    return usersrv.createuser(userid, usertype, useremail, userpassword, userrole, userstatus, userorgid, userfirstname, userlastname, background_tasks)

@router.put("/updateuser", tags=["User"])
async def updateuser(userid: str, usertype: str, useremail: str, userpassword: str, userrole: str, userstatus: str,
                     orgid: str, userfirstname: str, userlastname: str, background_tasks: BackgroundTasks):
    return usersrv.updateuser(userid, usertype, useremail, userpassword, userrole, userstatus, orgid, userfirstname, userlastname, background_tasks)

@router.put("/updatepassword", tags=["User"])
async def updatepassword(useremail: str, userpassword: str, background_tasks: BackgroundTasks):
    return usersrv.updatepassword(useremail, userpassword, background_tasks)


@router.get('/listuser', tags=['User'], response_model=List[User], status_code=200)
async def listuser():
    return JSONResponse(status_code=200, content=usersrv.listuser())


@router.post('/send_reset_mail', tags=['User'])
async def send_reset_mail(request: EmailRequest):
    return JSONResponse(status_code=200, content=usersrv.send_reset_mail(request))

@router.post("/verify_2fa", tags=["User"])
async def verify_2fa(req: Verify2FARequest):
    # Now req.useremail and req.token come from JSON body
    result = usersrv.verify_2fa(req.useremail, req.token)
    return JSONResponse(status_code=200, content=result)
