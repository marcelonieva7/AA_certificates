# Plan de Refactorización: Sistema de Componentes con Base UI + Tailwind CSS

---

## Resumen Ejecutivo

Este plan refactoriza el design system usando **Base UI** (@base-ui/react) como librería de componentes y **Tailwind CSS v4** para estilizarlos.

**Objetivos principales:**
- Eliminar código duplicado entre páginas (Preview/Zoom)
- Crear sistema de diseño reutilizable con componentes accesibles de Base UI
- Reducir código al aprovechar primitivas de Base UI

---

## Análisis del Codebase Actual

**Componentes existentes (14):** Modal, Toast, Toggle, FormError, Img, Slide, MemberList (compound), MemberForm, MemberCalendar, MembersFilter, Layout, Sidebar, AppProviders

**Páginas (6):** Dashboard, Members, Certificates, Flyers, Templates, Settings

**Package Manager:** pnpm

---

## Directrices de Desarrollo (AI Agent Rules)

Para la ejecución y codificación de las tareas descritas en este plan, el agente deberá adherirse estrictamente a las siguientes herramientas y normativas:

### 1. Patrones y Mejores Prácticas (Skills)
Al momento de crear, refactorizar o modificar cualquier componente de la interfaz, el agente **DEBE** invocar y aplicar activamente las siguientes *skills*:
* **Vercel React Best Practices:** Para garantizar un rendimiento óptimo, manejo adecuado del ciclo de vida, código limpio, accesibilidad por defecto y una arquitectura alineada con los estándares modernos de Vercel.
* **React Composition Patterns:** Obligatorio para construir un sistema de diseño altamente reutilizable y desacoplado. Se priorizará el uso de patrones como *Compound Components* (esencial para componentes como `Card`, `Select` o menús), *Render Props* o *Control Props*, evitando el "prop drilling" excesivo y la creación de componentes monolíticos con demasiadas responsabilidades.

### 2. Manejo de Dependencias y Documentación (MCP)
Para asegurar la exactitud en el uso de herramientas modernas que están en constante evolución, el agente tiene una regla estricta de validación:
* **Uso del MCP Context 7:** El agente **DEBE** utilizar el servidor MCP `context 7` de forma obligatoria antes de implementar código que dependa de librerías de terceros.
* Esto aplica especialmente para consultar la API, firmas, props y ejemplos de uso actualizados de:
    * `@base-ui/react` (para asegurar la correcta implementación de las primitivas accesibles).
    * Tailwind CSS v4 (para validar la nueva sintaxis y variables CSS).
    * Librerías de animación como Framer Motion (para las transiciones de los modales, drawers o listas).
* **Prohibición de alucinaciones:** No se deben inventar props ni asumir el comportamiento de los componentes de terceros sin antes haber cruzado la información con el MCP.

---

## Arquitectura: Base UI vs Custom

| Componente Propuesto | Base UI Utilizado |
|---------------------|-------------------|
| Form.* (Input, Select, etc.) | @base-ui/react/components/Input, Select, Textarea |
| Modal | @base-ui/react/components/Modal |
| Drawer | @base-ui/react/components/Drawer |
| SegmentedControl | @base-ui/react/components/SegmentedControl |
| Tabs | @base-ui/react/components/Tabs |
| Select/SearchableSelect | @base-ui/react/components/Select |
| Tooltip | @base-ui/react/components/Tooltip |
| Popover | @base-ui/react/components/Popover |
| Slider | @base-ui/react/components/Slider |
| Switch/Toggle | @base-ui/react/components/Switch |
| Accordion | @base-ui/react/components/Accordion |
| Checkbox/RadioGroup | @base-ui/react/components/Checkbox, RadioGroup |

---

## Estructura del Proyecto

