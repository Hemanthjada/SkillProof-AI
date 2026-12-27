
from pydantic import BaseModel
from typing import Optional


class CodingChallengeCreate(BaseModel):
    title: str
    description: str
    difficulty: str = "Easy"
    programming_language: str = "Python"
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    sample_input: Optional[str] = None
    sample_output: Optional[str] = None


class CodingChallengeResponse(CodingChallengeCreate):
    id: int
    is_active: bool

    class Config:
        from_attributes = True
