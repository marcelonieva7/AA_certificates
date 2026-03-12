# Plan Detallado: Fase 1 - Instalación + Hooks

## Resumen

La Fase 1 establece la infraestructura base para el sistema de diseño con Base UI + Tailwind CSS. Consiste en **9 tareas** que se ejecutarán en el branch `feat/setup-base-ui-hooks`.

**Objetivo principal:** Preparar el proyecto con las dependencias necesarias y crear hooks reutilizables que serán utilizados por los componentes de fases posteriores.

---

## Tareas Detalladas

### 1.1 - Instalar `@base-ui/react`

**Objetivo:** Añadir la librería de componentes Base UI al proyecto.

**Acciones:**
- Ejecutar: `pnpm add @base-ui/react`
- Verificar que la versión instalada sea compatible con React 19
- Ejecutar `pnpm install` para asegurar dependencias

**Validación:**
- Verificar en `package.json` la dependencia añadida
- Ejecutar `pnpm build` para confirmar compilación exitosa

---

### 1.2 - Configurar Tailwind para Base UI

**Objetivo:** Asegurar que Tailwind CSS v4 esté correctamente configurado para trabajar con Base UI.

**Estado actual:**
- Ya tiene `@tailwindcss/vite: ^4.1.18` y `tailwindcss: ^4.1.18` en package.json
- `vite.config.ts` ya tiene el plugin `tailwindcss()` configurado
- `src/styles/theme.css` ya tiene la configuración básica de `@theme`

**Acciones:**
- Revisar si se necesitan variables CSS adicionales para Base UI según la documentación de Context 7
- Ejecutar Context 7 MCP para validar integración

**Validación:**
- Ejecutar `pnpm build` sin errores

---

### 1.3 - Crear theme config (colores, sombras, radii)

**Objetivo:** Extender el theme de Tailwind con tokens adicionales que necesitarán los componentes Base UI.

**Estado actual:** `src/styles/theme.css` tiene:
- Colores: `--color-primary`, `--color-primary-dark`, backgrounds, surfaces, borders
- Font: `--font-display`

**Acciones:**
- Añadir tokens para sombras (`shadow-sm`, `shadow-md`, `shadow-lg`)
- Añadir tokens para border-radius (`radius-sm`, `radius-md`, `radius-lg`, `radius-xl`)
- Añadir tokens para spacing que Base UI pueda necesitar
- Añadir variables para estados (hover, focus, active, disabled)

**Archivo a modificar:** `src/styles/theme.css`

---

### 1.4 - Crear utility `cn` (clsx + tailwind-merge)

**Objetivo:** Crear función utilitaria para combinar clases de Tailwind.

**Dependencias a instalar:**
- `tailwind-merge`: `pnpm add tailwind-merge`

**Archivos a crear:**
- `src/lib/utils.ts`
- `src/lib/index.ts`

```typescript
// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

```typescript
// src/lib/index.ts
export { cn } from './utils';
```

---

### 1.5 - Crear `useZoomPan` hook

**Objetivo:** Extraer la lógica de zoom y pan del canvas que actualmente está en línea en `Flyers.tsx`.

**Dependencias del código actual** (`src/pages/Flyers.tsx:132-274`):
- `zoom` state (useState(1))
- `pan` state (useState({ x: 0, y: 0 }))
- `isPanning` state
- `dragStart` ref
- `handleMouseDown`, `handleMouseMove`, `handleMouseUp` handlers
- `zoomIn`, `zoomOut` functions

**Archivo a crear:** `src/hooks/ui/useZoomPan.ts`

**API propuesta:**

```typescript
import { useState, useRef, useCallback } from 'react';

interface UseZoomPanOptions {
  initialZoom?: number;
  minZoom?: number;
  maxZoom?: number;
  zoomStep?: number;
}

interface UseZoomPanReturn {
  zoom: number;
  pan: { x: number; y: number };
  isPanning: boolean;
  setZoom: (zoom: number) => void;
  setPan: (pan: { x: number; y: number }) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUp: () => void;
}