```
src/
├── components/
│   ├── ui/                          # Design System - Wrappers Base UI + Tailwind
│   │   ├── form/                    # Fase 2
│   │   ├── overlay/                  # Fase 3
│   │   ├── navigation/               # Fase 4
│   │   ├── data-display/             # Fase 5
│   │   └── layout/                   # Fase 5
│   ├── features/                    # Componentes de Dominio
│   │   ├── preview/                  # Fase 6
│   │   ├── templates/                # Fase 7
│   │   ├── members/                  # Fase 8
│   │   ├── flyers/                   # Fase 8
│   │   └── dashboard/                # Fase 8
│   └── existing/                     # Mantener existentes
├── hooks/ui/                        # Fase 1
│   ├── useZoomPan.ts
│   ├── useKeyboardShortcuts.ts
│   ├── useCanvasFit.ts
│   └── usePagination.ts
└── types/ui/
```

---

## Fases de Implementación

### Fase 1: Instalación + Hooks (9 tareas)

**Branch:** `feat/setup-base-ui-hooks`

| # | Tarea | Dependencias |
|---|-------|--------------|
| 1.1 | Instalar `@base-ui/react` | Ninguna |
| 1.2 | Configurar Tailwind para Base UI | 1.1 |
| 1.3 | Crear theme config (colores, sombras, radii) | 1.2 |
| 1.4 | Crear utility `cn` (clsx + tailwind-merge) | Ninguna |
| 1.5 | Crear `useZoomPan` hook | Ninguna |
| 1.6 | Crear `useKeyboardShortcuts` hook | Ninguna |
| 1.7 | Crear `useCanvasFit` hook | Ninguna |
| 1.8 | Crear `usePagination` hook | Ninguna |
| 1.9 | Crear barrel export hooks | 1.5-1.8 |

### Fase 2: Form Components (23 tareas) ✅ COMPLETADA

**Branch:** `feat/ui-form-components`

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 2.1 | Crear `Input` (Base UI + Tailwind) | Fase 1 | ✅ |
| 2.2 | Crear `Select` | 2.1 | ✅ |
| 2.3 | Crear `Textarea` | 2.1 | ✅ |
| 2.4 | Crear `NumberInput` | 2.1 | ✅ |
| 2.5 | Crear `Checkbox` | 2.1 | ✅ |
| 2.6 | Crear `Switch` | 2.1 | ✅ |
| 2.7 | Crear `RadioGroup` | 2.1 | ✅ |
| 2.8 | Crear `FormField` (label + input + error) | 2.1-2.7 | ✅ |
| 2.9 | Crear `SearchableSelect` | 2.2 | ✅ |
| 2.10 | Crear barrel export | 2.1-2.9 | ✅ |
| 2.11 | Migrar Settings.tsx | 2.10 | ✅ |
| 2.12 | Migrar Members.tsx | 2.10 | ⏳ Pendiente |
| **2.13** | **Refactorizar Input con Field** | **Fase 1** | ✅ |
| **2.14** | **Refactorizar Select con Field** | **2.13** | ✅ |
| **2.15** | **Refactorizar Textarea con Field** | **2.13** | ✅ |
| **2.16** | **Refactorizar NumberInput con NumberField** | **2.13** | ✅ |
| **2.17** | **Refactorizar Checkbox con Base UI** | **2.13** | ✅ |
| **2.18** | **Refactorizar Switch con Base UI** | **2.13** | ✅ |
| **2.19** | **Refactorizar RadioGroup con Base UI** | **2.13** | ✅ |
| **2.20** | **Refactorizar FormField con Field** | **2.13** | ✅ |
| **2.21** | **Refactorizar SearchableSelect con Field** | **2.14** | ✅ |
| **2.22** | **Actualizar barrel exports** | **2.13-2.21** | ✅ |
| **2.23** | **Crear Combobox componente** | **2.13** | ✅ |
| **2.24** | **Migrar Certificates.tsx a Combobox** | **2.23** | ✅ |

