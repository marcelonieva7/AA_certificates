# Context 7 - Base UI Integration Validation

## Library Information

**Library:** Base UI React
**Context7 ID:** `/websites/base-ui_react`
**Source:** https://base-ui.com/react
**Reputation:** High (Benchmark Score: 83.3)

---

## Installation

```bash
pnpm add @base-ui/react
```

---

## Component Import Pattern

Based on Context 7 documentation, the import pattern is:

```typescript
import { Component } from '@base-ui/react/component-name';
```

Examples:
- `import { Tooltip } from '@base-ui/react/tooltip';`
- `import { Modal } from '@base-ui/react/modal';`
- `import { Select } from '@base-ui/react/select';`
- `import { Input } from '@base-ui/react/input';`
- `import { Switch } from '@base-ui/react/switch';`
- `import { Tabs } from '@base-ui/react/tabs';`

---

## Provider Pattern

Most components require a Provider wrapper:

```tsx
import { Tooltip } from '@base-ui/react/tooltip';

<Tooltip.Provider>
  <Tooltip.Root>
    <Tooltip.Trigger>Hover me</Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Positioner sideOffset={10}>
        <Tooltip.Popup>Tooltip content</Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
</Tooltip.Provider>
```

---

## Styling with Tailwind CSS

From Context 7 handbook:

> Tailwind CSS can be applied to each part of Base UI components via the `className` prop. By passing Tailwind utility classes directly to component subparts, developers can leverage Tailwind's utility-first approach to build fully styled components.

Example from Context 7:

```tsx
<Tooltip.Trigger 
  className="flex size-8 items-center justify-center border-0 rounded-sm bg-transparent text-gray-900 select-none data-popup-open:bg-gray-100 focus-visible:bg-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-blue-800 hover:bg-gray-100 active:bg-gray-200 focus-visible:not-[&:hover]:bg-transparent" 
>
```

---

## Component Structure Pattern

Base UI uses a compound component pattern:

```tsx
<Component.Provider>
  <Component.Root>
    <Component.Trigger />
    <Component.Portal>
      <Component.Positioner sideOffset={10}>
        <Component.Popup>
          <Component.Arrow />
        </Component.Popup>
      </Component.Positioner>
    </Component.Portal>
  </Component.Root>
</Component.Provider>
```

---

## Key Components Available

Based on Context 7 examples:

- [ ] Tooltip
- [ ] Toast
- [ ] Modal
- [ ] Drawer
- [ ] Popover
- [ ] Select
- [ ] Input
- [ ] Textarea
- [ ] Switch
- [ ] Checkbox
- [ ] Radio Group
- [ ] Tabs
- [ ] Segmented Control
- [ ] Accordion
- [ ] Slider

---

## Dark Mode Support

Base UI components support dark mode via Tailwind's `dark:` prefix:

```tsx
className="... dark:shadow-none dark:outline-gray-300 dark:-outline-offset-1"
```

---

## Data Attributes

Base UI components use data attributes for state management:

- `data-[state=open]`: Component is open
- `data-[side=bottom]`: Position on bottom
- `data-[ending-style]`: Animation ending state
- `data-[starting-style]`: Animation starting state
- `data-[expanded]`: Expanded state
- `data-[popup-open]`: Popup is open

---

## Notes

1. **No extra Tailwind configuration needed** - Base UI works with standard Tailwind CSS v4
2. **Compound components** - Each component has multiple sub-parts (Root, Trigger, Popup, Arrow, etc.)
3. **Portal rendering** - Most overlays use Portal to render outside the DOM hierarchy
4. **Positioner** - Floating UI positioning is built-in with sideOffset prop

---

*Validation completed: 2026-03-12*
*Source: Context 7 MCP*