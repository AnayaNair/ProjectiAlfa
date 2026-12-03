from pydantic import BaseModel


class SignAgreementRequest(BaseModel):
    cpid: str
    action: str
    issuerid: str
    invid: str
    pdfhash: str
    signer: str
    signature: str