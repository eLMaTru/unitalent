# UniTalento

Portal de empleos y pasantías para estudiantes universitarios en República Dominicana.

## 📋 Descripción

UniTalento es una plataforma web que conecta estudiantes universitarios y recién graduados con empresas, priorizando habilidades sobre experiencia. Incluye:

- **Estudiantes**: Crear perfil, agregar habilidades, buscar vacantes, aplicar y ver estado de postulaciones
- **Empresas**: Publicar vacantes, ver postulantes ordenados por compatibilidad, gestionar estados
- **Matching inteligente**: Calcula % de compatibilidad basado en habilidades

## 🛠 Stack Tecnológico

- **Backend**: Node.js + TypeScript + Express
- **Base de datos**: PostgreSQL
- **Vistas**: EJS (Server-side rendering)
- **Estilos**: Bootstrap 5
- **Autenticación**: express-session + bcrypt

## 📁 Estructura del Proyecto

```
unitalento/
├── database/
│   ├── init.sql           # Script para crear la base de datos
│   └── seed.sql           # Datos de prueba
├── src/
│   ├── config/
│   │   └── database.ts    # Configuración de PostgreSQL
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── studentController.ts
│   │   └── companyController.ts
│   ├── middlewares/
│   │   └── auth.ts        # Middlewares de autenticación
│   ├── routes/
│   │   └── index.ts       # Rutas de la aplicación
│   ├── views/
│   │   ├── layout.ejs     # Layout base
│   │   ├── index.ejs      # Página de inicio
│   │   ├── auth/          # Vistas de autenticación
│   │   ├── student/       # Vistas de estudiante
│   │   └── company/       # Vistas de empresa
│   ├── types/
│   │   └── index.ts       # Tipos de TypeScript
│   └── server.ts          # Servidor principal
├── package.json
├── tsconfig.json
└── .env.example
```

## 🚀 Instalación y Configuración

### Requisitos Previos

- Node.js (v18 o superior)
- PostgreSQL (v14 o superior)
- npm o yarn

### Paso 1: Clonar o descargar el proyecto

```bash
cd unitalento
```

### Paso 2: Instalar dependencias

```bash
npm install
```

### Paso 3: Configurar variables de entorno

Copiar el archivo de ejemplo y configurar:

```bash
cp .env.example .env
```

Editar `.env` con tus credenciales:

```env
NODE_ENV=development
PORT=3000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=unitalento
DB_USER=postgres
DB_PASSWORD=tu_password_aqui

# Session
SESSION_SECRET=tu-secreto-super-seguro-aleatorio
```

### Paso 4: Crear la base de datos

**Opción A: Usando el script SQL**

```bash
psql -U postgres -f database/init.sql
```

**Opción B: Manualmente**

```bash
# Conectar a PostgreSQL
psql -U postgres

# Crear la base de datos
CREATE DATABASE unitalento;

# Salir de psql
\q

# Ejecutar el script
psql -U postgres -d unitalento -f database/init.sql
```

### Paso 5: (Opcional) Insertar datos de prueba

```bash
psql -U postgres -d unitalento -f database/seed.sql
```

**Nota**: Los datos de prueba incluyen:

- **Estudiante de prueba**:
  - Email: `estudiante@test.com`
  - Password: `Test123!`

- **Empresa de prueba**:
  - Email: `empresa@test.com`
  - Password: `Test123!`

**IMPORTANTE**: Para que funcionen los usuarios de prueba, debes generar los hashes de las contraseñas. Ejecuta este script Node.js:

```javascript
// hashPassword.js
const bcrypt = require('bcrypt');

async function hashPasswords() {
  const password = 'Test123!';
  const hash = await bcrypt.hash(password, 10);
  console.log('Password hash:', hash);
}

hashPasswords();
```

Luego actualiza el archivo `seed.sql` con el hash generado.

### Paso 6: Compilar TypeScript (producción)

```bash
npm run build
```

### Paso 7: Iniciar el servidor

**Modo desarrollo** (con recarga automática):

```bash
npm run dev
```

**Modo producción**:

```bash
npm start
```

El servidor estará disponible en: **http://localhost:3000**

## 📖 Uso de la Aplicación

### Para Estudiantes

1. **Registrarse**:
   - Ir a http://localhost:3000/auth/register
   - Seleccionar "Estudiante"
   - Completar nombre, apellido y correo

2. **Completar perfil**:
   - Agregar universidad, carrera
   - Agregar habilidades desde el catálogo

3. **Buscar vacantes**:
   - Explorar vacantes disponibles
   - Filtrar por tipo, ubicación o palabras clave
   - Ver % de compatibilidad con cada vacante

4. **Aplicar**:
   - Ver detalle de la vacante
   - Hacer clic en "Aplicar"
   - Ver estado en "Mis Postulaciones"

### Para Empresas

1. **Registrarse**:
   - Ir a http://localhost:3000/auth/register
   - Seleccionar "Empresa"
   - Ingresar nombre de la empresa

