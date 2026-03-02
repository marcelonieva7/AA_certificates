# Architecture

**Analysis Date:** 2026-03-02

## Pattern Overview

**Overall:** Client-Side React SPA with Repository Pattern and IndexedDB Storage

**Key Characteristics:**
- Single Page Application (SPA) built with React 19 and React Router 7
- Client-side data persistence using IndexedDB (browser-based NoSQL database)
- Repository pattern for data access abstraction
- Context API for global state (database, toast notifications, modals, theme)
- Custom hooks as the primary interface between components and data layer

## Layers

**Presentation Layer (UI):**
- Purpose: Render UI components and handle user interactions
- Location: `src/components/` and `src/pages/`
- Contains: React components, pages, UI primitives
- Depends on: Hooks layer for data
- Used by: React Router for page navigation

**Hooks Layer (Business Logic):**
- Purpose: Encapsulate state management and data operations
- Location: `src/hooks/`
- Contains: Custom React hooks for data fetching, filtering, UI state
- Depends on: Repository layer for data access
- Used by: Components in Presentation layer

**Repository Layer (Data Access):**
- Purpose: Abstract IndexedDB operations behind repository interfaces
- Location: `src/db/repository/`
- Contains: Repository classes implementing CRUD operations
- Depends on: IndexedDB via DBManager
- Used by: Hooks layer

**Database Layer (Storage):**
- Purpose: Manage IndexedDB connection and schema
- Location: `src/db/config.ts`, `src/db/DBProvider.tsx`
- Contains: DBManager singleton, database initialization, seed data
- Depends on: Browser IndexedDB API
- Used by: Repository layer via DBContext

**Context Layer (Global State):**
- Purpose: Provide global services and state to the component tree
- Location: `src/context/`
- Contains: Context providers for database, modals, toasts, theme
- Depends on: Hooks and database layer
- Used by: AppProviders composition

## Data Flow

**Read Flow (e.g., displaying members):**

1. Component (`Members.tsx`) calls `useMember()` hook
2. Hook initializes `MemberRepository` with database instance from context
3. Repository queries IndexedDB via `getAll()` method
4. Results returned to hook, stored in React state
5. Component re-renders with data

**Write Flow (e.g., adding a member):**

1. Component calls `addMember()` from hook
2. Hook invokes `repository.add(newMember)`
3. Repository performs IndexedDB `add()` operation
4. On success, hook updates local state
5. Component re-renders to reflect changes

**Filter Flow:**

1. User interacts with filter controls
2. `useMembersFilters` hook dispatches actions to reducer
3. Filter state updates in reducer (`src/reducers/members/filtersReducer.ts`)
4. `useFilteredMembers` hook derives filtered data from source + filters
5. Component re-renders with filtered results

## Key Abstractions

**Repository Pattern:**
- Purpose: Encapsulate data access logic behind typed interfaces
- Examples: `src/db/repository/members.ts`, `src/db/repository/templates.ts`, `src/db/repository/settings.ts`
- Pattern: Abstract base class `IndexedDBRepository<T, NewT>` with generic CRUD operations

**Custom Hooks:**
- Purpose: Bridge components with data/business logic
- Examples: `src/hooks/members/useMembers.ts`, `src/hooks/useModal.ts`, `src/hooks/useDB.ts`
- Pattern: Return tuple-like object with data + actions

**Context Providers:**
- Purpose: Inject dependencies and global state into component tree
- Examples: `DBProvider`, `ModalProvider`, `ToastProvider`
- Pattern: Composed in `AppProviders` using functional composition

## Entry Points

**Application Entry:**
- Location: `src/main.tsx`
- Triggers: Browser loads `index.html` which imports main.tsx
- Responsibilities: Bootstrap React with StrictMode, render App component, load global styles

**App Entry:**
- Location: `src/App.tsx`
- Triggers: Rendered by main.tsx
- Responsibilities: Configure routing with React Router, apply dark mode/theme colors, compose providers

**Provider Composition:**
- Location: `src/components/AppProviders.tsx`
- Triggers: Used by App.tsx
- Responsibilities: Compose HashRouter, DBProvider, ToastProvider, ModalProvider, MotionConfig

**Database Initialization:**
- Location: `src/db/DBProvider.tsx`
- Triggers: Mounted by AppProviders
- Responsibilities: Initialize IndexedDB, provide database instance via context

## Error Handling

**Strategy:** Error boundaries and try-catch in async operations

**Patterns:**
- DBProvider throws on initialization error (line 30)
- Hooks catch IndexedDB errors and store in error state
- Components display loading states while fetching, error states on failure
- Modal has variant support for "danger" type confirmations

## Cross-Cutting Concerns

**Routing:** React Router 7 with HashRouter (for file:// compatibility)
- Routes defined in `App.tsx`
- Layout wrapper in `src/components/Layout.tsx`

**Styling:** Tailwind CSS 4 with custom theme
- Configuration: `vite.config.ts` with `@tailwindcss/vite` plugin
- Theme variables in `src/styles/theme.css`

**Animation:** Motion (Framer Motion 12)
- Used in Layout transitions, Modal, Toast, Slide components

**Validation:** Zod + React Hook Form
- Used in member form validation

**PDF Generation:** jsPDF + html-to-image
- Used in certificate generation

---

*Architecture analysis: 2026-03-02*
