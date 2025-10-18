# Backend Structure Document

## 1. Backend Architecture

This section describes how the backend is organized, the design patterns and frameworks in use, and how the system remains scalable, maintainable, and performant.

### Overall Design
- Uses Next.js App Router with **API Routes** to handle all server-side logic and HTTP endpoints.
- Adopts a **service-layer pattern**: API route handlers delegate business logic to standalone service modules, keeping routes thin and easy to read.
- Leverages **Drizzle ORM** for type-safe database access, reducing runtime errors and improving developer feedback.
- Structures code in a **monorepo-like fashion** under `/app`, `/components`, `/lib`, `/db`, allowing frontend and backend to share types, utilities, and business logic.

### Scalability and Performance
- **Server Components & Server Actions** (Next.js) render data-heavy pages on the server, reducing client bandwidth and improving SEO.
- **Horizontal scaling** supported by containerization: each instance runs the same code in Docker containers, behind a load balancer.
- **Drizzle queries** are optimized and use connection pooling to prevent database overload.
- **Caching layer** (Redis) for frequently read data (e.g., project listings, professional profiles) to reduce database load.

### Maintainability
- **TypeScript everywhere** ensures consistent types from database models to API inputs and UI props.
- **Separation of concerns**: clear folders for `api` routes, `services` (business logic), `db` schema, and `lib` utilities.
- **Linting and formatting** enforced with ESLint and Prettier, plus pre-commit hooks to maintain code consistency.

## 2. Database Management

This section covers the choice of database technology, how data is structured and accessed, and key data management practices.

### Technology Stack
- **Type:** Relational (SQL) database
- **System:** PostgreSQL (hosted on AWS RDS)
- **ORM:** Drizzle ORM for schema definition, migrations, and type-safe queries

### Data Structure and Access
- Data is normalized into tables representing users, profiles, projects, bids, payments, etc.
- **Connection pooling** is configured via environment variables to handle concurrent requests efficiently.
- **Migrations** managed through Drizzle’s CLI to evolve the database schema in a controlled manner.
- **Seed scripts** populate essential lookup data (e.g., roles, badge criteria) during setup.

### Best Practices
- All database credentials and connection strings stored in a secrets manager (e.g., AWS Secrets Manager).
- **Backups** scheduled daily with point-in-time recovery enabled.
- **Read replicas** can be enabled to offload read traffic from the primary database under high load.

## 3. Database Schema

### Human-Readable Overview
- **users**: Stores user credentials and basic account info.
- **profiles**: Extends users with role (`client`, `professional`, `admin`) and KYC status.
- **projects**: Client-posted initiatives with title, description, budget, status.
- **bids**: Professional proposals linked to projects, including amount and message.
- **custom_packages**: Optional service offerings that professionals attach to their profile.
- **reviews**: Client feedback on completed projects, rating and comments.
- **chat_messages**: Real-time conversation entries between client and professional.
- **payments**: Escrow transactions, status (`pending`, `completed`, `refunded`).
- **transactions**: Audit log of all monetary events.

### PostgreSQL Schema (sample)
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE profiles (
  user_id INT PRIMARY KEY REFERENCES users(id),
  role VARCHAR(20) NOT NULL CHECK (role IN ('client','professional','admin')),
  kyc_status VARCHAR(20) DEFAULT 'pending',
  display_name VARCHAR(100),
  avatar_url TEXT
);

CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  client_id INT REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  budget NUMERIC(12,2),
  status VARCHAR(20) DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE bids (
  id SERIAL PRIMARY KEY,
  project_id INT REFERENCES projects(id) ON DELETE CASCADE,
  professional_id INT REFERENCES users(id),
  amount NUMERIC(12,2) NOT NULL,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Additional tables follow similar patterns:
-- custom_packages, reviews, chat_messages, payments, transactions
```

## 4. API Design and Endpoints

APIs are built in a **RESTful** style using Next.js API routes. Authentication and authorization middleware protect sensitive routes.

### Key Endpoints
- **/api/auth/**
  - `POST /api/auth/login`: User login (email/password or OAuth callback)
  - `POST /api/auth/logout`: Invalidate session
  - `GET /api/auth/session`: Retrieve user session

- **/api/users/**
  - `GET /api/users/me`: Fetch current user profile
  - `PUT /api/users/me`: Update profile or KYC details

- **/api/projects/**
  - `GET /api/projects`: List or search projects
  - `POST /api/projects`: Create a new project (clients only)
  - `GET /api/projects/:id`: Retrieve project details
  - `PUT /api/projects/:id`: Update project (owner only)
  - `DELETE /api/projects/:id`: Delete project (owner only)

- **/api/bids/**
  - `POST /api/bids`: Place a bid on a project
  - `GET /api/bids?projectId=`: List bids for a project (owner only)

- **/api/chat/**
  - `GET /api/chat/:roomId/messages`: Fetch chat history
  - `POST /api/chat/:roomId/messages`: Send a new message

- **/api/payments/**
  - `POST /api/payments/escrow`: Initiate escrow payment
  - `POST /api/payments/webhook`: Handle payment events (stripe or other)

- **/api/admin/** (admin-only)
  - `GET /api/admin/users`: List all users
  - `GET /api/admin/stats`: Platform analytics

## 5. Hosting Solutions

### Environment
- **Cloud Provider:** AWS (Elastic Container Service for Docker, RDS for PostgreSQL)
- **Container Registry:** AWS ECR to store Docker images
- **Continuous Deployment:** GitHub Actions to build, test, and push images on every commit

### Benefits
- **Reliability:** Multi-AZ deployments for RDS and ECS ensure high availability
- **Scalability:** ECS Auto Scaling adjusts the number of container instances based on traffic
- **Cost-Effectiveness:** Pay-as-you-go billing and rightsizing of resources

## 6. Infrastructure Components

### Load Balancing and CDN
- **Application Load Balancer (ALB):** Routes incoming HTTP(S) traffic to healthy ECS tasks
- **CloudFront CDN:** Caches static assets (images, JS bundles) at edge locations for faster delivery

### Caching and Messaging
- **Redis (ElastiCache):** In-memory cache for frequently accessed data (project lists, sessions)
- **Message Queue (SQS):** Decouples asynchronous tasks like email notifications or PDF generation

### Storage and Secrets
- **S3 Buckets:** Stores user uploads (profile pictures, project files) with lifecycle policies
- **AWS Secrets Manager:** Securely holds database credentials, API keys, and OAuth secrets

## 7. Security Measures

- **Authentication:** NextAuth.js (or Clerk) with OAuth providers (Google, Apple) and email/password fallback
- **Authorization:** Role-Based Access Control (RBAC) enforced in middleware for client, professional, and admin routes
- **Encryption:** HTTPS everywhere (TLS 1.2+), data-at-rest encryption for RDS and S3
- **Input Validation:** Zod schemas validate all incoming API requests to prevent malformed data
- **Rate Limiting:** API Gateway or middleware limit requests per IP to guard against brute-force attacks
- **Vulnerability Scanning:** Regular scans of Docker images and dependencies
- **PCI Compliance:** Follows best practices for handling payment data, leverages Stripe Connect for secure escrow flow

## 8. Monitoring and Maintenance

- **Logging:** Structured logs sent to AWS CloudWatch Logs, with log-level control
- **Error Tracking:** Sentry monitors runtime errors and performance issues in production
- **Metrics & Alerts:** CloudWatch Metrics and Datadog dashboards track CPU, memory, request latencies, error rates; automated alerts on thresholds
- **Health Checks:** ALB health checks verify container readiness; automatic replacement of unhealthy tasks
- **Maintenance Strategy:** Rolling updates via ECS deployments, nightly maintenance window for database upgrades, regular dependency audits

## 9. Conclusion and Overall Backend Summary

Legia.io’s backend is built on a modern, robust foundation:
- **Next.js API Routes** for seamless integration with the frontend and SSR/SSG capabilities
- **PostgreSQL + Drizzle ORM** for a reliable, type-safe data layer
- **Docker + AWS ECS/RDS** for scalable, consistent deployments
- **Comprehensive security, monitoring, and maintenance practices** to protect user data and ensure uptime

This architecture aligns with the project’s goal of delivering a high-end, professional marketplace. It supports rapid feature development (AI chat generator, escrow payments, real-time chat), maintains strong type safety, and ensures the system can grow with user demand.