# Backend Development Plan
**Project:** Glowing Kraken Sprint - Fleet Management System  
**Generated:** 2025-11-14  
**Backend:** FastAPI (Python 3.13, async)  
**Database:** MongoDB Atlas (Motor + Pydantic v2)  
**Frontend:** React + TypeScript (already built with dummy data)

---

## 1️⃣ Executive Summary

### What Will Be Built
A FastAPI backend that powers a Turo fleet management system for 15-20 rental vehicles, enabling vehicle tracking, maintenance scheduling, earnings monitoring, and ROI calculations.

### Why
The frontend is complete with dummy localStorage data. This backend will replace localStorage with MongoDB Atlas, providing persistent storage, data validation, and scalable architecture for fleet management operations.

### Constraints
- **Runtime:** Python 3.13 with async/await
- **Framework:** FastAPI with Motor (async MongoDB driver)
- **Database:** MongoDB Atlas only (no local instance)
- **Models:** Pydantic v2 for validation
- **No Docker:** Direct Python execution
- **Testing:** Manual via frontend UI after each task
- **Git:** Single branch `main` only
- **API Base:** `/api/v1/*`
- **Background Tasks:** Synchronous by default; `BackgroundTasks` only if strictly necessary

### Sprint Structure
- **S0:** Environment setup + MongoDB Atlas connection + frontend integration
- **S1:** Basic auth (signup/login/logout) with JWT
- **S2:** Vehicle management (CRUD + archive/restore)
- **S3:** Maintenance tracking (CRUD + alerts generation)
- **S4:** Earnings tracking (create + view only)
- **S5:** ROI calculations + fleet reports

---

## 2️⃣ In-Scope & Success Criteria

### In-Scope Features
- User authentication (JWT-based signup/login/logout)
- Vehicle CRUD operations (create, read, update, delete, archive, restore)
- Maintenance event CRUD (create, read, update, delete)
- Maintenance alerts generation (system-calculated based on mileage)
- Earnings tracking (create, read - no edit/delete per PRD)
- ROI calculations (system-calculated from vehicle/maintenance/earnings data)
- Fleet-wide reports and analytics
- Bulk mileage updates
- Data export functionality
- Search and filtering across all entities

### Success Criteria
- All frontend features functional end-to-end with real backend data
- All task-level manual tests pass via UI
- Each sprint's code pushed to `main` after verification
- MongoDB Atlas connection stable and performant
- JWT authentication protects all vehicle/maintenance/earnings endpoints
- ROI calculations match frontend logic exactly
- Maintenance alerts auto-generate based on mileage thresholds

---

## 3️⃣ API Design

### Base Path
`/api/v1`

### Error Envelope
```json
{ "error": "Human-readable error message" }
```

### Authentication
- JWT tokens in `Authorization: Bearer <token>` header
- Protected routes return 401 if token missing/invalid

---

### Endpoints

#### Health Check
**GET /healthz**
- Purpose: Verify backend + MongoDB Atlas connection
- Response: `{ "status": "ok", "database": "connected" }`
- No auth required

---

#### Auth Endpoints

**POST /api/v1/auth/signup**
- Purpose: Create new user account
- Request: `{ "email": "user@example.com", "password": "securepass" }`
- Response: `{ "id": "user_id", "email": "user@example.com", "token": "jwt_token" }`
- Validation: Email format, password min 8 chars, unique email

**POST /api/v1/auth/login**
- Purpose: Authenticate existing user
- Request: `{ "email": "user@example.com", "password": "securepass" }`
- Response: `{ "id": "user_id", "email": "user@example.com", "token": "jwt_token" }`
- Validation: Credentials match, account exists

**POST /api/v1/auth/logout**
- Purpose: Invalidate current session (client-side token removal)
- Request: Empty body
- Response: `{ "message": "Logged out successfully" }`
- Auth: Required

**GET /api/v1/auth/me**
- Purpose: Get current user profile
- Response: `{ "id": "user_id", "email": "user@example.com" }`
- Auth: Required

---

#### Vehicle Endpoints

**POST /api/v1/vehicles**
- Purpose: Create new vehicle
- Request: `{ "make": "Toyota", "model": "Camry", "year": 2020, "vin": "1HGBH41JXMN109186", "purchasePrice": 25000, "purchaseDate": "2023-01-15", "initialMileage": 15000, "currentMileage": 15000, "status": "active", "notes": "Optional notes" }`
- Response: Full vehicle object with `id`, `createdAt`, `updatedAt`
- Validation: VIN unique per user, year 1900-2100, mileage >= 0, status enum
- Auth: Required

**GET /api/v1/vehicles**
- Purpose: List all user's vehicles
- Query params: `?status=active|archived|all&make=Toyota&search=camry`
- Response: `{ "vehicles": [...], "total": 15 }`
- Auth: Required

**GET /api/v1/vehicles/{vehicle_id}**
- Purpose: Get single vehicle details
- Response: Full vehicle object
- Auth: Required

**PUT /api/v1/vehicles/{vehicle_id}**
- Purpose: Update vehicle details
- Request: Partial vehicle object (any updatable fields)
- Response: Updated vehicle object
- Validation: Cannot change `id`, `createdAt`; updates `updatedAt`
- Auth: Required

**DELETE /api/v1/vehicles/{vehicle_id}**
- Purpose: Permanently delete vehicle (also deletes related maintenance/earnings)
- Response: `{ "message": "Vehicle deleted" }`
- Auth: Required

**PATCH /api/v1/vehicles/{vehicle_id}/archive**
- Purpose: Archive vehicle (soft delete)
- Response: Updated vehicle with `status: "archived"`
- Auth: Required

**PATCH /api/v1/vehicles/{vehicle_id}/restore**
- Purpose: Restore archived vehicle
- Response: Updated vehicle with `status: "active"`
- Auth: Required

**PATCH /api/v1/vehicles/bulk-mileage**
- Purpose: Update mileage for multiple vehicles
- Request: `{ "updates": [{ "vehicleId": "id1", "newMileage": 50000 }, ...] }`
- Response: `{ "updated": 5, "vehicles": [...] }`
- Auth: Required

