
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.sql import func

from database import Base


class AssessmentSubmission(Base):
    __tablename__ = "assessment_submissions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    challenge_id = Column(
        Integer,
        ForeignKey("coding_challenges.id"),
        nullable=False
    )

    submitted_code = Column(
        Text,
        nullable=False
    )

    programming_language = Column(
        String(50),
        nullable=False,
        default="Python"
    )

    status = Column(
        String(30),
        nullable=False,
        default="Pending"
    )

    score = Column(
        Integer,
        nullable=True,
        default=0
    )

    feedback = Column(
        Text,
        nullable=True
    )

    submitted_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
