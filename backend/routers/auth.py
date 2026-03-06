from fastapi import APIRouter, HTTPException
from database import supabase
from models import RegisterRequest, LoginRequest, TokenResponse
from auth import hash_password, verify_password, create_token

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=TokenResponse)
def register(body: RegisterRequest):
    # Check if email already exists
    existing = supabase.table("users").select("id").eq("email", body.email).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Email already registered")

    if body.role not in ("hr", "candidate"):
        raise HTTPException(status_code=400, detail="Role must be 'hr' or 'candidate'")

    # Insert new user
    result = supabase.table("users").insert({
        "email": body.email,
        "password_hash": hash_password(body.password),
        "role": body.role,
        "full_name": body.full_name,
    }).execute()

    user = result.data[0]
    token = create_token(user["id"], user["role"])

    return TokenResponse(
        access_token=token,
        role=user["role"],
        user_id=user["id"],
        full_name=user["full_name"],
    )


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest):
    result = supabase.table("users").select("*").eq("email", body.email).execute()

    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user = result.data[0]

    if not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_token(user["id"], user["role"])

    return TokenResponse(
        access_token=token,
        role=user["role"],
        user_id=user["id"],
        full_name=user["full_name"],
    )