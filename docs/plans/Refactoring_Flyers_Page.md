# Plan de Refactorización: Flyers Page

---

## Resumen Ejecutivo

Este plan refactoriza completamente la página `Flyers.tsx` extrayendo lógica compleja en custom hooks reutilizables y componentes especializados.

**Objetivos principales:**
- Reducir el componente principal de ~250 a ~80 líneas
- Extraer 3 custom hooks para lógica de negocio (filtrado, paginación, descarga)
- Extraer 2 sub-componentes para el sidebar y la navegación
- Mejorar organización del código siguiendo estándares React
- Mejoras menores de UI: consistencia de espaciado, jerarquía visual, estado vacío

**Contexto:** La Fase 8 del plan anterior canceló esta migración por "complejidad de paginación". Este plan aborda específicamente esa complejidad.

---

## Análisis del Problema Actual

### Problemas Identificados

| # | Problema | Ubicación | Impacto |
|---|----------|-----------|---------|
| 1 | `activeTab` declarado después de varios `useEffect` | Línea ~50 | Orden incorrecto de hooks |
| 2 | 5 `useEffect` dispersos sin agrupación por propósito | Todo el archivo | Difícil rastrear efectos secundarios |
| 3 | Cálculo de `itemsPerPage` basado en dimensiones del template | `pages` useMemo | No reutilizable |
| 4 | Lógica de descarga multi-página inline | `handleDownload` | Compleja de testear |
| 5 | Filtrado de aniversarios con lógica de fechas 0000 | `anniversaryMembers` | Duplicable en otras páginas |
| 6 | `flyerData` se recalcula en cada render | JSX | Performance innecesaria |
| 7 | Contenedor oculto mezclado con layout principal | JSX | Confusión visual |
| 8 | Navegación de páginas como overlay inline | JSX | No reutilizable |

### Código Actual (Resumen)

```
src/pages/Flyers.tsx (~250 líneas)
├── 8 useState
├── 2 useRef
├── 5 useEffect
├── 1 useMemo (paginación)
├── 3 handlers (toggle, page nav, download)
├── 1 computed value (anniversaryMembers)
└── JSX con layout + hidden container + mobile tabs
```

---

## Arquitectura Propuesta

### Nuevos Archivos (5)

| # | Archivo | Líneas estimadas | Propósito |
|---|---------|------------------|-----------|
| 1 | `src/hooks/flyers/useAnniversaryMembers.ts` | ~45 | Filtrado por mes, ordenamiento, detección de fechas 0000 |
| 2 | `src/hooks/flyers/useFlyerPagination.ts` | ~55 | Paginación basada en TemplateElement dimensions |
| 3 | `src/hooks/flyers/useFlyerDownload.ts` | ~50 | Descarga multi-página con html-to-image |
| 4 | `src/components/features/flyers/FlyerEditorPanel.tsx` | ~80 | Sidebar completo (título, controles, lista, descarga) |
| 5 | `src/components/features/flyers/FlyerPageNavigation.tsx` | ~30 | Overlay flotante de navegación de páginas |

### Archivos a Modificar (2)

| # | Archivo | Cambio |
|---|---------|--------|
| 1 | `src/components/features/flyers/index.ts` | Agregar exports de nuevos componentes |
| 2 | `src/pages/Flyers.tsx` | Reducir a ~80 líneas: hooks + layout |

### Directorio Nuevo

```
src/hooks/flyers/
├── index.ts                    # Barrel export
├── useAnniversaryMembers.ts    # Hook de filtrado
├── useFlyerPagination.ts       # Hook de paginación
└── useFlyerDownload.ts         # Hook de descarga
```

---

## Detalle de Implementación

### 1. `src/hooks/flyers/useAnniversaryMembers.ts`

**Responsabilidad:** Filtrar miembros por mes de aniversario, ordenar por día, manejar fechas especiales `0000-MM-DD`.

**Inputs:**
```ts
interface UseAnniversaryMembersOptions {
  members: Member[];
  monthOffset: number;
  excludedMemberIds: number[];
}
```

**Outputs:**
```ts
interface UseAnniversaryMembersReturn {
  anniversaryMembers: Member[];      // Todos los celebrantes del mes
  visibleMembers: Member[];          // Filtrando excluidos
  targetMonth: number;               // 0-11
  targetYear: number;
  monthName: string;                 // Nombre en español
  toggleExclusion: (id: number) => void;
  excludedMemberIds: number[];
}
```

**Lógica a extraer:**
1. Cálculo de fecha objetivo desde `monthOffset`
2. Filtrado de miembros por mes (manejo de fechas `0000-MM-DD`)
3. Ordenamiento por día del mes
4. Filtrado de miembros excluidos
5. Toggle de exclusión

