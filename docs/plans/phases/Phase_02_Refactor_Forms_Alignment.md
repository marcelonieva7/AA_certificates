# Fase 2 - Refactorización: Alineación con Base UI Forms Handbook

## Resumen

Este documento detalla las refactorizaciones necesarias para alinear los componentes de formulario creados en la Fase 2 con las mejores prácticas de **Base UI Forms Handbook**.

> **Estado:** ✅ Fase completada (2026-03-15)

**Fuente:** https://base-ui.com/react/handbook/forms.md

**Referencia:** Los componentes actuales están en `src/components/ui/form/`

---

## Problemas Identificados

### Análisis de Componentes Actuales

| Componente | Estado Actual | Problema | Importancia |
|------------|--------------|----------|-------------|
| Input.tsx | ✅ Creado | No usa `Field.Root` + `Field.Control` | Alta |
| Select.tsx | ✅ Creado | No usa `Select.Label`, ni `Field.Root` | Alta |
| Textarea.tsx | ✅ Creado | Sin integración con `Field` | Media |
| NumberInput.tsx | ✅ Creado | Implementación personalizada, no usa `NumberField` de Base UI | Alta |
| Checkbox.tsx | ✅ Creado | Input nativo, no usa `Checkbox` de Base UI | Alta |
| Switch.tsx | ✅ Creado | Input nativo, no usa `Switch` de Base UI | Alta |
| RadioGroup.tsx | ✅ Creado | No usa `RadioGroup`/`Radio` de Base UI ni `Fieldset` | Alta |
| FormField.tsx | ✅ Creado | Wrapper genérico que no aprovecha `Field` | Media |
| SearchableSelect.tsx | ✅ Creado | Sin integración con `Field` | Media |
| Combobox.tsx | ✅ Creado | Nuevo componente con Base UI | N/A |

---

## Cambios Requeridos por Componente

### R1: Input.tsx - Integrar con Field

**Cambios necesarios:**
- Importar `Field` de `@base-ui/react/field`
- Envolver en `Field.Root` con props `name` e `invalid`
- Usar `Field.Label` para el label
- Usar `Field.Description` para descripción
- Usar `Field.Error` para errores

```tsx
// Estructura target
import { Input as BaseInput } from '@base-ui/react/input';
import { Field } from '@base-ui/react/field';

interface InputProps {
  label?: string;
  description?: string;
  error?: string;
  name?: string;
  // ... props existentes
}

export function Input({ label, description, error, name, ...props }) {
  return (
    <Field.Root name={name} invalid={!!error}>
      {label && <Field.Label>{label}</Field.Label>}
      <BaseInput {...props} />
      {description && <Field.Description>{description}</Field.Description>}
      {error && <Field.Error>{error}</Field.Error>}
    </Field.Root>
  );
}
```

---

### R2: Select.tsx - Agregar Field + Label

**Cambios necesarios:**
- Agregar prop `label` usando `Select.Label`
- Envolver en `Field.Root` para validación nativa
- Agregar prop `name` para form submission
- Usar `Field.Error` para errores de validación

---

### R3: Textarea.tsx - Integrar con Field

**Cambios necesarios:**
- Similar a Input: usar `Field.Root` + `Field.Control`
- Agregar soporte para `label`, `description`, `error`, `name`

---

### R4: NumberInput.tsx - Usar NumberField de Base UI

**Cambios necesarios:**
- Importar `NumberField` de `@base-ui/react/number-field`
- Estructura correcta:
  ```tsx
  <NumberField.Root>
    <Field.Label>Label</Field.Label>
    <NumberField.Group>
      <NumberField.Decrement />
      <NumberField.Input />
      <NumberField.Increment />
    </NumberField.Group>
    <Field.Error />
  </NumberField.Root>
  ```

---

### R5: Checkbox.tsx - Usar Checkbox de Base UI

**Cambios necesarios:**
- Importar `Checkbox` de `@base-ui/react/checkbox`
- Usar labeling implícito:
  ```tsx
  <Field.Root>
    <Field.Label>
      <Checkbox.Root />
      Label text
    </Field.Label>
  </Field.Root>
  ```

---

### R6: Switch.tsx - Usar Switch de Base UI

**Cambios necesarios:**
- Importar `Switch` de `@base-ui/react/switch`
- Usar `Switch.Root` y `Switch.Thumb`
- Labeling implícito con `Field.Label`

---

### R7: RadioGroup.tsx - Usar RadioGroup/Radio de Base UI

**Cambios necesarios:**
- Importar `RadioGroup` de `@base-ui/react/radio-group`
- Importar `Radio` de `@base-ui/react/radio`
- Usar `Fieldset.Root` + `Fieldset.Legend` para el grupo
- Usar `Field.Item` + `Field.Label` para cada opción

---

### R8: FormField.tsx - Usar Field internamente

**Cambios necesarios:**
- Refactorizar para usar `Field.Root` internamente
- O eliminar y usar `Field` directamente donde se necesite

---

### R9: SearchableSelect.tsx - Agregar Field

**Cambios necesarios:**
- Envolver en `Field.Root`
- Agregar `name` prop para form submission
- Usar `Field.Error` para validación

---

### R10: Combobox.tsx - Nuevo Componente con Base UI

**Estado:** ✅ Completado (2026-03-18)

**Descripción:**
- Nuevo componente creado con `@base-ui/react/combobox`
- Reemplaza implementaciones manuales de searchable dropdown
- Integra con `Field` de Base UI para validación y accesibilidad

