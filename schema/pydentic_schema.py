import re

from pydantic import BaseModel, EmailStr, field_validator


class ContactPayload(BaseModel):
    name: str
    company: str = ""
    email: EmailStr
    phone: str = ""
    subject: str = "Other"
    message: str


@field_validator("name")
@classmethod
def validate_name(cls, v: str) -> str:
    v = v.strip()
    if not re.match(r"^[a-zA-ZÀ-ÿ\s'-]{2,60}$", v):
        raise ValueError("Invalid name format.")
    return v


@field_validator("company")
@classmethod
def validate_company(cls, v: str) -> str:
    v = v.strip()
    if v and not re.match(r"^[a-zA-Z0-9\s#@&:()~^º.-]{1,80}$", v):
        raise ValueError("Invalid characters in company name.")
    return v


@field_validator("message")
@classmethod
def validate_message(cls, v: str) -> str:
    v = re.sub(r"[<>]", "", v).strip()
    if len(v) < 10 or len(v) > 3000:
        raise ValueError("Message must be between 10 and 3000 characters.")
    return v
