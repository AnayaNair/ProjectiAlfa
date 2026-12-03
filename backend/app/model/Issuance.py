from pydantic import BaseModel

class Issuance(BaseModel):
     issid: str
     issname: str
     issaddress: str
     isscity: str
     issstates: str
     isscountry: str
     isspincode: str
     issphoneno: str
     issemail: str
     isscreditrating: str
     isscreditratingagency: str
     issaccountnumber: str
     issbankname: str
     issifsccode: str
     cpid: str
     cpamount: str
     cpdiscountrate: str
     cpissuedate: str
     cpmaturitydate: str
     cptenure: str
     cpcurrency: str
     cpissuancepurpose: str
     cptotalvalue: str
