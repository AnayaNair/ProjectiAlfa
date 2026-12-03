from pydantic import BaseModel

class Errorrecord(BaseModel):
    errorId: str
    errordesc: str
    errorpage: str
    username: str
    createdate: str
