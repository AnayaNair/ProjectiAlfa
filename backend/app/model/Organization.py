from pydantic import BaseModel

class Organization(BaseModel):
     orgname: str
     tradingnm: str
     email: str
     address: str
     city: str
     state: str
     country: str
     pincode: str
     phoneno: str
     compwebsite: str
     regno: str
     noofyrsinop: str
     annualrev: str
     coresector: str
     grossvalloandis: str
     grossperfloand: str
     currsizeloan: str
     expfundingamt: str
     status: str
     blockchannelid: str
     orgid: str
     blockorgid: str