2. **Completar perfil**:
   - Agregar descripción, ubicación, sitio web

3. **Publicar vacante**:
   - Ir a "Nueva Vacante"
   - Completar título, descripción, tipo
   - Seleccionar habilidades requeridas
   - Publicar

4. **Gestionar postulantes**:
   - Ver postulantes ordenados por % de match
   - Revisar perfil completo de cada candidato
   - Cambiar estado: Recibida → En Revisión → Aceptado/Rechazado

## 🔒 Credenciales de Prueba

Si ejecutaste el seed, puedes usar:

**Estudiante**:
- Email: `estudiante@test.com`
- Password: `Test123!`

**Empresa**:
- Email: `empresa@test.com`
- Password: `Test123!`

## 🗄️ Modelo de Datos

### Diagrama Entidad-Relación

```mermaid
erDiagram
    USERS ||--o| STUDENT_PROFILES : "tiene"
    USERS ||--o| COMPANY_PROFILES : "tiene"
    COMPANY_PROFILES ||--o{ JOBS : "publica"
    JOBS ||--o{ APPLICATIONS : "recibe"
    STUDENT_PROFILES ||--o{ APPLICATIONS : "crea"
    STUDENT_PROFILES }o--o{ SKILLS : "tiene"
    JOBS }o--o{ SKILLS : "requiere"

    USERS {
        int id PK
        string email UK
        string password_hash
        enum role
        timestamp created_at
    }

    STUDENT_PROFILES {
        int id PK
        int user_id FK
        string first_name
        string last_name
        string university
        string career
        text bio
        timestamp created_at
        timestamp updated_at
    }

    COMPANY_PROFILES {
        int id PK
        int user_id FK
        string company_name
        text description
        string location
        string website
        timestamp created_at
        timestamp updated_at
    }

    SKILLS {
        int id PK
        string name UK
        timestamp created_at
    }

    JOBS {
        int id PK
        int company_profile_id FK
        string title
        text description
        enum job_type
        string location
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    APPLICATIONS {
        int id PK
        int job_id FK
        int student_profile_id FK
        enum status
        int match_percentage
        timestamp created_at
        timestamp updated_at
    }
```

### Tablas Principales

- **users**: Usuarios (email, password, role)
- **student_profiles**: Perfiles de estudiantes
- **company_profiles**: Perfiles de empresas
- **skills**: Catálogo de habilidades
- **student_skills**: Relación N:N estudiante-habilidades
- **jobs**: Vacantes publicadas
- **job_skills**: Relación N:N vacante-habilidades
- **applications**: Postulaciones (con match_percentage)
- **session**: Sesiones de usuario

### Relaciones Clave

- Un **usuario** puede ser **estudiante** o **empresa** (1:1)
- Una **empresa** publica muchas **vacantes** (1:N)
- Un **estudiante** aplica a muchas **vacantes** (N:M a través de applications)
- Los **estudiantes** tienen muchas **skills** (N:M)
- Las **vacantes** requieren muchas **skills** (N:M)
- El **matching** se calcula como: `(skills coincidentes / skills requeridas) × 100`

## 🧪 Comandos Útiles

```bash
# Desarrollo con recarga automática
npm run dev

# Compilar TypeScript
npm run build

# Ejecutar en producción
npm start

# Reiniciar base de datos
psql -U postgres -f database/init.sql

# Insertar datos de prueba
psql -U postgres -d unitalento -f database/seed.sql
```

## 🔧 Solución de Problemas

### Error: "relation \"session\" does not exist"

Ejecutar el script de inicialización de nuevo:

```bash
psql -U postgres -d unitalento -f database/init.sql
```

### Error: "connect ECONNREFUSED"

Verificar que PostgreSQL esté corriendo:

```bash
# Linux/Mac
sudo systemctl status postgresql

# O verificar manualmente
psql -U postgres
```

### Error al compilar TypeScript

Instalar dependencias de desarrollo:

```bash
npm install --save-dev @types/express @types/node
```

### Puerto 3000 ya en uso

Cambiar el puerto en `.env`:

```env
PORT=3001
```

## 📝 Características Implementadas

✅ Autenticación con sesiones
✅ Roles: Student y Company
✅ CRUD de perfiles
✅ CRUD de vacantes
✅ Sistema de habilidades (skills)
✅ Aplicaciones a vacantes
✅ Matching por skills (%)
✅ Gestión de estados de aplicaciones
✅ Filtrado y búsqueda de vacantes
✅ Diseño responsive con Bootstrap
✅ Flash messages
✅ Protección de rutas por rol

## 🎯 Próximas Mejoras (Opcional)

- [ ] Subida de CV (PDF)
- [ ] Notificaciones por email
- [ ] Chat entre empresa y candidato
- [ ] Reportes y estadísticas
- [ ] Filtrado avanzado por skills
- [ ] Sistema de recomendaciones

## 👥 Autor

Proyecto universitario - UniTalento
República Dominicana, 2026

## 📄 Licencia

MIT
