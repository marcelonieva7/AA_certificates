# Codebase Structure

**Analysis Date:** 2026-03-02

## Directory Layout

```
adminPanel/
├── src/
│   ├── components/          # React components
│   │   ├── members/        # Member-specific components
│   │   └── UI/             # Reusable UI primitives
│   ├── context/            # React context providers
│   ├── db/                 # Database layer
│   │   ├── repository/     # Repository implementations
│   │   └── types.ts        # DB-specific types
│   ├── hooks/              # Custom React hooks
│   │   └── members/       # Member-specific hooks
│   ├── pages/             # Route page components
│   ├── reducers/          # State reducers
│   │   └── members/       # Member-related reducers
│   ├── styles/            # CSS files
│   │   ├── animations/    # Animation keyframes
│   │   ├── components/    # Component-specific styles
│   │   └── utilities/     # Utility classes
│   ├── types.ts           # Core type definitions
│   ├── utils.ts           # Utility functions
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── vite-env.d.ts      # Vite type definitions
├── index.html             # HTML entry point
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
├── vite.config.ts         # Vite configuration
└── .planning/codebase/    # Documentation
```

## Directory Purposes

**`src/components/`:**
- Purpose: React UI components
- Contains: Page components, layout components, UI primitives
- Key files: `Layout.tsx`, `Sidebar.tsx`, `AppProviders.tsx`, `SetUp.tsx`

**`src/components/UI/`:**
- Purpose: Reusable, generic UI primitives
- Contains: Modal, Toast, Toggle, Slide, Img, FormError
- Key files: `Modal.tsx`, `Toast.tsx`, `Toggle.tsx`, `Slide.tsx`

**`src/components/members/`:**
- Purpose: Member domain components
- Contains: MemberList, MemberForm, MemberSave, MemberCalendar, MembersFilter
- Key files: `MemberList.tsx`, `MemberForm.tsx`, `MemberCalendar.tsx`

**`src/context/`:**
- Purpose: React context definitions
- Contains: Database, modal, toast contexts
- Key files: `db-context.ts`, `modal-context.ts`, `toast-context.ts`

**`src/db/`:**
- Purpose: Database abstraction layer
- Contains: DBManager, DBProvider, constants, seed data, types
- Key files: `config.ts`, `DBProvider.tsx`, `constants.ts`, `seed.ts`

**`src/db/repository/`:**
- Purpose: Repository implementations for data access
- Contains: Base repository class, specific repositories
- Key files: `base.ts`, `members.ts`, `templates.ts`, `settings.ts`

**`src/hooks/`:**
- Purpose: Custom React hooks for business logic
- Contains: useDB, useModal, useToast, useDarkMode, useThemeColor, useSettings, useTemplates
- Key files: `useDB.ts`, `useModal.ts`, `useToast.ts`, `useDarkMode.ts`

**`src/hooks/members/`:**
- Purpose: Member-specific hooks
- Contains: useMembers, useFilteredMembers, useMembersFilters
- Key files: `useMembers.ts`, `useFilteredMembers.ts`, `useMembersFilters.ts`

**`src/pages/`:**
- Purpose: Route-level page components
- Contains: Dashboard, Members, Certificates, Flyers, Templates, Settings
- Key files: `Dashboard.tsx`, `Members.tsx`, `Certificates.tsx`, `Flyers.tsx`, `Templates.tsx`, `Settings.tsx`

**`src/reducers/`:**
- Purpose: State management reducers
- Contains: Member filters reducer
- Key files: `members/filtersReducer.ts`

**`src/styles/`:**
- Purpose: CSS styling
- Contains: Theme, base styles, component styles, utilities, animations
- Key files: `index.css`, `theme.css`, `base.css`

**`src/types.ts`:**
- Purpose: Core type definitions (Member, Template, Settings, New types)

**`src/utils.ts`:**
- Purpose: Utility functions (serialization, date formatting, file download)

## Key File Locations

**Entry Points:**
- `src/main.tsx`: React application bootstrap
- `index.html`: HTML entry point with root div

**Configuration:**
- `vite.config.ts`: Vite build configuration with path aliases (@/)
- `tsconfig.json`: TypeScript configuration (references tsconfig.app.json)
- `package.json`: Dependencies and scripts

**Core Logic:**
- `src/App.tsx`: Main application with routing setup
- `src/components/AppProviders.tsx`: Provider composition
- `src/db/config.ts`: IndexedDB manager singleton

**Routing:**
- `src/App.tsx`: Route definitions using react-router-dom

**Database:**
- `src/db/config.ts`: DBManager class
- `src/db/DBProvider.tsx`: React context provider
- `src/db/repository/base.ts`: Generic IndexedDB repository

## Naming Conventions

**Files:**
- Components: PascalCase with extension (.tsx, .ts)
  - Example: `MemberList.tsx`, `Modal.tsx`, `useMembers.ts`
- Hooks: camelCase, prefixed with "use"
  - Example: `useMembers.ts`, `useDB.ts`, `useModal.ts`
- Reducers: camelCase descriptive names
  - Example: `filtersReducer.ts`
- Utils: camelCase descriptive
  - Example: `utils.ts`
- Types: PascalCase
  - Example: `types.ts`, `members.ts`

**Directories:**
- General: lowercase with hyphens for multi-word
  - Example: `components/`, `hooks/`, `members/`, `reducers/`
- Component subdirectories: lowercase
  - Example: `components/members/`, `components/UI/`

**Types/Interfaces:**
- PascalCase
- Example: `Member`, `NewMember`, `Template`, `Settings`

## Where to Add New Code

**New Feature:**
- Primary code: `src/pages/` (for new route) or `src/components/` (for reusable component)
- Tests: Not currently present in codebase (no test directory)

**New Component/Module:**
- Implementation: `src/components/` or domain-specific subdirectory like `src/components/members/`
- UI primitives: `src/components/UI/`

**New Hook:**
- Implementation: `src/hooks/` for generic, `src/hooks/members/` for domain-specific

**New Repository:**
- Implementation: `src/db/repository/` extending `IndexedDBRepository` base class

**New Context:**
- Implementation: `src/context/` + integrate in `src/components/AppProviders.tsx`

**New Styles:**
- Component styles: `src/styles/components/`
- Utilities: `src/styles/utilities/`
- Animations: `src/styles/animations/`

**New Page/Route:**
- Add to `src/pages/`
- Register route in `src/App.tsx`

## Special Directories

**`.planning/codebase/`:**
- Purpose: Documentation generated by GSD mapper
- Generated: Yes
- Committed: Yes

**`node_modules/`:**
- Purpose: Installed npm dependencies
- Generated: Yes (by package manager)
- Committed: No (in .gitignore)

---

*Structure analysis: 2026-03-02*