---

#### Maintenance Endpoints

**POST /api/v1/maintenance**
- Purpose: Log completed maintenance
- Request: `{ "vehicleId": "vid", "serviceType": "Oil Change", "date": "2024-01-15", "mileage": 45000, "cost": 65.50, "serviceProvider": "Quick Lube", "notes": "Optional" }`
- Response: Full maintenance object with `id`, `createdAt`, `updatedAt`
- Validation: Vehicle exists and belongs to user, mileage >= vehicle.initialMileage
- Auth: Required

**GET /api/v1/maintenance**
- Purpose: List all maintenance events
- Query params: `?vehicleId=vid&serviceType=Oil+Change&startDate=2024-01-01&endDate=2024-12-31`
- Response: `{ "events": [...], "total": 50 }`
- Auth: Required

**GET /api/v1/maintenance/{event_id}**
- Purpose: Get single maintenance event
- Response: Full maintenance object
- Auth: Required

**PUT /api/v1/maintenance/{event_id}**
- Purpose: Update maintenance event
- Request: Partial maintenance object
- Response: Updated maintenance object
- Auth: Required

**DELETE /api/v1/maintenance/{event_id}**
- Purpose: Delete maintenance event
- Response: `{ "message": "Maintenance event deleted" }`
- Auth: Required

---

#### Maintenance Alerts Endpoints

**GET /api/v1/alerts**
- Purpose: Get all active maintenance alerts for user's vehicles
- Query params: `?vehicleId=vid&status=overdue|due-soon|upcoming`
- Response: `{ "alerts": [...], "total": 8 }`
- Note: Alerts auto-generated based on vehicle mileage + maintenance schedules
- Auth: Required

**GET /api/v1/alerts/{vehicle_id}**
- Purpose: Get alerts for specific vehicle
- Response: `{ "alerts": [...], "total": 3 }`
- Auth: Required

---

#### Earnings Endpoints

**POST /api/v1/earnings**
- Purpose: Record Turo earnings
- Request: `{ "vehicleId": "vid", "startDate": "2024-01-01", "endDate": "2024-01-07", "rentalDays": 7, "milesDriven": 450, "grossEarnings": 840, "turoFees": 168 }`
- Response: Full earnings object with calculated `netEarnings`, `id`, `createdAt`
- Validation: Vehicle exists, dates valid, amounts >= 0, netEarnings = gross - fees
- Auth: Required
- Note: No edit/delete per PRD (financial audit trail)

**GET /api/v1/earnings**
- Purpose: List all earnings
- Query params: `?vehicleId=vid&startDate=2024-01-01&endDate=2024-12-31&period=month|year|all`
- Response: `{ "earnings": [...], "total": 25, "summary": { "totalGross": 15000, "totalFees": 3000, "totalNet": 12000 } }`
- Auth: Required

**GET /api/v1/earnings/{earning_id}**
- Purpose: Get single earnings record
- Response: Full earnings object
- Auth: Required

---

#### ROI Endpoints

**GET /api/v1/roi/{vehicle_id}**
- Purpose: Get ROI metrics for specific vehicle
- Response: `{ "vehicleId": "vid", "totalInvested": 30000, "totalEarned": 12000, "totalMaintenanceCosts": 5000, "netProfit": -18000, "roiPercentage": -60.0, "monthsOwned": 12, "monthsToBreakEven": 30 }`
- Calculation: Real-time from vehicle purchase price + maintenance costs + earnings
- Auth: Required

**GET /api/v1/roi**
- Purpose: Get ROI for all user's active vehicles
- Response: `{ "vehicles": [{ "vehicleId": "vid", "vehicle": {...}, "roi": {...} }, ...] }`
- Auth: Required

---

#### Reports Endpoints

**GET /api/v1/reports/fleet-summary**
- Purpose: Fleet-wide financial overview
- Response: `{ "totalVehicles": 15, "totalFleetValue": 450000, "totalInvested": 500000, "totalEarnings": 180000, "totalMaintenanceCosts": 50000, "fleetROI": -64.0, "activeAlerts": 12 }`
- Auth: Required

**GET /api/v1/reports/monthly**
- Purpose: Current month summary
- Response: `{ "month": "2024-11", "earnings": 15000, "maintenanceCosts": 3000, "netProfit": 12000, "rentalDays": 120 }`
- Auth: Required

**GET /api/v1/reports/yearly**
- Purpose: Year-to-date summary
- Response: `{ "year": 2024, "earnings": 150000, "maintenanceCosts": 30000, "netProfit": 120000, "rentalDays": 1200 }`
- Auth: Required

**GET /api/v1/reports/performance**
- Purpose: Top/bottom performers
- Response: `{ "topPerformers": [...], "bottomPerformers": [...] }`
- Auth: Required

---

## 4️⃣ Data Model (MongoDB Atlas)

### Collection: `users`
```json
{
  "_id": "ObjectId",
  "email": "user@example.com",
  "password_hash": "argon2_hash",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```
- Fields: `_id` (ObjectId), `email` (string, unique), `password_hash` (string), `created_at` (datetime), `updated_at` (datetime)
- Validation: Email format, password hashed with Argon2

---

### Collection: `vehicles`
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId (ref users)",
  "make": "Toyota",
  "model": "Camry",
  "year": 2020,
  "vin": "1HGBH41JXMN109186",
  "purchase_price": 25000.00,
  "purchase_date": "2023-01-15",
  "initial_mileage": 15000,
  "current_mileage": 45000,
  "status": "active",
  "notes": "Optional notes",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-11-14T15:20:00Z"
}
```
- Fields: `_id` (ObjectId), `user_id` (ObjectId ref), `make` (string), `model` (string), `year` (int), `vin` (string, unique per user), `purchase_price` (float), `purchase_date` (date string), `initial_mileage` (int), `current_mileage` (int), `status` (enum: active/archived), `notes` (string, optional), `created_at` (datetime), `updated_at` (datetime)
- Validation: VIN unique per user, year 1900-2100, mileage >= 0

---

### Collection: `maintenance_events`
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId (ref users)",
  "vehicle_id": "ObjectId (ref vehicles)",
  "service_type": "Oil Change",
  "date": "2024-01-15",
  "mileage": 45000,
  "cost": 65.50,
  "service_provider": "Quick Lube Center",
  "notes": "Synthetic oil used",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```
