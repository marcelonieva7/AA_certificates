# Fase 2: Componentes de Formulario

## Resumen

Esta fase implementa los componentes de formulario del design system usando **Base UI** (@base-ui/react) y **Tailwind CSS v4**.

## Objetivos

- Crear componentes de formulario reutilizables (Input, Select, Textarea, etc.)
- Implementar el wrapper `FormField` que combina label + input + error
- Migrar Settings.tsx y Members.tsx a los nuevos componentes

## Dependencias

- Fase 1: `@base-ui/react` instalado, utility `cn` creada, hooks creados

## Tareas

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| 2.1 | Crear `Input` (Base UI + Tailwind) | Fase 1 | ✅ Completado |
| 2.2 | Crear `Select` | 2.1 | ✅ Completado |
| 2.3 | Crear `Textarea` | 2.1 | ✅ Completado |
| 2.4 | Crear `NumberInput` | 2.1 | ✅ Completado |
| 2.5 | Crear `Checkbox` | 2.1 | ✅ Completado |
| 2.6 | Crear `Switch` | 2.1 | ✅ Completado |
| 2.7 | Crear `RadioGroup` | 2.1 | ✅ Completado |
| 2.8 | Crear `FormField` (label + input + error) | 2.1-2.7 | ✅ Completado |
| 2.9 | Crear `SearchableSelect` | 2.2 | ✅ Completado |
| 2.10 | Crear barrel export | 2.1-2.9 | ✅ Completado |
| 2.11 | Migrar Settings.tsx | 2.10 | ✅ Completado |
| 2.12 | Migrar Members.tsx | 2.10 | ⏳ Pendiente |

## Estructura de Archivos

```
src/components/ui/form/
├── Input.tsx
├── Select.tsx
├── Textarea.tsx
├── NumberInput.tsx
├── Checkbox.tsx
├── Switch.tsx
├── RadioGroup.tsx
├── FormField.tsx
├── SearchableSelect.tsx
└── index.ts (barrel export)
```

## Componentes a Implementar

### 2.1 Input

Wrapper alrededor de `@base-ui-components/react/input` con variantes de tamaño y estado de error.

```tsx
// Estructura参考
interface InputProps extends React.ComponentProps<typeof BaseInput> {
  variant?: 'default' | 'filled' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  error?: boolean
}
```

### 2.2 Select

Wrapper para `@base-ui-components/react/select` con estilos Tailwind.

### 2.3 Textarea

Wrapper para `@base-ui-components/react/textarea`.

### 2.4 NumberInput

Input especializado para números con controles de incremento/decremento.

### 2.5 Checkbox

Wrapper para `@base-ui-components/react/checkbox`.

### 2.6 Switch

Wrapper para `@base-ui-components/react/switch` (reemplaza Toggle existente).

### 2.7 RadioGroup

Wrapper para `@base-ui-components/react/radio-group`.

### 2.8 FormField

Componente compound que combina label + input + error message.

### 2.9 SearchableSelect

Select con funcionalidad de búsqueda/filtrado.

## Migraciones

### 2.11 Migrar Settings.tsx

- Reemplazar `<input>` nativo por nuevo `Input`
- Reemplazar `<Toggle>` existente por nuevo `Switch`

### 2.12 Migrar Members.tsx

- Actualizar `MembersFilter.tsx` para usar nuevos `Select` e `Input`

## Branch

`feat/ui-form-components`

## Commits Sugeridos

```
feat: add Input component with Base UI
feat: add Select component
feat: add Textarea component  
feat: add NumberInput component
feat: add Checkbox component
feat: add Switch component (replaces Toggle)
feat: add RadioGroup component
feat: add FormField compound component
feat: add SearchableSelect component
feat: add form components barrel export
feat: migrate Settings.tsx to new form components
feat: migrate Members.tsx to new form components
```

## Notas

- Mantener backwards compatibility con componentes existentes
- Usar siempre `cn()` utility para clases Tailwind
- Todos los componentes deben soportar dark mode via classes `dark:`
- Consultar documentación de Base UI via MCP Context7 antes de implementar