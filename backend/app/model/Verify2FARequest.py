from pydantic import BaseModel

class Verify2FARequest(BaseModel):
    useremail: str
    token: str