**Código actual a migrar:**
```ts
// Líneas actuales del componente:
// - Cálculo de fecha: currentDate.setDate(1)...
// - anniversaryMembers filter + sort
// - toggleExclusion
// - visibleMembers filter
```

**Dependencias:**
- `Member` de `@/types`
- `useToast` de `@/hooks/useToast`

---

### 2. `src/hooks/flyers/useFlyerPagination.ts`

**Responsabilidad:** Calcular paginación basada en dimensiones del template element `anniversaryList`.

**Inputs:**
```ts
interface UseFlyerPaginationOptions {
  visibleMembers: Member[];
  selectedTemplate: Template | undefined;
  resetDeps: unknown[];  // Para resetear página al cambiar filtros
}
```

**Outputs:**
```ts
interface UseFlyerPaginationReturn {
  pages: Member[][];
  currentPage: number;
  totalPages: number;
  nextPage: () => void;
  prevPage: () => void;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
```

**Lógica a extraer:**
1. Cálculo de `itemsPerPage` desde `TemplateElement` dimensions:
   - `rowHeight = fontSize * 1.5 + 12`
   - `itemsPerPage = floor(listHeight / rowHeight)`
2. Creación de chunks de miembros
3. Estado de página actual con reset automático
4. Navegación con límites

**Nota:** No se puede usar `usePagination` existente porque:
- `itemsPerPage` es dinámico (depende de template dimensions)
- Necesita recalcular chunks cuando cambian los miembros visibles
- El hook existente asume `itemsPerPage` fijo

**Código actual a migrar:**
```ts
// Líneas actuales del componente:
// - pages useMemo (cálculo de itemsPerPage + chunks)
// - currentPage state + reset useEffect
// - handleNextPage / handlePrevPage
```

**Dependencias:**
- `Template`, `TemplateElement` de `@/types`
- `Member` de `@/types`

---

### 3. `src/hooks/flyers/useFlyerDownload.ts`

**Responsabilidad:** Generar y descargar imágenes PNG de todas las páginas del flyer.

**Inputs:**
```ts
interface UseFlyerDownloadOptions {
  selectedTemplate: Template | undefined;
  pages: Member[][];
  monthName: string;
  year: number;
  groupName: string | undefined;
  canvasWidth: number;
  canvasHeight: number;
  isImgLoaded: boolean;
  visibleMembersCount: number;
}
```

**Outputs:**
```ts
interface UseFlyerDownloadReturn {
  handleDownload: () => Promise<void>;
  isDownloading: boolean;
  isDisabled: boolean;
}
```

**Lógica a extraer:**
1. Iterar sobre todas las páginas
2. Usar `toPng` de `html-to-image` para cada `#print-page-${i}`
3. Crear links de descarga con nombres descriptivos
4. Manejar errores con toast
5. Delay entre descargas (250ms)

**Código actual a migrar:**
```ts
// Líneas actuales del componente:
// - handleDownload completo
// - validación de disabled
```

**Dependencias:**
- `toPng` de `html-to-image`
- `useToast` de `@/hooks/useToast`
- `Template` de `@/types`

---

### 4. `src/components/features/flyers/FlyerEditorPanel.tsx`

**Responsabilidad:** Sidebar completo con todos los controles del editor.

**Props:**
```tsx
interface FlyerEditorPanelProps {
  // Month
  monthOffset: number;
  onMonthChange: (offset: number) => void;

  // Template
  templates: Template[];
  selectedTemplateId: string;
  onTemplateChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;

  // Members
  anniversaryMembers: Member[];
  visibleMembers: Member[];
  excludedIds: number[];
  onToggleExclusion: (id: number) => void;
  targetMonth: number;
  targetYear: number;

  // Pagination
  totalPages: number;

  // Download
  canvasWidth: number;
  canvasHeight: number;
  monthName: string;
  year: number;
  isImgLoaded: boolean;
  visibleMembersCount: number;
  onDownload: () => Promise<void>;
  isDownloadDisabled: boolean;

  // UI
  className?: string;
}
```

**Estructura interna:**
```
FlyerEditorPanel
├── Header (título + descripción)
├── Controls (MonthPicker + TemplateSelector)
├── AnniversaryList (con badge de páginas)
└── DownloadPanel
```

**Mejoras de UI:**
1. Usar `divide-y` para separar secciones en lugar de `border-b` manuales
2. Badge de páginas junto al título, no dentro de la lista
3. Espaciado consistente (`p-6` en todas las secciones)
4. Scroll independiente para la lista de miembros

**Código actual a migrar:**
```tsx
// Líneas actuales del componente:
// - Todo el bloque del sidebar (lg:flex w-full lg:w-100...)
```

**Dependencias:**
- `MonthPicker`, `AnniversaryList` de `@/components/features/members`
- `TemplateSelector` de `@/components/features/flyers`
- `DownloadPanel` de `@/components/features/preview`

