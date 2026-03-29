# Fase 3: Componentes Overlay

## Resumen

Esta fase implementa los componentes de superposición (overlay) del design system usando **Base UI** (@base-ui/react) y **Tailwind CSS v4**.

## Objetivos

- Crear componentes overlay reutilizables (Modal, Drawer, Popover, Menu, Tooltip, ColorPicker)
- Migrar el componente Modal existente a Base UI Dialog
- Implementar animaciones fluidas con transiciones CSS de Base UI
- Mantener todas las features del Modal actual (variantes, tamaños, animaciones)
- Verificar implementación con linter y browser testing

## Dependencias

- Fase 1: `@base-ui/react` instalado, utility `cn` creada, hooks creados
- Fase 2: Componentes de formulario completados

## Tareas

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 3.1 | Crear `Modal` con Base UI Dialog | Fase 1 | ✅ Completado |
| 3.2 | Crear `Drawer` | 3.1 | ✅ Completado |
| 3.3 | Crear `Popover` | 3.1 | ✅ Completado |
| 3.4 | Crear `Menu` | 3.3 | ✅ Completado |
| 3.5 | Crear `Tooltip` con Provider | Fase 1 | ✅ Completado |
| 3.6 | Crear `ColorPicker` (Popover + Slider) | 3.3, Fase 2 | ✅ Completado |
| 3.7 | Crear barrel export overlay | 3.1-3.6 | ✅ Completado |
| 3.8 | Migrar Modal existente | 3.1 | ✅ Completado |
| 3.9 | Verificar con `pnpm lint` | 3.1-3.8 | ✅ Completado |
| 3.10 | Verificar con agent-browser | 3.9 | ✅ Completado |

## Estructura de Archivos

```
src/components/
├── UI/
│   └── Modal.tsx           # Dialog de Base UI (migrado)
└── ui/overlay/
    ├── Drawer.tsx          # Panel lateral/inferior
    ├── Popover.tsx         # Popup contextual
    ├── Menu.tsx            # Menú dropdown
    ├── Tooltip.tsx         # Tooltip con Provider
    ├── ColorPicker.tsx     # Selector de color
    └── index.ts            # barrel export
```

## Componentes a Implementar

### 3.1 Modal

Wrapper alrededor de `@base-ui-components/react/dialog` con las features del Modal existente:

**Características a preservar:**
- Variantes: `danger`, `info`, `default`
- Tamaños: `sm`, `md`, `lg`, `fullscreen`
- Portal rendering
- Backdrop con blur
- Animaciones con Framer Motion o CSS transitions
- Keyboard handlers (Escape)
- ModalProvider con context API

**API propuesta:**
```tsx
interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  content?: React.ReactNode | ((api: { close: () => void }) => React.ReactNode);
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'info' | 'default';
  size?: 'sm' | 'md' | 'lg' | 'fullscreen';
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  closeOnBackdrop?: boolean;
}
```

**Estructura Base UI:**
```tsx
import { Dialog } from '@base-ui/react/dialog';

<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Backdrop className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
    <Dialog.Popup className="rounded-xl bg-white p-6 shadow-xl">
      <Dialog.Title>Title</Dialog.Title>
      <Dialog.Description>Description</Dialog.Description>
      <Dialog.Close>Close</Dialog.Close>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>
```

### 3.2 Drawer

Wrapper para `@base-ui-components/react/drawer` con swipe gestures:

**Características:**
- Posiciones: `bottom` (default), `left`, `right`
- Swipe to dismiss
- Snap points opcionales
- Non-modal mode
- Portal rendering

**API propuesta:**
```tsx
interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position?: 'bottom' | 'left' | 'right';
  snapPoints?: number[];
  children: React.ReactNode;
}
```

**Estructura Base UI:**
```tsx
import { Drawer } from '@base-ui/react/drawer';

<Drawer.Root>
  <Drawer.Trigger>Open</Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Backdrop className="fixed inset-0 bg-black/50" />
    <Drawer.Viewport className="fixed inset-0 flex items-end justify-center">
      <Drawer.Popup className="rounded-t-2xl bg-white p-6">
        <Drawer.Title>Title</Drawer.Title>
        <Drawer.Close>Cerrar</Drawer.Close>
      </Drawer.Popup>
    </Drawer.Viewport>
  </Drawer.Portal>
</Drawer.Root>
```

### 3.3 Popover

Wrapper para `@base-ui-components/react/popover`:

**Características:**
- Posicionamiento automático
- Arrow indicator
- Portal rendering
- Multiple triggers

**API propuesta:**
```tsx
interface PopoverProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: React.ReactNode;
  content: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  sideOffset?: number;
}
```

**Estructura Base UI:**
```tsx
import { Popover } from '@base-ui/react/popover';

<Popover.Root>
  <Popover.Trigger>Trigger</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={8}>
      <Popover.Popup className="rounded-lg bg-white shadow-lg p-4">
        <Popover.Arrow />
        Content
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>
```

