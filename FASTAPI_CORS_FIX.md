# FastAPI CORS Configuration Fix for MedVault

This guide will help you fix the CORS issues in your FastAPI backend for MedVault and ensure all endpoints work correctly with the frontend.

## 🚨 Current Issue

Your CORS configuration has formatting issues that prevent it from working properly:

```python
# ❌ INCORRECT - This won't work
CORS_ORIGINS=["http://localhost:3000","http://localhost:8000", "http://localhost:3000"]
```

## ✅ Quick Fix for Backend

### 1. Update your `.env` file:

```env
# ===========================================
# MEDVAULT ENVIRONMENT CONFIGURATION
# ===========================================

# ---------------------------
# Environment Settings
# ---------------------------
ENVIRONMENT=development
DEBUG=true
API_VERSION=v1
APP_NAME=MedVault
BACKEND_BASE_URL=http://localhost:8000
FRONTEND_BASE_URL=http://localhost:3000
# Fix: Remove quotes and brackets from CORS_ORIGINS
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:8000
RATE_LIMIT=1000
LOG_LEVEL=INFO

# ---------------------------
# Database Configuration
# ---------------------------
DATABASE_URL=mysql+aiomysql://root:12345678@localhost:3306/medvault_db
DB_USER=root
DB_PASSWORD=12345678
DB_HOST=localhost
DB_PORT=3306
DB_NAME=medvault_db

# ---------------------------
# JWT & Security Configuration
# ---------------------------
SECRET_KEY=secretmedvault
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_MINUTES=43200
PASSWORD_MIN_LENGTH=8

# ... rest of your configuration
```

### 2. Update your CORS middleware in `main.py`:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

app = FastAPI(title=settings.APP_NAME, version=settings.API_VERSION)

# ✅ CORRECT CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,  # Use the property from settings
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)
```

### 3. Required Request Headers

The frontend sends these headers with every request:
- `app_type`: "web" (or "ios", "android")
- `build_number`: "1"
- `Authorization`: "Bearer <token>" (for authenticated requests)

Make sure your backend accepts these headers:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=[
        "*",
        "app_type",
        "build_number", 
        "Authorization",
        "Content-Type",
        "Accept"
    ],
)
```

## 🔧 Required API Endpoints

The frontend expects these exact endpoints to be available:

### Authentication Endpoints

```python
# Required endpoints that the frontend calls:

@app.post("/auth/register")
async def register_user(user_data: UserRegistration):
    """
    Register new user with email and phone
    Expected payload: {"email": "user@example.com", "phone": "+1234567890", "password": "password123"}
    Expected response: {"success": true, "message": "Registration successful"}
    """
    pass

@app.post("/auth/login") 
async def login_user(credentials: UserLogin):
    """
    Login user with email and password
    Expected payload: {"email": "user@example.com", "password": "password123"}
    Expected response: {
        "success": true,
        "data": {
            "access_token": "jwt_token_here",
            "refresh_token": "refresh_token_here", 
            "user": {"id": 1, "email": "user@example.com", "first_name": "John"}
        }
    }
    """
    pass

@app.post("/auth/request-otp")
async def request_otp(otp_request: OTPRequest):
    """
    Request OTP for verification/password reset
    Expected payload: {"email": "user@example.com", "purpose": "verification"}
    Expected response: {"success": true, "message": "OTP sent successfully"}
    """
    pass

@app.post("/auth/verify-otp")
async def verify_otp(otp_data: OTPVerification):
    """
    Verify OTP code
    Expected payload: {"email": "user@example.com", "otp_code": "123456", "purpose": "verification"}
    Expected response: {
        "success": true,
        "data": {
            "access_token": "jwt_token_here",
            "refresh_token": "refresh_token_here",
            "user": {"id": 1, "email": "user@example.com"}
        }
    }
    """
    pass

@app.get("/auth/me")
async def get_current_user():
    """
    Get current authenticated user info
    Requires: Authorization header with Bearer token
    Expected response: {"success": true, "data": {"id": 1, "email": "user@example.com"}}
    """
    pass

@app.post("/auth/logout")
async def logout_user():
    """
    Logout current user
    Expected response: {"success": true, "message": "Logged out successfully"}
    """
    pass

@app.post("/auth/refresh")
async def refresh_token(refresh_data: RefreshToken):
    """
    Refresh access token
    Expected payload: {"refresh_token": "refresh_token_here"}
    Expected response: {
        "success": true,
        "data": {
            "access_token": "new_jwt_token_here",
            "refresh_token": "new_refresh_token_here"
        }
    }
    """
    pass
```

### User Management Endpoints