- Fields: `_id` (ObjectId), `user_id` (ObjectId ref), `vehicle_id` (ObjectId ref), `service_type` (string), `date` (date string), `mileage` (int), `cost` (float), `service_provider` (string), `notes` (string, optional), `created_at` (datetime), `updated_at` (datetime)
- Validation: Vehicle exists and belongs to user, mileage >= vehicle.initial_mileage

---

### Collection: `earnings`
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId (ref users)",
  "vehicle_id": "ObjectId (ref vehicles)",
  "start_date": "2024-01-01",
  "end_date": "2024-01-07",
  "rental_days": 7,
  "miles_driven": 450,
  "gross_earnings": 840.00,
  "turo_fees": 168.00,
  "net_earnings": 672.00,
  "created_at": "2024-01-15T10:30:00Z"
}
```
- Fields: `_id` (ObjectId), `user_id` (ObjectId ref), `vehicle_id` (ObjectId ref), `start_date` (date string), `end_date` (date string), `rental_days` (int), `miles_driven` (int), `gross_earnings` (float), `turo_fees` (float), `net_earnings` (float, calculated), `created_at` (datetime)
- Validation: Vehicle exists, dates valid, amounts >= 0, net = gross - fees
- Note: No `updated_at` - immutable financial records

---

### Maintenance Schedules (In-Memory Constants)
```python
MAINTENANCE_SCHEDULES = [
  {"service_type": "Oil Change", "interval_miles": 5000},
  {"service_type": "Tire Rotation", "interval_miles": 7500},
  {"service_type": "Air Filter", "interval_miles": 15000},
  {"service_type": "Brake Inspection", "interval_miles": 20000},
  {"service_type": "Transmission Service", "interval_miles": 30000}
]
```
- Not stored in DB - used for alert generation
- Alerts generated dynamically based on vehicle mileage vs last service

---

## 5️⃣ Frontend Audit & Feature Map

### Dashboard (`/` - Index.tsx)
- **Purpose:** Fleet overview with summary cards and vehicle grid
- **Data Needed:** All vehicles, maintenance events, earnings, alerts, ROI metrics
- **Backend Endpoints:**
  - `GET /api/v1/vehicles` - list all vehicles
  - `GET /api/v1/alerts` - all alerts
  - `GET /api/v1/roi` - ROI for all vehicles
  - `GET /api/v1/reports/fleet-summary` - summary stats
- **Auth:** Required
- **Features:** Add vehicle, bulk mileage update, export data, ROI comparison, restore archived

---

### Vehicle Detail (`/vehicle/:id` - vehicle-detail.tsx)
- **Purpose:** Single vehicle details with tabs for alerts/maintenance/earnings/ROI
- **Data Needed:** Vehicle, maintenance events, earnings, alerts, ROI metrics
- **Backend Endpoints:**
  - `GET /api/v1/vehicles/{id}` - vehicle details
  - `GET /api/v1/maintenance?vehicleId={id}` - vehicle maintenance
  - `GET /api/v1/earnings?vehicleId={id}` - vehicle earnings
  - `GET /api/v1/alerts/{id}` - vehicle alerts
  - `GET /api/v1/roi/{id}` - vehicle ROI
  - `PUT /api/v1/vehicles/{id}` - update vehicle
  - `POST /api/v1/maintenance` - add maintenance
  - `PUT /api/v1/maintenance/{id}` - update maintenance
  - `DELETE /api/v1/maintenance/{id}` - delete maintenance
  - `POST /api/v1/earnings` - add earnings
  - `PATCH /api/v1/vehicles/{id}/archive` - archive vehicle
  - `DELETE /api/v1/vehicles/{id}` - delete vehicle
- **Auth:** Required

---

### Fleet Maintenance (`/fleet-maintenance` - fleet-maintenance.tsx)
- **Purpose:** All maintenance events across fleet
- **Data Needed:** All maintenance events, vehicles
- **Backend Endpoints:**
  - `GET /api/v1/maintenance` - all maintenance with filters
  - `GET /api/v1/vehicles` - for vehicle names
- **Auth:** Required
- **Features:** Search, filter by service type/vehicle, view totals

---

### Fleet Earnings (`/fleet-earnings` - fleet-earnings.tsx)
- **Purpose:** All earnings across fleet
- **Data Needed:** All earnings, vehicles
- **Backend Endpoints:**
  - `GET /api/v1/earnings` - all earnings with filters
  - `GET /api/v1/vehicles` - for vehicle names
- **Auth:** Required
- **Features:** Filter by vehicle/date period, view summaries

---

### Fleet Reports (`/fleet-reports` - fleet-reports.tsx)
- **Purpose:** Analytics and performance metrics
- **Data Needed:** All vehicles, maintenance, earnings, ROI metrics
- **Backend Endpoints:**
  - `GET /api/v1/reports/fleet-summary` - overview tab
  - `GET /api/v1/reports/monthly` - monthly tab
  - `GET /api/v1/reports/yearly` - yearly tab
  - `GET /api/v1/reports/performance` - performance tab
- **Auth:** Required
- **Features:** Tabs for overview/monthly/yearly/performance

---

## 6️⃣ Configuration & ENV Vars

```bash
# Environment
APP_ENV=development  # or production

# Server
PORT=8000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/fleet_db?retryWrites=true&w=majority

# JWT Authentication
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRES_IN=86400  # 24 hours in seconds

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## 7️⃣ Background Work

**Not Required** - All operations are synchronous:
- ROI calculations: Computed on-demand per request
- Maintenance alerts: Generated dynamically when vehicles/alerts fetched
- No async jobs, queues, or scheduled tasks needed

---

## 8️⃣ Integrations

**None Required** - All data manually entered:
- No Turo API integration
- No external payment processing
- No file upload service (future enhancement)
- No email service (future enhancement)

---

