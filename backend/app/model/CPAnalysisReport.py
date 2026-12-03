from pydantic import BaseModel
from typing import Optional

class CPAnalysisReport(BaseModel):
    cpId: str
    issuerId: str
    issName: str
    cpAmount: float
    cpCurrency: str
    cpIssueDate: Optional[str]
    cpMaturityDate: Optional[str]
    cpTenure: Optional[int]
    cpDiscountRate: Optional[float]
    cpIssuancePurpose: Optional[str]
    cpTotalValue: Optional[float]
    cpStatus: Optional[str]
    investorId: Optional[str]
    invName: Optional[str]
    invType: Optional[str]
    invSubscriptionAmt: Optional[float]
    invCurrency: Optional[str]
    invSubDate: Optional[str]
