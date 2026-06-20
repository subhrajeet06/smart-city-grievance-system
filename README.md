# Smart City Grievance & Civic Issue Resolution System
### AI-Powered GovTech Platform — Phase 1 (MVP + AI Layer)

A production-ready civic complaint management platform where citizens report city issues, Gemini AI automatically classifies and prioritises them, routes them to the right department, and an SLA-based escalation engine ensures nothing falls through the cracks.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CITIZEN / PUBLIC                          │
│  Browser (React.js + Tailwind CSS + Leaflet/OpenStreetMap)       │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS / REST
┌────────────────────────────▼────────────────────────────────────┐
│                    SPRING BOOT 3 API LAYER                        │
│  AuthController  ComplaintController  AdminController             │
│  OfficerController  PublicController  AnalyticsController         │
│  FileUploadController  DepartmentController                       │
└──────┬──────────────────────────────────────┬───────────────────┘
       │ JPA                                  │ Async / @Scheduled
┌──────▼──────────────┐          ┌────────────▼───────────────────┐
│    PostgreSQL        │          │       AI PROCESSING LAYER       │
│  users              │          │                                  │
│  departments        │          │  AIClassificationService         │
│  complaints         │          │  ├─ Gemini 1.5 Flash REST API    │
│  complaint_status_  │          │  │  (category, priority,         │
│    history          │          │  │   keywords, sentiment)        │
│  escalation_history │          │                                  │
│  notifications      │          │  DepartmentRoutingService        │
└─────────────────────┘          │  ├─ AiCategory → Department      │
                                 │  └─ Least-loaded officer assign  │
                                 │                                  │
┌────────────────────────────────▼───────────────────────────────┐
│  EscalationService (@Scheduled every 30 min)                    │
│  SLA deadlines: CRITICAL 6h · HIGH 24h · MEDIUM 72h · LOW 168h │
│  Level 1 → Senior Officer  Level 2 → Dept Head  Level 3 → Commr│
└────────────────────────────────────────────────────────────────┘
```

### AI Processing Workflow
```
Citizen Submits Complaint
        │
        ▼
[SUBMITTED] → Saved to DB → Notification sent → Response to citizen
        │
        ▼  (async, non-blocking)
Gemini 1.5 Flash API Call
        │
        ├─ category (ROADS_AND_INFRASTRUCTURE | SANITATION | WATER_SUPPLY |
        │             STREET_LIGHTING | TRAFFIC_MANAGEMENT |
        │             DRAINAGE_AND_SEWERAGE | PUBLIC_SAFETY | OTHER)
        ├─ priority  (CRITICAL | HIGH | MEDIUM | LOW)
        ├─ confidence (0–100%)
        ├─ keywords  ["pothole", "road", "damage"]
        └─ sentiment (URGENT | NEGATIVE | NEUTRAL)
        │
        ▼
[AI_CLASSIFIED] → SLA deadline calculated → Status history recorded
        │
        ▼
DepartmentRoutingService
        ├─ Maps AI category → Department name
        └─ Assigns least-loaded officer in that department
        │
        ▼
[ASSIGNED] → Officer notified
        │
        ▼
Officer updates: [IN_PROGRESS] → [RESOLVED]
        │                              │
        ▼                              ▼
EscalationService (if SLA breached)   Citizen notified
        └─ Level 1/2/3 escalation emails
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18, Tailwind CSS 3, React Router 6, Axios, Leaflet/OpenStreetMap |
| Backend | Spring Boot 3.3, Spring Security, JWT (JJWT), Spring Mail |
| Database | PostgreSQL 16 |
| AI | Google Gemini 1.5 Flash (REST API) |
| File Storage | Cloudinary |
| Async | Spring `@Async` + `@Scheduled` |

---

## Project Structure

