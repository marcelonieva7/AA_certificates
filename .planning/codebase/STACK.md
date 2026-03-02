# Technology Stack

**Analysis Date:** 2026-03-02

## Languages

**Primary:**
- TypeScript 5.9.x - Type-safe frontend development
- JavaScript/JSX - Runtime via React 19

**Secondary:**
- CSS - Custom styles with TailwindCSS

## Runtime

**Environment:**
- Web browser (ES2022 target)
- Vite 7.x development server

**Package Manager:**
- pnpm
- Lockfile: `pnpm-lock.yaml` present

## Frameworks

**Core:**
- React 19.2.x - UI library
- React Router DOM 7.11.x - Client-side routing

**Styling:**
- TailwindCSS 4.1.x - Utility-first CSS framework
- `@tailwindcss/vite` 4.1.x - Vite integration

**Form Handling:**
- React Hook Form 7.71.x - Form state management
- Zod 4.3.x - Schema validation

**Animation:**
- Motion 12.26.x - Animation library (formerly Framer Motion)

**PDF Generation:**
- jsPDF 3.0.x - PDF generation
- html-to-image 1.11.x - DOM to image conversion

**Utilities:**
- usehooks-ts 3.1.x - React hooks utilities
- clsx 2.1.x - Class name utility
- material-symbols 0.40.x - Icon font

## Key Dependencies

**Core:**
- `react` 19.2.x - UI framework
- `react-dom` 19.2.x - React DOM renderer
- `react-router-dom` 7.11.x - Routing

**Data & Forms:**
- `react-hook-form` 7.71.x - Form handling
- `zod` 4.3.x - Schema validation

**Styling & UI:**
- `tailwindcss` 4.1.x - CSS framework
- `material-symbols` 0.40.x - Icons

**PDF & Export:**
- `jspdf` 3.0.x - PDF generation
- `html-to-image` 1.11.x - Screenshot/DOM capture

**Animation:**
- `motion` 12.26.x - Animations

**Dev Dependencies:**
- `vite` 7.2.x - Build tool
- `@vitejs/plugin-react` 5.1.x - React plugin
- `typescript` 5.9.x - Type checking
- `eslint` 9.39.x - Linting
- `babel-plugin-react-compiler` 1.0.x - React compiler

## Configuration

**TypeScript:**
- `tsconfig.json` - Base config (references app and node)
- `tsconfig.app.json` - App-specific config (ES2022, DOM, strict mode)
- `tsconfig.node.json` - Node config for Vite

**Build:**
- `vite.config.ts` - Vite configuration with React and Tailwind plugins
- Path alias: `@/*` → `src/*`

**Linting:**
- `eslint.config.js` - ESLint flat config
- Uses: @eslint/js, typescript-eslint, react-hooks, react-refresh
- Target: ES2020, browser globals

**Styling:**
- TailwindCSS 4.x (CSS-first configuration)

## Platform Requirements

**Development:**
- Node.js (for Vite dev server)
- pnpm (package manager)
- Browser with ES2022 support

**Production:**
- Static file hosting (dist folder)
- Modern browser support
- No server-side requirements

---

*Stack analysis: 2026-03-02*
