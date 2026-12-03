from pydantic import BaseModel

class User(BaseModel):
    userid: str
    usertype: str
    username: str
    usercompname: str
    useremail: str
    userpassword: str
    userrole: str