export function useZoomPan(options: UseZoomPanOptions = {}): UseZoomPanReturn {
  const {
    initialZoom = 1,
    minZoom = 0.1,
    maxZoom = 3,
    zoomStep = 0.1
  } = options;

  const [zoom, setZoom] = useState(initialZoom);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const zoomIn = useCallback(() => {
    setZoom(z => Math.min(maxZoom, z + zoomStep));
  }, [maxZoom, zoomStep]);

  const zoomOut = useCallback(() => {
    setZoom(z => Math.max(minZoom, z - zoomStep));
  }, [minZoom, zoomStep]);

  const resetZoom = useCallback(() => {
    setZoom(initialZoom);
    setPan({ x: 0, y: 0 });
  }, [initialZoom]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsPanning(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  }, [isPanning]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  return {
    zoom,
    pan,
    isPanning,
    setZoom,
    setPan,
    zoomIn,
    zoomOut,
    resetZoom,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp
  };
}
```

---

### 1.6 - Crear `useKeyboardShortcuts` hook

**Objetivo:** Centralizar manejo de atajos de teclado para el canvas y navegación.

**Casos de uso identificados:**
- Navegación de páginas en Flyers (prev/next)
- Zoom con teclado (+/-)
- Atajos para guardar (Ctrl+S)

**Archivo a crear:** `src/hooks/ui/useKeyboardShortcuts.ts`

**API propuesta:**

```typescript
import { useEffect, useCallback } from 'react';

interface ShortcutConfig {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  handler: () => void;
  description?: string;
}

export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    for (const shortcut of shortcuts) {
      const ctrlMatch = shortcut.ctrlKey ? (event.ctrlKey || event.metaKey) : !event.ctrlKey;
      const shiftMatch = shortcut.shiftKey ? event.shiftKey : !event.shiftKey;
      const altMatch = shortcut.altKey ? event.altKey : !event.altKey;
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        event.preventDefault();
        shortcut.handler();
        break;
      }
    }
  }, [shortcuts]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
```

**Atajos sugeridos para Flyers:**
- `+` / `=`: Zoom in
- `-`: Zoom out
- `ArrowLeft`: Página anterior
- `ArrowRight`: Página siguiente
- `Escape`: Cerrar modal/panel

---

### 1.7 - Crear `useCanvasFit` hook

**Objetivo:** Calcular y ajustar el zoom para que el canvas quepa en el contenedor.

**Dependencias del código actual** (`src/pages/Flyers.tsx:154-167`):
- `fitToScreen` function que calcula scaleX, scaleY
- Usa `previewContainerRef.current.clientWidth/Height`

**Archivo a crear:** `src/hooks/ui/useCanvasFit.ts`

**API propuesta:**

```typescript
import { useState, useCallback, useRef, useEffect } from 'react';

interface UseCanvasFitOptions {
  canvasWidth: number;
  canvasHeight: number;
  padding?: number;
  autoFit?: boolean;
}

interface UseCanvasFitReturn {
  fitScale: number;
  fitToScreen: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function useCanvasFit(options: UseCanvasFitOptions): UseCanvasFitReturn {
  const { canvasWidth, canvasHeight, padding = 40, autoFit = false } = options;
  const containerRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);

  const fitToScreen = useCallback(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const availW = container.clientWidth - padding;
    const availH = container.clientHeight - padding;

    const scaleX = availW / canvasWidth;
    const scaleY = availH / canvasHeight;

    const newScale = Math.min(scaleX, scaleY, 1);
    setFitScale(newScale);
  }, [canvasWidth, canvasHeight, padding]);

  useEffect(() => {
    if (autoFit) {
      fitToScreen();
    }
  }, [autoFit, fitToScreen]);

  return {
    fitScale,
    fitToScreen,
    containerRef
  };
}
```

---

### 1.8 - Crear `usePagination` hook

**Objetivo:** Extraer lógica de paginación que actualmente está en línea en `Flyers.tsx`.

**Dependencias del código actual** (`src/pages/Flyers.tsx:213-257`):
- `currentPage` state
- `pages` useMemo
- `handleNextPage`, `handlePrevPage` functions

**Archivo a crear:** `src/hooks/ui/usePagination.ts`

**API propuesta:**

```typescript
import { useState, useMemo, useCallback } from 'react';

interface UsePaginationOptions<T> {
  items: T[];
  itemsPerPage?: number;
}

