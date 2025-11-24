from pydantic import BaseModel


class RequestOTP(BaseModel):
    email: str
    client_id: str


class VerifyOTP(BaseModel):
    email: str
    otp: str
    request_id: str
