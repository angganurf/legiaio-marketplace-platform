# Project Requirements Document (PRD)

## 1. Project Overview

Legia.io is a high-end, full-stack marketplace platform designed to connect clients with professional service providers—architects, contractors, designers, and more. The goal is to offer a polished, scalable environment where clients can post detailed project briefs and professionals can showcase portfolios, bid on projects, and manage milestones. This project will build on a robust starter template (`legiaio-marketplace-platform`) that handles common boilerplate: user authentication, protected dashboards, UI theming, database integration, and developer tooling.

By leveraging modern technologies (Next.js, TypeScript, Tailwind CSS, Drizzle ORM, Docker), Legia.io can focus development efforts on unique, high-value features: an AI-assisted project ideation chat, secure escrow payments, real-time messaging, and a comprehensive admin panel. Success will be measured by delivering a secure, performant MVP with core marketplace flows (project posting, bidding, chat, payments) and by setting a foundation for future advanced features (KYC, AI image generation, reputation badges).

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1.0)**
- Multi-provider user authentication (Email, Google, Apple) with role assignment (Client, Professional).
- Role-based protected dashboards: separate views and menus for Clients and Professionals.
- Client project CRUD: post new projects with title, description, budget, category.
- Professional bidding engine: view project list, submit bids, edit or withdraw bids.
- Real-time chat room between the client and each bidding professional (WebSockets).
- Escrow payment integration (Stripe Connect) to hold client funds and release on milestone completion.
- Basic admin panel skeleton: user management, project oversight, and payment reporting.
- Responsive, themed UI with light/dark modes using shadcn/ui and Tailwind CSS.
- PostgreSQL database schema for users, profiles, projects, bids, chats, payments.
- Dockerized development environment with easy setup scripts.

**Out-of-Scope (Future Phases)**
- Full KYC/AML verification flow for professionals.
- AI-powered image generation (Midjourney, Stable Diffusion) and on-platform design tools.
- Advanced search filters (geolocation, style preferences) beyond budget and category.
- Reputation and badge algorithm (LegiaPro Badge) powered by ratings and completion stats.
- Internationalization (i18n) for multiple languages.
- Deep analytics dashboards and financial forecasting in the admin panel.
- Mobile application (native iOS/Android) or React Native wrapper.

## 3. User Flow

A new user lands on the public homepage, browses featured professionals and platform benefits, then clicks "Sign Up." They choose a sign-in method (Email, Google, Apple), set basic profile info, and pick a role: Client or Professional. After login, they are redirected to their respective dashboard: Clients see a "Post Project" button and a list of their active and past projects; Professionals see a portfolio setup wizard and current bid opportunities.

Clients click "Post Project," fill in project details with form validation, and submit. The project appears in the Professionals’ feed in real time. A Professional browses, clicks "Place Bid," enters bid amount, timeline, and message, then sends. The Client receives a notification in their dashboard and the chat interface, opens the real-time chat room to discuss details, and when both agree, the Client triggers the escrow payment. The project status updates, milestones are managed, and upon completion, funds are released to the Professional.

## 4. Core Features

- **Authentication & Authorization**: Multi-provider login (Email, Google, Apple), role-based access (Client, Professional, Admin), session management.
- **Dashboards**: Distinct UI and navigation for Clients (project management) and Professionals (portfolio, bids, earnings).
- **Project Management**: Create, read, update, delete (CRUD) operations for project postings with validation.
- **Bidding Engine**: Professionals can bid on projects, edit or withdraw bids, and view bid status.
- **Real-Time Chat**: 1:1 WebSocket chat between Client and each Professional bid thread, with typing indicators and message history.
- **Escrow Payments**: Integration with Stripe Connect for holding and releasing funds by milestones.
- **Admin Panel**: Basic interface for viewing users, projects, bids, and payment transactions; restrict access to Admin role.
- **UI Theming**: Light/dark mode switching, global theme provider, responsive design.
- **Notifications**: In-app toast or banner notifications for new bids, messages, and payment events.
- **Database Models**: Postgres schemas for users, profiles, projects, bids, messages, payments; relations enforced at the ORM level.
- **Developer Tooling**: Docker compose setup, environment variable management, linting, Prettier formatting, and pre-commit Git hooks.

## 5. Tech Stack & Tools

- **Frontend**:
  - Next.js (App Router) for React SSR/SSG and API routes.
  - React + TypeScript for UI components.
  - Tailwind CSS + shadcn/ui for styling and prebuilt components.
  - next-themes for theme management.
  - react-hook-form + Zod for form state and validation.
- **Backend**:
  - Next.js API Routes (Node.js + TypeScript).
  - NextAuth.js (or extended Better Auth) for authentication.
  - Drizzle ORM for type-safe database access.
  - WebSocket library: Socket.IO or Pusher for real-time chat.
- **Database**:
  - PostgreSQL (hosted or Docker container).
- **Payments & AI**:
  - Stripe Connect for escrow payments.
  - OpenAI API for future AI chat generator (placeholder endpoints).
- **Deployment & DevOps**:
  - Docker & Docker Compose for local dev and CI.
  - Vercel or AWS for production hosting.
- **Testing & QA**:
  - Vitest/Jest for unit and integration tests.
  - Playwright/Cypress for end-to-end tests.
- **IDE/Plugins**:
  - Visual Studio Code with ESLint, Prettier, and recommended extensions.
  - Husky for Git hooks.
  - Optional AI coding assistant (Cursor) for developer productivity.

## 6. Non-Functional Requirements

- **Performance**: Initial page load under 2s on 3G/4G; API responses under 150ms under normal load.
- **Scalability**: Support 10,000 concurrent users; design for horizontal scaling of WebSocket servers.
- **Security**: HTTPS only; OWASP Top Ten protections; Role-Based Access Control (RBAC); CSRF and XSS defenses.
- **Data Compliance**: GDPR-ready with user data deletion and consent tracking; PCI-DSS compliance via Stripe.
- **Usability**: WCAG 2.1 AA accessibility standards; responsive on mobile, tablet, desktop.
- **Reliability**: 99.9% uptime SLA; automatic retries for transient errors; structured logging for audit trails.

## 7. Constraints & Assumptions

- Third-party services (Google/Apple OAuth, Stripe Connect, OpenAI) are available and within free/tiered limits.
- Hosting on Vercel or AWS supports Next.js SSR and WebSockets.
- Team will use Git workflows with protected main branches and code reviews.
- Database migrations handled via Drizzle CLI; assume no legacy data.
- Future KYC/AML and advanced AI modules will integrate via separate microservices or serverless functions.

## 8. Known Issues & Potential Pitfalls

- **API Rate Limits**: Stripe and OpenAI enforce quotas—implement exponential backoff and graceful degradation.
- **WebSocket Scaling**: Many concurrent chat rooms may require a dedicated message broker (Redis pub/sub) or a managed service (Pusher).
- **Database Schema Evolution**: Complex relations can lead to migration conflicts—define clear migration guidelines and versioning.
- **Payment Disputes**: Edge cases around refunds and disputes should be accounted for in business logic and UI messaging.
- **Form Validation**: Client/server mismatch—use shared Zod schemas to enforce identical rules.

Mitigations: cache frequently read data, centralize error handling middleware, write comprehensive tests for critical flows, and maintain clear documentation for external API integrations.

---
This PRD captures the full scope and clarity needed for an AI or development team to begin building Legia.io’s MVP without ambiguity. All core flows, tech choices, and constraints are documented to serve as the single source of truth for downstream technical specifications.