### 3.4 Menu

Wrapper para `@base-ui-components/react/menu`:

**Características:**
- Items con iconos
- Submenús
- Separadores
- Keyboard navigation

**API propuesta:**
```tsx
interface MenuProps {
  trigger: React.ReactNode;
  items: MenuItem[];
}

interface MenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  separator?: boolean;
  submenu?: MenuItem[];
}
```

**Estructura Base UI:**
```tsx
import { Menu } from '@base-ui/react/menu';

<Menu.Root>
  <Menu.Trigger>Open</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup className="rounded-md bg-white shadow-lg py-1">
        <Menu.Item className="px-4 py-2">Item 1</Menu.Item>
        <Menu.Separator />
        <Menu.Item className="px-4 py-2">Item 2</Menu.Item>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>
```

### 3.5 Tooltip

Wrapper para `@base-ui-components/react/tooltip` con Provider:

**Características:**
- Provider para delays configurables
- Multiple tooltips en página
- Arrow indicator
- Posicionamiento automático

**API propuesta:**
```tsx
interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  sideOffset?: number;
  delay?: number;
}
```

**Estructura Base UI:**
```tsx
import { Tooltip } from '@base-ui/react/tooltip';

<Tooltip.Provider>
  <Tooltip.Root>
    <Tooltip.Trigger>Hover me</Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Positioner sideOffset={10}>
        <Tooltip.Popup className="rounded-md bg-gray-900 px-2 py-1 text-white text-sm">
          <Tooltip.Arrow />
          Tooltip content
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
</Tooltip.Provider>
```

### 3.6 ColorPicker

Componente compuesto usando Popover + Slider:

**Características:**
- Selector de color visual
- Canales RGB o HSL
- Preview del color seleccionado
- Input de valor hexadecimal

**API propuesta:**
```tsx
interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
}
```

### 3.7 Barrel Export

Exportar todos los componentes desde `index.ts`:

```tsx
export { Modal, ModalProvider, useModal } from './Modal';
export { Drawer } from './Drawer';
export { Popover } from './Popover';
export { Menu, MenuItem, MenuSeparator } from './Menu';
export { Tooltip, TooltipProvider } from './Tooltip';
export { ColorPicker } from './ColorPicker';
```

## Migraciones

### 3.8 Migrar Modal existente

El componente `Modal.tsx` actual en `src/components/UI/` tiene:
- ModalProvider con context
- Animaciones Framer Motion
- Variantes (danger, info, default)
- Tamaños (sm, md, lg, fullscreen)
- Backdrop con blur
- Portal rendering
- Keyboard handlers

**Acciones:**
1. Crear nuevo `Modal.tsx` en `src/components/ui/overlay/` con Base UI Dialog
2. Preservar todas las features existentes
3. Actualizar imports en componentes que usan ModalProvider
4. Eliminar componente antiguo después de verificar

## Verificaciones

### 3.9 Verificar con pnpm lint

Ejecutar linter para verificar código:
```bash
pnpm lint
```

### 3.10 Verificar con agent-browser

Usar browser automation para verificar renderizado:
- Abrir aplicación en desarrollo
- Verificar que los componentes overlay se renderizan correctamente
- Probar interacciones (abrir/cerrar modal, drawer, popover)

```bash
agent-browser open http://localhost:5173
agent-browser snapshot -i
```

## Branch

`feat/ui-overlay-components`

## Commits Sugeridos

```
feat: add Modal component with Base UI Dialog
feat: add Drawer component with swipe gestures
feat: add Popover component
feat: add Menu component with submenu support
feat: add Tooltip component with Provider
feat: add ColorPicker component
feat: add overlay components barrel export
feat: migrate existing Modal to Base UI
fix: lint errors in overlay components
test: verify overlay components with browser automation
```

## Notas

- Usar transiciones CSS de Base UI (`data-[starting-style]`, `data-[ending-style]`) en lugar de Framer Motion para mejor rendimiento
- Todos los componentes deben soportar dark mode via clases `dark:`
- Mantener backwards compatibility con el ModalProvider existente
- Consultar documentación de Base UI via MCP Context7 antes de implementar
- Para animaciones, preferir CSS transitions sobre JS animations según guías de Base UI
- El Toast existente no requiere migración ya que funciona correctamente

## Referencias

- Base UI Dialog: https://base-ui.com/react/components/dialog
- Base UI Drawer: https://base-ui.com/react/components/drawer
- Base UI Popover: https://base-ui.com/react/components/popover
- Base UI Menu: https://base-ui.com/react/components/menu
- Base UI Tooltip: https://base-ui.com/react/components/tooltip
- Base UI Slider: https://base-ui.com/react/components/slider
- Tailwind CSS v4: https://tailwindcss.com
