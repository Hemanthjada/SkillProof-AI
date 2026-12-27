
from pydantic import BaseModel, Field
from typing import Optional


class AssessmentSubmissionCreate(BaseModel):
    challenge_id: int = Field(..., gt=0)

    submitted_code: str = Field(
        ...,
        min_length=1
    )

    programming_language: str = "Python"


class AssessmentSubmissionResponse(BaseModel):
    id: int
    user_id: int
    challenge_id: int
    submitted_code: str
    programming_language: str
    status: str
    score: Optional[int] = None
    feedback: Optional[str] = None

    class Config:
        from_attributes = True
