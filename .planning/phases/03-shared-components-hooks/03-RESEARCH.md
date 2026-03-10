# Phase 3: Shared Components & Hooks - Research

**Researched:** 2026-03-07
**Domain:** React Component & Hook Testing with Vitest + React Testing Library
**Confidence:** HIGH

## Summary

Phase 3 focuses on testing shared UI components (Layout, Sidebar, Modal, Toast, Toggle, FormError) and application-wide hooks (useMembers, useMemberSort, useMembersFilters, useFilteredMembers, useThemeColor, useDB, useModal, useToast, useDarkMode, useSettings). The project already has Vitest configured with jsdom, React Testing Library, and fake-indexeddb from Phase 2. Key testing patterns established: use `waitFor` for motion animations (not fake timers), mock hooks via `vi.mock()`, and test behavior not implementation.

**Primary recommendation:** Extend existing test infrastructure with provider wrappers for Modal, Toast, DB context. Use `renderHook` from RTL for hook testing. Mock motion/react animations with zero-duration transitions for predictable tests.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| vitest | ^4.0.18 | Test runner | Already configured in Phase 2 |
| @testing-library/react | ^16.3.2 | Component rendering & queries | Already configured |
| @testing-library/jest-dom | ^6.9.1 | DOM matchers (toBeInTheDocument, etc.) | Already configured |
| @testing-library/user-event | ^14.6.1 | Realistic user interactions | Already in package.json |
| fake-indexeddb | ^6.2.5 | IndexedDB mocking | Already configured in setup.ts |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @testing-library/react (renderHook) | ^16.3.2 | Hook testing in isolation | Testing useMembers, useMemberSort, etc. |
| motion/react | ^12.26.2 | Animation library | Component uses AnimatePresence - use zero-duration mock |

### Testing Patterns Already Established (from Phase 2)
| Pattern | Implementation | Source |
|---------|---------------|--------|
| Mock hooks | `vi.mock('@/hooks/useX', () => ({ useX: vi.fn(() => ({ ... })) }))` | MemberList.test.tsx |
| Provider wrapper | `renderWithProviders(ui, options)` | tests/utils/renderWithProviders.tsx |
| Fake timers avoidance | Use `waitFor` instead of fake timers | STATE.md Phase 2 decisions |
| Motion animation handling | Use waitFor for elements wrapped in motion.div | STATE.md Phase 2 decisions |

## Architecture Patterns

### Recommended Test File Structure
```
tests/
├── setup.ts                           # Already exists - fake-indexeddb, cleanup
├── utils/
│   ├── renderWithProviders.tsx        # Already exists
│   └── mockMembers.ts                 # Already exists
├── components/
│   └── members/                       # Already exists - Phase 2 tests
│       ├── MemberForm.test.tsx
│       ├── MemberList.test.tsx
│       └── ...
├── components/                        # NEW - Phase 3 shared components
│   ├── Layout.test.tsx
│   ├── Sidebar.test.tsx
│   └── ui/
│       ├── Modal.test.tsx
│       ├── Toast.test.tsx
│       ├── Toggle.test.tsx
│       └── FormError.test.tsx
└── hooks/                             # NEW - Phase 3 hook tests
    ├── members/
    │   ├── useMembers.test.ts
    │   ├── useMemberSort.test.ts
    │   ├── useMembersFilters.test.ts
    │   └── useFilteredMembers.test.ts
    ├── useThemeColor.test.ts
    ├── useDB.test.ts
    ├── useModal.test.ts
    ├── useToast.test.ts
    ├── useDarkMode.test.ts
    └── useSettings.test.ts
```

### Pattern 1: Context Provider Wrapper
**What:** Wrap components requiring context in test-specific providers
**When to use:** Testing Modal, Toast, useDB consumers
**Example:**
```typescript
// tests/utils/renderWithProviders.tsx - extend existing
import { ToastProvider } from '@/components/UI/Toast'
import { ModalProvider } from '@/components/UI/Modal'
import { DBProvider } from '@/context/db-context'

const AllProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <DBProvider>
      <ToastProvider>
        <ModalProvider>
          {children}
        </ModalProvider>
      </ToastProvider>
    </DBProvider>
  )
}
```

