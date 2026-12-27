
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import test_connection, Base, engine

# Database models
from app.models.user import User
from app.models.profile import CandidateProfile
from app.models.skill import CandidateSkill
from app.models.challenge import CodingChallenge
from app.models.submission import AssessmentSubmission
from app.models.test_case import ChallengeTestCase

# API routers
from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.profiles import router as profiles_router
from app.routers.skills import router as skills_router
from app.routers.challenges import router as challenges_router
from app.routers.submissions import router as submissions_router
from app.routers.test_cases import router as test_cases_router


# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI
app = FastAPI(
    title="SkillProof-AI",
    description="AI-Powered Practical Skill Verification Platform",
    version="1.0.0"
)


# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://skill-proof-ai-zeta.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(profiles_router)
app.include_router(skills_router)
app.include_router(challenges_router)
app.include_router(submissions_router)
app.include_router(test_cases_router)


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to SkillProof-AI",
        "status": "Backend running successfully"
    }


# Health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "SkillProof-AI"
    }


# Database health check
@app.get("/db-health")
def database_health():
    try:
        test_connection()

        return {
            "status": "connected",
            "database": "skillproof_db"
        }

    except Exception:
        return {
            "status": "error",
            "detail": "Database connection failed"
        }
