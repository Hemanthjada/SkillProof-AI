
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.skill import CandidateSkill
from app.schemas.skill import (
    CandidateSkillCreate,
    CandidateSkillResponse
)

router = APIRouter(
    prefix="/api/skills",
    tags=["Candidate Skills"]
)


# Add a new skill
@router.post(
    "/",
    response_model=CandidateSkillResponse,
    status_code=status.HTTP_201_CREATED
)
def create_skill(
    skill_data: CandidateSkillCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_skill = CandidateSkill(
        user_id=current_user.id,
        **skill_data.model_dump()
    )

    db.add(new_skill)
    db.commit()
    db.refresh(new_skill)

    return new_skill


# View all skills
@router.get(
    "/",
    response_model=list[CandidateSkillResponse]
)
def get_my_skills(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skills = db.query(CandidateSkill).filter(
        CandidateSkill.user_id == current_user.id
    ).all()

    return skills


# Update a skill
@router.put(
    "/{skill_id}",
    response_model=CandidateSkillResponse
)
def update_skill(
    skill_id: int,
    skill_data: CandidateSkillCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skill = db.query(CandidateSkill).filter(
        CandidateSkill.id == skill_id,
        CandidateSkill.user_id == current_user.id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Skill not found"
        )

    for field, value in skill_data.model_dump().items():
        setattr(skill, field, value)

    db.commit()
    db.refresh(skill)

    return skill


# Delete a skill
@router.delete("/{skill_id}")
def delete_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skill = db.query(CandidateSkill).filter(
        CandidateSkill.id == skill_id,
        CandidateSkill.user_id == current_user.id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Skill not found"
        )

    db.delete(skill)
    db.commit()

    return {
        "message": "Skill deleted successfully"
    }
