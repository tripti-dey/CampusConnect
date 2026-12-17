
# CampusConnect

### Campus Placement & Recruitment Management System

CampusConnect is a full-stack web application designed to streamline campus placement and recruitment activities by connecting students, recruiters and placement administrators through a centralized digital platform.

![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933)
![Express](https://img.shields.io/badge/Express-Backend-000000)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)
![TiDB](https://img.shields.io/badge/TiDB-Cloud_Database-4479A1)
![Supabase](https://img.shields.io/badge/Supabase-Storage-3ECF8E)
![REST API](https://img.shields.io/badge/API-REST-orange)
![Render](https://img.shields.io/badge/Deployment-Render-46E3B7)

---

## Live Demo

- [Live Application](https://campusconnect-v0yn.onrender.com)
- [GitHub Pages Deployment](https://tripti-dey.github.io/CampusConnect/)
- [Backend API](https://campusconnect-backend-qrwt.onrender.com)
- [Backend Health Check](https://campusconnect-backend-qrwt.onrender.com/health)

> The backend is hosted on Render's free tier. Initial requests may experience a cold-start delay.

---

## Problem Statement

Traditional campus placement processes often depend on spreadsheets, manual records and multiple communication platforms.

This creates challenges such as:

- Inefficient student record management
- Manual eligibility verification
- Difficulty tracking job applications
- Delayed communication between recruiters and students
- Limited visibility into recruitment progress
- Difficulty coordinating placement drives

CampusConnect addresses these challenges through an integrated recruitment management platform.

## Project Objectives

- Centralize campus placement activities.
- Automate student eligibility verification.
- Simplify job publishing and application management.
- Provide role-specific dashboards.
- Enable structured recruitment rounds.
- Support secure resume management.
- Improve recruitment transparency and communication.

---

## Key Features

### Student Module

- Student registration and authentication
- Personalized student dashboard
- Student profile management
- Academic and technical skill information
- Job exploration and filtering
- Automated eligibility verification
- Online job applications
- Duplicate application prevention
- Save and unsave job opportunities
- Application status tracking
- Recruitment round progress tracking
- Resume upload, preview, download and replacement
- Placement drive exploration
- Notifications
- Password recovery and password management

### Recruiter Module

- Recruiter registration
- Administrator approval workflow
- Recruiter dashboard
- Company profile information
- Job creation and publishing
- Job editing and closing
- Applicant management
- Authorized access to applicant resumes
- Candidate shortlisting
- Interview status management
- Candidate selection and rejection
- Multi-stage recruitment rounds
- Student recruitment result management

### Admin Module

- Centralized administration dashboard
- Student management
- Recruiter approval and rejection
- Account suspension and reactivation
- Company management
- Job management
- Bulk student import using CSV
- Placement drive management
- Announcement management
- Recruitment monitoring

### Authentication and Security

- JWT-based authentication
- Role-based access control
- Password hashing using bcrypt
- Protected frontend routes
- Backend authorization middleware
- Request input validation
- Helmet security middleware
- CORS configuration
- Password reset token expiration
- Single-use password reset tokens
- Private cloud resume storage
- Environment-based credential management

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS, HTML |
| Programming Language | JavaScript |
| Routing | React Router |
| HTTP Client | Axios |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| API Architecture | REST |
| ORM | Prisma |
| Database | TiDB Cloud (MySQL-compatible) |
| Authentication | JSON Web Tokens |
| Password Security | bcrypt |
| File Storage | Supabase Storage |
| Email Service | Brevo |
| Backend Hosting | Render |
| Frontend Hosting | Render, GitHub Pages |
| API Testing | Postman, PowerShell |
| Version Control | Git and GitHub |

---

## System Architecture

```mermaid
flowchart TD
    S[Student]
    R[Recruiter]
    A[Administrator]

    S --> F
    R --> F
    A --> F

    F[React Frontend]
    F -->|HTTPS REST API| B[Node.js and Express Backend]

    B --> M[Authentication and Authorization]
    M --> C[Controllers]
    C --> L[Business Logic Services]

    L --> P[Prisma ORM]
    P --> D[(TiDB Cloud Database)]

    L --> SS[Supabase Private Storage]
    L --> E[Brevo Email Service]
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, authorization, validation and business logic.

Prisma provides database access to TiDB Cloud, while Supabase manages resume files and Brevo handles password recovery emails.

---

## Backend Architecture

The backend follows a layered architecture:

```text
Client Request
      |
      v
Express Routes
      |
      v
Authentication / Authorization
      |
      v
Request Validation
      |
      v
Controllers
      |
      v
Business Logic Services
      |
      v
Prisma ORM / Cloud Services
      |
      v
Database / Storage
```

### Responsibilities

- **Routes:** Define API endpoints.
- **Middleware:** Handle authentication, authorization and validation.
- **Controllers:** Process requests and responses.
- **Services:** Implement business logic.
- **Prisma:** Manage database queries and transactions.
- **Configuration:** Manage database and external service connections.

---

## Database Design

The application manages relationships between major recruitment entities, including:

- Users
- Students
- Recruiters
- Companies
- Jobs
- Applications
- Saved jobs
- Placement drives
- Recruitment rounds
- Recruitment results
- Notifications
- Password reset tokens

Database constraints and application-level validation help maintain consistency and prevent duplicate or invalid operations.

---

## Recruitment Workflow

```mermaid
flowchart TD
    A[Student Registration] --> B[Student Profile and Resume]
    C[Recruiter Registration] --> D[Admin Approval]
    D --> E[Recruiter Publishes Job]

    B --> F[Explore Jobs]
    E --> F

    F --> G{Eligible Student?}

    G -->|No| H[Application Restricted]
    G -->|Yes| I[Submit Application]

    I --> J[Recruiter Reviews Application]
    J --> K[Shortlisting]
    K --> L[Recruitment Rounds]
    L --> M{Final Decision}

    M --> N[Selected]
    M --> O[Rejected]
```

---

## REST API Overview

Base URL:

```text
https://campusconnect-backend-qrwt.onrender.com/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/login | Authenticate user |
| GET | /auth/me | Retrieve authenticated user |
| POST | /auth/forgot-password | Request password reset |
| POST | /auth/reset-password | Reset password |
| PATCH | /auth/change-password | Change password |

### Jobs

| Method | Endpoint | Description |
|---|---|---|
| GET | /jobs | Retrieve jobs |
| GET | /jobs/:id | Retrieve job details |
| POST | /jobs | Create job |
| PATCH | /jobs/:id | Update job |
| PATCH | /jobs/:id/status | Update job status |

### Student Profile

| Method | Endpoint | Description |
|---|---|---|
| PATCH | /students/profile | Update permitted profile details |

### Resume Management

| Method | Endpoint | Description |
|---|---|---|
| GET | /resumes/me | Retrieve resume metadata |
| POST | /resumes/me | Upload or replace resume |
| DELETE | /resumes/me | Delete resume |
| GET | /resumes/me/file | Preview resume |
| GET | /resumes/me/download | Download resume |
| GET | /resumes/students/:studentId/file | Authorized student resume access |

### Administration and Statistics

| Method | Endpoint | Description |
|---|---|---|
| GET | /statistics | Retrieve public platform statistics |
| GET | /admin/stats | Retrieve protected admin statistics |

This table provides a selected overview of the REST API.

---

## Project Structure

```text
CampusConnect/
|
|-- backend/
|   |-- prisma/
|   |   |-- schema.prisma
|   |   |-- migrations/
|   |
|   |-- src/
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- app.js
|   |   |-- server.js
|   |
|   |-- package.json
|   |-- prisma.config.ts
|   |-- .env.example
|
|-- frontend-react/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- services/
|   |
|   |-- package.json
|   |-- vite.config.js
|
|-- frontend/
|-- database/
|-- documentation/
|-- postman/
|-- scripts/
|-- README.md
```

The `frontend-react` directory contains the current React application. The `frontend` directory contains the earlier HTML, CSS and JavaScript prototype.

---

## Local Development

### Prerequisites

- Node.js 24.x
- npm
- Git
- A compatible MySQL or TiDB database
- Supabase account for cloud resume storage
- Brevo account for email functionality

### 1. Clone the repository

```bash
git clone https://github.com/tripti-dey/CampusConnect.git
cd CampusConnect
```

### 2. Install backend dependencies

```bash
cd backend
npm ci
```

### 3. Configure environment variables

Copy the backend `.env.example` file to `.env`.

Configure the required database, authentication, frontend URL, storage and email settings according to the environment template.

Never commit real credentials or secret keys.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

For a new, dedicated development database, apply the existing migrations:

```bash
npx prisma migrate deploy
```

Do not run database initialization or seed commands against an existing production database without reviewing their behavior.

### 5. Start the backend

Review the available scripts:

```bash
npm run
```

Use the development or start script defined in `backend/package.json`.

### 6. Install frontend dependencies

Open another terminal:

```bash
cd CampusConnect/frontend-react
npm ci
```

Create a `.env.development.local` file and configure:

```env
VITE_API_BASE_URL=https://campusconnect-backend-qrwt.onrender.com/api
```

This configuration connects the local frontend to the deployed backend. For isolated development, replace it with your local backend API URL.

### 7. Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite.

### Production Build

```bash
npm run build
```

---

## Deployment

| Component | Platform |
|---|---|
| React Frontend | Render Static Site |
| Secondary Frontend Deployment | GitHub Pages |
| Express Backend | Render Web Service |
| Relational Database | TiDB Cloud |
| Resume Storage | Supabase |
| Transactional Email | Brevo |

The application uses HTTPS communication and environment-specific configuration.

---

## Testing and Quality Assurance

Manual functional testing and direct API testing have covered:

- Student registration and authentication
- Recruiter registration and approval
- Role-based dashboard restrictions
- Job creation, editing and closing
- Student eligibility validation
- Duplicate application prevention
- Application status management
- Resume upload and download
- Student profile editing
- Admin student and recruiter management
- CSV student import
- Password reset email delivery
- Password reset and change password
- Invalid and reused reset token rejection
- Unauthenticated API request rejection
- Invalid JWT rejection
- Cross-role API authorization
- Environment file tracking protection
- Homepage mobile responsiveness

Additional resource-ownership and security checks remain part of the final verification process.

---

## Engineering Concepts Demonstrated

- Full-stack application development
- REST API design
- Layered backend architecture
- Relational database modeling
- Authentication and authorization
- Database transactions
- Business rule validation
- Cloud database integration
- Private object storage
- Transactional email integration
- Responsive web development
- Environment-based configuration
- Production deployment
- API testing and debugging
- Git-based version control

---

## Future Enhancements

- Advanced placement analytics
- Automated interview scheduling
- Resume parsing and skill extraction
- AI-based job recommendations
- Automated integration and end-to-end testing
- Expanded OpenAPI documentation
- CI/CD quality checks
- Enhanced application monitoring

---

## Project Status

The core application is implemented and deployed.

Final security verification, technical documentation and project review are ongoing.

---

## Repository

[CampusConnect on GitHub](https://github.com/tripti-dey/CampusConnect)

Developed as a full-stack campus placement and recruitment management project.
