
from sqlalchemy import Column, Integer, Text, ForeignKey, Boolean
from database import Base


class ChallengeTestCase(Base):
    __tablename__ = "challenge_test_cases"

    id = Column(Integer, primary_key=True, index=True)

    challenge_id = Column(
        Integer,
        ForeignKey("coding_challenges.id"),
        nullable=False
    )

    input_data = Column(Text, nullable=False)

    expected_output = Column(Text, nullable=False)

    is_sample = Column(Boolean, default=False)

    is_active = Column(Boolean, default=True)
