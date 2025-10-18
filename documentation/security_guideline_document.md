# Legiaio Marketplace Platform Security Guidelines

This document outlines the security principles, best practices, and implementation requirements for the Legiaio Marketplace Platform. It is intended to guide developers, DevOps engineers, and architects to build and maintain a secure, resilient, and privacy-preserving application by design.

---

## 1. Introduction & Scope

- **Purpose:** Establish security controls covering authentication, data protection, input validation, API security, infrastructure hardening, and dependency management for the Legiaio codebase (`angganurf/legiaio-marketplace-platform`).
- **Audience:** Developers, Security Engineers, DevOps, QA.
- **Tech Stack Summary:** Next.js (App Router), React, TypeScript, Tailwind CSS, `shadcn/ui`, Drizzle ORM, PostgreSQL, Docker, Stripe Connect, WebSockets (e.g., Socket.IO), AI services (OpenAI/Midjourney).

---

## 2. Core Security Principles

1. **Security by Design:** Integrate security from day one.  
2. **Least Privilege:** Grant minimal permissions to services, containers, and users.  
3. **Defense in Depth:** Layer controls—network, host, application, data.  
4. **Input Validation & Output Encoding:** Treat all external inputs as untrusted.  
5. **Fail Securely:** Default to safe states on errors; avoid leaking sensitive details.  
6. **Keep Security Simple:** Favor clear, maintainable mechanisms.  
7. **Secure Defaults:** Ensure configurations ship in the most restrictive state.

---

## 3. Authentication & Access Control

### 3.1 Multi-Provider & KYC Flow

- Use a battle-tested library (e.g., NextAuth.js or Clerk) for OAuth providers (Google, Apple).  
- Enforce **KYC verification** for professionals: store KYC documents securely, track verification status in a tamper-resistant field.  
- **Secrets Management:** Store OAuth credentials in a vault or managed secrets store (AWS Secrets Manager, HashiCorp Vault).

### 3.2 Passwords & MFA

- If using passwords, enforce strong policies: min length ≥ 12, complexity rules, periodic rotation.  
- Hash with Argon2 or bcrypt, unique per-user salts.  
- **MFA:** Mandatory for professionals and admins; optional for clients. Support TOTP or hardware tokens.

### 3.3 Session & Token Management

- Issue **HTTP‐only**, **Secure**, `SameSite=Strict` cookies for session tokens.  
- If using JWTs: sign with RS256 or HS256, validate `alg`, check `exp` on every request.  
- Enforce **idle** and **absolute** timeouts server-side.  
- Protect against session fixation: regenerate session IDs on login.

### 3.4 Role-Based Access Control (RBAC)

- Define roles: `client`, `professional`, `admin`.  
- Enforce authorization server-side on every API route and page: never rely solely on UI checks.  
- Map roles to permissions: e.g., only `admin` can access `/app/admin` routes; only `professional` can create custom packages.

---

## 4. Input Handling & Processing

### 4.1 Server-Side Validation

- Use Zod or io-ts schemas to validate and sanitize every API request.  
- Mirror client-side `react-hook-form` validations with server-side checks.  

### 4.2 Prevent Injection Attacks

- Use Drizzle ORM’s parameterized queries for all database interactions.  
- Never concatenate user data into SQL strings.  
- Sanitize any dynamic template inputs.

### 4.3 XSS & CSP

- Escape or encode all user content before rendering in the DOM (React escapes by default; double-check dangerouslySetInnerHTML usage).  
- Implement a **Content Security Policy** via Next.js middleware or headers: only trusted script sources, disallow inline scripts.

### 4.4 File Upload Security

- Validate file type, extension, MIME type, and size limits for avatar uploads or KYC documents.  
- Store uploads outside the webroot (e.g., S3 buckets with restrictive ACLs).  
- Scan uploads with malware-detection (e.g., ClamAV).

---

## 5. Data Protection & Privacy

### 5.1 Encryption

- Enforce **TLS 1.2+** on all client–server and service–service channels.  
- At rest, enable PostgreSQL’s Transparent Data Encryption or underlying disk encryption.  