> **Fase 2 completada:** 2026-03-15
> - Todos los componentes de formulario implementados con integración de Field de Base UI
> - Settings.tsx migrado a nuevos componentes
> - **Combobox** componente creado con Base UI para búsqueda/filtering
> - Certificates.tsx migrado a usar **Combobox** (reemplazando dropdown personalizado)
> - TypeScript errors verificados y resueltos para nuevos componentes
> - Documentación detallada en `docs/plans/phases/Phase_02_Form_Components.md` y `Phase_02_Refactor_Forms_Alignment.md`

### Fase 3: Overlay Components (12 tareas) ✅ COMPLETADA

**Branch:** `feat/ui-overlay-components`

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 3.1 | Crear `Modal` con Base UI Dialog | Fase 1 | ✅ |
| 3.2 | Crear `Drawer` | 3.1 | ✅ |
| 3.3 | Crear `Popover` | 3.1 | ✅ |
| 3.4 | Crear `Menu` | 3.3 | ✅ |
| 3.5 | Crear `Tooltip` | 3.1 | ✅ |
| 3.6 | Crear `ColorPicker` (Popover + Slider) | 3.3, Fase 2 | ✅ |
| 3.7 | Crear barrel export | 3.1-3.6 | ✅ |
| 3.8 | Migrar Modal existente | 3.1 | ✅ |

> **Fase 3 completada:** 2026-03-29
> - Modal migrado a Base UI Dialog (preserva variantes, tamaños, animaciones)
> - Drawer, Popover, Menu, Tooltip, ColorPicker creados
> - Estructura: `src/components/ui/overlay/`
> - Verificado con lint y browser automation

#### Análisis de Uso de Componentes Overlay

| Componente | Uso Actual | Potencial de Uso en Fases Futuras |
|------------|-----------|----------------------------------|
| **Modal** | Settings, Members, Templates, SetUp, MemberList | Ya en uso - migración completada |
| **Drawer** | Ninguno | Fase 6: Preview lateral en Certificates/Flyers |
| **Popover** | ColorPicker interno | Fase 7: Menús contextuales en editor |
| **Menu** | Ninguno | Fase 5: Reemplazar acciones de MemberList (Generar/Editar/Eliminar) |
| **Tooltip** | Ninguno | Fase 5: Reemplazar todos los `title=""` en botones |
| **ColorPicker** | Ninguno | Fase 7: Selector de color en Templates.tsx |

#### Tareas de Refactoring Pendientes (Overlay)

| # | Tarea | Fase Donde Aplicar | Componente |
|---|-------|-------------------|------------|
| 3.9 | Reemplazar acciones de MemberList con Menu | Fase 5 | Menu |
| 3.10 | Reemplazar `title=""` con Tooltip | Fase 5 | Tooltip |
| 3.11 | Integrar ColorPicker en Templates.tsx | Fase 7 | ColorPicker |
| 3.12 | Implementar Drawer para Preview lateral | Fase 6 | Drawer |

### Fase 4: Navigation (7 tareas) ✅ COMPLETADA

**Branch:** `feat/ui-navigation-components`

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 4.1 | Crear `SegmentedControl` (Base UI) | Fase 1 | ✅ |
| 4.2 | Crear `Tabs` (Base UI) | Fase 1 | ✅ |
| 4.3 | Crear `Pagination` | Fase 1 (1.8) | ✅ |
| 4.4 | Crear `Breadcrumbs` | Fase 1 | ✅ |
| 4.5 | Crear barrel export | 4.1-4.4 | ✅ |
| 4.6 | Migrar Flyers (mobile tabs) | 4.1 | ✅ |
| 4.7 | Migrar Certificates (mobile tabs) | 4.1 | ✅ |

> **Fase 4 completada:** 2026-03-29
> - SegmentedControl implementado como wrapper de Tabs Base UI
> - Tabs, Pagination, Breadcrumbs creados
> - Migración de mobile tabs en Flyers y Certificates completada
> - Verificado con typecheck, lint y agent-browser
> - Documentación en `docs/plans/phases/Phase_04_Navigation_Components.md`

