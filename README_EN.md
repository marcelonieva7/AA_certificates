# Admin Panel

![Version](https://img.shields.io/badge/version-v1.1-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

[Español](README_ES.md) - Read documentation in Spanish

---

## Introduction

Admin Panel is a comprehensive offline-capable admin dashboard for managing organization members, generating certificates, and creating promotional materials. Designed for organizations that need reliable member management capabilities without requiring constant internet connectivity.

This application provides a complete solution for member record management, certificate generation, and flyer creation, with all data stored locally in the browser using IndexedDB for offline functionality.

---

## Core Value

**Simple, offline-capable admin dashboard** that empowers organizations to manage their membership records and generate professional certificates and promotional materials without the need for complex backend infrastructure or constant internet connectivity.

Key benefits:
- **Works Offline**: No internet connection required for core functionality
- **Data Privacy**: All member data stays in your local browser
- **Professional Output**: Generate high-quality PDF certificates and flyers
- **Easy to Use**: Intuitive interface with comprehensive features
- **Zero Setup**: No database or server installation needed

---

## Features

### 👤 Member Management
Complete CRUD operations for member records including adding, editing, viewing, and deleting members with robust form validation.

### 📊 Dashboard with Statistics
Overview page displaying key member statistics, recent activity, and quick access to important metrics.

### 🎓 Certificate Generation (PDF)
Create professional PDF certificates for members with customizable templates and dynamic data insertion.

### 📄 Flyer Creation
Design and generate promotional flyers for events, announcements, or other organizational needs.

### 🎨 Template Management
Create and manage custom templates for certificates and flyers with full control over layout, fonts, colors, and positioning.

### ⚙️ Settings Management
Configure application settings including group name, theme preferences, and other customizations.

### 🌙 Dark Mode Support
Toggle between light and dark themes for comfortable viewing in any environment.

### 🎨 Theme Customization
Choose from multiple color themes to personalize the application appearance.

### 🔍 Advanced Filtering & Search
Filter members by various criteria including name, sobriety date, and more with powerful search capabilities.

### 📅 Calendar View for Anniversaries
Visual calendar showing member anniversaries and important dates with month-by-month navigation.

---

## Screenshots

<!-- TODO: Add screenshots -->

### Dashboard Overview
[![Dashboard](/screenshots/dashboard.png)](/screenshots/dashboard.png)
*Main dashboard showing member statistics and quick navigation*

### Member List and Management
[![Member List](/screenshots/members.png)](/screenshots/members.png)
*Comprehensive member list with filtering and search capabilities*

### Certificate Generation
[![Certificates](/screenshots/certificates.png)](/screenshots/certificates.png)
*PDF certificate generation interface with template selection*

### Flyer Creation
[![Flyers](/screenshots/flyers.png)](/screenshots/flyers.png)
*Flyer creation and editing interface*

### Template Editor
[![Templates](/screenshots/templates.png)](/screenshots/templates.png)
*Template management with drag-and-drop editing*

### Settings Panel
[![Settings](/screenshots/settings.png)](/screenshots/settings.png)
*Application configuration and preferences*

### Dark Mode
[![Dark Mode](/screenshots/darkmode.png)](/screenshots/darkmode.png)
*Dark theme view of the application*

---

## Tech Stack

### Frontend
- **React 19** - Modern React framework with concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server

### Routing
- **React Router 7** - Client-side routing with modern APIs

### Styling
- **Tailwind CSS 4** - Utility-first CSS framework
- **Motion** - Production-ready animation library

### Data & Storage
- **IndexedDB** - Local browser storage for offline functionality
- **Repository Pattern** - Clean data access layer

### PDF Generation
- **jsPDF** - PDF generation library
- **html-to-image** - Convert HTML to images for flyer export

### Forms & Validation
- **react-hook-form** - Performant form handling
- **Zod** - Schema validation

### Testing
- **Vitest** - Fast unit test framework
- **React Testing Library** - Component testing utilities
- **jsdom** - DOM environment for testing

### Package Manager
- **pnpm** - Fast, disk space efficient package manager

---

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **pnpm** (package manager)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd adminPanel
```

2. Install dependencies:
```bash
pnpm install
```

3. Start the development server:
```bash
pnpm dev
```

4. Open your browser and navigate to:
```
http://localhost:5173
```

### Build for Production

```bash
pnpm build
pnpm preview
```

---

## Usage Guide

### Adding Members

1. Navigate to the **Members** page
2. Click the **"Add Member"** button
3. Fill in the member information:
   - Name (required)
   - Sobriety Date (required, in YYYY-MM-DD format)
4. Click **Save** to add the member
5. The member will appear in the members list

### Managing Members

- **Edit Member**: Click the edit icon on any member row
- **Delete Member**: Click the delete icon with confirmation
- **Filter Members**: Use the filter panel to search by name or date range
- **Sort Members**: Click column headers to sort by any field

### Generating Certificates

1. Navigate to the **Certificates** page
2. Select a template from the available options
3. Choose a member from the dropdown list
4. Preview the certificate with member data
5. Click **"Generate PDF"** to download the certificate

### Creating Flyers

1. Go to the **Flyers** page
2. Select or create a flyer template
3. Customize the text and design elements
4. Preview your changes in real-time
5. Export the flyer as PDF or image

### Managing Templates

1. Visit the **Templates** page
2. Select **Certificates** or **Flyers** tab
3. Click **"New Template"** to create a custom template
4. Use the template editor to:
   - Add text elements with dynamic variables
   - Upload background images
   - Adjust positioning, fonts, and colors
5. Save your template for future use

### Using the Calendar

1. Navigate to **Settings** or use the calendar icon
2. View anniversaries organized by month
3. Click on any date to see members with that sobriety date
4. Navigate between months using arrow buttons

### Configuring Settings

1. Open the **Settings** page
2. Set your organization name
3. Choose your preferred theme color
4. Toggle dark mode on/off
5. Changes are automatically saved

---

## Project Structure

```
adminPanel/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout.tsx      # Main application layout
│   │   └── AppProviders.tsx # Context providers
│   ├── pages/              # Page components
│   │   ├── Dashboard.tsx   # Dashboard overview
│   │   ├── Members.tsx     # Member management
│   │   ├── Certificates.tsx # Certificate generation
│   │   ├── Flyers.tsx      # Flyer creation
│   │   ├── Templates.tsx   # Template management
│   │   └── Settings.tsx    # Settings page
│   ├── hooks/              # Custom React hooks
│   │   ├── useMembers.ts   # Member data management
│   │   ├── useMemberSort.ts # Sorting logic
│   │   ├── useDB.ts        # IndexedDB operations
│   │   └── useThemeColor.ts # Theme customization
│   ├── db/                 # Database operations
│   │   ├── members.ts      # Member repository
│   │   ├── templates.ts    # Template repository
│   │   └── settings.ts     # Settings repository
│   ├── types.ts            # TypeScript type definitions
│   └── App.tsx             # Main application component
├── public/                 # Static assets
├── screenshots/            # Application screenshots (TODO)
└── package.json            # Project dependencies
```

---

## Architecture

### Compound Component Pattern

The application uses the compound component pattern for complex UI components. For example, `MemberList` is composed of:
- `MemberList.Table` - Container for member rows
- `MemberList.Row` - Individual member row
- `MemberList.Cell` - Individual data cell

This pattern provides:
- Better composition and reusability
- Clear component hierarchy
- Easier testing of individual parts
- Flexible customization

### Custom Hooks Pattern

State management is handled through custom hooks that encapsulate business logic:
- `useMembers` - Member CRUD operations
- `useMemberSort` - Sorting functionality
- `useMembersFilters` - Filter and search logic
- `useFilteredMembers` - Combined filtering and sorting
- `useDB` - IndexedDB operations
- `useThemeColor` - Theme management
- `useDarkMode` - Dark mode toggle

### Offline-First Design

The application is designed to work completely offline:
- All data stored in IndexedDB
- No server or backend required
- Progressive enhancement approach
- Works immediately after installation

### Repository Pattern

Data access follows the repository pattern:
- Clear separation of concerns
- Abstracted database operations
- Easy to mock for testing
- Consistent API for data operations

---

## Development

### Available Scripts

- `pnpm dev` - Start development server (http://localhost:5173)
- `pnpm build` - Build for production
- `pnpm lint` - Run ESLint for code linting
- `pnpm preview` - Preview production build locally
- `pnpm test` - Run all tests
- `pnpm test:ui` - Run tests with UI interface
- `pnpm test:coverage` - Generate test coverage report

### Code Quality

The project uses:
- **ESLint** - Code linting and style enforcement
- **TypeScript** - Type checking at compile time
- **Vitest** - Unit and integration testing

### Adding New Features

1. Create feature branch
2. Implement feature with tests
3. Run tests: `pnpm test`
4. Build project: `pnpm build`
5. Submit pull request

---

## Testing

### Test Infrastructure

- **Framework**: Vitest with jsdom environment
- **Testing Library**: React Testing Library for component tests
- **Current Coverage**: 38+ passing tests
- **Test Types**:
  - Component rendering tests
  - User interaction tests
  - Form validation tests
  - Hook integration tests

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run tests with UI
pnpm test:ui

# Generate coverage report
pnpm test:coverage
```

### Test Files

- `src/pages/Members/__tests__/MemberForm.test.tsx` - Member form component tests
- `src/pages/Members/__tests__/MemberSave.test.tsx` - Member save flow tests
- `src/pages/Members/__tests__/MemberList.test.tsx` - Member list component tests
- `src/pages/Members/__tests__/MembersFilter.test.tsx` - Filter component tests
- `src/pages/Members/__tests__/MemberCalendar.test.tsx` - Calendar component tests

---

## Browser Support

Admin Panel supports all modern browsers that implement IndexedDB:

- ✅ Chrome/Edge (latest 2 versions)
- ✅ Firefox (latest 2 versions)
- ✅ Safari (latest 2 versions)
- ✅ Opera (latest 2 versions)

**Requirements**:
- IndexedDB support (available in all modern browsers)
- JavaScript enabled
- Local storage available

---

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Write tests for new functionality
5. Ensure all tests pass (`pnpm test`)
6. Commit your changes (`git commit -m 'feat: add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow existing code patterns
- Write tests for new features
- Update documentation as needed
- Use meaningful commit messages

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- React team for the excellent framework
- Tailwind Labs for the utility-first CSS framework
- The open-source community for valuable tools and libraries

---

**Version**: v1.1
**Last Updated**: March 2026
