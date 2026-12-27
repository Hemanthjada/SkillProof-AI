
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from database import SessionLocal
from app.core.config import SECRET_KEY, ALGORITHM
from app.models.user import User

security = HTTPBearer()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        token = credentials.credentials

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            print("TOKEN ERROR: User ID missing")
            raise credentials_exception

        user_id = int(user_id)

    except (JWTError, ValueError) as e:
        print("TOKEN VALIDATION ERROR:", repr(e))
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        print("USER NOT FOUND:", user_id)
        raise credentials_exception

    if not user.is_active:
        print("USER IS INACTIVE:", user_id)
        raise credentials_exception

    return user