### Fase 5: Data Display + Layout + Overlay Usage (21 tareas)

**Branch:** `feat/ui-data-display-layout`

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 5.1 | Crear `Card` compound | Fase 1 | ✅ |
| 5.2 | Crear `Badge` | Fase 1 | ✅ |
| 5.3 | Crear `Avatar` | Fase 1 | ✅ |
| 5.4 | Crear `Skeleton` | Fase 1 | ✅ |
| 5.5 | Crear `Spinner` | Fase 1 | ✅ |
| 5.6 | Crear `EmptyState` | Fase 1 | ✅ |
| 5.7 | Crear `Progress` | Fase 1 | ✅ |
| 5.8 | Crear `Accordion` | Fase 1 | ✅ |
| 5.9 | Crear `Tag` | Fase 1 | ✅ |
| 5.10 | Crear barrel export data-display | 5.1-5.9 | ✅ |
| 5.11 | Crear `Container` | Fase 1 | ✅ |
| 5.12 | Crear `Stack` | Fase 1 | ✅ |
| 5.13 | Crear `Flex` | Fase 1 | ✅ |
| 5.14 | Crear `Grid` | Fase 1 | ✅ |
| 5.15 | Crear `Divider` | Fase 1 | ✅ |
| 5.16 | Crear barrel export layout | 5.11-5.15 | ✅ |
| 5.17 | Migrar Dashboard Stats | 5.1 | ✅ |
| 5.18 | Migrar MemberList | 5.2, 5.3 | ✅ |
| 5.19 | Migrar Flyers Empty State | 5.6 | ✅ |
| **5.20** | **Reemplazar acciones de MemberList con Menu** | **Fase 3 (3.4)** | ✅ |
| **5.21** | **Reemplazar `title=""` con Tooltip** | **Fase 3 (3.5)** | ✅ |

> **Fase 5 completada:** 2026-03-29
> - Card, Badge, Avatar, Skeleton, Spinner, EmptyState, Progress, Accordion, Tag creados
> - Container, Stack, Flex, Grid, Divider creados
> - Migraciones: Dashboard Stats, MemberList, Flyers Empty State completadas
> - Menu integrado en MemberList para acciones
> - TooltipProvider agregado a AppProviders

### Fase 6: Preview Canvas + Drawer (10 tareas)

**Branch:** `feat/preview-canvas-components`

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 6.1 | Crear `ZoomControls` | Fase 1 (1.5) | ✅ |
| 6.2 | Crear `TemplateRenderer` | Ninguna | ✅ |
| 6.3 | Crear `PreviewCanvas` | 6.1, 6.2, Fase 1 (1.5) | ✅ |
| 6.4 | Crear `DownloadPanel` | Ninguna | ✅ |
| 6.5 | Migrar Certificates Preview | 6.1-6.3 | ✅ |
| 6.6 | Migrar Flyers Preview | 6.1-6.3 | ✅ |
| 6.7 | Refactorizar FlyerContent | 6.2 | ✅ |
| 6.8 | Refactorizar Certificates renderer | 6.2 | ✅ |
| 6.9 | Vista reorganizada (preview der, controles izq) | Layout existente | ✅ |
| 6.10 | Crear barrel export | 6.1-6.4 | ✅ |

> **Fase 6 completada:** 2026-04-01
> - Componentes PreviewCanvas, ZoomControls, TemplateRenderer, DownloadPanel creados en fases anteriores
> - Certificates.tsx migrado a usar PreviewCanvas + DownloadPanel (~59% reducción de código)
> - Flyers.tsx migrado a usar PreviewCanvas + DownloadPanel (~32% reducción de código)
> - DownloadPanel extendido con prop `onDownload` para comportamiento custom
> - Verificado con typecheck, lint y browser automation
> - Documentación en `docs/plans/phases/Phase_06_Preview_Canvas.md`

