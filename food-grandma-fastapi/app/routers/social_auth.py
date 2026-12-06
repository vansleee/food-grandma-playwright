import secrets

from fastapi import APIRouter, Depends, Form, HTTPException
from sqlmodel import Session, select

from app.auth import get_customer_from_query_token, hash_password, issue_access_token, verify_password
from app.database import get_session
from app.demo_security import demo_enabled, public_demo
from app.models import Customer, User

router = APIRouter()


@router.post("/api/social/token/")
def convert_token(
    username: str = Form(...),
    password: str = Form(...),
    session: Session = Depends(get_session),
):
    """Simplified stand-in for django-oauth-toolkit's password grant.

    Django's own test suite never actually exercises the real OAuth2 handshake
    either (its make_access_token fixture creates AccessToken rows directly) —
    so this issues a token the same way, just reachable over HTTP too.
    """
    user = session.exec(select(User).where(User.username == username)).first()
    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=400, detail="invalid username or password")

    token = issue_access_token(session, user)
    return {"access_token": token, "token_type": "Bearer", "scope": "read write"}


@router.post("/api/social/customer-session")
def customer_session(access_token: str = Form(""), session: Session = Depends(get_session)):
    if not (public_demo() or demo_enabled()):
        # Local chapter exercises can seed their fixed customer through the test API.
        return {"access_token": "e2e-customer-token"}

    if access_token and access_token != "e2e-customer-token":
        try:
            get_customer_from_query_token(access_token, session)
        except LookupError:
            pass  # A data reset or token expiry starts a new demo visit.
        else:
            return {"access_token": access_token}

    user = User(
        username=f"reader-{secrets.token_hex(16)}",
        first_name="體驗顧客",
        password_hash=hash_password(secrets.token_urlsafe(32)),
    )
    session.add(user)
    session.flush()
    session.add(Customer(user_id=user.id))
    return {"access_token": issue_access_token(session, user)}
