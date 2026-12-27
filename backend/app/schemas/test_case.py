
from pydantic import BaseModel, Field


class TestCaseCreate(BaseModel):
    challenge_id: int = Field(..., gt=0)
    input_data: str
    expected_output: str
    is_sample: bool = False


class TestCaseResponse(BaseModel):
    id: int
    challenge_id: int
    input_data: str
    expected_output: str
    is_sample: bool
    is_active: bool

    class Config:
        from_attributes = True
