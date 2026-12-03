from fastapi import APIRouter, FastAPI
from fastapi.responses import JSONResponse
from app.model.Analytics import Analytics
from app.services import emailsrv
from typing import List

# APIRouter creates path operations for user module
router = APIRouter(
    prefix="/email",
    tags=["Email"],
    responses={404: {"description": "Not found"}},
)
app = FastAPI()





# @router.get('/send_system_email', tags=['Email'], response_model=List[Analytics], status_code=200)
# async def send_system_email(recipient_email: str,
#     event: str,
#     user_name: str = "",
#     org_name: str = "",
#     cpid: str = "",
#     newcpid: str = "",
#     redemption_type: str = "",
#     cpstatus: str = "",
#     reason: str = ""):
#     return JSONResponse(status_code=200, content=emailsrv.send_system_email(recipient_email, event, user_name, org_name, cpid,
#     newcpid, redemption_type, cpstatus, reason))




@router.get('/send_system_email', tags=['Email'], response_model=List[Analytics], status_code=200)
async def send_system_email(
        recipient_email: str,
        event: str,
        user_name: str = "",
        org_name: str = "",
        cpid: str = "",
        newcpid: str = "",
        redemption_type: str = "",
        cpstatus: str = "",
        reason: str = ""):
    return JSONResponse(status_code=200, content=emailsrv.send_system_email(recipient_email, event, user_name, org_name, cpid,
    newcpid, redemption_type, cpstatus, reason))
