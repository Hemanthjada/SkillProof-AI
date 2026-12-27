
from pydantic import BaseModel, Field
from typing import Optional


class CandidateSkillCreate(BaseModel):
    skill_name: str = Field(
        ...,
        min_length=2,
        max_length=100
    )

    proficiency_level: str = Field(
        default="Beginner"
    )

    years_of_experience: Optional[int] = Field(
        default=None,
        ge=0,
        le=50
    )


class CandidateSkillResponse(CandidateSkillCreate):
    id: int
    user_id: int

    class Config:
        from_attributes = True