### Pattern 2: Hook Testing with renderHook
**What:** Test hooks in isolation using RTL's renderHook
**When to use:** Testing useMembers, useMemberSort, useMembersFilters, useThemeColor, etc.
**Example:**
```typescript
// Source: @testing-library/react docs
import { renderHook, act } from '@testing-library/react'
import { useMemberSort } from '@/hooks/members/useMemberSort'

describe('useMemberSort', () => {
  it('toggles sort direction on same key', () => {
    const { result } = renderHook(() => useMemberSort())
    
    act(() => {
      result.current.handleSort('name')
    })
    
    expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'asc' })
    
    act(() => {
      result.current.handleSort('name')
    })
    
    expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'desc' })
  })
})
```

### Pattern 3: Mocking Database with fake-indexeddb
**What:** Use fake-indexeddb for real IndexedDB behavior in tests
**When to use:** Testing hooks that interact with IndexedDB (useMembers, useSettings)
**Example:**
```typescript
import 'fake-indexeddb/auto'  // Already in tests/setup.ts

// For hooks requiring db, wrap with DBProvider containing initialized fake DB
```

### Pattern 4: Motion/Animation Mocking
**What:** Use zero-duration transitions for predictable animation testing
**When to use:** Testing Modal, Toast, Layout, Sidebar with motion components
**Example:**
```typescript
// Mock motion at module level for all tests
vi.mock('motion/react', async () => {
  const actual = await vi.importActual('motion/react')
  return {
    ...actual,
    motion: {
      ...actual.motion,
      div: actual.motion?.div || 'div',
    }
  }
})
```
Or use waitFor per element (Phase 2 established pattern):
```typescript
await waitFor(() => {
  expect(screen.getByText('Modal Title')).toBeInTheDocument()
})
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Database mocking | Custom IndexedDB mock | fake-indexeddb | Real IndexedDB API, complex transaction handling already solved |
| Component rendering | Manual render | @testing-library/react render | Accessibility queries, cleanup, async handling built-in |
| Hook isolation | Test via component | renderHook from RTL | Proper lifecycle, state inspection |
| User interactions | fireEvent only | @testing-library/user-event | Realistic click, type, keyboard simulation |
| Animation timing | Fake timers | waitFor + zero-duration mock | Phase 2 decision - avoids timer interference |

## Common Pitfalls

### Pitfall 1: Context Not Provided
**What goes wrong:** "Cannot read properties of null (reading 'useContext')" error
**Why it happens:** Component requires provider (ModalProvider, ToastProvider, DBProvider) not in test wrapper
**How to avoid:** Extend renderWithProviders with all needed providers OR mock the hook returning context
**Warning signs:** Component uses useToast, useModal, useDB without provider in test

### Pitfall 2: Motion Animation Timing
**What goes wrong:** Element not found - animation still in progress
**Why it happens:** AnimatePresence/motion components have async enter/exit animations
**How to avoid:** Use waitFor for animated elements (Phase 2 established pattern), or mock motion with zero-duration
**Warning signs:** Tests timeout waiting for elements with motion wrappers

### Pitfall 3: Missing Cleanup Between Tests
**What goes wrong:** State leaks between tests, causing flakiness
**Why it happens:** Not clearing mocks, not resetting component state
**How to avoid:** Use vi.clearAllMocks() in beforeEach, ensure cleanup() called after each render
**Warning signs:** Tests pass in isolation but fail when run together

### Pitfall 4: Testing Implementation Details
**What goes wrong:** Tests break on refactors that don't change behavior
**Why it happens:** Testing internal state, CSS classes, or function calls rather than user-visible behavior
**How to avoid:** Use semantic queries (getByRole, getByText), test user outcomes not implementation
**Warning signs:** Tests checking state values directly, testing function call counts for internal logic

### Pitfall 5: IndexedDB Async Operations
**What goes wrong:** Tests complete before async DB operations finish
**Why it happens:** IndexedDB operations are async but tests don't wait
**How to avoid:** Use async/await with repository methods, wrap in act() for state updates
**Warning signs:** Expected data not in component, stale data in assertions

## Code Examples

### Testing Modal Component
```typescript
// Source: Project component src/components/UI/Modal.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Mock useModal hook
vi.mock('@/hooks/useModal', () => ({
  useModal: vi.fn(() => ({
    open: vi.fn(),
    close: vi.fn()
  }))
}))

