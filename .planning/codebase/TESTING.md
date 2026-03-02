# Testing Patterns

**Analysis Date:** 2026-03-02

## Test Framework

**Status:** NOT PRESENT

**Observation:** This codebase has no testing framework installed or configured. This is a significant gap in code quality.

**Missing Dependencies:**
- No Jest, Vitest, or other test runners
- No React Testing Library, Enzyme, or component testing utilities
- No assertion libraries (beyond TypeScript's built-in types)

**Recommended Installation:**
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

**Config File to Create:** `vitest.config.ts`

## Test File Organization

**Location:** N/A - No tests exist

**Expected Pattern (if tests were added):**
- Co-located with source files: `src/components/ComponentName.test.tsx`
- Or `__tests__` directory per module: `src/components/__tests__/`

**Naming:** `*.test.ts`, `*.test.tsx`, `*.spec.ts`, or `*.spec.tsx`

## Test Structure

**Pattern would be:**
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

describe('ComponentName', () => {
  beforeEach(() => {
    // setup
  });

  it('should render correctly', () => {
    // test
  });
});
```

## Mocking

**Framework:** N/A - No mocking framework present

**Current Approach in Codebase:**
- IndexedDB operations use raw `IDBDatabase` without mocks
- Context providers accessed via `useContext` directly
- No abstraction layer for easy test substitution

**What Could Be Mocked:**
- `useDB` hook - returns `IDBDatabase`
- `useToast` - toast context
- `localStorage` operations via `usehooks-ts`
- React Router navigation

## Fixtures and Factories

**Test Data:** N/A - No test fixtures present

**Would Typically Include:**
- Sample `Member` objects
- Sample `Template` objects
- Mock IndexedDB responses

**Location (if added):** `src/__fixtures__/` or `src/test/fixtures/`

## Coverage

**Requirements:** None

**Current Status:** Not enforced or measured

**Command to Add Coverage:**
```bash
vitest --coverage
```

## Test Types

**Unit Tests:**
- Not present
- Would cover: utility functions (`utils.ts`), reducers (`filtersReducer.ts`), hooks

**Integration Tests:**
- Not present
- Would cover: IndexedDB operations, component interactions

**E2E Tests:**
- Not present
- Not recommended for this admin panel without explicit requirements

## Common Patterns (If Tests Were Added)

**Async Testing:**
```typescript
import { waitFor } from '@testing-library/react';

await waitFor(() => {
  expect(screen.getByText('Success')).toBeInTheDocument();
});
```

**Error Testing:**
```typescript
import { render, screen } from '@testing-library/react';

it('throws when used outside provider', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<Component />)).toThrow('must be used within');
  consoleError.mockRestore();
});
```

**User Interactions:**
```typescript
import { fireEvent, render, screen } from '@testing-library/react';

fireEvent.click(screen.getByRole('button', { name: /submit/i }));
fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'John' } });
```

## Testing Recommendations

**Priority 1 - Utility Functions:**
- Test `serializeData` and `deserializeData` in `src/utils.ts`
- Test `dateTo_YYYY_MM_DD` and `formatDisplayDate`
- Pure functions, easy to test

**Priority 2 - Reducers:**
- Test `membersFiltersReducer` in `src/reducers/members/filtersReducer.ts`
- Pure function, comprehensive state transitions to cover

**Priority 3 - Custom Hooks:**
- Test `useDarkMode` for state persistence
- Test `useDB` error throwing outside provider

**Priority 4 - Components:**
- Test `MemberForm` validation logic
- Test `Toast` notification behavior

**Key Gaps to Address:**
1. Install testing framework (Vitest recommended)
2. Add `@testing-library/react` for component testing
3. Create fixture files for test data
4. Add CI pipeline to run tests

---

*Testing analysis: 2026-03-02*
