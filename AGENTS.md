<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Context & Agent Guidelines

## 1. Project Overview

**Project Name:** `next-js-template-industry-standard`  
**Repository Type:** Production-ready, industry-standard enterprise web application template  
**Runtime & Package Manager:** Bun (`bun@1.3.10`)  
**Core Technologies:**

- **Framework:** Next.js 16 (App Router, React Server Components, Server Actions)
- **UI Library:** React 19 (`react` & `react-dom` 19.2.x)
- **Language:** TypeScript 5 (Strict Mode, Bundler Resolution)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`), OKLCH Color Space, `tw-animate-css`
- **UI Component Primitives:** shadcn / `@base-ui/react` (Base UI instead of legacy Radix primitives)
- **Icons:** `lucide-react`
- **State Management:** Redux Toolkit 2.x + RTK Query
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Theming & Dark Mode:** `next-themes` (Light, Dark, and System modes with SSR hydration safety)
- **PWA & Offline:** Native Progressive Web App with custom Service Worker, VAPID Web Push notifications (`web-push`), dynamic Web Manifest, and Add-to-Home-Screen prompt

---

## 2. Directory & Architecture Structure

The project follows a **Feature-Sliced / Modular Architecture** combined with Next.js App Router conventions.

```text
├── public/                     # Static assets directly served by Next.js
│   ├── pwa/                    # Dedicated PWA assets (app icons, maskables, apple-touch-icon, push badges)
│   ├── images/                 # Static illustrations / images
│   ├── favicon.ico             # Default browser favicon
│   └── sw.js                   # Custom Service Worker (pre-caching, push listener, notification clicks)
├── src/
│   ├── app/                    # Next.js App Router (Routing, Layouts, Server Actions)
│   │   ├── (main)/             # Main marketing & public route group
│   │   │   ├── (auth)/         # Authentication route group (login, register, etc.)
│   │   │   ├── test-notification/ # Push notification management testing center
│   │   │   │   └── page.tsx    # Test-notification page route
│   │   │   ├── layout.tsx      # Main layout wrapper
│   │   │   └── page.tsx        # Homepage route delegating to feature components
│   │   ├── api/                # Next.js API Route Handlers (Edge / Node endpoints)
│   │   ├── dashboard/          # Authenticated application / dashboard route group
│   │   │   ├── layout.tsx      # Dashboard layout with permanent sidebar-07, header, breadcrumbs & theme toggle
│   │   │   └── page.tsx        # Dashboard entry page
│   │   ├── actions.ts          # Root server actions (e.g. Web Push subscription management)
│   │   ├── error.tsx           # Global error boundary (client component)
│   │   ├── loading.tsx         # Root loading spinner/skeleton
│   │   ├── not-found.tsx       # Custom 404 page
│   │   ├── layout.tsx          # Root layout: Fonts, ThemeProvider, ReduxProvider, NotificationPrompt, InstallAppPrompt, SEO Metadata
│   │   ├── globals.css         # Tailwind v4 import, OKLCH theme tokens, dark mode variables
│   │   ├── manifest.ts         # Dynamic webmanifest generator powered by config/site.ts
│   │   ├── robots.ts           # Dynamic robots.txt configuration
│   │   └── sitemap.ts          # Dynamic sitemap.xml configuration
│   ├── assets/                 # Local media assets imported directly into components
│   ├── components/             # Reusable, cross-feature components
│   │   ├── app-sidebar.tsx     # Application sidebar (sidebar-07) with brand logo and navigation
│   │   ├── theme-provider.tsx  # Next-themes ThemeProvider wrapper (shadcn standard)
│   │   ├── theme-toggle.tsx    # Re-export of ThemeToggle / ModeToggle
│   │   ├── layouts/            # Reusable header, footer, sidebar layouts (navbar.tsx, dashboard-breadcrumb.tsx)
│   │   ├── pwa/                # PWA UI components (InstallAppPrompt, InstallPrompt, NotificationPrompt, PushNotificationManager)
│   │   ├── shared/             # General shared components (ConfirmModal, FormError / FormFieldWrapper, PaginationWithParams, SearchWithDebounce, ThemeToggle)
│   │   └── ui/                 # Atomic design UI primitives (@base-ui/react with CVA: alert-dialog, avatar, badge, breadcrumb, button, card, checkbox, collapsible, dropdown-menu, input, label, separator, sheet, sidebar, skeleton, tabs, tooltip)
│   ├── config/                 # Centralized configuration modules
│   │   ├── navigation.ts       # Application navigation menus and route links
│   │   └── site.ts             # Central source of truth for metadata, SEO, branding, PWA config
│   ├── features/               # Modular Feature-Sliced modules (domain-driven)
│   │   └── [feature-name]/     # e.g., auth, home, demo, notifications
│   │       ├── api/            # API communication layers:
│   │       │   ├── [name].api.ts     # Client-side RTK Query endpoints
│   │       │   └── [name].server.ts  # Server Component native fetch endpoints
│   │       ├── components/     # Feature-specific UI components
│   │       │   ├── index.tsx   # Root component entrypoint orchestrating all sections
│   │       │   ├── [section]/  # Section folder in kebab-case (e.g. banner, faq, google-reviews)
│   │       │   │   ├── [section]-section.tsx # Main section layout/container
│   │       │   │   ├── [section]-actions.tsx # Action buttons / triggers
│   │       │   │   ├── [section]-card.tsx    # Card / item level subcomponent
│   │       │   │   └── [section]-client.tsx  # Client boundary subcomponents if needed
│   │       │   └── [other-section]/ # Additional section-specific subfolders
│   │       ├── hooks/          # Feature-specific custom React hooks
│   │       ├── schemas/        # Zod validation schemas
│   │       ├── types/          # Feature-specific TypeScript interfaces
│   │       └── utils/          # Feature-specific helper logic
│   ├── hooks/                  # Global, shared React custom hooks
│   ├── lib/                    # Reusable library configurations & utilities
│   │   ├── api/
│   │   │   ├── axios.ts        # Shared Axios instance, auth/error interceptors, and typed apiClient helper
│   │   │   └── fetch.ts        # Type-safe native fetch wrapper (apiFetch) for Server Components
│   │   ├── constants/          # Application-wide constants
│   │   ├── validations/        # Global validation schemas
│   │   ├── base-url.ts         # Environment-based API base URL resolver
│   │   ├── base-socket-url.ts  # Environment-based WebSocket base URL resolver
│   │   ├── pwa-utils.ts        # PWA & Web Push utilities (subscribeToPush, unsubscribeFromPush, getCurrentPushSubscription, urlBase64ToUint8Array)
│   │   └── utils.ts            # Tailwind class merger (cn = clsx + tailwind-merge)
│   ├── services/               # Shared cross-cutting API services
│   │   └── common.service.ts   # Shared RTK Query mutations & queries
│   ├── proxy.ts                # Next.js 16 route proxy protecting /dashboard routes
│   ├── store/                  # Global Redux Toolkit state management
│   │   ├── slices/             # Redux slices (auth.slice.ts, etc.)
│   │   ├── base-api.ts         # RTK Query root api configuration with token injection & tag types
│   │   ├── hooks.ts            # Typed Redux hooks (useAppDispatch, useAppSelector)
│   │   ├── index.ts            # Store factory makeStore() configuration
│   │   └── provider.tsx        # Client ReduxProvider using useRef to avoid SSR hydration leaks
│   ├── types/                  # Global shared TypeScript interfaces
│   │   ├── auth.ts             # Global authentication user & Redux auth state types
│   │   └── common.ts           # Unified API response structures (TResponse, T_ApiResponse, TMeta, TError)
│   └── utils/                  # Global helper functions
│       └── removeEmptyFields.ts # Utility to sanitize filter/search query objects
```

---

## 3. Core Coding Patterns & Architecture Rules

### 3.1 Feature-Sliced Modularity

- **Domain First:** Whenever adding a business feature (e.g. `products`, `orders`, `profile`), place it inside `src/features/<feature-name>/`.
- **Root Entrypoint via `components/index.tsx`:**
  - Every feature provides a `src/features/<feature-name>/components/index.tsx` file as the root component entrypoint exported to the route.
  - `index.tsx` acts as the orchestrator/composer that imports and structures all section components.
- **Section-Based Component Folders (Kebab-Case):**
  - Inside `src/features/<feature-name>/components/`, organize UI components into **dedicated subfolders per section/widget** using `kebab-case` (e.g., `banner/`, `faq/`, `google-reviews/`, `how-it-works/`, `nationwide-coverage/`, `our-services/`, `trusted-by/`, `why-choose-us/`).
  - **Kebab-Case File Naming:** All component files inside section folders follow strict `kebab-case.tsx` naming (e.g., `banner-section.tsx`, `banner-actions.tsx`, `banner-rating.tsx`, `banner-video.tsx`, `faq.tsx`, `faq-card.tsx`, `google-reviews.tsx`, `review-card.tsx`).
- **Component Granularity (Small, Focused Pieces):**
  - Avoid large, monolithic files. Break complex views down into single-responsibility, atomic subcomponents (actions, ratings, cards, previews, modals, badges).
  - Distinguish client-side interactive subcomponents cleanly when necessary (e.g. `google-reviews2-client.tsx` with `"use client"`).
- **No `pages/` Directory Inside Features:**
  - Route files (`src/app/**/page.tsx`) remain lean and import the feature's root component directly from `@/features/<feature-name>/components` (e.g., `import Home from "@/features/home/components";`).
- **Do not bloat `src/components/`:** Only truly generic, domain-agnostic UI elements belong in `src/components/ui/` or `src/components/shared/`.
- **Dedicated Type Folders:** Always place feature-specific interfaces/types in `src/features/<feature-name>/types/` split file-wise by domain/section (e.g., `login.types.ts`, `hero.types.ts`) and import directly from those files (no `types/index.ts` barrel), and place cross-feature/global types in `src/types/`, rather than defining domain/API types inline inside `api/`, `components/`, `schemas/`, or `store/slices/`.

### 3.2 Dual Data-Fetching Strategy

This project adopts a clear separation between **Server-Side** and **Client-Side** data fetching:

1. **Server Components & Server Actions (SSR / SSG):**
   - Use `apiFetch<T>` from `@/lib/api/fetch.ts` inside Server Components or `[feature].server.ts`.
   - Leverages native Next.js `fetch` caching and revalidation (`next: { revalidate, tags }`).
   - Use Server Actions (`"use server"`) in `actions.ts` or feature-specific action files for server-executed mutations.
2. **Client Components & Interactive State (RTK Query):**
   - Use RTK Query endpoint definitions inside `[feature].api.ts` by injecting endpoints into `baseApi` (`@/store/base-api`).
   - Automatically handles caching, optimistic updates, and cache invalidation via `tagTypes` (`"Auth"`, `"User"`, `"Product"`, `"Order"`).
   - Automatically attaches the `Authorization: Bearer <token>` header from `RootState.auth.accessToken`.

### 3.3 State Management (Redux Toolkit)

- **SSR-Friendly Store Factory:** The Redux store is created via `makeStore()` in `@/store/index.ts`.
- **No Global Singleton in Client Components:** In `@/store/provider.tsx`, the store is instantiated using React `useRef` to prevent cross-request pollution during SSR.
- **Typed Hooks:** Always use `useAppDispatch()` and `useAppSelector()` from `@/store/hooks.ts` instead of raw `useDispatch` and `useSelector`.

### 3.4 Standardized API Types & Error Handling

- Use the standard types declared in `@/types/common.ts`:
  - `TResponse<T>`: Standard response with `data`, `meta`, `error`, `success`, `message`.
  - `T_ApiResponse<T>`: Simple response payload with `data`, `success`, `message`.
  - `TMeta`: Pagination metadata (`limit`, `page`, `total`, `totalPage`).
  - `TError`: Standard API error structure.
  - `TQueryParam`: `{ key: string; value: string | undefined }`.
- Clean empty parameters before submitting queries using `removeEmptyFields(queryObject)` from `@/utils/removeEmptyFields`.

### 3.5 URL-Driven State for Search & Pagination

- Keep filter, search, and pagination state in URL search parameters rather than volatile React state.
- **Mandatory Standard for Search (`SearchWithDebounce`):**
  - **Always use `SearchWithDebounce` (`@/components/shared/SearchWithDebounce`) whenever search functionality is needed anywhere across the application or on any project.** Never create ad-hoc text inputs or un-debounced search fields.
  - Automatically synchronizes search queries to URL search parameters (`?search=` by default, customizable via `name`).
  - Built-in 500ms debounce (configurable via `debounceMs`) to eliminate redundant API requests and router navigations.
  - Automatically resets pagination (`?page=1`, configurable via `pageParamName`) upon new search queries to prevent empty page states.
  - Built-in `isLoading` state: when `isLoading={true}` (e.g. while RTK Query or server search is pending), replaces the search icon with a smooth animated spinner (`Loader2`).
  - Built-in clear button (`X`) using shadcn primitives, with 100% theme-aware semantic OKLCH variables (zero hardcoded colors).
- **Mandatory Standard for Pagination (`PaginationWithParams`):**
  - Use `PaginationWithParams` (`@/components/shared/PaginationWithParams`) for server-compatible, bookmarkable pagination controls with theme-aware OKLCH tokens, an optional rows-per-page limit dropdown (`showLimit={true}`), an optional debounced jump-to-page input with total pages validation (`showJumpToPage={true}`), and an optional total items range display (`totalItems` / `total`, e.g. "1-05 of 18 items") with fully responsive, non-wrapping layout architecture.
- **Mandatory Standard for Confirmation, Warning & Delete Dialogs (`ConfirmModal`):**
  - **Always use `ConfirmModal` (`@/components/shared/ConfirmModal`) whenever user confirmation or warning is required before sensitive or irreversible actions.** Never use browser `window.confirm()` or create ad-hoc dialogs.
  - Built directly on top of shadcn `@/components/ui/alert-dialog` primitives (`@base-ui/react`) with accessible focus restoration and keyboard trapping.
  - Presets via `variant` prop (`"danger"` | `"warning"` | `"info"` | `"default"`, default: `"danger"`):
    - `"danger"`: Red destructive badge with trash icon and destructive confirm action button.
    - `"warning"`: Amber caution badge with alert triangle icon for non-destructive warnings (e.g. unsaved changes).
    - `"info"`: Primary accent info badge.
    - `"default"`: Neutral confirmation style.
  - Supports both controlled mode (`open`, `onOpenChange`) and uncontrolled trigger mode (`trigger={<Button ...>}`).
  - Built-in async Promise handling: if `onConfirm` returns a `Promise`, automatically triggers internal `isLoading` with animated `Loader2` spinner, disables cancel/confirm actions, and waits for resolution.
  - Supports external `isLoading` and customizable `loadingText` (e.g. "Deleting...", "Saving...").
  - 100% theme-aware OKLCH semantic color tokens with zero hardcoded colors.

### 3.6 PWA & Web Push Implementation

- **Configuration:** Managed centrally in `src/config/site.ts` (`siteInfo.pwa`).
- **Dynamic Manifest:** Generated via Next.js Metadata Route `src/app/manifest.ts`.
- **Hydration-Safe Client Probing:** Query browser-only APIs (`navigator.standalone`, `window.matchMedia`, `PushManager`, `Notification`) safely to avoid Next.js hydration mismatches.
- **Top-Center Notification Access Prompt (`NotificationPrompt.tsx`):**
  - Mounted globally in `src/app/layout.tsx`.
  - Automatically pops up from the top-middle of the screen for first-time visitors when push notifications are supported and unconfigured.
  - Clicking **Enable Notifications** triggers `subscribeToPush()` and saves decision to `localStorage` (`pwa_notification_prompt_choice: "accepted"`).
  - Clicking **Not now** / close saves decision to `localStorage` (`pwa_notification_prompt_choice: "dismissed"`) so the prompt is never shown again.
  - Dispatches `pwa_notification_choice_saved` event upon user choice to seamlessly trigger downstream onboarding steps.
  - Includes `window.__resetNotificationPrompt()` dev helper for easy testing.
- **Top-Center Sequential App Install Prompt (`InstallAppPrompt.tsx`):**
  - Mounted globally in `src/app/layout.tsx`.
  - Sequential Onboarding: Checks `pwa_notification_prompt_choice` in `localStorage` first, ensuring it only prompts after the notification modal choice is made (or on subsequent visits).
  - Standalone Check: Automatically suppresses if the app is already running in standalone mode (`display-mode: standalone` or `navigator.standalone`).
  - Device-Adaptive Messaging:
    - Mobile: Displays "Add to Home Screen" with native mobile iconography and benefits. Includes an interactive guide for iOS Safari (`Share ⎋ -> Add to Home Screen ⊞`).
    - Desktop: Displays "Install Application" with desktop download prompts.
  - Decision Persistence: Saves choice (`pwa_install_prompt_choice: "accepted" | "dismissed"`) so users are never prompted again once dismissed or installed.
  - Includes `window.__resetInstallPrompt()` dev helper for easy testing in console.
- **Testing & Management Console (`/test-notification`):**
  - Dedicated dashboard (`src/features/notifications/components/NotificationManager.tsx`) to inspect subscription status, browser permissions, quick preset templates, live payload dispatching, and recent delivery history.
- **Service Worker:** Located at `/sw.js` with lifecycle pre-caching, auto-claim, push notification event handling, and notification click navigation.
- **Modular Push Utilities (`@/lib/pwa-utils.ts`):** Reusable functions (`subscribeToPush()`, `unsubscribeFromPush()`, `getCurrentPushSubscription()`, `isPushSupported()`) allowing any component across the application to subscribe/unsubscribe without code duplication.
- **VAPID Security:** Keys configured via environment variables. Conversion to `Uint8Array` handled in `@/lib/pwa-utils.ts`.

---

## 4. Styling & UI Design Patterns

### 4.1 Tailwind CSS v4 & OKLCH Theme

- Tailwind CSS v4 is used with PostCSS (`@tailwindcss/postcss`).
- Global CSS is imported in `src/app/globals.css` with `@import "tailwindcss";`, `@import "tw-animate-css";`, and `@import "shadcn/tailwind.css";`.
- All color variables use the **OKLCH** color format for superior gamut and perceived brightness consistency.
- **Strict Semantic Color Variables (No Hardcoded Hex/Arbitrary Values):**
  - Always use Tailwind CSS semantic theme variables (e.g., `text-primary`, `bg-secondary`, `bg-card`, `text-foreground`, `border-border`, `text-muted-foreground`, `bg-accent`, `bg-destructive`).
  - **Never use hardcoded hex or arbitrary values** like `text-[#ffffff]`, `bg-[#000000]`, `text-[#123456]`, or `border-[#e5e5e5]`. All elements must remain theme-aware.
- **Dark Mode Variable Synchronization:**
  - Dark mode is configured via `@custom-variant dark (&:is(.dark *));`.
  - **Whenever `:root` color settings are updated or customized in `globals.css`, the `.dark` variables must also be updated and matched accordingly** based on the root scheme to ensure harmonious contrast, inverted luminance levels, and consistent visual balance across both modes.
- **Dark Mode Implementation (`next-themes` + shadcn):**
  - Managed via `next-themes` wrapped in `src/components/theme-provider.tsx` and mounted in `src/app/layout.tsx`.
  - Root `html` tag includes `suppressHydrationWarning` to eliminate theme attribute mismatch logs.
  - Automatically respects user system preferences with seamless `"light"`, `"dark"`, and `"system"` switching.
- **Unified Theme Switcher Component (`ThemeToggle`):**
  - Located at `src/components/shared/ThemeToggle.tsx` (re-exported at `@/components/theme-toggle`).
  - Supports two presentation styles via `variant` prop (`"tab"` | `"dropdown"`, default: `"tab"`):
    - `variant="tab"`: Segmented control using shadcn `<Tabs>` with Light, Dark, System triggers.
    - `variant="dropdown"`: Compact icon trigger button with shadcn `<DropdownMenu>` containing icon + label options and active checkmark indicators.
  - Hydration-safe using `useSyncExternalStore` for immediate, flicker-free client mounting.

### 4.2 UI Component Architecture (shadcn / @base-ui/react)

- **Strict shadcn Usage (No Native Form/Control Elements):** Always use shadcn components (`@/components/ui/*`). Never use raw native HTML controls (e.g. `<button>`, `<input>`, `<select>`, `<dialog>`) when building UI.
- **Install Exclusively via CLI:** Always add missing UI components using the official CLI command:
  ```bash
  bunx --bun shadcn@latest add <component-name>
  ```
  Do NOT handcraft, write from scratch, or copy-paste primitive components from third-party sites. The CLI ensures proper configuration with `components.json` (`base-vega` style, `@base-ui/react` primitives, Tailwind v4 variables).
- Components in `src/components/ui/` use **`@base-ui/react`** primitives (e.g. `ButtonPrimitive`, `InputPrimitive`) rather than older Radix UI packages.
- Component styling is decoupled using `class-variance-authority` (`cva`) and merged via `cn()` (`clsx` + `tailwind-merge`).
- UI components accept semantic variants (e.g., `variant: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"`) and size tokens (`"xs" | "sm" | "default" | "lg" | "icon"`).

### 4.3 Typography & Design Polish

- Configured with Google Fonts in `src/app/layout.tsx`: `Inter` (sans), `Geist` (sans), `Geist_Mono` (mono).
- High visual aesthetics: Glassmorphism (`backdrop-blur-*`), subtle borders (`border-border/50`), refined roundedness (`rounded-xl`, `rounded-2xl`), and responsive padding.

---

## 5. SEO & Metadata Conventions

- **Centralized Single Source of Truth:** Never hardcode metadata, site titles, or URLs inside layouts or components. Always configure or read from `siteInfo` in `src/config/site.ts`.
- **Root Layout Metadata:** Fully configured in `src/app/layout.tsx` for:
  - Title templates (`%s | Next.js`)
  - OpenGraph images and descriptions
  - Twitter Card large preview
  - Apple Web App capability
  - Structured JSON-LD `Organization` schema
- **Dynamic Search Engine Assets:**
  - `src/app/sitemap.ts` generates `/sitemap.xml`
  - `src/app/robots.ts` generates `/robots.txt`
  - `src/app/manifest.ts` generates `/manifest.webmanifest`
- **Mandatory Route-Level Page Metadata & Canonical URLs (Standard Practice):**
  - **Every page route (`src/app/**/page.tsx`) must export a typed `Metadata` object** from `next`.
  - Must include:
    - `title`: Page-specific title (automatically rendered via the root `%s | Next.js` template or direct title).
    - `description`: Clean, descriptive summary of the page for search engines.
    - `alternates.canonical`: The canonical relative path for the page (e.g., `"/"`, `"/test-notification"`, `"/dashboard"`).
  - **Standard Implementation Pattern:**
    ```typescript
    import { Metadata } from "next";

    export const metadata: Metadata = {
      title: "Page Title",
      description: "Descriptive page summary for SEO indexing.",
      alternates: {
        canonical: "/route-path",
      },
    };
    ```

---

## 6. Environment Variables & Development Workflow

### 6.1 Environment Variables Setup

Refer to `.env.example`:

```bash
# REST API Endpoints
NEXT_PUBLIC_BASEURL_DEV=http://localhost:5000/api/v1
NEXT_PUBLIC_BASEURL_PROD=https://api.example.com/api/v1

# WebSocket Endpoints
NEXT_PUBLIC_BASEURL_SOCKET_URL_DEV=http://localhost:5000
NEXT_PUBLIC_BASEURL_SOCKET_URL_PROD=https://api.example.com

# PWA Web Push (VAPID)
# Generated via: npx web-push generate-vapid-keys
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_vapid_key_here
VAPID_PRIVATE_KEY=your_private_vapid_key_here
VAPID_SUBJECT=mailto:support@example.com
```

### 6.2 Key Commands (Bun)

- **Start Development Server:** `bun run dev`
- **Development with HTTPS (for PWA testing):** `bun run dev --experimental-https`
- **Build Production Bundle:** `bun run build`
- **Start Production Server:** `bun run start`
- **Lint Codebase:** `bun run lint`
- **Add shadcn UI Component:** `bunx --bun shadcn@latest add <component-name>`

---

## 7. Instructions for AI Agents & Developers

1. **Check Existing Patterns First:** When creating a new feature, mirror the existing `src/features/auth` and `src/features/demo` pattern.
2. **Do Not Hardcode Configurations:** Use `src/config/site.ts` for metadata, branding, and PWA options.
3. **Keep Client vs Server Boundaries Crisp:**
   - Add `"use client"` only when components use React hooks, browser APIs, or event listeners.
   - Prefer React Server Components for data fetching and heavy rendering.
4. **Preserve Next.js Agent Block:** Always preserve the `<!-- BEGIN:nextjs-agent-rules -->` block generated by Next.js at the top of this file.
5. **Always Keep `AGENTS.md` Updated (Living Documentation):**
   - Whenever introducing a new architectural pattern, global service, store slice, or new shared/common component (in `src/components/shared/`, `src/components/ui/`, `src/lib/`, etc.), **immediately document it in this file**.
   - Keep the directory structure tree, coding conventions, and environment variables in sync with any modifications made to the project.
6. **Decompose into Small, Focused Components with Section-Based Folders:**
   - Always break UI down into small, single-responsibility pieces. Never write large, monolithic components.
   - **Section Folders:** Group components by section inside `src/features/<feature-name>/components/<section-name>/` using `kebab-case` folder names (e.g., `banner/`, `faq/`, `google-reviews/`, `how-it-works/`, `our-services/`).
   - **File Naming:** Name component files in `kebab-case.tsx` (e.g., `banner-section.tsx`, `banner-actions.tsx`, `faq-card.tsx`, `review-card.tsx`).
   - **Root Orchestrator:** Compose these sections together inside `src/features/<feature-name>/components/index.tsx`.
   - **Client Boundaries:** Isolate `"use client"` to the smallest possible subcomponents (e.g., `[section]-client.tsx`) to keep outer sections as Server Components.
7. **Always Use shadcn UI Components (No Native HTML Controls & CLI Installation Only):**
   - **Never use native HTML control elements** (e.g., raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`). Always use shadcn components from `@/components/ui/` (e.g., `<Button>`, `<Input>`, `<Select>`, `<Textarea>`, `<Dialog>`).
   - **Always install new components via the CLI command:** Whenever a UI primitive is needed that does not yet exist in `src/components/ui/`, **always** run:
     ```bash
     bunx --bun shadcn@latest add <component-name>
     ```
   - **Never install or create UI components any other way:** Do NOT manually copy-paste from third-party sites or create custom primitives by hand. Always let the shadcn CLI install the configured `@base-ui/react` primitives.
8. **Always Implement Page Metadata & Canonical URLs (Mandatory SEO Standard):**
   - **Never omit metadata on any page:** Every `src/app/**/page.tsx` must export a typed `Metadata` object containing `title`, `description`, and `alternates: { canonical: "..." }`.
   - Never create blank or metadata-free routes. Always adhere to:
     ```typescript
     import { Metadata } from "next";

     export const metadata: Metadata = {
       title: "Page Title",
       description: "Page description for search engines.",
       alternates: {
         canonical: "/canonical-path",
       },
     };
     ```
9. **Always Use Tailwind CSS Color Variables (No Hardcoded Colors & Sync Dark Mode):**
   - **Semantic Variables Only:** Always style components using defined Tailwind color variables (e.g. `text-primary`, `bg-secondary`, `bg-card`, `text-foreground`, `border-border`, `text-muted-foreground`, `bg-destructive`).
   - **Never Use Hardcoded Values:** Do NOT write raw arbitrary colors like `text-[#ffffff]`, `bg-[#000000]`, `text-[#1e293b]`, or `border-[#cbd5e1]`.
   - **Sync `.dark` with `:root` Changes:** Whenever editing or introducing theme colors in `:root` in `src/app/globals.css`, always update and match the corresponding `.dark` variables based on the root palette to maintain balanced contrast, inverted lightness, and dark-mode elegance.
10. **Theme Management & ThemeToggle Component Usage:**
    - Always use the shared `<ThemeToggle />` component (`@/components/shared/ThemeToggle` or `@/components/theme-toggle`) whenever presenting theme switching options to the user.
    - Provide the appropriate variant for the context:
      - `variant="tab"` (default): Ideal for settings views, cards, or hero control centers.
      - `variant="dropdown"`: Ideal for compact headers, navigation bars, or floating toolbars.
    - Never manually mutate `document.documentElement` class names or bypass `next-themes`; always use `useTheme()` for reactive theme changes.
11. **Confirmation, Warning & Delete Action Dialogs (`ConfirmModal`):**
    - Always use `<ConfirmModal />` from `@/components/shared/ConfirmModal` for delete confirmations, irreversible action warnings, or discard prompts.
    - Select the appropriate variant (`variant="danger"` for deletions; `variant="warning"` for unsaved changes/caution).
    - Provide asynchronous `onConfirm` functions when dispatching deletions to allow the built-in `Loader2` spinner and disabled state to prevent duplicate submissions.