## 9️⃣ Testing Strategy (Manual via Frontend)

### Validation Approach
- Every task includes **Manual Test Step** (exact UI action + expected result)
- Every task includes **User Test Prompt** (copy-paste instruction)
- Test via frontend UI only - no Postman/curl needed
- After all tasks in sprint pass → commit and push to `main`
- If any fail → fix and retest before pushing

### Test Format Example
**Manual Test Step:** Click "Add Vehicle" → fill form → save → verify vehicle appears in grid  
**User Test Prompt:** "Add a new vehicle and confirm it appears in the dashboard."

---

## 🔟 Dynamic Sprint Plan & Backlog

---

## 🧱 S0 – Environment Setup & Frontend Connection

### Objectives
- Create FastAPI skeleton with `/api/v1` base path and `/healthz` endpoint
- Connect to MongoDB Atlas using `MONGODB_URI`
- `/healthz` performs DB ping and returns JSON status
- Enable CORS for frontend origins
- Replace dummy localStorage URLs in frontend with real backend URLs
- Initialize Git at root, set default branch to `main`, push to GitHub
- Create single `.gitignore` at root (ignore `__pycache__`, `.env`, `*.pyc`, `venv/`, `.vscode/`)

### User Stories
- As a developer, I need a working FastAPI server that connects to MongoDB Atlas
- As a developer, I need the frontend to communicate with the backend
- As a developer, I need version control set up properly

### Tasks

**Task 1: Initialize FastAPI project structure**
- Create `backend/` directory at project root
- Create `backend/main.py` with FastAPI app
- Create `backend/requirements.txt` with dependencies: `fastapi`, `uvicorn[standard]`, `motor`, `pydantic`, `pydantic-settings`, `python-jose[cryptography]`, `passlib[argon2]`, `python-multipart`
- Create `backend/.env.example` with all required env vars
- Create `backend/config.py` for settings management using Pydantic Settings
- Manual Test Step: Run `pip install -r requirements.txt` → no errors
- User Test Prompt: "Install dependencies and confirm no errors."

**Task 2: Implement /healthz endpoint with MongoDB ping**
- Create `backend/database.py` with Motor client initialization
- Implement async MongoDB connection with ping test
- Create `/healthz` endpoint that returns `{ "status": "ok", "database": "connected" }` if DB ping succeeds
- Handle connection errors gracefully
- Manual Test Step: Start backend → curl `/healthz` → see 200 OK with DB status
- User Test Prompt: "Start the backend and verify /healthz returns successful DB connection."

**Task 3: Configure CORS for frontend**
- Add CORS middleware to FastAPI app
- Allow origins from `CORS_ORIGINS` env var
- Allow credentials, all methods, all headers
- Manual Test Step: Start backend + frontend → check browser console → no CORS errors
- User Test Prompt: "Start both backend and frontend, open browser console, confirm no CORS errors."

**Task 4: Update frontend API URLs**
- Find all localStorage calls in frontend
- Create `frontend/src/api/client.ts` with axios/fetch wrapper
- Set base URL to `http://localhost:8000/api/v1`
- Update all data fetching to use real API (will fail until endpoints built)
- Manual Test Step: Check Network tab → see API calls to backend (404s expected)
- User Test Prompt: "Open Network tab and confirm frontend is calling backend endpoints."

**Task 5: Initialize Git repository**
- Run `git init` at project root (if not already initialized)
- Create `.gitignore` at root with: `__pycache__/`, `.env`, `*.pyc`, `venv/`, `.vscode/`, `node_modules/`, `dist/`, `.DS_Store`
- Set default branch to `main`: `git branch -M main`
- Create initial commit with project structure
- Create GitHub repo and push: `git remote add origin <url>` → `git push -u origin main`
- Manual Test Step: Check GitHub → see initial commit on `main` branch
- User Test Prompt: "Verify the repository is live on GitHub with initial commit."

### Definition of Done
- Backend runs locally on port 8000
- `/healthz` returns 200 OK with MongoDB Atlas connection status
- Frontend makes API calls to backend (404s expected until endpoints built)
- CORS configured correctly - no browser errors
- Git repository initialized with `.gitignore`, pushed to GitHub `main`
- All dependencies installed and documented

### Post-Sprint Actions
- Commit all S0 work: `git add . && git commit -m "S0: Environment setup complete"`
- Push to main: `git push origin main`

---

## 🧩 S1 – Basic Auth (Signup / Login / Logout)

### Objectives
- Implement JWT-based signup, login, and logout
- Store users in MongoDB with Argon2 password hashing
- Protect one backend route + one frontend page as proof of concept

### User Stories
- As a user, I can create an account with email and password
- As a user, I can log in and receive a JWT token
- As a user, I can log out and my session is cleared
- As a user, I cannot access protected pages without authentication

### Endpoints
- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

### Tasks

**Task 1: Create User model and database operations**
- Create `backend/models/user.py` with Pydantic User model
- Fields: `id`, `email`, `password_hash`, `created_at`, `updated_at`
- Create `backend/crud/user.py` with async CRUD operations: `create_user`, `get_user_by_email`, `get_user_by_id`
- Use Motor for async MongoDB operations
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 2: Implement password hashing with Argon2**
- Create `backend/auth/password.py` with `hash_password` and `verify_password` functions
- Use `passlib` with Argon2 algorithm
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 3: Implement JWT token generation and validation**
- Create `backend/auth/jwt.py` with `create_access_token` and `verify_token` functions
- Use `python-jose` for JWT operations
- Token payload: `{ "sub": user_id, "email": user_email, "exp": expiry }`
- Token expires based on `JWT_EXPIRES_IN` env var
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 4: Create signup endpoint**
- Create `backend/routers/auth.py` with `/signup` endpoint
- Validate email format and password length (min 8 chars)
- Check email uniqueness
- Hash password with Argon2
- Create user in MongoDB
- Generate JWT token
- Return user object + token
- Manual Test Step: Open frontend → click "Sign Up" → fill form → submit → see success message
- User Test Prompt: "Create a new account and verify you see a confirmation message."

