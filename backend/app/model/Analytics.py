from pydantic import BaseModel

class Analytics(BaseModel):
    analyticid: str
    analyticdesc: str
    label: str
    series: str
    totaldata: str
    label1: str
    series1: str
    totaldata1: str

