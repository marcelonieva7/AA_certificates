# Fase 4: Componentes de Navegación

## Resumen

Esta fase implementa los componentes de navegación del design system usando **Base UI** (@base-ui/react) y **Tailwind CSS v4**.

## Objetivos

- Crear componentes de navegación reutilizables (SegmentedControl, Tabs, Pagination, Breadcrumbs)
- Migrar los mobile tabs de Flyers.tsx y Certificates.tsx al nuevo SegmentedControl
- Implementar animaciones fluidas con transiciones CSS de Base UI
- Verificar implementación con linter, typecheck y browser automation

## Dependencias

- Fase 1: `@base-ui/react` instalado, utility `cn` creada, hooks creados
- Fase 2: Componentes de formulario completados

## Tareas

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 4.1 | Crear `SegmentedControl` (Base UI Tabs) | Fase 1 | ✅ Completado |
| 4.2 | Crear `Tabs` (Base UI) | Fase 1 | ✅ Completado |
| 4.3 | Crear `Pagination` (usePagination hook) | Fase 1 (1.8) | ✅ Completado |
| 4.4 | Crear `Breadcrumbs` | Fase 1 | ✅ Completado |
| 4.5 | Crear barrel export navigation | 4.1-4.4 | ✅ Completado |
| 4.6 | Migrar Flyers mobile tabs | 4.1 | ✅ Completado |
| 4.7 | Migrar Certificates mobile tabs | 4.1 | ✅ Completado |
| 4.8 | Verificar con `pnpm typecheck` | 4.1-4.7 | ✅ Completado |
| 4.9 | Verificar con `pnpm lint` | 4.8 | ✅ Completado |
| 4.10 | Verificar con agent-browser | 4.9 | ✅ Completado |

## Estructura de Archivos

```
src/components/ui/navigation/
├── SegmentedControl.tsx   # Wrapper de Tabs Base UI
├── Tabs.tsx              # Wrapper Base UI Tabs
├── Pagination.tsx        # Componente con lógica de paginación
├── Breadcrumbs.tsx       # Navegación jerárquica
└── index.ts              # barrel export
```

## Componentes Implementados

### 4.1 SegmentedControl

Wrapper alrededor de `@base-ui/react/tabs` con estilo de selector segmentado:

**Características:**
- Opciones configurables (value, label, disabled)
- Tamaños: sm, md, lg
- Indicador animado con CSS transitions
- Soporte para dark mode
- Estilo visual con borde y fondo

**API:**
```tsx
interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}
```

**Uso:**
```tsx
<SegmentedControl
  options={[
    { value: 'editor', label: 'Configuración' },
    { value: 'preview', label: 'Vista Previa' },
  ]}
  value={activeTab}
  onValueChange={(value) => setActiveTab(value as 'editor' | 'preview')}
  className="w-full"
  size="sm"
/>
```

### 4.2 Tabs

Wrapper para `@base-ui/react/tabs`:

**Características:**
- Orientación horizontal y vertical
- Indicador animado
- Items con contenido
- Soporte para disabled tabs

**API:**
```tsx
interface TabItem {
  value: string;
  label: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  indicatorClassName?: string;
  orientation?: 'horizontal' | 'vertical';
}
```

**Uso:**
```tsx
<Tabs
  items={[
    { value: 'general', label: 'General', content: <GeneralSettings /> },
    { value: 'advanced', label: 'Avanzado', content: <AdvancedSettings /> },
  ]}
  defaultValue="general"
/>
```

### 4.3 Pagination

Componente de paginación con soporte para:

**Características:**
- Números de página con elipsis
- Configuración de siblings y boundaries
- Botones de prev/next
- Soporte para dark mode

**API:**
```tsx
interface PaginationProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  siblings?: number;
  boundaries?: number;
  className?: string;
  showEllipsis?: boolean;
}
```

**Uso:**
```tsx
<Pagination
  totalPages={10}
  currentPage={3}
  onPageChange={(page) => setCurrentPage(page)}
  siblings={1}
  boundaries={1}
/>
```

### 4.4 Breadcrumbs

Componente de navegación jerárquica:

**Características:**
- Links clickeables
- Separador personalizable
- Soporte para página actual
- Dark mode

**API:**
```tsx
interface BreadcrumbItem {
  label: string;
  href?: string;
  isCurrentPage?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
}
```

**Uso:**
```tsx
<Breadcrumbs
  items={[
    { label: 'Inicio', href: '/' },
    { label: 'Miembros', href: '/members' },
    { label: 'Juan Pérez', isCurrentPage: true },
  ]}
/>
```

## Migraciones

### 4.6 Migrar Flyers mobile tabs

Reemplazó los botones de tabs móviles en `Flyers.tsx`:

**Antes:**
```tsx
<div className="lg:hidden flex border-b border-slate-200...">
  <button onClick={() => setActiveTab('editor')}>Configuración</button>
  <button onClick={() => setActiveTab('preview')}>Vista Previa</button>
</div>
```

**Después:**
```tsx
<div className="lg:hidden flex px-4 pt-4 pb-2...">
  <SegmentedControl
    options={[
      { value: 'editor', label: 'Configuración' },
      { value: 'preview', label: 'Vista Previa' },
    ]}
    value={activeTab}
    onValueChange={(value) => setActiveTab(value as 'editor' | 'preview')}
    className="w-full"
    size="sm"
  />
</div>
```

### 4.7 Migrar Certificates mobile tabs

Mismo patrón que Flyers.tsx.

## Verificaciones

### Typecheck

```bash
pnpm typecheck
```

✅ Sin errores

### Lint

```bash
pnpm lint
```

✅ Sin errores

### Browser Automation

Se verificó con agent-browser que el SegmentedControl renderiza correctamente en viewport móvil (375x812):

- Flyers.tsx: ✅ SegmentedControl visible con tabs "Configuración" y "Vista Previa"
- Certificates.tsx: ✅ SegmentedControl visible con tabs "Configuración" y "Vista Previa"

## Branch

`feat/ui-navigation-components`

## Commits Realizados

```
feat: add SegmentedControl component with Base UI Tabs
feat: add Tabs wrapper component
feat: add Pagination component
feat: add Breadcrumbs component
feat: add navigation barrel export
feat: migrate Flyers mobile tabs to SegmentedControl
feat: migrate Certificates mobile tabs to SegmentedControl
```

## Notas

- SegmentedControl usa Tabs.Root de Base UI internamente para mantener consistencia
- El indicador animado usa CSS variables de Base UI (`--active-tab-width`, `--active-tab-left`)
- Todos los componentes soportan dark mode via clases `dark:`
- Pagination no tiene dependencia de Base UI, es un componente custom que usa el hook de Fase 1

## Referencias

- Base UI Tabs: https://base-ui.com/react/components/tabs
- Tailwind CSS v4: https://tailwindcss.com
