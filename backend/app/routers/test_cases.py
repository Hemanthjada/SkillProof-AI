
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.challenge import CodingChallenge
from app.models.test_case import ChallengeTestCase
from app.schemas.test_case import TestCaseCreate, TestCaseResponse

router = APIRouter(
    prefix="/api/test-cases",
    tags=["Challenge Test Cases"]
)


# Create a test case (Admin only)
@router.post(
    "/",
    response_model=TestCaseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_test_case(
    test_data: TestCaseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can create test cases"
        )

    challenge = db.query(CodingChallenge).filter(
        CodingChallenge.id == test_data.challenge_id
    ).first()

    if not challenge:
        raise HTTPException(
            status_code=404,
            detail="Coding challenge not found"
        )

    new_test_case = ChallengeTestCase(
        **test_data.model_dump()
    )

    db.add(new_test_case)
    db.commit()
    db.refresh(new_test_case)

    return new_test_case


# View test cases (Admin only)
@router.get(
    "/challenge/{challenge_id}",
    response_model=list[TestCaseResponse]
)
def get_test_cases(
    challenge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can view test case details"
        )

    return db.query(ChallengeTestCase).filter(
        ChallengeTestCase.challenge_id == challenge_id,
        ChallengeTestCase.is_active == True
    ).all()
