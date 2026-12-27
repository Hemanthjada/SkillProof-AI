
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.challenge import CodingChallenge
from app.models.submission import AssessmentSubmission
from app.models.test_case import ChallengeTestCase

from app.schemas.submission import (
    AssessmentSubmissionCreate,
    AssessmentSubmissionResponse
)

from app.services.evaluator import (
    evaluate_code,
    evaluate_code_detailed
)
from app.services.ai_feedback import generate_ai_feedback


router = APIRouter(
    prefix="/api/submissions",
    tags=["Assessment Submissions"]
)


def get_active_challenge_and_tests(challenge_id, db):
    challenge = db.query(CodingChallenge).filter(
        CodingChallenge.id == challenge_id,
        CodingChallenge.is_active == True
    ).first()

    if not challenge:
        raise HTTPException(
            status_code=404,
            detail="Coding challenge not found"
        )

    test_cases = db.query(ChallengeTestCase).filter(
        ChallengeTestCase.challenge_id == challenge.id,
        ChallengeTestCase.is_active == True
    ).order_by(
        ChallengeTestCase.id.asc()
    ).all()

    return challenge, test_cases


# Run code without saving a submission
@router.post("/run")
def run_code(
    submission_data: AssessmentSubmissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    challenge, test_cases = get_active_challenge_and_tests(
        submission_data.challenge_id,
        db
    )

    evaluation = evaluate_code_detailed(
        submitted_code=submission_data.submitted_code,
        programming_language=submission_data.programming_language,
        test_cases=test_cases
    )

    return {
        "challenge_id": challenge.id,
        "status": evaluation["status"],
        "score": evaluation["score"],
        "passed": evaluation["passed"],
        "total": evaluation["total"],
        "feedback": evaluation["feedback"],
        "test_results": evaluation["test_results"]
    }


# Submit and evaluate coding solution
@router.post(
    "/",
    response_model=AssessmentSubmissionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_submission(
    submission_data: AssessmentSubmissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    challenge, test_cases = get_active_challenge_and_tests(
        submission_data.challenge_id,
        db
    )

    evaluation = evaluate_code(
        submitted_code=submission_data.submitted_code,
        programming_language=submission_data.programming_language,
        test_cases=test_cases
    )

    ai_feedback = generate_ai_feedback(
        submitted_code=submission_data.submitted_code,
        challenge_title=challenge.title,
        score=evaluation["score"]
    )

    evaluation["feedback"] += (
        "\n\nCode Quality: " + ai_feedback["code_quality"]
        + "\nComplexity: " + ai_feedback["complexity"]
        + "\nSuggestions: " + ai_feedback["suggestions"]
    )

    new_submission = AssessmentSubmission(
        user_id=current_user.id,
        challenge_id=submission_data.challenge_id,
        submitted_code=submission_data.submitted_code,
        programming_language=submission_data.programming_language,
        status=evaluation["status"],
        score=evaluation["score"],
        feedback=evaluation["feedback"]
    )

    db.add(new_submission)
    db.commit()
    db.refresh(new_submission)

    return new_submission


# Candidate: View own submissions
@router.get(
    "/",
    response_model=list[AssessmentSubmissionResponse]
)
def get_my_submissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(AssessmentSubmission).filter(
        AssessmentSubmission.user_id == current_user.id
    ).all()


# Admin: View all submissions
@router.get("/admin/all")
def get_all_submissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    return db.query(AssessmentSubmission).order_by(
        AssessmentSubmission.id.desc()
    ).all()


# Admin: View a specific submission
@router.get("/admin/{submission_id}")
def get_any_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    submission = db.query(AssessmentSubmission).filter(
        AssessmentSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Submission not found"
        )

    return submission


# Candidate: View one of their own submissions
@router.get("/{submission_id}")
def get_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    submission = db.query(AssessmentSubmission).filter(
        AssessmentSubmission.id == submission_id,
        AssessmentSubmission.user_id == current_user.id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Submission not found"
        )

    return submission