```
grievance-system/
├── backend/
│   ├── src/main/java/com/smartcity/grievance/
│   │   ├── config/         SecurityConfig, CloudinaryConfig, AsyncConfig
│   │   ├── controller/     AuthController, ComplaintController, AdminController,
│   │   │                   OfficerController, PublicController, AnalyticsController,
│   │   │                   DepartmentController, FileUploadController
│   │   ├── dto/
│   │   │   ├── ai/         AiClassificationResult
│   │   │   ├── analytics/  PublicDashboardResponse, AnalyticsOverviewResponse
│   │   │   ├── auth/       RegisterRequest, LoginRequest, AuthResponse,
│   │   │   │               CreateOfficerRequest, OfficerResponse
│   │   │   ├── complaint/  ComplaintRequest, ComplaintResponse, UpdateStatusRequest,
│   │   │   │               AssignComplaintRequest, StatusHistoryResponse,
│   │   │   │               EscalationHistoryResponse
│   │   │   └── department/ DepartmentRequest, DepartmentResponse
│   │   ├── entity/         User, Complaint, Department, ComplaintStatusHistory,
│   │   │                   EscalationHistory, Notification + enums:
│   │   │                   Role, ComplaintStatus, Priority, AiCategory
│   │   ├── repository/     UserRepository, ComplaintRepository,
│   │   │                   ComplaintStatusHistoryRepository,
│   │   │                   EscalationHistoryRepository, NotificationRepository,
│   │   │                   DepartmentRepository
│   │   ├── security/       JwtUtil, JwtAuthenticationFilter, UserDetailsServiceImpl
│   │   ├── service/
│   │   │   ├── AIClassificationService   ← Gemini REST integration
│   │   │   ├── DepartmentRoutingService  ← Auto-routes by AI category
│   │   │   ├── EscalationService         ← SLA-based @Scheduled engine
│   │   │   ├── NotificationService       ← Email + DB recording
│   │   │   ├── AnalyticsService          ← Dashboards + reports
│   │   │   ├── ComplaintService          ← Core business logic
│   │   │   ├── DepartmentService
│   │   │   ├── UserService
│   │   │   ├── AuthService
│   │   │   └── FileUploadService
│   │   ├── exception/      GlobalExceptionHandler, ResourceNotFoundException,
│   │   │                   BadRequestException, DuplicateResourceException
│   │   └── util/           ComplaintMapper, ComplaintCodeGenerator, SecurityUtil
│   └── src/main/resources/application.yml
│
├── frontend/src/
│   ├── api/                axios.js, index.js (all endpoints), auth.js
│   ├── components/
│   │   ├── common/         StatusBadge, PriorityBadge, AiClassificationCard,
│   │   │                   SlaIndicator, ComplaintTimeline, EscalationTimeline,
│   │   │                   StatCard, DashboardLayout, Navbar, Sidebar
│   │   └── map/            LocationPicker
│   ├── context/            AuthContext
│   ├── pages/
│   │   ├── auth/           Login, Register
│   │   ├── citizen/        CitizenDashboard, CreateComplaint,
│   │   │                   ComplaintHistory, ComplaintDetails
│   │   ├── officer/        OfficerDashboard, AssignedComplaints,
│   │   │                   OfficerComplaintDetails
│   │   ├── admin/          AdminDashboard, AdminComplaints,
│   │   │                   AdminComplaintDetails, DepartmentManagement,
│   │   │                   UserManagement, AnalyticsPage
│   │   └── public/         PublicDashboard (no auth required)
│   └── routes/             ProtectedRoute
│
├── database/schema.sql
└── docker-compose.yml
```

---

## Database Schema

```sql
users            → id, name, email, phone, password, role, department_id
departments      → id, name, description, sla_hours
complaints       → id, complaint_code, title, description,
                   category,                     -- citizen hint
                   ai_category, ai_confidence,   -- Gemini output
                   ai_keywords, ai_sentiment,
                   priority, escalation_level,
                   location, latitude, longitude, ward,
                   image_url, resolution_image_url, resolution_remark,
                   status, sla_deadline,
                   user_id, department_id, assigned_officer_id
complaint_status_history  → complaint_id, old_status, new_status, remarks, updated_by
escalation_history        → complaint_id, escalation_level, escalated_to, reason
notifications             → complaint_id, recipient, notification_type, message, channel
```

---

## API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register citizen |
| POST | `/api/auth/login` | — | Login (returns JWT) |

### Complaints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/complaints` | CITIZEN | Submit + trigger AI classification |
| GET | `/api/complaints` | Any | Role-filtered list (+ `status`, `priority`, `departmentId` params) |
| GET | `/api/complaints/{id}` | Any | Complaint detail |
| GET | `/api/complaints/{id}/tracking` | Any | Full status history |
| GET | `/api/complaints/{id}/escalations` | Any | Escalation history |
| PUT | `/api/complaints/{id}` | CITIZEN/ADMIN | Edit (SUBMITTED only) |
| DELETE | `/api/complaints/{id}` | CITIZEN/ADMIN | Delete (SUBMITTED only) |

### Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| PUT | `/api/admin/assign-complaint` | ADMIN | Manually assign / override AI routing |
| POST | `/api/admin/reassign` | ADMIN | Reassign complaint |
| GET | `/api/admin/officers` | ADMIN | List officers (`?departmentId=`) |
| POST | `/api/admin/officers` | ADMIN | Create officer account |
| GET | `/api/admin/statistics` | ADMIN | Dashboard stat counts |

### Officer
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/officer/assigned-complaints` | OFFICER | My complaint queue |
| PUT | `/api/officer/update-status/{id}` | OFFICER | Move to IN_PROGRESS or RESOLVED |

### Analytics & Public
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/public/dashboard` | — | Transparency metrics (no auth) |
| GET | `/api/analytics/overview` | ADMIN/OFFICER | Full analytics breakdown |

### Departments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/departments` | — | List all departments |
| POST | `/api/departments` | ADMIN | Create department |
| PUT | `/api/departments/{id}` | ADMIN | Update + SLA hours |
| DELETE | `/api/departments/{id}` | ADMIN | Delete department |