describe('Modal', () => {
  it('opens and displays content', async () => {
    const user = userEvent.setup()
    render(<ModalRoot open={true} options={{ title: 'Test', description: 'Description' }} onClose={vi.fn()} />)
    
    await waitFor(() => {
      expect(screen.getByText('Test')).toBeInTheDocument()
    })
  })
})
```

### Testing Toast Auto-Dismiss
```typescript
// Source: Project component src/components/UI/Toast.tsx
import { render, screen, waitFor, act } from '@testing-library/react'

vi.useFakeTimers()

describe('Toast', () => {
  it('auto-dismisses after duration', async () => {
    render(<ToastItem message={{ id: '1', type: 'success', text: 'Saved!', duration: 1000 }} onDone={vi.fn()} />)
    
    expect(screen.getByText('Saved!')).toBeInTheDocument()
    
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    
    // Animation completes then onDone called
    await waitFor(() => {
      expect(screen.queryByText('Saved!')).not.toBeInTheDocument()
    })
  })
})
```

### Testing useMembers Hook
```typescript
// Source: Project hook src/hooks/members/useMembers.ts
import { renderHook, act, waitFor } from '@testing-library/react'
import { useMembers } from '@/hooks/members/useMembers'

// Requires DB provider wrapper or mock
describe('useMembers', () => {
  it('fetches members on mount', async () => {
    const { result } = renderHook(() => useMembers(), {
      wrapper: DBProviderWrapper  // Custom wrapper with fake DB
    })
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })
    
    expect(result.current.members).toBeDefined()
  })
})
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Jest | Vitest | Phase 2 | Faster, Vite-native, ESM support |
| enzyme | @testing-library/react | Phase 2 | User-centric testing, better accessibility |
| Snapshot testing | Behavior testing | Phase 2 | More maintainable, refactor-safe |
| fireEvent | user-event | Phase 2 | Realistic user interactions |
| Fake timers for animations | waitFor | Phase 2 decision | Avoids timer interference |

**Deprecated/outdated:**
- `beforeAll` global setup without cleanup - causes state leakage
- Testing internal state directly - fragile tests
- Using testid as primary query - accessibility issues

## Open Questions

1. **useDarkMode DOM manipulation**
   - What we know: useDarkMode modifies document.documentElement and uses view transitions
   - What's unclear: How to properly mock document.documentElement.classList in jsdom
   - Recommendation: Mock updateDarkModeClass function, test state changes not DOM

2. **useThemeColor DOM manipulation**
   - What we know: Uses useLocalStorage from usehooks-ts, modifies CSS custom properties
   - What's unclear: Testing DOM style property changes in jsdom
   - Recommendation: Mock updateColorProperties, test state/logic only