**Task 5: Create login endpoint**
- Add `/login` endpoint to `backend/routers/auth.py`
- Validate credentials
- Verify password hash
- Generate JWT token
- Return user object + token
- Manual Test Step: Open frontend → click "Log In" → enter credentials → submit → redirected to dashboard
- User Test Prompt: "Log in with your account and confirm you're redirected to the dashboard."

**Task 6: Create logout endpoint**
- Add `/logout` endpoint to `backend/routers/auth.py`
- Return success message (token cleared client-side)
- Manual Test Step: Click "Log Out" → redirected to login page
- User Test Prompt: "Log out and verify you're redirected to the login page."

**Task 7: Create auth dependency for protected routes**
- Create `backend/auth/dependencies.py` with `get_current_user` dependency
- Extract JWT from Authorization header
- Verify token and return user object
- Raise 401 if token invalid/missing
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 8: Protect /api/v1/auth/me endpoint**
- Add `/me` endpoint to `backend/routers/auth.py`
- Use `get_current_user` dependency
- Return current user profile
- Manual Test Step: Log in → check profile page → see user email
- User Test Prompt: "After logging in, verify your profile shows your email address."

**Task 9: Update frontend auth flow**
- Create `frontend/src/contexts/AuthContext.tsx` for auth state management
- Store JWT token in localStorage
- Add token to all API requests via axios interceptor
- Implement login/logout/signup UI flows
- Protect dashboard route - redirect to login if not authenticated
- Manual Test Step: Try accessing dashboard without login → redirected to login page
- User Test Prompt: "Without logging in, try to access the dashboard - you should be redirected to login."

### Definition of Done
- Users can sign up with email/password
- Users can log in and receive JWT token
- Users can log out and token is cleared
- Protected routes require valid JWT token
- Frontend auth flow works end-to-end
- Passwords hashed with Argon2 in MongoDB

### Post-Sprint Actions
- Test all auth flows manually via frontend
- Commit: `git add . && git commit -m "S1: Auth implementation complete"`
- Push to main: `git push origin main`

---

## 🧱 S2 – Vehicle Management (CRUD + Archive/Restore)

### Objectives
- Implement full vehicle CRUD operations
- Support archive/restore functionality
- Enable bulk mileage updates
- Add search and filtering

### User Stories
- As a user, I can add new vehicles to my fleet
- As a user, I can view all my vehicles with filters
- As a user, I can update vehicle details and mileage
- As a user, I can archive vehicles when sold
- As a user, I can restore archived vehicles
- As a user, I can permanently delete vehicles
- As a user, I can bulk update mileage across multiple vehicles

### Endpoints
- `POST /api/v1/vehicles`
- `GET /api/v1/vehicles`
- `GET /api/v1/vehicles/{id}`
- `PUT /api/v1/vehicles/{id}`
- `DELETE /api/v1/vehicles/{id}`
- `PATCH /api/v1/vehicles/{id}/archive`
- `PATCH /api/v1/vehicles/{id}/restore`
- `PATCH /api/v1/vehicles/bulk-mileage`

### Tasks

**Task 1: Create Vehicle model**
- Create `backend/models/vehicle.py` with Pydantic Vehicle model
- Fields: `id`, `user_id`, `make`, `model`, `year`, `vin`, `purchase_price`, `purchase_date`, `initial_mileage`, `current_mileage`, `status`, `notes`, `created_at`, `updated_at`
- Validation: VIN format, year range 1900
-2100, mileage >= 0, status enum (active/archived)
- Manual Test Step: None (internal model)
- User Test Prompt: N/A

**Task 2: Create vehicle CRUD operations**
- Create `backend/crud/vehicle.py` with async operations
- Functions: `create_vehicle`, `get_vehicles`, `get_vehicle_by_id`, `update_vehicle`, `delete_vehicle`, `archive_vehicle`, `restore_vehicle`
- Ensure VIN uniqueness per user
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 3: Implement POST /api/v1/vehicles**
- Create `backend/routers/vehicles.py` with create endpoint
- Validate all required fields
- Check VIN uniqueness for user
- Set initial status to "active"
- Return created vehicle with ID
- Manual Test Step: Click "Add Vehicle" → fill form → save → vehicle appears in dashboard grid
- User Test Prompt: "Add a new vehicle and confirm it appears in the dashboard."

**Task 4: Implement GET /api/v1/vehicles (list with filters)**
- Add list endpoint with query params: `status`, `make`, `search`
- Filter by status (active/archived/all)
- Filter by make if provided
- Search across VIN, make, model
- Return array of vehicles + total count
- Manual Test Step: View dashboard → see all vehicles → use filters → results update
- User Test Prompt: "View your vehicles and test the search and filter options."

**Task 5: Implement GET /api/v1/vehicles/{id}**
- Add get single vehicle endpoint
- Verify vehicle belongs to current user
- Return 404 if not found or not owned
- Manual Test Step: Click on vehicle card → see vehicle detail page with all info
- User Test Prompt: "Click on a vehicle to view its details."

**Task 6: Implement PUT /api/v1/vehicles/{id}**
- Add update endpoint
- Allow updating: make, model, year, current_mileage, notes, status
- Prevent updating: id, user_id, vin, purchase_price, purchase_date, initial_mileage, created_at
- Update `updated_at` timestamp
- Manual Test Step: Click "Edit Vehicle" → change mileage → save → see updated value
- User Test Prompt: "Edit a vehicle's mileage and confirm the change is saved."

**Task 7: Implement DELETE /api/v1/vehicles/{id}**
- Add delete endpoint
- Also delete all related maintenance events and earnings
- Verify ownership before deletion
- Manual Test Step: Click "Delete Vehicle" → confirm → vehicle removed from list
- User Test Prompt: "Delete a vehicle and confirm it's removed from your fleet."

**Task 8: Implement PATCH /api/v1/vehicles/{id}/archive**
- Add archive endpoint
- Set status to "archived"
- Update `updated_at`
- Manual Test Step: Click "Archive" → vehicle moves to archived filter
- User Test Prompt: "Archive a vehicle and verify it appears in the archived filter."

