from pydantic import BaseModel


class Redemption(BaseModel):
    redid: int
    cpid: int
    redamount: str
    reddate: str
    redstatus: str
    redinvpayconf: str