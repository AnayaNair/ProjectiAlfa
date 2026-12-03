from pydantic import BaseModel


class Investor(BaseModel):
    invId: str
    invType: str
    invName: str
    invKycStatus: str
    invAccountNumber: str
    invBankName: str
    invIfscCode: str
    invSubscriptionAmt: str
    invCurrency: str
    invNotes: str