**Task 9: Implement PATCH /api/v1/vehicles/{id}/restore**
- Add restore endpoint
- Set status to "active"
- Update `updated_at`
- Manual Test Step: Filter archived → click "Restore" → vehicle returns to active list
- User Test Prompt: "Restore an archived vehicle and confirm it's back in the active fleet."

**Task 10: Implement PATCH /api/v1/vehicles/bulk-mileage**
- Add bulk mileage update endpoint
- Accept array of `{ vehicleId, newMileage }` objects
- Validate all vehicles belong to user
- Update all mileages in single operation
- Return updated vehicles
- Manual Test Step: Click "Bulk Mileage Update" → update multiple vehicles → save → see all updated
- User Test Prompt: "Use bulk mileage update to change multiple vehicles at once."

**Task 11: Update frontend vehicle API calls**
- Replace localStorage calls with API calls in `frontend/src/pages/Index.tsx`
- Update `frontend/src/components/add-vehicle-dialog.tsx` to call POST endpoint
- Update `frontend/src/components/edit-vehicle-dialog.tsx` to call PUT endpoint
- Update `frontend/src/components/delete-vehicle-dialog.tsx` to call DELETE/archive endpoints
- Add loading states and error handling
- Manual Test Step: All vehicle operations work through UI without errors
- User Test Prompt: "Test all vehicle operations (add, edit, delete, archive, restore) and confirm they work."

### Definition of Done
- All vehicle CRUD operations functional via frontend
- Archive/restore works correctly
- Bulk mileage update works for multiple vehicles
- Search and filtering work as expected
- All vehicles scoped to authenticated user only
- VIN uniqueness enforced per user

### Post-Sprint Actions
- Test all vehicle operations via frontend
- Commit: `git add . && git commit -m "S2: Vehicle management complete"`
- Push to main: `git push origin main`

---

## 🧱 S3 – Maintenance Tracking (CRUD + Alerts Generation)

### Objectives
- Implement maintenance event CRUD operations
- Generate maintenance alerts based on mileage and schedules
- Auto-dismiss alerts when maintenance logged

### User Stories
- As a user, I can log completed maintenance for my vehicles
- As a user, I can view all maintenance history with filters
- As a user, I can edit maintenance records
- As a user, I can delete incorrect maintenance entries
- As a user, I see automatic alerts when maintenance is due
- As a user, alerts are dismissed when I log the maintenance

### Endpoints
- `POST /api/v1/maintenance`
- `GET /api/v1/maintenance`
- `GET /api/v1/maintenance/{id}`
- `PUT /api/v1/maintenance/{id}`
- `DELETE /api/v1/maintenance/{id}`
- `GET /api/v1/alerts`
- `GET /api/v1/alerts/{vehicle_id}`

### Tasks

**Task 1: Create MaintenanceEvent model**
- Create `backend/models/maintenance.py` with Pydantic model
- Fields: `id`, `user_id`, `vehicle_id`, `service_type`, `date`, `mileage`, `cost`, `service_provider`, `notes`, `created_at`, `updated_at`
- Validation: mileage >= 0, cost >= 0, date format
- Manual Test Step: None (internal model)
- User Test Prompt: N/A

**Task 2: Create maintenance CRUD operations**
- Create `backend/crud/maintenance.py` with async operations
- Functions: `create_maintenance`, `get_maintenance_events`, `get_maintenance_by_id`, `update_maintenance`, `delete_maintenance`
- Verify vehicle ownership in all operations
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 3: Define maintenance schedules**
- Create `backend/constants/maintenance_schedules.py`
- Define schedules: Oil Change (5000mi), Tire Rotation (7500mi), Air Filter (15000mi), Brake Inspection (20000mi), Transmission Service (30000mi)
- Manual Test Step: None (constants)
- User Test Prompt: N/A

**Task 4: Implement alert generation logic**
- Create `backend/services/alerts.py` with `generate_alerts_for_vehicle` function
- For each schedule, find last service of that type
- Calculate miles since last service
- If within 1000 miles of due, create alert
- Determine status: overdue (past due), due-soon (within 500mi), upcoming (500-1000mi)
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 5: Implement POST /api/v1/maintenance**
- Create `backend/routers/maintenance.py` with create endpoint
- Validate vehicle exists and belongs to user
- Validate mileage >= vehicle.initial_mileage
- Create maintenance event
- Manual Test Step: Vehicle detail → "Add Maintenance" → fill form → save → appears in history
- User Test Prompt: "Log a maintenance event and verify it appears in the vehicle's history."

**Task 6: Implement GET /api/v1/maintenance (list with filters)**
- Add list endpoint with filters: `vehicleId`, `serviceType`, `startDate`, `endDate`
- Return all user's maintenance events matching filters
- Include vehicle info in response
- Manual Test Step: Navigate to Fleet Maintenance → see all events → use filters
- User Test Prompt: "View fleet maintenance and test the filter options."

**Task 7: Implement GET /api/v1/maintenance/{id}**
- Add get single maintenance endpoint
- Verify ownership
- Return 404 if not found
- Manual Test Step: Click maintenance event → see details
- User Test Prompt: "Click on a maintenance event to view its details."

**Task 8: Implement PUT /api/v1/maintenance/{id}**
- Add update endpoint
- Allow updating all fields except id, user_id, vehicle_id, created_at
- Update `updated_at` timestamp
- Manual Test Step: Click "Edit" on maintenance → change cost → save → see updated value
- User Test Prompt: "Edit a maintenance event and confirm changes are saved."

**Task 9: Implement DELETE /api/v1/maintenance/{id}**
- Add delete endpoint
- Verify ownership
- Remove from database
- Manual Test Step: Click "Delete" on maintenance → confirm → event removed
- User Test Prompt: "Delete a maintenance event and confirm it's removed."

**Task 10: Implement GET /api/v1/alerts**
- Add alerts list endpoint
- Generate alerts for all user's active vehicles
- Return array of alerts with vehicle info
- Support filtering by vehicleId and status
- Manual Test Step: Dashboard shows alert count → click to see alerts
- User Test Prompt: "View the dashboard and check the maintenance alerts count."

