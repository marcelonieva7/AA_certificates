# Fase 7: Editor de Plantillas + ColorPicker

**Fecha de completación:** 2026-04-02  
**Branch:** `feat/template-editor-components`

---

## Resumen

Esta fase refactoriza el editor de plantillas (Templates.tsx) extrayendo componentes reutilizables e integrando el ColorPicker creado en la Fase 3. Se creó una arquitectura de componentes separados para el canvas, selección de elementos y controles de edición.

---

## Tareas Completadas

| # | Tarea | Estado |
|---|-------|--------|
| 7.1 | Crear `EditorToolbar` | ✅ |
| 7.2 | Crear `TemplateConfig` | ✅ |
| 7.3 | Crear `ImageUploader` | ✅ |
| 7.4 | Crear `ElementPalette` | ✅ |
| 7.5 | Migrar toolbar de Templates.tsx | ✅ (integrado en EditorToolbar) |
| 7.6 | Migrar configuración a TemplateConfig + ImageUploader | ✅ |
| 7.7 | Crear `ElementPropertiesPanel` | ✅ |
| 7.8 | Crear `FontSelect` | ✅ |
| 7.9 | Crear `AlignmentControls` | ✅ |
| 7.10 | Crear `CanvasElement` | ✅ |
| 7.11 | Crear `ElementHandle` | ✅ |
| 7.12 | Crear `CanvasContainer` | ✅ |
| 7.13 | Migrar panel de propiedades | ✅ (integrado en ElementPropertiesPanel) |
| 7.14 | Migrar canvas elements | ✅ (integrado en CanvasContainer) |
| 7.15 | Limpiar Templates.tsx | ✅ |
| **7.16** | **Integrar ColorPicker en Templates.tsx** | ✅ |

---

## Componentes Creados

### Editor Components (`src/components/features/templates/`)

| Componente | Descripción |
|------------|-------------|
| **EditorToolbar** | Toolbar principal: selector tipo (cert/flyer), selector template, herramientas select/hand, botones save/delete/reset |
| **TemplateConfig** | Panel de configuración: nombre, dimensiones, image uploader |
| **ImageUploader** | Componente de subida de imágenes con drag & drop y preview |
| **ElementPalette** | Botones para añadir elementos según tipo (certificate/flyer) |
| **ElementPropertiesPanel** | Panel de propiedades del elemento seleccionado: contenido, tipografía, geometría |
| **FontSelect** | Selector de fuentes con preview visual (cada fuente se renderiza con su tipografía) |
| **AlignmentControls** | Controles de alineación (left/center/right) y bold |
| **ElementHandle** | Handles de redimensión para elementos del canvas |
| **CanvasElement** | Renderizado de elemento individual en el canvas (sin UI de selección) |
| **CanvasContainer** | Contenedor del canvas con zoom, pan y controles |
| **SelectionOverlay** | Overlay de selección en screen space (portal): borde, handles, toolbar de fuente, dimensiones |

---

## Componentes Base UI Utilizados

- `SegmentedControl` (Fase 4) - Selector tipo certificate/flyer
- `Select` (Fase 2) - Selector de template
- `Input` (Fase 2) - Nombre de plantilla
- `NumberInput` (Fase 2) - Dimensiones
- `Textarea` (Fase 2) - Contenido de elementos
- `ColorPicker` (Fase 3) - Selector de color para tipografía
- `Slider` - Sliders RGB en ColorPicker
- `Popover` - Base del ColorPicker

---

## Migración de Templates.tsx

**Antes:** ~1058 líneas con toda la lógica inline  
**Después:** ~430 líneas usando componentes reutilizables

**Cambios:**
- Extraído toolbar a `EditorToolbar`
- Extraído configuración a `TemplateConfig` + `ImageUploader`
- Extraído paleta de elementos a `ElementPropertiesPanel`
- Extraído canvas a `CanvasContainer`
- Integración de `ColorPicker` para selector de color en tipografía
- Drag & resize con listeners globales en `window`
- `SelectionOverlay` renderizado como portal en `document.body` para evitar problemas de escala con zoom

---

## Bugs Corregidos Durante la Fase

| Bug | Causa | Fix |
|-----|-------|-----|
| Elementos no se mueven al arrastrar | `top/left` sin `position: absolute` en CanvasElement | Agregado `position: 'absolute'` |
| Elementos no se mueven al arrastrar | `handleMouseMove` con closure stale en useEffect | Refs para `selectedElementId`, `dragStartPos` |
| Zoom se resetea al editar elemento | `template` como dep de `useEffect` de fitToScreen | Cambiado a `templateId` como dep |
| Toolbar de selección escala con zoom | Toolbar dentro del elemento transformado | `SelectionOverlay` como portal en screen space |
| Toolbar de selección no rota con elemento | Falta `rotate()` en transform | Agregada rotación + contrarrotación en toolbar |
| ColorPicker sliders no funcionan | `newValue[0]` undefined en onValueChange | Fallback con `??` y handlers inline |
| ColorPicker detrás del overlay | z-index menor que SelectionOverlay (9999) | Popover Positioner con `z-[10000]` |
| Nested button en ColorPicker | `<button>` dentro de `<Popover.Trigger>` | Cambiado trigger a `<div role="button">` |
| ImageUploader UX poco clara | Solo hover overlay sin indicación | Drop zone con icono, texto y drag & drop |
| Font select sin preview | Label genérico sin estilo | Cada opción renderizada con su `fontFamily` |

---

## Verificaciones

- ✅ TypeScript: `pnpm typecheck` pasa
- ✅ ESLint: `pnpm lint` pasa
- ✅ Browser automation: Templates page carga correctamente
- ✅ Componentes siguen guidelines de Vercel React Best Practices
- ✅ Uso de Tailwind CSS v4 con theme tokens

---

## Reducción de Código

| Página | Antes | Después | Reducción |
|--------|-------|---------|-----------|
| Templates.tsx | ~1058 líneas | ~430 líneas | ~60% |

---

*Documento actualizado: 2026-04-02*