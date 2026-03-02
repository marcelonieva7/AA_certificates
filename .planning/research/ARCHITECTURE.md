# Architecture Research

**Domain:** React Admin Panel with IndexedDB
**Researched:** 2026-03-02
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐       │
│  │ Pages   │  │  Layout │  │  Modals  │  │  Toast  │       │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘       │
│       │            │            │            │              │
├───────┴────────────┴────────────┴────────────┴──────────────┤
│                      Hooks Layer (Business Logic)            │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │  useMembers  │  useTemplates  │  useSettings       │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                    Repository Layer (Data Access)            │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │ Member   │  │ Template │  │ Settings │                  │
│  │ Repo     │  │  Repo    │  │  Repo    │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
├─────────────────────────────────────────────────────────────┤
│                    Database Layer (IndexedDB)               │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │ DBConfig │  │DBManager │  │   Seed   │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Pages | Route handlers, orchestrate UI sections | React Router page components |
| Layout | Shell, navigation, responsive container | Layout wrapper with sidebar |
| Modals | Dialog overlays for create/edit actions | Portal-based modal component |
| Toast | Transient notifications for actions | Context-based toast queue |
| Custom Hooks | Bridge UI and data, encapsulate business logic | Return data + actions tuple |
| Repository | Abstract IndexedDB operations, typed CRUD | Generic base class + specialized |
| DBManager | Initialize, schema, connection lifecycle | Dexie wrapper or raw IndexedDB |

## Current Architecture Assessment

The existing codebase already follows standard patterns for React + IndexedDB admin panels:

```
src/
├── components/           # Presentation layer
│   ├── UI/               # Reusable UI primitives
│   ├── members/          # Feature-specific components
│   ├── Layout.tsx        # App shell
│   ├── Sidebar.tsx       # Navigation
│   ├── AppProviders.tsx # Provider composition
│   └── Modal.tsx
├── pages/                # Route handlers
│   ├── Dashboard.tsx
│   ├── Members.tsx
│   ├── Certificates.tsx
│   ├── Templates.tsx
│   ├── Flyers.tsx
│   └── Settings.tsx
├── hooks/                # Business logic layer
│   ├── members/          # useMembers, useFilteredMembers
│   ├── useDB.ts          # Database access
│   ├── useModal.ts       # Modal state
│   ├── useToast.ts       # Toast notifications
│   ├── useTemplates.ts
│   └── useSettings.ts
├── db/                   # Data access layer
│   ├── repository/       # Repository pattern
│   │   ├── base.ts      # Generic CRUD base class
│   │   ├── members.ts
│   │   ├── templates.ts
│   │   └── settings.ts
│   ├── config.ts        # DB schema
│   ├── DBProvider.tsx   # DB context provider
│   ├── seed.ts          # Initial data
│   └── types.ts
├── context/              # Global state providers
│   ├── db-context.ts
│   ├── modal-context.ts
│   ├── toast-context.ts
│   └── theme-context.ts
├── reducers/             # State management
│   └── members/
│       └── filtersReducer.ts
└── types/                # TypeScript definitions
```

### Structure Rationale

