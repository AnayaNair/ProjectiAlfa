from pydantic import BaseModel

class Network(BaseModel):
    lineno: str
    desc: str
