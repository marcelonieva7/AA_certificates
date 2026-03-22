# Fase 2: Componentes de Formulario

## Resumen

Esta fase implementa los componentes de formulario del design system usando **Base UI** (@base-ui/react) y **Tailwind CSS v4**.

## Objetivos

- Crear componentes de formulario reutilizables (Input, Select, Textarea, etc.)
- Implementar el wrapper `FormField` que combina label + input + error
- Migrar Settings.tsx, Members.tsx y Certificates.tsx a los nuevos componentes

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
| 2.13 | Refactorizar Input con Field | Fase 1 | ✅ Completado |
| 2.14 | Refactorizar Select con Field | 2.13 | ✅ Completado |
| 2.15 | Refactorizar Textarea con Field | 2.13 | ✅ Completado |
| 2.16 | Refactorizar NumberInput con NumberField | 2.13 | ✅ Completado |
| 2.17 | Refactorizar Checkbox con Base UI | 2.13 | ✅ Completado |
| 2.18 | Refactorizar Switch con Base UI | 2.13 | ✅ Completado |
| 2.19 | Refactorizar RadioGroup con Base UI | 2.13 | ✅ Completado |
| 2.20 | Refactorizar FormField con Field | 2.13 | ✅ Completado |
| 2.21 | Refactorizar SearchableSelect con Field | 2.14 | ✅ Completado |
| 2.22 | Actualizar barrel exports | 2.13-2.21 | ✅ Completado |
| 2.23 | Crear `Combobox` con Base UI | 2.13 | ✅ Completado |
| 2.24 | Migrar Certificates.tsx a Combobox | 2.23 | ✅ Completado |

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
├── Combobox.tsx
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

### 2.23 Combobox

**Wrapper para `@base-ui/react/combobox`** con búsqueda nativa y filtrado.

**Características:**
- Búsqueda/filtrado integrado de Base UI
- Soporte para autocomplete manual typing
- Portal y backdrop para correct layering
- Integración con Field de Base UI
- Accesibilidad nativa (ARIA, keyboard navigation)
- ItemIndicator para mostrar selección
- Filtros personalizados vía prop `filter`

**Props:**
```tsx
interface ComboboxProps extends Omit<ComboboxRootProps<string, false>, 'className' | 'children'> {
  options: ComboboxOption[];
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  label?: string;
  description?: string;
  itemToString?: (value: string) => string;
}
```

**Ejemplo de uso:**
```tsx
<Combobox
  options={memberOptions}
  name="member"
  label="Buscar Miembro"
  placeholder="Escribe para buscar..."
  value={selectedMemberId}
  onValueChange={(value) => {
    const member = members.find(m => m.id?.toString() === value);
    if (member) {
      updateMemberSelection(value, member);
    }
  }}
  filter={(itemValue, query) => {
    const member = members.find(m => m.id?.toString() === itemValue);
    return member?.name.toLowerCase().includes(query.toLowerCase()) ?? false;
  }}
  autoHighlight
/>
```

## Migraciones

### 2.11 Migrar Settings.tsx

- Reemplazar `<input>` nativo por nuevo `Input`
- Reemplazar `<Toggle>` existente por nuevo `Switch`

### 2.12 Migrar Members.tsx

- Actualizar `MembersFilter.tsx` para usar nuevos `Select` e `Input`

### 2.24 Migrar Certificates.tsx

- **Reemplazar dropdown personalizado con `Combobox`**
- Eliminar `searchTerm`, `isDropdownOpen`, `dropdownRef` states
- Eliminar `handleSelectMember`, `handleSearchChange` handlers
- Eliminar `filteredMembers` calculation
- Eliminar `useEffect` para click outside
- Mantener lógica de `updateMemberSelection` adaptada a `onValueChange`
- Verificar TypeScript con `pnpm exec tsc -p tsconfig.app.json`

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
feat: refactor form components with Field integration
feat: add Combobox component with Base UI
feat: migrate Certificates.tsx to Combobox
```

## Notas

- Mantener backwards compatibility con componentes existentes
- Usar siempre `cn()` utility para clases Tailwind
- Todos los componentes deben soportar dark mode via classes `dark:`
- Consultar documentación de Base UI via MCP Context7 antes de implementar
- **Combobox reemplaza implementaciones manuales de searchable dropdown** con componente nativo de Base UI

## Referencias

- Base UI Combobox: https://base-ui.com/react/components/combobox
- Base UI Field: https://base-ui.com/react/components/field