- **components/**: Follows feature-based organization (members/, UI/) with shared primitives
- **hooks/**: Separates business logic from presentation, enables reuse across pages
- **db/repository/**: Repository pattern abstracts IndexedDB, enables easy testing and potential backend swap
- **context/**: Provides global services (DB, modals, toasts) via React Context
- **reducers/**: Centralizes complex state logic (filters) outside components

## Architectural Patterns

### Pattern 1: Repository Pattern

**What:** Abstract data access behind typed interfaces
**When to use:** Any data-driven React application
**Trade-offs:** + Testable, + Swap storage backend, + Type safety, - Extra abstraction for simple apps

```typescript
// Base repository with generic CRUD
class IndexedDBRepository<T, NewT> {
  constructor(protected db: Dexie, protected store: string) {}
  
  async getAll(): Promise<T[]> { return this.db.table(this.store).toArray(); }
  async getById(id: number): Promise<T | undefined> { 
    return this.db.table(this.store).get(id); 
  }
  async add(item: NewT): Promise<number> { 
    return this.db.table(this.store).add(item); 
  }
  async update(id: number, changes: Partial<T>): Promise<number> {
    return this.db.table(this.store).update(id, changes);
  }
  async delete(id: number): Promise<void> {
    return this.db.table(this.store).delete(id);
  }
}
```

### Pattern 2: Custom Hook as Data Interface

**What:** Hooks encapsulate state + actions, provide clean component interface
**When to use:** Standard React pattern for all data operations
**Trade-offs:** + Colocates state + actions, + Easy to compose, + Testable

```typescript
// Example: useMembers hook
function useMembers() {
  const db = useDB();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  
  const repository = useMemo(() => new MemberRepository(db), [db]);
  
  useEffect(() => {
    repository.getAll().then(setMembers).finally(() => setLoading(false));
  }, [repository]);
  
  const addMember = useCallback(async (member: NewMember) => {
    await repository.add(member);
    const updated = await repository.getAll();
    setMembers(updated);
  }, [repository]);
  
  return { members, loading, addMember };
}
```

### Pattern 3: Dexie + Live Queries (Recommended Enhancement)

**What:** Use Dexie.js with useLiveQuery for reactive data
**When to use:** When you want automatic re-renders on data changes
**Trade-offs:** + Automatic reactivity, + Multi-tab sync, + Simpler code, - Additional dependency

```typescript
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/config';

function MemberList() {
  const members = useLiveQuery(() => db.members.toArray());
  
  if (!members) return <Loading />;
  return <List items={members} />;
}
```

### Pattern 4: Context for Global Services

**What:** Provide database instance, theme, modals globally via React Context
**When to use:** Services needed throughout component tree
**Trade-offs:** + Global access, + Easy composition, - Context re-renders

```typescript
// DB Context Provider pattern
const DBContext = createContext<Dexie | null>(null);

function DBProvider({ children }) {
  const [db, setDb] = useState<Dexie>();
  
  useEffect(() => {
    initDB().then(setDb);
  }, []);
  
  if (!db) return <Loading />;
  return <DBContext.Provider value={db}>{children}</DBContext.Provider>;
}
```

## Data Flow

### Read Flow (Display Members)

```
User visits /members
    ↓
Members.tsx page calls useMembers()
    ↓
useMembers() instantiates MemberRepository with DB from context
    ↓
Repository queries IndexedDB via getAll()
    ↓
Results returned to hook → stored in React state
    ↓
Component re-renders with member list
```

### Write Flow (Add Member)

```
User fills form, clicks "Save"
    ↓
Component calls addMember(newMember) from useMembers hook
    ↓
Hook invokes repository.add(newMember)
    ↓
Repository performs IndexedDB add() operation
    ↓
On success: hook re-fetches and updates local state
    ↓
Component re-renders to show new member
```

### Filter Flow

```
User interacts with filter controls
    ↓
useMembersFilters dispatches action to reducer
    ↓
Filter state updates in filtersReducer
    ↓
useFilteredMembers derives filtered data from source + filters
    ↓
Component re-renders with filtered results
```

## Build Order (Dependencies)

| Phase | Components | Depends On |
|-------|------------|------------|
| 1. Foundation | DB config, DBProvider, DB context | None |
| 2. Data Layer | Repository base class, typed repositories | Foundation |
| 3. Hooks | useDB, useMembers, useTemplates, useSettings | Data layer |
| 4. UI Primitives | Button, Input, Modal, Toast | None |
| 5. Layout | Layout, Sidebar | UI primitives |
| 6. Feature Pages | Dashboard, Members, Settings | Hooks + Layout |
| 7. Advanced Features | Certificate generation, Flyers | Feature pages |

### Rationale

1. **Database first** — All data-dependent features need DB ready
2. **Repository second** — Hooks depend on repositories
3. **Hooks third** — Pages depend on hooks for data
4. **UI primitives fourth** — Layout depends on basic UI
5. **Layout fifth** — Pages depend on layout wrapper
6. **Pages sixth** — Full features come last

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k records | Current architecture sufficient, no changes needed |
| 1k-100k records | Add pagination to hooks, virtualized lists, debounced filters |
| 100k+ records | Consider Dexie for better query performance, Web Workers for heavy operations |

### Scaling Priorities

1. **First bottleneck:** Large lists rendering — Virtualization (react-window)
2. **Second bottleneck:** Filter performance — IndexedDB compound indexes
3. **Third bottleneck:** Initial load — Lazy load pages, code splitting

## Anti-Patterns

### Anti-Pattern 1: Direct IndexedDB in Components

**What people do:** Call indexedDB.open(), transactions directly in component render
**Why it's wrong:** Violates separation of concerns, impossible to test, duplicates DB logic
**Do this instead:** Repository pattern with hooks, single DB instance

### Anti-Pattern 2: Storing Derived/Computed Data

**What people do:** Store filtered results, counts, computed values in IndexedDB
**Why it's wrong:** Duplication, sync issues, violates single source of truth
**Do this instead:** Derive on read via hooks, use memoization

### Anti-Pattern 3: No Database Abstraction

**What people do:** Hard-code all IndexedDB calls throughout components
**Why it's wrong:** Can't swap storage (e.g., to server backend later), hard to test
**Do this instead:** Repository pattern with interface, allows backend migration

### Anti-Pattern 4: Over-Context-ualization

**What people do:** Put everything in React Context (members, filters, UI state)
**Why it's wrong:** Unnecessary re-renders, context becomes dumping ground
**Do this instead:** Use local component state for UI, hooks for data, Context only for true globals (DB, theme)

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| PDF Generation (jsPDF) | Service layer called from certificate hooks | Runs client-side, no backend needed |
| Image Generation (html-to-image) | Utility function in certificate service | Capture DOM to canvas for PDF |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Pages ↔ Data | Custom hooks | Pages call hooks, don't know about DB |
| Hooks ↔ Repository | Repository instance | Hooks instantiate repositories |
| Repository ↔ DB | Dexie/Dexie-like | Single DB instance from context |

## Sources

- [Dexie.js Documentation](https://dexie.org/docs/Tutorial/React) — HIGH
- [Dexie React Hooks (useLiveQuery)](https://dexie.org/docs/dexie-react-hooks/useLiveQuery()) — HIGH
- [Dexie.js + React Cheatsheet](https://jb.desishub.com/blog/offline-app-with-dexie) — MEDIUM
- [React Admin Dashboard Architecture](https://zenn.dev/vaibhavg/articles/43a5de3055f170) — MEDIUM

---

*Architecture research for: React Admin Panel with IndexedDB*
*Researched: 2026-03-02*
