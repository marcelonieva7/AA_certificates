# Coding Conventions

**Analysis Date:** 2026-03-02

## Naming Patterns

**Files:**
- Components: PascalCase (e.g., `MemberForm.tsx`, `Toast.tsx`, `Layout.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useDarkMode.ts`, `useDB.ts`, `useToast.ts`)
- Utilities: camelCase (e.g., `utils.ts`)
- Types: PascalCase (e.g., `types/members.ts`)
- Reducers: camelCase (e.g., `filtersReducer.ts`)

**Functions:**
- camelCase (e.g., `serializeData`, `dateTo_YYYY_MM_DD`, `updateDarkModeClass`)
- Hooks always start with `use` (e.g., `useDarkMode`, `useMembers`)
- Helper functions are descriptive and action-based

**Variables:**
- camelCase (e.g., `isDarkMode`, `themeColor`, `members`, `templates`)
- Unused parameters prefixed with underscore (e.g., `_` in destructuring: `const { backgroundBlob: _, ...rest } = t`)

**Types:**
- PascalCase for interfaces and types (e.g., `Member`, `Template`, `Settings`)
- Generic type parameters also PascalCase (e.g., `Entity extends ValidKeyPath`)
- Type aliases use descriptive names (e.g., `New<T>`, `SerializableTemplate`)

## Code Style

**Formatting:**
- ESLint with TypeScript ESLint plugin
- 2-space indentation
- Single quotes for strings
- Trailing commas where appropriate

**Linting:**
- Tool: ESLint 9.x with flat config (`eslint.config.js`)
- Extends: `js.configs.recommended`, `tseslint.configs.recommended`, `reactHooks.configs.flat.recommended`, `reactRefresh.configs.vite`
- Key rules enforced:
  - `@typescript-eslint/no-unused-vars`: Error level with `varsIgnorePattern: '^_'`, `argsIgnorePattern: '^_'`
  - `no-unused-vars`: Off (handled by TypeScript rule)
- No Prettier configuration detected (relies on ESLint formatting)

## Import Organization

**Order:**
1. React core imports (`import React from 'react'`)
2. External library imports (`import { Routes, Route } from 'react-router-dom'`, `import clsx from 'clsx'`)
3. Internal component/hook imports (e.g., `import { Layout } from '@/components/Layout'`)
4. Type imports (e.g., `import type { Member, NewMember } from '@/types'`)
5. CSS/Styles imports (e.g., `import 'material-symbols/outlined.css'`)

**Path Aliases:**
- `@/*` maps to `src/*` (configured in `vite.config.ts` and `tsconfig.app.json`)

## Error Handling

**Patterns:**
- Try/catch blocks for async operations with user-friendly error messages in Spanish
- Custom error messages via `throw new Error('message')`
- Context hooks throw errors if used outside provider:
  ```typescript
  const ctx = useContext(DBContext);
  if (!ctx) {
    throw new Error("useDB must be used within DBProvider");
  }
  ```
- Toast notifications for UI-level errors (see `MemberForm.tsx` lines 134-143)
- Form validation using `react-hook-form` with `setError` for field-level errors

**Error Messages:**
- Spanish language (`'El nombre es obligatorio'`, `'Formato inválido: separador no encontrado'`)
- Descriptive, actionable messages

## Logging

**Framework:** None (using console for debugging only)

**Patterns:**
- Minimal logging in production code
- Debug logging through browser developer tools when needed
- No structured logging library

## Comments

**When to Comment:**
- Minimal inline comments, preferring self-documenting code
- Type comments for complex type definitions (e.g., `// ISO string YYYY-MM-DD`)
- Section markers in larger files (e.g., `// ----------------- Toast container & item -----------------`)

**JSDoc/TSDoc:**
- Not extensively used
- Some props documented via TypeScript types

## Function Design

**Size:**
- Functions typically 20-80 lines
- Complex forms split into smaller helper functions
- Reusable logic extracted to utilities (e.g., `dateTo_YYYY_MM_DD`, `serializeData`)

**Parameters:**
- Typed parameters with TypeScript
- Default values for optional parameters
- Destructuring commonly used

**Return Values:**
- Explicit return types for functions
- Promises for async operations
- Conditional early returns for validation

## Module Design

**Exports:**
- Named exports for most modules
- Default export for page components (`export default App`, `export default Dashboard`)
- Barrel files not used (direct imports from feature directories)

**Hooks Pattern:**
- Custom hooks return objects with typed properties
- Context providers wrap children pattern
- Composition via context and props

---

*Convention analysis: 2026-03-02*