3. **Motion mock vs waitFor**
   - What we know: Phase 2 uses waitFor, but full component suite may need motion mocking
   - What's unclear: Whether zero-duration mock is needed or waitFor is sufficient
   - Recommendation: Start with waitFor, add motion mock if tests are flaky

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 + React Testing Library 16.3.2 |
| Config file | vite.config.ts (test section) |
| Quick run command | `pnpm test` (all) or `pnpm test path/to/file.test.ts` |
| Full suite command | `pnpm test --run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|---------------|
| CMPT-06 | Layout renders navigation and main content | unit | `pnpm test tests/components/Layout.test.tsx` | ❌ Wave 0 |
| CMPT-07 | Sidebar highlights current route | unit | `pnpm test tests/components/Sidebar.test.tsx` | ❌ Wave 0 |
| CMPT-08 | Modal opens, closes, renders content | unit | `pnpm test tests/components/ui/Modal.test.tsx` | ❌ Wave 0 |
| CMPT-09 | Toast displays and auto-dismisses | unit | `pnpm test tests/components/ui/Toast.test.tsx` | ❌ Wave 0 |
| CMPT-10 | Toggle switches states | unit | `pnpm test tests/components/ui/Toggle.test.tsx` | ❌ Wave 0 |
| CMPT-11 | FormError displays validation | unit | `pnpm test tests/components/ui/FormError.test.tsx` | ❌ Wave 0 |
| HOOK-01 | useMembers CRUD operations | unit | `pnpm test tests/hooks/members/useMembers.test.ts` | ❌ Wave 0 |
| HOOK-02 | useMemberSort sorting | unit | `pnpm test tests/hooks/members/useMemberSort.test.ts` | ❌ Wave 0 |
| HOOK-03 | useMembersFilters state | unit | `pnpm test tests/hooks/members/useMembersFilters.test.ts` | ❌ Wave 0 |
| HOOK-04 | useFilteredMembers combined | unit | `pnpm test tests/hooks/members/useFilteredMembers.test.ts` | ❌ Wave 0 |
| HOOK-05 | useThemeColor state | unit | `pnpm test tests/hooks/useThemeColor.test.ts` | ❌ Wave 0 |
| HOOK-06 | useDB provides connection | unit | `pnpm test tests/hooks/useDB.test.ts` | ❌ Wave 0 |
| HOOK-07 | useModal state management | unit | `pnpm test tests/hooks/useModal.test.ts` | ❌ Wave 0 |
| HOOK-08 | useToast notifications | unit | `pnpm test tests/hooks/useToast.test.ts` | ❌ Wave 0 |
| HOOK-09 | useDarkMode toggle | unit | `pnpm test tests/hooks/useDarkMode.test.ts` | ❌ Wave 0 |
| HOOK-10 | useSettings management | unit | `pnpm test tests/hooks/useSettings.test.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm test --run --reporter=dot` (fast feedback)
- **Per wave merge:** Full suite via `pnpm test --run`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/components/Layout.test.tsx` — covers CMPT-06
- [ ] `tests/components/Sidebar.test.tsx` — covers CMPT-07
- [ ] `tests/components/ui/Modal.test.tsx` — covers CMPT-08
- [ ] `tests/components/ui/Toast.test.tsx` — covers CMPT-09
- [ ] `tests/components/ui/Toggle.test.tsx` — covers CMPT-10
- [ ] `tests/components/ui/FormError.test.tsx` — covers CMPT-11
- [ ] `tests/hooks/members/useMembers.test.ts` — covers HOOK-01
- [ ] `tests/hooks/members/useMemberSort.test.ts` — covers HOOK-02
- [ ] `tests/hooks/members/useMembersFilters.test.ts` — covers HOOK-03
- [ ] `tests/hooks/members/useFilteredMembers.test.ts` — covers HOOK-04
- [ ] `tests/hooks/useThemeColor.test.ts` — covers HOOK-05
- [ ] `tests/hooks/useDB.test.ts` — covers HOOK-06
- [ ] `tests/hooks/useModal.test.ts` — covers HOOK-07
- [ ] `tests/hooks/useToast.test.ts` — covers HOOK-08
- [ ] `tests/hooks/useDarkMode.test.ts` — covers HOOK-09
- [ ] `tests/hooks/useSettings.test.ts` — covers HOOK-10
- [ ] `tests/utils/renderWithProviders.tsx` — extend with providers for Modal/Toast/DB

## Sources

### Primary (HIGH confidence)
- Vitest official docs - https://vitest.dev/
- React Testing Library docs - https://testing-library.com/docs/react-testing-library/intro/
- @testing-library/react renderHook - https://testing-library.com/docs/react-hook-testing/intro
- Phase 2 test files - tests/components/members/*.test.tsx

### Secondary (MEDIUM confidence)
- Motion/react animation testing patterns - https://dev.to/pgarciacamou/mocking-framer-motion-v9-7jh
- Vitest + RTL setup guides - https://makersden.io/blog/guide-to-react-testing-library-vitest
- Context7 code search results

### Tertiary (LOW confidence)
- Community blog patterns - needs verification against official docs

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already configured in Phase 2
- Architecture: HIGH - Clear patterns from Phase 2 tests, confirmed with research
- Pitfalls: HIGH - Based on Phase 2 learnings + official documentation

**Research date:** 2026-03-07
**Valid until:** 2026-04-07 (30 days for stable testing patterns)