---

### 5. `src/components/features/flyers/FlyerPageNavigation.tsx`

**Responsabilidad:** Overlay flotante para navegar entre páginas del flyer.

**Props:**
```tsx
interface FlyerPageNavigationProps {
  currentPage: number;
  totalPages: number;
  onNext: () => void;
  onPrev: () => void;
  className?: string;
}
```

**Estructura:**
```
FlyerPageNavigation
└── Pill flotante (botón atrás + "Página X de Y" + botón adelante)
```

**Código actual a migrar:**
```tsx
// Líneas actuales del componente:
// - El div absolute con page navigation overlay
```

**Dependencias:**
- Ninguna externa (solo React)

---

### 6. `src/pages/Flyers.tsx` (Resultado Final)

**Estructura esperada (~80 líneas):**

```tsx
import clsx from 'clsx';
import React, { useState, useRef } from 'react';

import { FlyerEditorPanel, FlyerPageNavigation } from '@/components/features/flyers';
import { PreviewCanvas } from '@/components/features/preview';
import { SegmentedControl } from '@/components/ui/navigation';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { useAnniversaryMembers } from '@/hooks/flyers/useAnniversaryMembers';
import { useFlyerPagination } from '@/hooks/flyers/useFlyerPagination';
import { useFlyerDownload } from '@/hooks/flyers/useFlyerDownload';
import { useMember } from '@/hooks/members/useMembers';

const Flyers: React.FC = () => {
  // 1. Estado local mínimo
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [monthOffset, setMonthOffset] = useState(0);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [shouldAutoFit, setShouldAutoFit] = useState(/* ... */);

  // 2. Refs
  const printRef = useRef<HTMLDivElement | null>(null);
  const hiddenPrintContainerRef = useRef<HTMLDivElement | null>(null);

  // 3. Data fetching
  const { members } = useMember();
  const { templates: flyerTemplates } = useTemplate({ type: 'flyer' });
  const [groupName] = useSetting('groupName');

  // 4. Custom hooks de negocio
  const {
    anniversaryMembers,
    visibleMembers,
    targetMonth,
    targetYear,
    monthName,
    toggleExclusion,
    excludedMemberIds,
  } = useAnniversaryMembers({ members, monthOffset });

  const {
    pages,
    currentPage,
    totalPages,
    nextPage,
    prevPage,
  } = useFlyerPagination({
    visibleMembers,
    selectedTemplate: flyerTemplates.find(t => t.id?.toString() === selectedTemplateId),
    resetDeps: [selectedTemplateId, monthOffset, excludedMemberIds.length],
  });

  const selectedTemplate = flyerTemplates.find(t => t.id?.toString() === selectedTemplateId);

  const {
    handleDownload,
    isDownloading,
    isDisabled: isDownloadDisabled,
  } = useFlyerDownload({
    selectedTemplate,
    pages,
    monthName,
    year: targetYear,
    groupName: groupName ?? undefined,
    canvasWidth: selectedTemplate?.width ?? 500,
    canvasHeight: selectedTemplate?.height ?? 700,
    isImgLoaded: /* ... */,
    visibleMembersCount: visibleMembers.length,
  });

  // 5. Derived values
  const flyerData = useMemo(() => ({
    members: pages.at(currentPage)?.map(m => ({
      id: m.id ?? 0,
      name: m.name,
      sobrietyDate: m.sobrietyDate,
    })),
    monthName,
    year: targetYear,
    groupName: groupName ?? undefined,
  }), [pages, currentPage, monthName, targetYear, groupName]);

  // 6. Effects (mínimos)
  useEffect(() => {
    if (flyerTemplates.length > 0) {
      setSelectedTemplateId(flyerTemplates[0].id?.toString() || '');
    }
  }, [flyerTemplates]);

  // 7. JSX limpio
  return (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden relative bg-white dark:bg-black">
      {/* Hidden container for multi-page download */}
      {selectedTemplate && <HiddenPrintContainer ... />}

      {/* Mobile Tabs */}
      <div className="lg:hidden ...">
        <SegmentedControl ... />
      </div>

      {/* Editor Panel */}
      <FlyerEditorPanel ... />

      {/* Preview Area */}
      <div className={clsx(...)}>
        {selectedTemplate ? (
          <PreviewCanvas ... />
        ) : (
          <EmptyState />
        )}
        {totalPages > 1 && (
          <FlyerPageNavigation
            currentPage={currentPage}
            totalPages={totalPages}
            onNext={nextPage}
            onPrev={prevPage}
          />
        )}
      </div>
    </div>
  );
};

export default Flyers;
```

---

## Mejoras de UI Detalladas

### 1. Consistencia de Espaciado

