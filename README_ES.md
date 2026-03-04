# Admin Panel

![Versión](https://img.shields.io/badge/versión-v1.1-blue.svg)
![Licencia](https://img.shields.io/badge/licencia-MIT-green.svg)

[English](README_EN.md) - Leer documentación en inglés

---

## Introducción

Admin Panel es un panel de administración completo y funcional sin conexión para gestionar miembros de organizaciones, generar certificados y crear materiales promocionales. Diseñado para organizaciones que necesitan capacidades de gestión de miembros confiables sin requerir conectividad a internet constante.

Esta aplicación proporciona una solución completa para la gestión de registros de miembros, generación de certificados y creación de flyers, con todos los datos almacenados localmente en el navegador usando IndexedDB para funcionamiento offline.

---

## Valor Principal

**Panel de administración simple y funcional offline** que empodera a las organizaciones para gestionar sus registros de miembros y generar certificados y materiales promocionales profesionales sin necesidad de infraestructura de backend compleja o conectividad a internet constante.

Beneficios clave:
- **Funciona sin conexión**: No se requiere conexión a internet para la funcionalidad principal
- **Privacidad de datos**: Todos los datos de miembros permanecen en tu navegador local
- **Salida profesional**: Generar certificados PDF y flyers de alta calidad
- **Fácil de usar**: Interfaz intuitiva con características completas
- **Configuración cero**: No se requiere instalación de base de datos o servidor

---

## Características

### 👤 Gestión de Miembros
Operaciones CRUD completas para registros de miembros incluyendo agregar, editar, ver y eliminar miembros con validación de formularios robusta.

### 📊 Panel de Control con Estadísticas
Página de resumen mostrando estadísticas clave de miembros, actividad reciente y acceso rápido a métricas importantes.

### 🎓 Generación de Certificados (PDF)
Crear certificados PDF profesionales para miembros con plantillas personalizables e inserción de datos dinámica.

### 📄 Creación de Flyers
Diseñar y generar flyers promocionales para eventos, anuncios u otras necesidades organizacionales.

### 🎨 Gestión de Plantillas
Crear y gestionar plantillas personalizadas para certificados y flyers con control completo sobre diseño, fuentes, colores y posicionamiento.

### ⚙️ Configuración de la Aplicación
Configurar ajustes de la aplicación incluyendo nombre del grupo, preferencias de tema y otras personalizaciones.

### 🌙 Modo Oscuro
Alternar entre temas claro y oscuro para una visualización cómoda en cualquier entorno.

### 🎨 Personalización de Tema
Elegir entre múltiples temas de colores para personalizar la apariencia de la aplicación.

### 🔍 Filtrado Avanzado y Búsqueda
Filtrar miembros por varios criterios incluyendo nombre, fecha de sobriedad y más con capacidades de búsqueda potentes.

### 📅 Vista de Calendario para Aniversarios
Calendario visual mostrando aniversarios de miembros y fechas importantes con navegación mes a mes.

---

## Capturas de Pantalla

<!-- TODO: Agregar capturas de pantalla -->

### Vista General del Panel de Control
[![Panel de Control](/screenshots/dashboard.png)](/screenshots/dashboard.png)
*Panel de control principal mostrando estadísticas de miembros y navegación rápida*

### Lista y Gestión de Miembros
[![Lista de Miembros](/screenshots/members.png)](/screenshots/members.png)
*Lista completa de miembros con capacidades de filtrado y búsqueda*

### Generación de Certificados
[![Certificados](/screenshots/certificates.png)](/screenshots/certificates.png)
*Interfaz de generación de certificados PDF con selección de plantillas*

### Creación de Flyers
[![Flyers](/screenshots/flyers.png)](/screenshots/flyers.png)
*Interfaz de creación y edición de flyers*

### Editor de Plantillas
[![Plantillas](/screenshots/templates.png)](/screenshots/templates.png)
*Gestión de plantillas con edición arrastrar y soltar*

### Panel de Configuración
[![Configuración](/screenshots/settings.png)](/screenshots/settings.png)
*Configuración de la aplicación y preferencias*

### Modo Oscuro
[![Modo Oscuro](/screenshots/darkmode.png)](/screenshots/darkmode.png)
*Vista de tema oscuro de la aplicación*

---

## Stack Tecnológico

### Frontend
- **React 19** - Framework React moderno con características concurrentes
- **TypeScript** - Desarrollo con tipos seguros
- **Vite** - Herramienta de construcción rápida y servidor de desarrollo

### Enrutamiento
- **React Router 7** - Enrutamiento del lado del cliente con APIs modernas

### Estilos
- **Tailwind CSS 4** - Framework CSS utilitario
- **Motion** - Librería de animación lista para producción

### Datos y Almacenamiento
- **IndexedDB** - Almacenamiento local del navegador para funcionalidad offline
- **Patrón Repository** - Capa de acceso a datos limpia

### Generación de PDF
- **jsPDF** - Librería de generación de PDF
- **html-to-image** - Convertir HTML a imágenes para exportación de flyers

### Formularios y Validación
- **react-hook-form** - Manejo de formularios performante
- **Zod** - Validación de esquemas

### Tests
- **Vitest** - Framework de tests unitarios rápido
- **React Testing Library** - Utilidades de pruebas de componentes
- **jsdom** - Entorno DOM para pruebas

### Gestor de Paquetes
- **pnpm** - Gestor de paquetes rápido y eficiente en espacio en disco

---

## Empezando

### Requisitos Previos

- **Node.js** (v18 o superior)
- **pnpm** (gestor de paquetes)

### Instalación

1. Clona el repositorio:
```bash
git clone <url-del-repositorio>
cd adminPanel
```

2. Instala las dependencias:
```bash
pnpm install
```

3. Inicia el servidor de desarrollo:
```bash
pnpm dev
```

4. Abre tu navegador y navega a:
```
http://localhost:5173
```

### Construir para Producción

```bash
pnpm build
pnpm preview
```

---

## Guía de Uso

### Añadir Miembros

1. Navega a la página **Miembros**
2. Haz clic en el botón **"Añadir Miembro"**
3. Llena la información del miembro:
   - Nombre (requerido)
   - Fecha de Sobriedad (requerido, en formato YYYY-MM-DD)
4. Haz clic en **Guardar** para añadir el miembro
5. El miembro aparecerá en la lista de miembros

### Gestionar Miembros

- **Editar Miembro**: Haz clic en el icono de editar en cualquier fila de miembro
- **Eliminar Miembro**: Haz clic en el icono de eliminar con confirmación
- **Filtrar Miembros**: Usa el panel de filtros para buscar por nombre o rango de fechas
- **Ordenar Miembros**: Haz clic en los encabezados de columna para ordenar por cualquier campo

### Generar Certificados

1. Navega a la página **Certificados**
2. Selecciona una plantilla de las opciones disponibles
3. Elige un miembro del menú desplegable
4. Previsualiza el certificado con los datos del miembro
5. Haz clic en **"Generar PDF"** para descargar el certificado

### Crear Flyers

1. Ve a la página **Flyers**
2. Selecciona o crea una plantilla de flyer
3. Personaliza el texto y elementos de diseño
4. Previsualiza tus cambios en tiempo real
5. Exporta el flyer como PDF o imagen

### Gestionar Plantillas

1. Visita la página **Plantillas**
2. Selecciona la pestaña **Certificados** o **Flyers**
3. Haz clic en **"Nueva Plantilla"** para crear una plantilla personalizada
4. Usa el editor de plantillas para:
   - Añadir elementos de texto con variables dinámicas
   - Subir imágenes de fondo
   - Ajustar posicionamiento, fuentes y colores
5. Guarda tu plantilla para uso futuro

### Usar el Calendario

1. Navega a **Configuración** o usa el icono de calendario
2. Ver aniversarios organizados por mes
3. Haz clic en cualquier fecha para ver miembros con esa fecha de sobriedad
4. Navega entre meses usando los botones de flecha

### Configurar Ajustes

1. Abre la página **Configuración**
2. Establece el nombre de tu organización
3. Elige tu color de tema preferido
4. Alterna el modo oscuro encendido/apagado
5. Los cambios se guardan automáticamente

---

## Estructura del Proyecto

```
adminPanel/
├── src/
│   ├── components/          # Componentes UI reutilizables
│   │   ├── Layout.tsx      # Diseño principal de la aplicación
│   │   └── AppProviders.tsx # Proveedores de contexto
│   ├── pages/              # Componentes de páginas
│   │   ├── Dashboard.tsx   # Vista general del panel
│   │   ├── Members.tsx     # Gestión de miembros
│   │   ├── Certificates.tsx # Generación de certificados
│   │   ├── Flyers.tsx      # Creación de flyers
│   │   ├── Templates.tsx   # Gestión de plantillas
│   │   └── Settings.tsx    # Página de configuración
│   ├── hooks/              # Custom React hooks
│   │   ├── useMembers.ts   # Gestión de datos de miembros
│   │   ├── useMemberSort.ts # Lógica de ordenación
│   │   ├── useDB.ts        # Operaciones IndexedDB
│   │   └── useThemeColor.ts # Gestión de temas
│   ├── db/                 # Operaciones de base de datos
│   │   ├── members.ts      # Repositorio de miembros
│   │   ├── templates.ts    # Repositorio de plantillas
│   │   └── settings.ts     # Repositorio de configuración
│   ├── types.ts            # Definiciones de tipos TypeScript
│   └── App.tsx             # Componente principal de la aplicación
├── public/                 # Activos estáticos
├── screenshots/            # Capturas de pantalla de la aplicación (TODO)
└── package.json            # Dependencias del proyecto
```

---

## Arquitectura

### Patrón de Componentes Compuestos

La aplicación usa el patrón de componentes compuestos para componentes de UI complejos. Por ejemplo, `MemberList` se compone de:
- `MemberList.Table` - Contenedor para filas de miembros
- `MemberList.Row` - Fila individual de miembro
- `MemberList.Cell` - Celda de datos individual

Este patrón proporciona:
- Mejor composición y reutilización
- Jerarquía de componentes clara
- Testing más fácil de partes individuales
- Personalización flexible

### Patrón de Custom Hooks

La gestión de estado se maneja a través de hooks personalizados que encapsulan la lógica de negocio:
- `useMembers` - Operaciones CRUD de miembros
- `useMemberSort` - Funcionalidad de ordenación
- `useMembersFilters` - Lógica de filtrado y búsqueda
- `useFilteredMembers` - Filtrado combinado y ordenación
- `useDB` - Operaciones IndexedDB
- `useThemeColor` - Gestión de temas
- `useDarkMode` - Alternar modo oscuro

### Diseño Offline-First

La aplicación está diseñada para funcionar completamente sin conexión:
- Todos los datos almacenados en IndexedDB
- No se requiere servidor o backend
- Enfoque de mejora progresiva
- Funciona inmediatamente después de la instalación

### Patrón Repository

El acceso a datos sigue el patrón repository:
- Separación clara de responsabilidades
- Operaciones de base de datos abstractas
- Fácil de mockear para testing
- API consistente para operaciones de datos

---

## Desarrollo

### Scripts Disponibles

- `pnpm dev` - Iniciar servidor de desarrollo (http://localhost:5173)
- `pnpm build` - Construir para producción
- `pnpm lint` - Ejecutar ESLint para linting de código
- `pnpm preview` - Previsualizar construcción de producción localmente
- `pnpm test` - Ejecutar todos los tests
- `pnpm test:ui` - Ejecutar tests con interfaz de usuario
- `pnpm test:coverage` - Generar reporte de cobertura de tests

### Calidad de Código

El proyecto usa:
- **ESLint** - Linting de código y cumplimiento de estilo
- **TypeScript** - Verificación de tipos en tiempo de compilación
- **Vitest** - Tests de unidad e integración

### Añadir Nuevas Características

1. Crea rama de feature
2. Implementa la característica con tests
3. Ejecuta tests: `pnpm test`
4. Construye el proyecto: `pnpm build`
5. Envía pull request

---

## Testing

### Infraestructura de Tests

- **Framework**: Vitest con entorno jsdom
- **Testing Library**: React Testing Library para tests de componentes
- **Cobertura Actual**: 38+ tests pasando
- **Tipos de Tests**:
  - Tests de renderizado de componentes
  - Tests de interacción de usuario
  - Tests de validación de formularios
  - Tests de integración de hooks

### Ejecutar Tests

```bash
# Ejecutar todos los tests
pnpm test

# Ejecutar tests en modo watch
pnpm test --watch

# Ejecutar tests con UI
pnpm test:ui

# Generar reporte de cobertura
pnpm test:coverage
```

### Archivos de Tests

- `src/pages/Members/__tests__/MemberForm.test.tsx` - Tests del componente de formulario de miembro
- `src/pages/Members/__tests__/MemberSave.test.tsx` - Tests del flujo de guardar miembro
- `src/pages/Members/__tests__/MemberList.test.tsx` - Tests del componente de lista de miembros
- `src/pages/Members/__tests__/MembersFilter.test.tsx` - Tests del componente de filtros
- `src/pages/Members/__tests__/MemberCalendar.test.tsx` - Tests del componente de calendario

---

## Compatibilidad de Navegadores

Admin Panel soporta todos los navegadores modernos que implementan IndexedDB:

- ✅ Chrome/Edge (últimas 2 versiones)
- ✅ Firefox (últimas 2 versiones)
- ✅ Safari (últimas 2 versiones)
- ✅ Opera (últimas 2 versiones)

**Requisitos**:
- Soporte de IndexedDB (disponible en todos los navegadores modernos)
- JavaScript habilitado
- Almacenamiento local disponible

---

## Contribuir

¡Las contribuciones son bienvenidas! Por favor sigue estas pautas:

1. Bifurca el repositorio
2. Crea una rama de feature (`git checkout -b feature/característica-increíble`)
3. Haz tus cambios
4. Escribe tests para nueva funcionalidad
5. Asegura que todos los tests pasen (`pnpm test`)
6. Confirma tus cambios (`git commit -m 'feat: agregar característica increíble'`)
7. Push a la rama (`git push origin feature/característica-increíble`)
8. Abre un Pull Request

### Estilo de Código

- Usa TypeScript para todo código nuevo
- Sigue patrones de código existentes
- Escribe tests para nuevas características
- Actualiza documentación según sea necesario
- Usa mensajes de commit significativos

---

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

---

## Agradecimientos

- Equipo de React por el excelente framework
- Tailwind Labs por el framework CSS utilitario
- La comunidad open-source por herramientas y librerías valiosas

---

**Versión**: v1.1
**Última Actualización**: Marzo 2026
