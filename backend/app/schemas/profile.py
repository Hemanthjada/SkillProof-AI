
from pydantic import BaseModel, Field
from typing import Optional


class CandidateProfileCreate(BaseModel):
    phone: Optional[str] = Field(None, max_length=15)
    location: Optional[str] = Field(None, max_length=150)
    headline: Optional[str] = Field(None, max_length=200)
    bio: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None


class CandidateProfileResponse(CandidateProfileCreate):
    id: int
    user_id: int

    class Config:
        from_attributes = True