### Fase 7: Editor de Plantillas + ColorPicker (16 tareas)

**Branch:** `feat/template-editor-components`

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 7.1 | Crear `EditorToolbar` | Fase 4 (4.1), Fase 2 | ✅ |
| 7.2 | Crear `TemplateConfig` | Fase 2, Fase 3 (3.6) | ✅ |
| 7.3 | Crear `ImageUploader` | Ninguna | ✅ |
| 7.4 | Crear `ElementPalette` | Ninguna | ✅ |
| 7.5 | Migrar Toolbar de Templates | 7.1 | ✅ |
| 7.6 | Migrar Configuración | 7.2, 7.3 | ✅ |
| 7.7 | Crear `ElementPropertiesPanel` | Fase 2, Fase 3 (3.6) | ✅ |
| 7.8 | Crear `FontSelect` | Fase 2 (2.2) | ✅ |
| 7.9 | Crear `AlignmentControls` | Fase 1 | ✅ |
| 7.10 | Crear `CanvasElement` | Ninguna | ✅ |
| 7.11 | Crear `ElementHandle` | Ninguna | ✅ |
| 7.12 | Crear `CanvasContainer` | Fase 1 (1.5) | ✅ |
| 7.13 | Migrar Panel de Propiedades | 7.7 | ✅ |
| 7.14 | Migrar Canvas Elements | 7.10, 7.11, 7.12 | ✅ |
| 7.15 | Limpiar Templates.tsx | 7.5-7.14 | ✅ |
| **7.16** | **Integrar ColorPicker en Templates.tsx** | **Fase 3 (3.6)** | ✅ |

> **Fase 7 completada:** 2026-04-01
> - EditorToolbar, TemplateConfig, ImageUploader, ElementPalette, ElementPropertiesPanel creados
> - FontSelect, AlignmentControls, ElementHandle, CanvasElement, CanvasContainer creados
> - Templates.tsx migrado a nuevos componentes (~75% reducción de código)
> - ColorPicker integrado en ElementPropertiesPanel para selector de color
> - Verificado con typecheck, lint y browser automation
> - Documentación en `docs/plans/phases/Phase_07_Template_Editor.md`

### Fase 8: Componentes de Dominio (10 tareas)

**Branch:** `feat/domain-components`

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 8.1 | Crear `MemberCard` | Fase 5 (5.1, 5.2, 5.3) | ✅ |
| 8.2 | Crear `AnniversaryBadge` | Fase 5 (5.2) | ✅ |
| 8.3 | Crear `MemberFilterBar` | Fase 2 | ✅ |
| 8.4 | Migrar Members.tsx | 8.1, 8.3 | ✅ |
| 8.5 | Crear `MonthPicker` | Fase 1 | ✅ |
| 8.6 | Crear `AnniversaryList` | 8.1 | ✅ |
| 8.7 | Migrar Flyers Sidebar | 8.5, 8.6 | ⚠️ Cancelado |
| 8.8 | Crear `StatsCard` | Fase 5 (5.1, 5.5) | ✅ |
| 8.9 | Migrar Dashboard | 8.8 | ✅ |
| 8.10 | Crear barrel exports finales | Todas las fases | ✅ |

> **Fase 8 completada:** 2026-04-03
> - MemberCard, AnniversaryBadge, MemberFilterBar, MonthPicker, AnniversaryList, StatsCard creados
> - Members.tsx migrado a usar MemberFilterBar + StatsCard
> - Dashboard.tsx migrado a usar StatsCard
> - Flyers migration cancelada (complejidad de paginación)
> - Verificado con typecheck, lint y browser automation
> - Documentación en `docs/plans/phases/Phase_08_Domain_Components.md`

---

## Resumen de Branches

