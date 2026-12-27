
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean
from sqlalchemy.sql import func

from database import Base


class CodingChallenge(Base):
    __tablename__ = "coding_challenges"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(
        String(200),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    difficulty = Column(
        String(30),
        nullable=False,
        default="Easy"
    )

    programming_language = Column(
        String(50),
        nullable=False,
        default="Python"
    )

    input_format = Column(Text, nullable=True)

    output_format = Column(Text, nullable=True)

    sample_input = Column(Text, nullable=True)

    sample_output = Column(Text, nullable=True)

    is_active = Column(
        Boolean,
        default=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
