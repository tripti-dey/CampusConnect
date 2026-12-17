
# CampusConnect — System Architecture

## 1. Architecture Overview

CampusConnect uses a client-server architecture with a layered backend and cloud-based infrastructure.

The application separates user interface, business logic, database operations and external service integrations.

## 2. High-Level System Architecture

```mermaid
flowchart TD
    S[Student]
    R[Recruiter]
    A[Administrator]

    S --> F
    R --> F
    A --> F

    F[React and Vite Frontend]
    F -->|HTTPS and JSON| B[Express REST API]

    B --> M[Authentication and Authorization]
    M --> C[Controllers]
    C --> L[Business Logic Services]

    L --> P[Prisma ORM]
    P --> D[(TiDB Cloud)]

    L --> SS[Supabase Private Storage]
    L --> E[Brevo Email Service]
```

## 3. Frontend Architecture

The frontend is developed using React and Vite.

### Responsibilities

- Render responsive user interfaces.
- Manage authentication state.
- Provide role-specific dashboards.
- Validate user input.
- Communicate with backend APIs.
- Display recruitment information.
- Handle loading states and errors.

### Component Structure

```mermaid
flowchart TD
    A[React Application] --> R[React Router]
    A --> C[Context Providers]

    R --> P[Public Pages]
    R --> PR[Protected Routes]

    PR --> S[Student Dashboard]
    PR --> RC[Recruiter Dashboard]
    PR --> AD[Admin Dashboard]

    P --> UI[Reusable Components]
    S --> UI
    RC --> UI
    AD --> UI

    UI --> API[API Service Layer]
    API --> AX[Axios HTTP Client]
    AX --> B[Express Backend]
```

### Frontend Design Concepts

- Component-based architecture
- Reusable UI components
- React Context API
- React Hooks
- Client-side routing
- Protected routes
- Centralized API communication
- Responsive CSS
- Homepage statistics caching

## 4. Backend Architecture

The backend uses Node.js and Express.js with a layered architecture.

```mermaid
flowchart TD
    A[Incoming HTTP Request]
    A --> B[Express Application]
    B --> C[Security Middleware]
    C --> D[API Routes]
    D --> E[Authentication and Authorization]
    E --> F[Request Validation]
    F --> G[Controllers]
    G --> H[Services]
    H --> I[Prisma ORM]
    I --> J[(Database)]
    H --> K[External Cloud Services]
```

### Architecture Layers

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints |
| Middleware | Authentication, authorization and request processing |
| Validators | Validate incoming request data |
| Controllers | Coordinate HTTP requests and responses |
| Services | Implement business logic |
| Prisma ORM | Database queries and transactions |
| Configuration | Manage external service connections |

The separation of responsibilities improves maintainability and makes individual modules easier to debug and test.

## 5. Authentication Architecture

CampusConnect uses JWT-based authentication and role-based access control.

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant B as Express Backend
    participant D as Database

    U->>F: Enter login credentials
    F->>B: POST /api/auth/login
    B->>D: Retrieve user
    D-->>B: User record
    B->>B: Verify password and account status
    B->>B: Generate JWT
    B-->>F: JWT and user information
    F->>F: Store authentication state
    F-->>U: Open role-specific dashboard

    F->>B: Protected request with Bearer token
    B->>B: Validate token and permissions
    B-->>F: Authorized response
```

### Security Mechanisms

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization.
- Account status restrictions.
- Protected frontend routes.
- Backend input validation.
- Environment-based secret management.
- Helmet security headers.
- CORS configuration.

Frontend route protection improves the user experience, but backend authorization is responsible for enforcing access permissions.

## 6. Job Application Architecture

```mermaid
sequenceDiagram
    participant S as Student
    participant F as Frontend
    participant B as Backend
    participant D as Database

    S->>F: Apply for job
    F->>B: Submit application request
    B->>B: Verify authentication
    B->>D: Retrieve student and job
    D-->>B: Student and job information
    B->>B: Check job status and eligibility
    B->>D: Check existing application

    alt Application is permitted
        B->>D: Create application
        D-->>B: Application record
        B-->>F: Success response
        F-->>S: Application confirmation
    else Application is restricted
        B-->>F: Error response
        F-->>S: Display reason
    end
