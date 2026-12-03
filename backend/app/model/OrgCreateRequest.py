from pydantic import BaseModel
class OrgCreateRequest(BaseModel):
    orgid: str
    orgname: str
    privatekey: str
    publickey: str