**Antes:**
```tsx
<div className="p-6 pb-2">          // Header
<div className="px-6 py-4 border-b"> // Controls
<div className="flex-1 px-6 py-4">   // List
<div className="p-6 border-t">       // Download
```

**Después:**
```tsx
<div className="divide-y divide-slate-100 dark:divide-slate-800">
  <div className="p-6">              // Header
  <div className="p-6 space-y-4">    // Controls
  <div className="p-6 flex-1 overflow-y-auto"> // List
  <div className="p-6">              // Download
</div>
```

### 2. Jerarquía Visual del Header

**Antes:**
```tsx
<h1 className="text-2xl font-black mb-2">Generador de Volantes</h1>
<p className="text-sm text-slate-500">Prepara los avisos...</p>
```

**Después:**
```tsx
<div className="space-y-1">
  <div className="flex items-center justify-between">
    <h1 className="text-2xl font-black">Generador de Volantes</h1>
    {totalPages > 1 && <Badge>{totalPages} páginas</Badge>}
  </div>
  <p className="text-sm text-slate-500">Prepara los avisos mensuales para tu grupo.</p>
</div>
```

### 3. Estado Vacío Mejorado

**Antes:**
```tsx
<div className="flex-1 flex items-center justify-center text-slate-500">
  Selecciona o crea un diseño de volante primero.
</div>
```

**Después:**
```tsx
<div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-3">
  <svg className="w-16 h-16" ... />  {/* Icono de documento */}
  <p className="text-sm font-medium">Sin diseño seleccionado</p>
  <p className="text-xs">Selecciona o crea un diseño de volante para comenzar.</p>
</div>
```

### 4. Badge de Páginas Reubicado

**Antes:** Dentro del título de AnniversaryList
**Después:** Junto al título principal del panel

### 5. DownloadPanel Alineación

El `DownloadPanel` ya tiene su propio estilo con `rounded-xl`. Se mantendrá consistente con el padding del sidebar.

---

## Orden de Implementación

### Paso 1: Crear directorio y barrel export
```bash
mkdir -p src/hooks/flyers
```

### Paso 2: `useAnniversaryMembers.ts`
- Extraer lógica de filtrado
- Extraer toggleExclusion
- Extraer cálculo de fecha objetivo

### Paso 3: `useFlyerPagination.ts`
- Extraer cálculo de itemsPerPage
- Extraer chunking de miembros
- Extraer navegación de páginas

### Paso 4: `useFlyerDownload.ts`
- Extraer handleDownload
- Extraer validaciones
- Extraer manejo de errores

### Paso 5: `FlyerPageNavigation.tsx`
- Extraer overlay de navegación
- Simplificar props

### Paso 6: `FlyerEditorPanel.tsx`
- Extraer todo el sidebar
- Aplicar mejoras de UI

### Paso 7: Refactorizar `Flyers.tsx`
- Reemplazar lógica con hooks
- Reemplazar JSX con componentes
- Verificar que todo funcione

### Paso 8: Actualizar barrel exports
- Agregar exports a `src/components/features/flyers/index.ts`
- Crear `src/hooks/flyers/index.ts`

### Paso 9: Verificación
- `pnpm run typecheck` (o equivalente)
- `pnpm run lint`
- Prueba manual en navegador

---

## Criterios de Éxito

| Criterio | Métrica |
|----------|---------|
| Líneas en Flyers.tsx | < 100 |
| Custom hooks creados | 3 |
| Componentes extraídos | 2 |
| Funcionalidad preservada | 100% |
| Lint sin errores | ✅ |
| Typecheck sin errores | ✅ |
| Mobile tabs funcionando | ✅ |
| Descarga multi-página | ✅ |
| Navegación de páginas | ✅ |
| Exclusión de miembros | ✅ |
| Toast de advertencia | ✅ |

---

## Riesgos y Mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| `itemsPerPage` dinámico no calcula bien | Paginación incorrecta | Mantener lógica exacta del original, solo extraer |
| `html-to-image` falla en contenedor oculto | Descarga rota | Mantener estructura de IDs exacta |
| Fechas `0000-MM-DD` no se filtran bien | Miembros faltantes | Preservar lógica de `startsWith('0000')` |
| Reset de página no funciona | UX confusa | Usar `resetDeps` array para trigger explícito |

---

## Notas

1. **No se modifica funcionalidad**: Solo se extrae y reorganiza
2. **Mantener compatibilidad**: Todos los props deben ser equivalentes
3. **Dark mode**: Preservar todos los `dark:` classes
4. **Mobile**: Preservar tabs y comportamiento responsive
5. **Toast warnings**: Mantener advertencia de límite de flyer
6. **ESLint**: No agregar `eslint-disable` comments
7. **Un export por archivo**: Seguir regla del proyecto

---

*Documento creado: 2026-04-03*