**Task 11: Implement GET /api/v1/alerts/{vehicle_id}**
- Add vehicle-specific alerts endpoint
- Generate alerts for single vehicle
- Return array of alerts
- Manual Test Step: Vehicle detail → Alerts tab → see all alerts for that vehicle
- User Test Prompt: "View a vehicle's detail page and check the Alerts tab."

**Task 12: Update frontend maintenance API calls**
- Replace localStorage in `frontend/src/pages/vehicle-detail.tsx`
- Update `frontend/src/components/add-maintenance-dialog.tsx` to call POST
- Update `frontend/src/components/edit-maintenance-dialog.tsx` to call PUT
- Update `frontend/src/components/delete-maintenance-dialog.tsx` to call DELETE
- Update `frontend/src/pages/fleet-maintenance.tsx` to fetch from API
- Update alert displays to fetch from API
- Manual Test Step: All maintenance operations work through UI
- User Test Prompt: "Test all maintenance operations (add, edit, delete, view) and verify alerts update."

### Definition of Done
- Maintenance CRUD operations work via frontend
- Alerts generate automatically based on vehicle mileage
- Alerts show correct status (overdue/due-soon/upcoming)
- Fleet maintenance page shows all events with filters
- Vehicle detail page shows maintenance history and alerts
- All operations scoped to authenticated user

### Post-Sprint Actions
- Test all maintenance operations via frontend
- Verify alerts generate correctly
- Commit: `git add . && git commit -m "S3: Maintenance tracking complete"`
- Push to main: `git push origin main`

---

## 🧱 S4 – Earnings Tracking (Create + View Only)

### Objectives
- Implement earnings creation (no edit/delete per PRD)
- Calculate net earnings automatically
- Support filtering by vehicle and date range
- Provide summary statistics

### User Stories
- As a user, I can record Turo earnings for my vehicles
- As a user, I can view all earnings with filters
- As a user, I cannot edit or delete earnings (financial audit trail)
- As a user, I see calculated net earnings (gross - fees)
- As a user, I see summary statistics (totals, averages)

### Endpoints
- `POST /api/v1/earnings`
- `GET /api/v1/earnings`
- `GET /api/v1/earnings/{id}`

### Tasks

**Task 1: Create UsageEarnings model**
- Create `backend/models/earnings.py` with Pydantic model
- Fields: `id`, `user_id`, `vehicle_id`, `start_date`, `end_date`, `rental_days`, `miles_driven`, `gross_earnings`, `turo_fees`, `net_earnings`, `created_at`
- Validation: dates valid, amounts >= 0, net = gross - fees
- No `updated_at` field (immutable records)
- Manual Test Step: None (internal model)
- User Test Prompt: N/A

**Task 2: Create earnings CRUD operations**
- Create `backend/crud/earnings.py` with async operations
- Functions: `create_earnings`, `get_earnings`, `get_earnings_by_id`
- No update or delete functions (immutable)
- Calculate net_earnings automatically
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 3: Implement POST /api/v1/earnings**
- Create `backend/routers/earnings.py` with create endpoint
- Validate vehicle exists and belongs to user
- Validate date range (end >= start)
- Calculate net_earnings = gross_earnings - turo_fees
- Create earnings record
- Manual Test Step: Vehicle detail → "Add Earnings" → fill form → save → appears in earnings tab
- User Test Prompt: "Add earnings for a vehicle and verify it appears in the earnings history."

**Task 4: Implement GET /api/v1/earnings (list with filters)**
- Add list endpoint with filters: `vehicleId`, `startDate`, `endDate`, `period` (month/year/all)
- Calculate summary: totalGross, totalFees, totalNet, totalDays, totalMiles
- Return earnings array + summary object
- Manual Test Step: Navigate to Fleet Earnings → see all earnings → use filters → see summaries
- User Test Prompt: "View fleet earnings and test the filter options. Verify summary totals are correct."

**Task 5: Implement GET /api/v1/earnings/{id}**
- Add get single earnings endpoint
- Verify ownership
- Return 404 if not found
- Manual Test Step: Click earnings entry → see details
- User Test Prompt: "Click on an earnings entry to view its details."

**Task 6: Update frontend earnings API calls**
- Replace localStorage in `frontend/src/pages/vehicle-detail.tsx`
- Update `frontend/src/components/add-earnings-dialog.tsx` to call POST
- Update `frontend/src/pages/fleet-earnings.tsx` to fetch from API
- Remove any edit/delete UI elements (not allowed per PRD)
- Manual Test Step: Add earnings via UI → see in vehicle detail and fleet earnings pages
- User Test Prompt: "Add earnings and verify they appear in both vehicle detail and fleet earnings pages."

### Definition of Done
- Earnings creation works via frontend
- Net earnings calculated automatically
- Earnings are immutable (no edit/delete)
- Fleet earnings page shows all records with filters
- Summary statistics display correctly
- All operations scoped to authenticated user

### Post-Sprint Actions
- Test earnings operations via frontend
- Verify calculations are correct
- Commit: `git add . && git commit -m "S4: Earnings tracking complete"`
- Push to main: `git push origin main`

---

## 🧱 S5 – ROI Calculations + Fleet Reports

### Objectives
- Implement real-time ROI calculations
- Create fleet-wide summary reports
- Provide monthly and yearly analytics
- Show top/bottom performers

### User Stories
- As a user, I see ROI metrics for each vehicle
- As a user, I see fleet-wide financial overview
- As a user, I see monthly and yearly summaries
- As a user, I see which vehicles are most/least profitable
- As a user, all calculations match the frontend logic exactly

### Endpoints
- `GET /api/v1/roi/{vehicle_id}`
- `GET /api/v1/roi`
- `GET /api/v1/reports/fleet-summary`
- `GET /api/v1/reports/monthly`
- `GET /api/v1/reports/yearly`
- `GET /api/v1/reports/performance`

### Tasks