---

## AI Classification Detail

**Model:** Gemini 1.5 Flash  
**Trigger:** Async on every new complaint submission (non-blocking)

**Output JSON (parsed from Gemini response):**
```json
{
  "category": "DRAINAGE_AND_SEWERAGE",
  "priority": "HIGH",
  "confidence": 91,
  "keywords": ["sewage", "overflow", "road"],
  "sentiment": "URGENT"
}
```

**Category → Department routing:**
| AI Category | Routed Department |
|---|---|
| ROADS_AND_INFRASTRUCTURE | Roads & Infrastructure |
| SANITATION | Sanitation |
| WATER_SUPPLY | Water Supply |
| STREET_LIGHTING | Electricity |
| TRAFFIC_MANAGEMENT | Traffic Management |
| DRAINAGE_AND_SEWERAGE | Drainage & Sewerage |
| PUBLIC_SAFETY | Public Safety |

**Fallback:** If Gemini API is unavailable or key is not configured, the system assigns `OTHER / MEDIUM` and saves the complaint without blocking the citizen's submission.

---

## Escalation SLA Rules

| Priority | SLA Deadline | Level 1 (SLA breach) | Level 2 (+50% breach) | Level 3 (+100% breach) |
|---|---|---|---|---|
| CRITICAL | 6 hours | Senior Officer | Department Head | Commissioner |
| HIGH | 24 hours | Senior Officer | Department Head | Commissioner |
| MEDIUM | 72 hours (3 days) | Senior Officer | Department Head | Commissioner |
| LOW | 168 hours (7 days) | Senior Officer | Department Head | Commissioner |

The escalation engine runs every 30 minutes via `@Scheduled`. Email notifications are sent to both the citizen and the escalated authority.

---

## Local Development Setup

### Prerequisites
- Java 17+, Maven 3.8+
- Node.js 20+, npm
- PostgreSQL 15+
- A Cloudinary account
- A Gemini API key (get at [ai.google.dev](https://ai.google.dev))

### 1. Database
```bash
createdb grievance_db
psql -d grievance_db -f database/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env: fill in DB credentials, Cloudinary keys, Gemini API key
# For email: set NOTIFICATION_ENABLED=true and fill MAIL_* vars
export $(cat .env | xargs)
mvn spring-boot:run
# API available at http://localhost:8080
```

> **First admin account:** Register via `/api/auth/register`, then run:
> ```sql
> UPDATE users SET role='ADMIN' WHERE email='your@email.com';
> ```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
# App available at http://localhost:3000
```

### 4. Public Dashboard (no login needed)
```
http://localhost:3000/public/dashboard
```

---

## Docker Deployment

```bash
# Copy and fill in all required env vars
cp backend/.env.example .env

docker-compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api |
| Public Dashboard | http://localhost:3000/public/dashboard |
| PostgreSQL | localhost:5432 |

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DB_USERNAME` | Yes | PostgreSQL username |
| `DB_PASSWORD` | Yes | PostgreSQL password |
| `JWT_SECRET` | Yes | Long random string for token signing |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `GEMINI_API_KEY` | Yes* | Google Gemini API key (*soft fail if absent) |
| `NOTIFICATION_ENABLED` | No | `true` to send real emails (default: `false`) |
| `MAIL_HOST` | No | SMTP host (default: smtp.gmail.com) |
| `MAIL_USERNAME` | No | SMTP username / Gmail address |
| `MAIL_PASSWORD` | No | SMTP password / Gmail app password |

---

## User Roles & Permissions

| Feature | Citizen | Officer | Admin |
|---|---|---|---|
| Register / Login | ✅ | ✅ | ✅ |
| Submit complaint | ✅ | | |
| View own complaints | ✅ | | |
| View assigned complaints | | ✅ | |
| View all complaints | | | ✅ |
| Update status | | ✅ (ASSIGNED→IN_PROGRESS→RESOLVED) | |
| Assign / reassign complaints | | | ✅ |
| Manage departments | | | ✅ |
| Create officer accounts | | | ✅ |
| View analytics | | ✅ | ✅ |
| Public dashboard | ✅ (no auth) | ✅ | ✅ |

---

## Phase 2 Roadmap

- [ ] **Duplicate complaint detection** — geospatial + text similarity (PostGIS + embeddings)
- [ ] **Image analysis** — Gemini Vision API for uploaded complaint images
- [ ] **Heatmap dashboard** — Leaflet.heat layer on GIS map
- [ ] **Voice complaints** — Web Speech API (English, Hindi, Odia)
- [ ] **SMS notifications** — Twilio / MSG91 integration
- [ ] **Push notifications** — Firebase Cloud Messaging
- [ ] **AI Chatbot assistant** — in-app Gemini-powered Q&A
- [ ] **Predictive maintenance** — trend forecasting by ward and category
- [ ] **Citizen feedback / star rating** — post-resolution satisfaction score
- [ ] **PDF/Excel report export** — scheduled transparency reports
