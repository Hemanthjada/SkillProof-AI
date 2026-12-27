
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.challenge import CodingChallenge
from app.schemas.challenge import (
    CodingChallengeCreate,
    CodingChallengeResponse
)

router = APIRouter(
    prefix="/api/challenges",
    tags=["Coding Challenges"]
)


# Create a coding challenge
@router.post(
    "/",
    response_model=CodingChallengeResponse,
    status_code=status.HTTP_201_CREATED
)
def create_challenge(
    challenge_data: CodingChallengeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can create challenges"
        )

    new_challenge = CodingChallenge(
        **challenge_data.model_dump()
    )

    db.add(new_challenge)
    db.commit()
    db.refresh(new_challenge)

    return new_challenge


# Get all active coding challenges
@router.get(
    "/",
    response_model=list[CodingChallengeResponse]
)
def get_challenges(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(CodingChallenge).filter(
        CodingChallenge.is_active == True
    ).all()


# Get a challenge by ID
@router.get(
    "/{challenge_id}",
    response_model=CodingChallengeResponse
)
def get_challenge(
    challenge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    challenge = db.query(CodingChallenge).filter(
        CodingChallenge.id == challenge_id,
        CodingChallenge.is_active == True
    ).first()

    if not challenge:
        raise HTTPException(
            status_code=404,
            detail="Challenge not found"
        )

    return challenge


# Update a challenge
@router.put(
    "/{challenge_id}",
    response_model=CodingChallengeResponse
)
def update_challenge(
    challenge_id: int,
    challenge_data: CodingChallengeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can update challenges"
        )

    challenge = db.query(CodingChallenge).filter(
        CodingChallenge.id == challenge_id
    ).first()

    if not challenge:
        raise HTTPException(
            status_code=404,
            detail="Challenge not found"
        )

    for field, value in challenge_data.model_dump().items():
        setattr(challenge, field, value)

    db.commit()
    db.refresh(challenge)

    return challenge


# Delete a challenge
@router.delete("/{challenge_id}")
def delete_challenge(
    challenge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can delete challenges"
        )

    challenge = db.query(CodingChallenge).filter(
        CodingChallenge.id == challenge_id
    ).first()

    if not challenge:
        raise HTTPException(
            status_code=404,
            detail="Challenge not found"
        )

    db.delete(challenge)
    db.commit()

    return {
        "message": "Challenge deleted successfully"
    }