| Fase | Branch | Descripción |
|------|--------|-------------|
| **Fase 1** | `feat/setup-base-ui-hooks` | Instalación Base UI + utility `cn` + hooks |
| **Fase 2** | `feat/ui-form-components` | Input, Select, Textarea, Checkbox, Switch, RadioGroup, FormField + Refactorización (Field integration) |
| **Fase 3** | `feat/ui-overlay-components` | Modal, Drawer, Popover, Menu, Tooltip, ColorPicker |
| **Fase 4** | `feat/ui-navigation-components` | SegmentedControl, Tabs, Pagination, Breadcrumbs |
| **Fase 5** | `feat/ui-data-display-layout` | Card, Badge, Avatar, Skeleton, Spinner, EmptyState, Progress, Accordion, Layout |
| **Fase 6** | `feat/preview-canvas-components` | PreviewCanvas, ZoomControls, TemplateRenderer, DownloadPanel |
| **Fase 7** | `feat/template-editor-components` | EditorToolbar, ElementPalette, CanvasElement, CanvasContainer |
| **Fase 8** | `feat/domain-components` | MemberCard, MonthPicker, StatsCard |

---

## Resumen de Tareas

| Fase | Componentes | Tareas | Estado |
|------|-------------|--------|--------|
| **Fase 1** | Instalación Base UI + Hooks | 9 | ✅ |
| **Fase 2** | Form (Input, Select, Checkbox, etc.) + Refactorización | 24 | ✅ |
| **Fase 3** | Overlay (Modal, Drawer, Popover, Tooltip) + Refactoring | 12 | ✅ |
| **Fase 4** | Navigation (SegmentedControl, Tabs, Pagination, Breadcrumbs) | 7 | ✅ |
| **Fase 5** | Data Display + Layout (Card, Badge, Container) + Overlay Usage | 21 | ✅ |
| **Fase 6** | PreviewCanvas, ZoomControls + Drawer (reorganización vista) | 10 | ✅ |
| **Fase 7** | Editor de plantillas + ColorPicker | 16 | ✅ |
| **Fase 8** | MemberCard, MonthPicker, StatsCard | 10 | ✅ |
| **TOTAL** | | **107** | |

---

## Flujo de Trabajo

```bash
# Fase 1: Crear branch e implementar
git checkout -b feat/setup-base-ui-hooks
# ... implementar tareas 1.1-1.9
git add . && git commit -m "feat: setup base ui and create ui hooks"
git push -u origin feat/setup-base-ui-hooks
git checkout develop

# Fase 2: Crear branch desde develop
git checkout -b feat/ui-form-components
# ... implementar tareas 2.1-2.12
git add . && git commit -m "feat: add form components with base ui"
git push -u origin feat/ui-form-components
git checkout develop

# Continuar con las siguientes fases...
```

---

## Ejemplo: Wrapper de Input

```tsx
import { Input as BaseInput } from '@base-ui-components/react/input'
import { cn } from '@/lib/utils'

interface InputProps extends React.ComponentProps<typeof BaseInput> {
  variant?: 'default' | 'filled' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  error?: boolean
}

export function Input({ className, variant = 'default', size = 'md', error, ...props }: InputProps) {
  return (
    <BaseInput
      className={cn(
        'rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variant === 'default' && 'bg-white dark:bg-gray-900 border-gray-200',
        size === 'md' && 'h-10 px-3 text-base',
        error && 'border-red-500 focus:ring-red-500',
        className
      )}
      {...props}
    />
  )
}
```

---

## Notas

1. **Migración gradual**: Mantener componentes existentes hasta completar migración
2. **Dark mode**: Todos los componentes con Tailwind (`dark:`)
3. **Compatibilidad hacia atrás**: No romper funcionalidad existente
4. **Orden de ramas**: Cada fase crea un branch desde `develop`
5. **Commits atómicos**: Hacer commits pequeños y descriptivos por tarea completada

---

*Documento actualizado: 2026-03-29*