```python
@app.get("/user/profile")
async def get_user_profile():
    """Get user profile information"""
    pass

@app.put("/user/profile") 
async def update_user_profile(profile_data: UserProfile):
    """Update user profile"""
    pass

@app.put("/user/health")
async def update_health_info(health_data: HealthInfo):
    """Update user health information"""
    pass

@app.put("/user/password")
async def change_password(password_data: PasswordChange):
    """Change user password"""
    pass
```

### Master Data Endpoints

```python
@app.get("/master-data")
async def get_all_master_data():
    """
    Get all master data for dropdowns/forms
    Expected response: {
        "success": true,
        "data": {
            "genders": [{"id": 1, "name": "Male"}, {"id": 2, "name": "Female"}],
            "blood_types": [{"id": 1, "name": "A+"}, {"id": 2, "name": "B+"}],
            "exercise_levels": [...],
            "smoking_statuses": [...],
            "alcohol_consumptions": [...],
            "countries": [...],
            "states": [...],
            "cities": [...]
        }
    }
    """
    pass

@app.get("/master-data/{data_type}")
async def get_master_data_by_type(data_type: str):
    """Get specific master data type"""
    pass
```

### Health Check Endpoint

```python
@app.get("/health")
async def health_check():
    """
    Health check endpoint - frontend calls this to verify backend is running
    Expected response: {
        "success": true,
        "message": "MedVault API is running",
        "timestamp": "2023-12-07T10:30:00Z",
        "environment": "development"
    }
    """
    return {
        "success": True,
        "message": "MedVault API is running",
        "timestamp": datetime.utcnow().isoformat(),
        "environment": settings.ENVIRONMENT
    }
```

## 🚀 Testing the Fix

### 1. Test CORS Headers

```bash
curl -H "Origin: http://localhost:3000" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: app_type,build_number,Authorization,Content-Type" \
     -X OPTIONS \
     http://localhost:8000/auth/register
```

Expected response headers:
```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Headers: *
Access-Control-Allow-Credentials: true
```

### 2. Test Health Endpoint

```bash
curl -H "app_type: web" -H "build_number: 1" http://localhost:8000/health
```

Expected response:
```json
{
    "success": true,
    "message": "MedVault API is running", 
    "timestamp": "2023-12-07T10:30:00Z",
    "environment": "development"
}
```

### 3. Test Registration Flow

```bash
# 1. Register user
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -H "app_type: web" \
  -H "build_number: 1" \
  -d '{"email": "test@example.com", "phone": "+1234567890", "password": "password123"}'

# 2. Request OTP  
curl -X POST http://localhost:8000/auth/request-otp \
  -H "Content-Type: application/json" \
  -H "app_type: web" \
  -H "build_number: 1" \
  -d '{"email": "test@example.com", "purpose": "verification"}'

# 3. Verify OTP
curl -X POST http://localhost:8000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -H "app_type: web" \
  -H "build_number: 1" \
  -d '{"email": "test@example.com", "otp_code": "123456", "purpose": "verification"}'
```

## 🔄 Frontend Setup

### 1. Environment Variables

Create `.env` file in your frontend project:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_TYPE=web
VITE_BUILD_NUMBER=1
```

### 2. Start Development Servers

```bash
# Backend (FastAPI)
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Frontend (React)
npm run dev
```

## ✅ Success Indicators

You'll know it's working when:

- ✅ No CORS errors in browser console
- ✅ Registration flow completes successfully  
- ✅ Login returns JWT tokens
- ✅ Master data loads automatically after login
- ✅ All API requests include `app_type` and `build_number` headers
- ✅ Dashboard loads user data and master data
- ✅ Network tab shows 200 status codes for API calls

## 🐛 Common Issues & Solutions

### Issue 1: "Access to fetch blocked by CORS policy"
**Solution:** Check CORS configuration and restart FastAPI server completely.

### Issue 2: "Network Error" in browser console  
**Solution:** Ensure FastAPI server is running on port 8000 and health endpoint returns success.

### Issue 3: "401 Unauthorized" on protected routes
**Solution:** Check JWT token generation and Authorization header format.

### Issue 4: Master data not loading
**Solution:** Verify `/master-data` endpoint returns data in correct format and user is authenticated.

## 📞 Need Help?

If you're still having issues:

1. **Check FastAPI logs** for any errors during startup
2. **Verify database connection** - ensure MySQL is running and accessible
3. **Test endpoints individually** using the curl commands above
4. **Check browser dev tools** Network tab for actual request/response data

The frontend is now fully configured to work with your FastAPI backend once CORS is fixed and the required endpoints are implemented!