**Componentes de Base UI utilizados:**
- `Combobox.Root` - Contenedor principal con props para control de estado
- `Combobox.Input` - Input con funcionalidad de búsqueda nativa
- `Combobox.Icon` - Icono del trigger (flecha expandir/cerrar)
- `Combobox.Portal` - Portal para correct layering
- `Combobox.Backdrop` - Overlay de fondo
- `Combobox.Positioner` - Posicionador del popup
- `Combobox.Popup` - Popup contenedor con estilos
- `Combobox.Empty` - Mensaje cuando no hay opciones
- `Combobox.List` - Lista de opciones con render prop
- `Combobox.Item` - Opción individual
- `Combobox.ItemIndicator` - Indicador de selección (checkmark)

**Props principais:**
```tsx
interface ComboboxProps extends Omit<ComboboxRootProps<string, false>, 'className' | 'children'> {
  options: ComboboxOption[];
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  label?: string;
  description?: string;
  itemToString?: (value: string) => string;
}
```

**Integración con Field:**
```tsx
<Field.Root name={name} invalid={!!error}>
  <Field.Label />
  <BaseCombobox.Root items={options}>
    <BaseCombobox.Input />
    <BaseCombobox.Portal>
      {/* Popup con List y Items */}
    </BaseCombobox.Portal>
  </BaseCombobox.Root>
  <Field.Description />
  <Field.Error />
</Field.Root>
```

**Uso en Certificates.tsx:**
- Reemplaza dropdown personalizado con ~50 líneas de código manual
- Filtrado implementado via prop `filter` de Base UI
- Manejo de estado simplificado (usa `onValueChange` directamente)
- Eliminados: `searchTerm`, `isDropdownOpen`, `dropdownRef` states
- Eliminados: `handleSearchChange`, `handleSelectMember` handlers
- Eliminado: `useEffect` para click outside listener

**Ventajas sobre implementación manual:**
1. Accesibilidad nativa - ARIA labels y keyboard navigation
2. Portal con backdrop - Layering correcto sin hacks de z-index
3. Filtrado automático - No necesita implementación manual
4. Menos código - ~120 lines vs ~177 lines (SearchableSelect)
5. Consistencia - Usa mismos patrones que Select.tsx

---

### R11: index.ts - Actualizar exports

**Cambios necesarios:**
- Verificar que todos los exports sean correctos
- Agregar tipos si es necesario

---

## Tareas de Refactorización

| # | Tarea | Dependencias | Estado |
|---|-------|--------------|--------|
| R1 | Refactorizar Input con Field.Root + Field.Control | Fase 1 | ✅ Completado |
| R2 | Refactorizar Select con Select.Label + Field.Root | R1 | ✅ Completado |
| R3 | Refactorizar Textarea con Field | R1 | ✅ Completado |
| R4 | Refactorizar NumberInput con NumberField de Base UI | R1 | ✅ Completado |
| R5 | Refactorizar Checkbox con Checkbox.Root de Base UI | R1 | ✅ Completado |
| R6 | Refactorizar Switch con Switch.Root de Base UI | R1 | ✅ Completado |
| R7 | Refactorizar RadioGroup con RadioGroup/Radio + Fieldset | R1 | ✅ Completado |
| R8 | Refactorizar FormField para usar Field internamente | R1 | ✅ Completado |
| R9 | Refactorizar SearchableSelect con Field.Root | R2 | ✅ Completado |
| R10 | Crear Combobox con Base UI | R2 | ✅ Completado |
| R11 | Refactorizar Certificates.tsx con Combobox | R10 | ✅ Completado |
| R12 | Actualizar barrel exports | R1-R11 | ✅ Completado |

---

## Beneficios de la Refactorización

1. **Validación nativa** - Soporta atributos HTML como `required`, `minLength`, `pattern`, etc.
2. **Form submission** - Prop `name` permite participar en `<Form>` de Base UI
3. **Accesibilidad** - Labels y descriptions integrados correctamente via ARIA
4. **Server errors** - Soporta errores del servidor via prop `errors` del `<Form>`
5. **React Hook Form** - Compatible con `Controller` de RHF

---

## Ejemplo de Uso Post-Refactorización

```tsx
import { Form } from '@base-ui/react/form';
import { Input } from '@/components/ui/form/Input';
import { Select } from '@/components/ui/form/Select';
import { Checkbox } from '@/components/ui/form/Checkbox';

function MyForm() {
  return (
    <Form 
      onFormSubmit={(values) => console.log(values)}
      aria-label="Example form"
    >
      <Input 
        name="username" 
        label="Username"
        placeholder="Enter username"
        required 
        minLength={3}
        description="Must be 3 or more characters"
      />
      
      <Select 
        name="country" 
        label="Country"
        options={[{ value: 'us', label: 'USA' }]}
        placeholder="Select a country"
        required
      />
      
      <Checkbox 
        name="terms" 
        label="I accept the terms and conditions"
        required
      />
      
      <button type="submit">Submit</button>
    </Form>
  );
}
```

---

## Errores de Validación (según docs)

```tsx
// Validación nativa - atributos HTML
<Input name="email" type="email" required minLength={5} pattern=".*@.*" />

// Error personalizado
<Input name="field" error="This field is required" />

// Errores del servidor
<Form errors={serverErrors}>
  <Input name="field" />
</Form>
```

---

## Recursos

- Base UI Forms Handbook: https://base-ui.com/react/handbook/forms.md
- Base UI Field: https://base-ui.com/react/components/field
- Base UI NumberField: https://base-ui.com/react/components/number-field
- Base UI Checkbox: https://base-ui.com/react/components/checkbox
- Base UI Switch: https://base-ui.com/react/components/switch
- Base UI Radio Group: https://base-ui.com/react/components/radio-group
- Base UI Combobox: https://base-ui.com/react/components/combobox

---

*Documento actualizado: 2026-03-18*