**Task 1: Create ROI calculation service**
- Create `backend/services/roi.py` with `calculate_vehicle_roi` function
- Calculate: totalInvested (purchase + maintenance), totalEarned (sum net earnings), netProfit (earned - invested), roiPercentage ((profit/invested)*100), monthsOwned, monthsToBreakEven
- Match frontend calculation logic exactly from `frontend/src/utils/calculations.ts`
- Manual Test Step: None (internal function)
- User Test Prompt: N/A

**Task 2: Implement GET /api/v1/roi/{vehicle_id}**
- Create `backend/routers/roi.py` with vehicle ROI endpoint
- Fetch vehicle, maintenance, earnings
- Calculate ROI metrics
- Return ROI object
- Manual Test Step: Vehicle detail → ROI tab → see all metrics
- User Test Prompt: "View a vehicle's ROI tab and verify all metrics are displayed."

**Task 3: Implement GET /api/v1/roi**
- Add fleet-wide ROI endpoint
- Calculate ROI for all user's active vehicles
- Return array of vehicle + ROI objects
- Manual Test Step: Dashboard shows ROI for each vehicle card
- User Test Prompt: "View the dashboard and verify ROI is shown on each vehicle card."

**Task 4: Implement GET /api/v1/reports/fleet-summary**
- Create `backend/routers/reports.py` with fleet summary endpoint
- Calculate: totalVehicles, totalFleetValue, totalInvested, totalEarnings, totalMaintenanceCosts, fleetROI, activeAlerts
- Manual Test Step: Fleet Reports → Overview tab → see all summary metrics
- User Test Prompt: "View Fleet Reports overview and verify all summary statistics."

**Task 5: Implement GET /api/v1/reports/monthly**
- Add monthly report endpoint
- Filter earnings and maintenance for current month
- Calculate: month, earnings, maintenanceCosts, netProfit, rentalDays
- Manual Test Step: Fleet Reports → This Month tab → see monthly data
- User Test Prompt: "View Fleet Reports 'This Month' tab and verify the data."

**Task 6: Implement GET /api/v1/reports/yearly**
- Add yearly report endpoint
- Filter earnings and maintenance for current year
- Calculate: year, earnings, maintenanceCosts, netProfit, rentalDays
- Manual Test Step: Fleet Reports → This Year tab → see yearly data
- User Test Prompt: "View Fleet Reports 'This Year' tab and verify the data."

**Task 7: Implement GET /api/v1/reports/performance**
- Add performance report endpoint
- Calculate ROI for all vehicles
- Sort by ROI percentage
- Return top 5 performers and bottom 5 performers
- Manual Test Step: Fleet Reports → Performance tab → see top/bottom performers
- User Test Prompt: "View Fleet Reports 'Performance' tab and verify top and bottom performers."

**Task 8: Update frontend reports API calls**
- Replace localStorage in `frontend/src/pages/Index.tsx` for ROI display
- Update `frontend/src/pages/vehicle-detail.tsx` ROI tab to fetch from API
- Update `frontend/src/pages/fleet-reports.tsx` to fetch all report data from API
- Update `frontend/src/components/roi-comparison-dialog.tsx` to use API data
- Manual Test Step: All reports pages show real data from backend
- User Test Prompt: "Navigate through all report pages and verify data is accurate."

**Task 9: Verify ROI calculations match frontend**
- Compare backend calculations with frontend logic in `frontend/src/utils/calculations.ts`
- Test with same data in both systems
- Ensure exact match for all metrics
- Manual Test Step: Compare ROI values between old localStorage and new API
- User Test Prompt: "Verify ROI calculations match between the old and new system."

### Definition of Done
- ROI calculations work for individual vehicles and fleet
- All report endpoints return correct data
- Monthly and yearly summaries accurate
- Performance rankings show top/bottom performers
- All calculations match frontend logic exactly
- Reports accessible via frontend UI

### Post-Sprint Actions
- Test all report pages via frontend
- Verify all calculations are accurate
- Commit: `git add . && git commit -m "S5: ROI and reports complete"`
- Push to main: `git push origin main`

---

## ✅ Final Verification & Deployment

### Final Testing Checklist
- [ ] All auth flows work (signup, login, logout)
- [ ] All vehicle operations work (CRUD, archive, restore, bulk update)
- [ ] All maintenance operations work (CRUD, alerts generation)
- [ ] All earnings operations work (create, view)
- [ ] All ROI calculations accurate
- [ ] All reports display correct data
- [ ] Search and filtering work across all pages
- [ ] No CORS errors in browser console
- [ ] All API calls use JWT authentication
- [ ] MongoDB Atlas connection stable
- [ ] All code committed and pushed to `main`

### Production Readiness
- [ ] Environment variables documented in `.env.example`
- [ ] README.md with setup instructions
- [ ] Requirements.txt up to date
- [ ] Error handling implemented
- [ ] Input validation on all endpoints
- [ ] MongoDB indexes created (if needed for performance)
- [ ] CORS configured for production frontend URL

### Post-Development
- Deploy backend to production hosting (e.g., Railway, Render, Fly.io)
- Update frontend `VITE_API_URL` to production backend URL
- Deploy frontend to Vercel/Netlify
- Test production deployment end-to-end
- Monitor MongoDB Atlas usage and performance

---

## 📋 Summary

This backend development plan provides a complete roadmap for building a FastAPI backend that powers the Turo fleet management frontend. The plan is structured into 6 sprints (S0-S5), each with clear objectives, tasks, and manual testing steps.

**Key Features:**
- JWT authentication with Argon2 password hashing
- Full vehicle management with archive/restore
- Maintenance tracking with automatic alerts
- Earnings tracking (immutable financial records)
- Real-time ROI calculations
- Comprehensive fleet reports and analytics

**Technology Stack:**
- FastAPI (Python 3.13, async)
- MongoDB Atlas (Motor driver)
- Pydantic v2 for validation
- JWT for authentication
- Argon2 for password hashing

**Testing Approach:**
- Manual testing via frontend UI after each task
- No automated tests required for MVP
- Each sprint verified before pushing to `main`

**Git Workflow:**
- Single branch `main`
- Commit after each sprint completion
- Push to GitHub after verification

This plan ensures the backend fully supports all frontend features while maintaining clean architecture, proper validation, and secure authentication.