interface UsePaginationReturn<T> {
  currentPage: number;
  totalPages: number;
  paginatedItems: T[];
  nextPage: () => void;
  prevPage: () => void;
  goToPage: (page: number) => void;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  setItemsPerPage: (count: number) => void;
}

export function usePagination<T>(options: UsePaginationOptions<T>): UsePaginationReturn<T> {
  const { items, itemsPerPage: initialItemsPerPage = 10 } = options;
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(initialItemsPerPage);

  const totalPages = Math.ceil(items.length / itemsPerPage);

  const paginatedItems = useMemo(() => {
    const start = currentPage * itemsPerPage;
    return items.slice(start, start + itemsPerPage);
  }, [items, currentPage, itemsPerPage]);

  const hasNextPage = currentPage < totalPages - 1;
  const hasPrevPage = currentPage > 0;

  const nextPage = useCallback(() => {
    setCurrentPage(p => Math.min(p + 1, totalPages - 1));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setCurrentPage(p => Math.max(p - 1, 0));
  }, []);

  const goToPage = useCallback((page: number) => {
    setCurrentPage(Math.max(0, Math.min(page, totalPages - 1)));
  }, [totalPages]);

  return {
    currentPage,
    totalPages,
    paginatedItems,
    nextPage,
    prevPage,
    goToPage,
    hasNextPage,
    hasPrevPage,
    setItemsPerPage
  };
}
```

---

### 1.9 - Crear barrel export hooks

**Objetivo:** Facilitar imports de los hooks creados.

**Archivo a crear:** `src/hooks/ui/index.ts`

```typescript
export { useZoomPan } from './useZoomPan';
export { useKeyboardShortcuts } from './useKeyboardShortcuts';
export { useCanvasFit } from './useCanvasFit';
export { usePagination } from './usePagination';
```

---

## Dependencias Externas a Instalar

| Paquete | Comando | Justificación |
|---------|---------|---------------|
| `@base-ui/react` | `pnpm add @base-ui/react` | Componentes base accesibles |
| `tailwind-merge` | `pnpm add tailwind-merge` | Necesario para utility `cn` |

---

## Estructura de Archivos a Crear/Modificar

```
src/
├── lib/
│   ├── utils.ts          # NEW - función cn
│   └── index.ts          # NEW - barrel export
├── hooks/
│   └── ui/
│       ├── index.ts              # NEW - barrel export
│       ├── useZoomPan.ts         # NEW
│       ├── useKeyboardShortcuts.ts  # NEW
│       ├── useCanvasFit.ts       # NEW
│       └── usePagination.ts      # NEW
└── styles/
    └── theme.css        # MODIFY - añadir tokens adicionales
```

---

## Orden de Ejecución

```
1.1 → 1.2 → 1.3 → 1.4 → 1.5
                        ↘
                      1.6 → 1.7 → 1.8 → 1.9
```

Las tareas 1.1-1.4 son prerequisitos para las tareas 1.5-1.8. La tarea 1.9 es el cierre que depende de 1.5-1.8.

---

## Notas de Implementación

1. **Context 7 MCP:** Antes de usar Base UI en fases posteriores, ejecutar consultas MCP para validar API
2. **Compatibilidad React 19:** Verificar que los hooks funcionen correctamente con React 19
3. **Pruebas:** Crear tests básicos para cada hook usando Vitest
4. **TypeScript:** Asegurar tipos correcta para todos los hooks

---

## Criterios de Éxito (Definition of Done)

- [ ] `package.json` tiene `@base-ui/react` y `tailwind-merge`
- [ ] `src/lib/utils.ts` existe con función `cn`
- [ ] `src/lib/index.ts` exporta `cn`
- [ ] `src/hooks/ui/useZoomPan.ts` existe y funciona
- [ ] `src/hooks/ui/useKeyboardShortcuts.ts` existe y funciona
- [ ] `src/hooks/ui/useCanvasFit.ts` existe y funciona
- [ ] `src/hooks/ui/usePagination.ts` existe y funciona
- [ ] `src/hooks/ui/index.ts` exporta todos los hooks
- [ ] `src/styles/theme.css` tiene tokens extendidos
- [ ] `pnpm build` ejecuta sin errores
- [ ] Tests básicos pasan para los hooks

---

*Plan creado: 2026-03-12*
*Fase: 1/8 del proyecto de refactorización*