### 5.2 Secrets Management

- Do **not** commit API keys, DB passwords, or private keys to source control.  
- Use environment variables injected by a CI/CD secrets store or Docker secrets.  

### 5.3 Minimize PII Exposure

- Return only necessary fields in API responses (avoid `SELECT *`).  
- Mask or redact sensitive fields (e.g., partial email displays).  
- Purge or anonymize stale PII according to GDPR/CCPA retention policies.

---

## 6. API & Service Security

### 6.1 HTTPS Enforcement & Rate Limiting

- Redirect HTTP → HTTPS at the load-balancer or Next.js middleware.  
- Implement IP-based rate limiting on critical routes (auth, login, bidding APIs) to mitigate brute-force and DoS.

### 6.2 CORS & Allowed Origins

- Configure restrictive CORS policies: allow only legiaio.io, admin.legiaio.io.  
- Reject requests with unrecognized origins or missing credentials.

### 6.3 API Versioning & Minimal Exposure

- Prefix API routes with `/api/v1/…` and plan deprecation strategies for v2.  
- Expose only necessary endpoints; archive or disable unused routes.

---

## 7. Web Application Security Hygiene

### 7.1 CSRF Protection

- For state-changing requests, implement anti-CSRF tokens (Synchronizer Token Pattern) or use NextAuth.js’s built-in CSRF mechanisms.  

### 7.2 Security Headers

- Strict-Transport-Security: `max-age=63072000; includeSubDomains; preload`  
- X-Frame-Options: `DENY`  
- X-Content-Type-Options: `nosniff`  
- Referrer-Policy: `no-referrer-when-downgrade`  
- Content-Security-Policy: define script, style, font, and connect src lists.

### 7.3 Secure Cookies & Storage

- For Socket.IO/WebSocket auth tokens, avoid exposing tokens in query strings.  
- Do not store sensitive data in `localStorage` or `sessionStorage`.

### 7.4 Subresource Integrity (SRI)

- When loading third-party scripts/styles (e.g., CDN), include integrity hashes and use `crossorigin="anonymous"`.

---

## 8. Infrastructure & Configuration Management

### 8.1 Docker Hardening

- Use official, minimal base images (e.g., `node:18-alpine`).  
- Run processes under a non-root user.  
- Scan images regularly for vulnerabilities (e.g., Trivy).

### 8.2 Environment & Secrets

- Store configuration in environment variables or secrets stores; avoid `.env` in version control.  
- Rotate secrets periodically.

### 8.3 Network & Host Hardening

- Expose only necessary ports (80, 443) in production.  
- Restrict SSH or database access to whitelisted IP ranges or VPN.  
- Keep OS and container runtimes updated.

### 8.4 Disable Debug in Production

- Ensure `NODE_ENV=production`.  
- Disable verbose error traces and developer tools.

---

## 9. Dependency Management

- Use lockfiles (`package-lock.json`) for deterministic installs.  
- Regularly run SCA tools (GitHub Dependabot, Snyk) to detect CVEs.  
- Audit and prune unused packages to minimize attack surface.

---

## 10. Monitoring, Logging & Incident Response

- Implement structured logging (e.g., JSON logs) for API requests, errors, and security events.  
- Mask sensitive fields before logging.  
- Integrate alerting for anomalous patterns (e.g., repeated login failures, unexpected privilege escalations).  
- Prepare an incident response plan: roles, escalation paths, communication procedures.

---

## 11. Testing & Verification

- **Static Analysis:** ESLint security plugins, TypeScript strict mode.  
- **Dynamic Testing:** Penetration tests, DAST scans.  
- **Automated Tests:**  
  • Unit & integration tests (Vitest/Jest) for business logic (payments, bidding).  
  • E2E tests (Playwright/Cypress) for critical flows: auth, project posting, escrow checkout, chat.

---

## Conclusion

By following these guidelines, the Legiaio Marketplace Platform will achieve a robust security posture, safeguard user data, and maintain user trust. Security is a shared responsibility; review and update these controls continuously as the application evolves and new threats emerge.

**Stay vigilant. Build securely.**