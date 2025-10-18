# Frontend Guideline Document for Legiaio Marketplace Platform

This document outlines the frontend architecture, design principles, and technologies used in the Legiaio Marketplace Platform. It’s written in simple, everyday language so anyone on the team can understand how the frontend is set up and why it works the way it does.

## 1. Frontend Architecture

**Frameworks and Libraries**
- **Next.js (App Router)**: Provides file-based routing, server and client components, and server-side rendering out of the box. Ideal for SEO-friendly pages (like professional portfolios) and fast page loads.
- **React & TypeScript**: Offers a component-based structure and static typing to catch errors early and make the code easier to maintain.
- **Tailwind CSS & shadcn/ui**: A utility-first CSS framework plus a ready-made component library for building consistent, high-end interfaces quickly.
- **next-themes**: Manages light and dark mode toggles seamlessly.
- **react-hook-form**: Handles form state and validation in a performant way for all user input forms (sign-up, project posting, bids, etc.).

**Scalability**
- The file-based routing and nested layouts of Next.js let us add new sections (like `/projects` or `/admin`) without reworking the core.
- TypeScript and shared UI components (`shadcn/ui`) keep the code consistent as the team grows.

**Maintainability**
- Clear folder structure (`/app`, `/components`, `/lib`, `/styles`) separates concerns.
- Shared utilities and business logic live in `/lib`, avoiding duplication.
- A single source of truth for styles and theming via Tailwind’s config and CSS variables.

**Performance**
- Server components in Next.js reduce JavaScript sent to the browser for data-heavy pages.
- Automatic code splitting and lazy loading of components speed up initial page loads.
- Built-in image optimization (`next/image`) and asset compression ensure fast asset delivery.

## 2. Design Principles

**Usability**
- Clean, intuitive layouts using well-tested UI components.
- Clear call-to-action buttons and form feedback (loading, success, error states).

**Accessibility**
- Semantic HTML tags and ARIA attributes where needed.
- Sufficient color contrast for text and interactive elements.
- Keyboard navigability for all interactive components.

**Responsiveness**
- Mobile-first design with Tailwind’s responsive utilities.
- Flexible grid and flexbox layouts to adapt to different screen sizes.

**Consistency**
- Centralized style rules in the Tailwind config file.
- Matching typography and spacing across all pages.

## 3. Styling and Theming

**Styling Approach**
- **Tailwind CSS** (utility-first): We write small utility classes in our JSX for margins, padding, colors, etc.
- **BEM-inspired naming** in custom CSS modules (when needed) for component-level overrides.

**Theming**
- Light and dark modes managed by **next-themes**.
- CSS variables defined in `tailwind.config.js` for easy color and spacing adjustments.

**Visual Style**
- Modern flat design with subtle glassmorphism accents (frosted‐glass backgrounds for modals and cards).
- Focus on whitespace, clean lines, and high-resolution images to convey a luxury feel.

**Color Palette**
- Primary: #4F46E5 (Indigo)
- Secondary: #10B981 (Emerald)
- Accent: #F59E0B (Amber)
- Neutral Light: #F3F4F6 (Gray-100)
- Neutral Dark: #1F2937 (Gray-800)
- Feedback Success: #16A34A (Green-600)
- Feedback Error: #DC2626 (Red-600)

**Typography**
- Font Family: “Inter”, sans-serif for a modern, readable look.
- Font Weights: 400 (regular), 500 (medium), 700 (bold).
- Line Height: 1.5 for body text, 1.25 for headings.

## 4. Component Structure

**Organization**
- `/components`: Holds all shared UI components (buttons, inputs, cards).
  - Subfolders by feature: `/components/chat`, `/components/project`, `/components/dashboard`.
- Each component has its own folder:
  - `Button/` with `Button.tsx`, `Button.module.css`, `index.ts`.

**Reusability**
- Small, focused components (e.g., `Avatar`, `ProjectCard`, `BidForm`).
- Props interfaces defined in TypeScript for clear contracts.
- UI library (`shadcn/ui`) primitives extended only when necessary.

**Benefits**
- Easier to test and maintain a library of small components.
- Faster onboarding: new developers find and reuse existing components instead of reinventing them.

## 5. State Management

**Approach**
- **React Context API** for global state (e.g., user authentication, theme). Simple and built into React.
- **Local component state** with `useState` for isolated UI states.
- **react-hook-form** for form data and validation.

**Data Fetching**
- Using Next.js Server Components and `fetch` to get data on the server.
- Client components can revalidate or fetch fresh data as needed.

**Why This Works**
- Minimizes boilerplate compared to Redux.
- Keeps state close to where it’s used.
- Scales to large apps by combining context slices (e.g., `AuthContext`, `ThemeContext`).

## 6. Routing and Navigation

**File-Based Routing**
- All routes live under `/app`:
  - `/app/page.tsx` for the home page.
  - `/app/auth` for login/signup flows.
  - `/app/dashboard` for client and professional areas (conditional layouts by role).
  - `/app/projects/[id]` for project detail pages.
  - `/app/admin` for the admin panel.

**Navigation**
- Using Next.js `<Link>` component for internal navigation.
- `<NavBar>` and `<Sidebar>` components render menu items based on user role.
- Breadcrumbs for deep pages (project details, profile settings).

## 7. Performance Optimization

**Lazy Loading & Code Splitting**
- Dynamic imports (`next/dynamic`) for heavy components (e.g., chat window, AI generator).
- Only load UI library parts when needed.

**Image Optimization**
- Use `<Image>` from Next.js for automatic resizing, format selection, and lazy loading.

**Asset Optimization**
- Tree-shaking via ES modules.
- Purging unused CSS with Tailwind’s built-in purge feature.
- Brotli/Gzip compression configured on the server.

**Server-Side Rendering**
- Render data-heavy pages (professionals list, portfolios) on the server for faster first paint.
- Client-side hydration only for interactive parts.

## 8. Testing and Quality Assurance

**Unit Testing**
- **Vitest** for fast, lightweight unit tests of helper functions and small components.
- Mock Drizzle queries and Next.js APIs when needed.

**Integration Testing**
- **Jest** with React Testing Library for testing component interactions (forms, modals).

**End-to-End (E2E) Testing**
- **Playwright** or **Cypress** to validate critical user flows:
  - Sign up → Post project → Place bid → Complete escrow payment.

**Linting & Formatting**
- **ESLint** with TypeScript rules.
- **Prettier** for consistent code style, enforced via pre-commit hooks.

**Performance & Accessibility Checks**
- **Lighthouse** audits integrated into CI to catch regression in performance and accessibility.

## 9. Conclusion and Overall Frontend Summary

This frontend setup for the Legiaio Marketplace Platform combines modern frameworks (Next.js, React, TypeScript) and best practices (component-driven design, utility-first CSS, context-based state) to deliver:
- A **scalable** and **maintainable** codebase that grows with your feature set.
- A **high-performance** experience thanks to server rendering, code splitting, and optimized assets.
- A **consistent** and **accessible** design language powered by Tailwind CSS, shadcn/ui, and a clear theming system.
- A **robust** testing strategy ensuring reliability in critical marketplace flows.

By following these guidelines, any team member—from a frontend novice to an experienced engineer—can confidently develop, style, and maintain the Legiaio frontend without ambiguity.