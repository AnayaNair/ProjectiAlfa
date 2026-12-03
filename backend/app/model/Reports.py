from pydantic import BaseModel

class Reports(BaseModel):
    reportid: str
    reportdesc: str
    label: str
    series: str
    totaldata: str
    label1: str
    series1: str
    totaldata1: str