```

### Business Rules

- Students must satisfy job eligibility requirements.
- Closed jobs cannot accept new applications.
- Duplicate applications are prevented.
- Recruiters manage applications associated with their jobs.
- Application status changes are stored in the database.

## 7. Resume Storage Architecture

Resume files are stored separately from relational database records.

Supabase Storage stores PDF files, while TiDB Cloud stores resume metadata.

```mermaid
sequenceDiagram
    participant S as Student
    participant F as Frontend
    participant B as Backend
    participant SS as Supabase Storage
    participant D as TiDB Cloud

    S->>F: Select PDF resume
    F->>B: Upload resume
    B->>B: Validate file and authentication
    B->>SS: Upload PDF
    SS-->>B: Upload confirmation
    B->>D: Save resume metadata
    D-->>B: Database confirmation
    B-->>F: Upload success
    F-->>S: Display resume information
```

### Design Considerations

- Private storage bucket.
- PDF file validation.
- Maximum upload size of 5 MB.
- Unique storage filenames.
- Authorized resume preview and download.
- Resume replacement and deletion.
- Cleanup and reconciliation logic for failed metadata updates.

The database stores metadata rather than the complete PDF file.

## 8. Password Recovery Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database
    participant E as Brevo

    U->>F: Request password reset
    F->>B: Submit email
    B->>D: Process reset token record
    B->>E: Send password reset email
    E-->>U: Password reset link

    U->>F: Open reset link
    F->>B: Submit token and new password
    B->>D: Validate reset token
    B->>B: Hash new password
    B->>D: Update password and invalidate token
    B-->>F: Reset confirmation
```

### Security Features

- Time-limited password reset tokens.
- Single-use reset links.
- Invalid token rejection.
- Secure password hashing.
- Expired token cleanup.

## 9. Database Architecture

CampusConnect uses TiDB Cloud, a MySQL-compatible relational database.

Prisma ORM provides database access and schema management.

### Database Responsibilities

- Store user accounts and roles.
- Store student academic information.
- Store recruiter and company information.
- Manage jobs and applications.
- Store recruitment rounds and results.
- Maintain placement drive records.
- Store resume metadata.
- Manage notifications and password reset records.

### Data Integrity

- Primary keys
- Foreign keys
- Unique constraints
- Relational queries
- Database transactions
- Application-level validation

## 10. Deployment Architecture

```mermaid
flowchart TD
    G[GitHub Repository]

    G --> RF[Render Static Site]
    G --> GP[GitHub Pages]
    G --> RB[Render Backend Service]

    RF -->|HTTPS REST API| RB
    GP -->|HTTPS REST API| RB

    RB -->|Secure Database Connection| T[(TiDB Cloud)]
    RB -->|Storage API| S[Supabase]
    RB -->|Email API| E[Brevo]
```

| Component | Hosting Platform |
|---|---|
| Primary Frontend | Render Static Site |
| Secondary Frontend | GitHub Pages |
| Backend | Render Web Service |
| Database | TiDB Cloud |
| File Storage | Supabase |
| Email | Brevo |
| Source Code | GitHub |

## 11. Performance Considerations

- Vite production builds.
- Client-side statistics caching.
- Reusable frontend components.
- Separate file and relational data storage.
- Centralized HTTP client.
- Database connection management.
- Scheduled job expiration.
- Scheduled password token cleanup.

## 12. Architecture Trade-offs

### Advantages

- Separation of frontend and backend.
- Independent deployment of application layers.
- Centralized business logic.
- Relational data consistency.
- Managed cloud infrastructure.
- Modular and maintainable code.

### Limitations

- Free-tier backend cold-start delays.
- Dependency on external cloud services.
- Single backend deployment rather than distributed microservices.
- Additional automated integration testing is desirable.
- No verified production load-testing benchmark.

## 13. Future Architecture Improvements

- Redis caching.
- Background job queues.
- Automated integration testing.
- Continuous integration pipelines.
- Centralized logging and monitoring.
- Expanded API documentation.
- Load testing and performance benchmarking.

## 14. Conclusion

CampusConnect demonstrates a modular full-stack architecture integrating a React frontend, Express backend, relational cloud database, private object storage and transactional email services.

The architecture supports centralized campus recruitment workflows while separating presentation, business logic and data management responsibilities.

