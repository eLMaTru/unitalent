# Estructura Completa del Proyecto UniTalento

## 📂 Árbol de Directorios

```
unitalento/
│
├── database/
│   ├── init.sql                    # Script SQL para crear la DB y tablas
│   └── seed.sql                    # Datos de prueba (usuarios, vacantes, skills)
│
├── scripts/
│   └── hashPassword.js             # Generar hash de contraseñas
│
├── src/
│   ├── config/
│   │   └── database.ts             # Configuración y conexión a PostgreSQL
│   │
│   ├── controllers/
│   │   ├── authController.ts       # Login, Register, Logout
│   │   ├── studentController.ts    # Dashboard, Perfil, Jobs, Applications
│   │   └── companyController.ts    # Dashboard, Perfil, Jobs, Applicants
│   │
│   ├── middlewares/
│   │   └── auth.ts                 # requireAuth, requireRole, locals
│   │
│   ├── routes/
│   │   └── index.ts                # Todas las rutas de la aplicación
│   │
│   ├── types/
│   │   └── index.ts                # Tipos TypeScript (User, Job, Application, etc.)
│   │
│   ├── views/
│   │   ├── layout.ejs              # Layout base con navbar y footer
│   │   ├── index.ejs               # Página de inicio (landing)
│   │   ├── 404.ejs                 # Página de error 404
│   │   │
│   │   ├── auth/
│   │   │   ├── login.ejs           # Formulario de inicio de sesión
│   │   │   └── register.ejs        # Formulario de registro
│   │   │
│   │   ├── student/
│   │   │   ├── dashboard.ejs       # Dashboard del estudiante
│   │   │   ├── profile.ejs         # Editar perfil y skills
│   │   │   ├── jobs.ejs            # Lista de vacantes con filtros
│   │   │   ├── job-detail.ejs      # Detalle de vacante + match %
│   │   │   └── applications.ejs    # Mis postulaciones
│   │   │
│   │   └── company/
│   │       ├── dashboard.ejs       # Dashboard de empresa
│   │       ├── profile.ejs         # Editar perfil de empresa
│   │       ├── jobs.ejs            # Mis vacantes publicadas
│   │       ├── job-form.ejs        # Crear/Editar vacante
│   │       ├── applicants.ejs      # Postulantes por vacante
│   │       └── student-profile.ejs # Ver perfil completo de estudiante
│   │
│   └── server.ts                   # Servidor Express principal
│
├── .env                            # Variables de entorno
├── .env.example                    # Ejemplo de variables de entorno
├── .gitignore                      # Archivos a ignorar en Git
├── package.json                    # Dependencias y scripts
├── tsconfig.json                   # Configuración de TypeScript
├── README.md                       # Documentación principal
└── ESTRUCTURA.md                   # Este archivo
```

## 🗄️ Base de Datos (PostgreSQL)

### Tablas

1. **users** - Usuarios del sistema
   - Campos: id, email, password_hash, role, created_at
   - Roles: 'student' | 'company'

2. **student_profiles** - Perfiles de estudiantes
   - Campos: id, user_id, first_name, last_name, university, career, bio, created_at, updated_at
   - FK: user_id → users(id)

3. **company_profiles** - Perfiles de empresas
   - Campos: id, user_id, company_name, description, location, website, created_at, updated_at
   - FK: user_id → users(id)

4. **skills** - Catálogo de habilidades
   - Campos: id, name, created_at

5. **student_skills** - Relación N:N estudiante-habilidades
   - Campos: id, student_profile_id, skill_id, created_at
   - FK: student_profile_id → student_profiles(id)
   - FK: skill_id → skills(id)
   - UNIQUE: (student_profile_id, skill_id)

6. **jobs** - Vacantes publicadas
   - Campos: id, company_profile_id, title, description, job_type, location, is_active, created_at, updated_at
   - FK: company_profile_id → company_profiles(id)
   - job_type: 'pasantia' | 'tiempo_completo' | 'medio_tiempo'

7. **job_skills** - Relación N:N vacante-habilidades requeridas
   - Campos: id, job_id, skill_id, created_at
   - FK: job_id → jobs(id)
   - FK: skill_id → skills(id)
   - UNIQUE: (job_id, skill_id)

8. **applications** - Postulaciones
   - Campos: id, job_id, student_profile_id, status, match_percentage, created_at, updated_at
   - FK: job_id → jobs(id)
   - FK: student_profile_id → student_profiles(id)
   - status: 'recibida' | 'en_revision' | 'aceptado' | 'rechazado'
   - UNIQUE: (job_id, student_profile_id) - No duplicar aplicaciones

9. **session** - Sesiones de usuario (express-session)
   - Campos: sid, sess, expire

## 🔀 Flujo de la Aplicación

### 1. Autenticación

```
Usuario → /auth/register → Formulario
                         ↓
                   Crear user en DB
                         ↓
                   Crear profile (student o company)
                         ↓
                   Crear sesión
                         ↓
                   Redirigir a dashboard según rol
```

### 2. Estudiante - Aplicar a Vacante

```
Student → /student/jobs → Lista de vacantes
                        ↓
            /student/jobs/:id → Ver detalle + Match %
                        ↓
            POST /student/jobs/:id/apply → Crear application
                        ↓
            Calcular match_percentage
                        ↓
            Guardar en DB con status='recibida'
                        ↓
            Redirigir a /student/applications
```

### 3. Empresa - Gestionar Postulantes

```
Company → /company/jobs/:id/applicants → Lista de postulantes
                                       ↓
                          Ordenados por match_percentage DESC
                                       ↓
            POST /company/applications/:id/status → Cambiar estado
                                       ↓
                          Actualizar status en DB
                                       ↓
                          Estudiante ve nuevo estado
```

### 4. Algoritmo de Matching

```javascript
// Pseudo-código
requiredSkills = SELECT skill_id FROM job_skills WHERE job_id = X
studentSkills = SELECT skill_id FROM student_skills WHERE student_profile_id = Y

matchedSkills = requiredSkills ∩ studentSkills
matchPercentage = (count(matchedSkills) / count(requiredSkills)) * 100

// Guardar en applications.match_percentage
```

## 🎨 Tecnologías y Librerías

### Backend
- **express**: Framework web
- **typescript**: Tipado estático
- **pg**: Cliente PostgreSQL
- **bcrypt**: Hash de contraseñas
- **express-session**: Gestión de sesiones
- **connect-pg-simple**: Store de sesiones en PostgreSQL
- **dotenv**: Variables de entorno
- **ejs**: Motor de plantillas
- **express-ejs-layouts**: Layouts para EJS
- **express-flash**: Mensajes flash

### Frontend
- **Bootstrap 5**: Framework CSS
- **Bootstrap Icons**: Íconos
- **EJS**: Server-side rendering

### Dev Dependencies
- **nodemon**: Recarga automática
- **ts-node**: Ejecutar TypeScript directamente
- **@types/***: Tipos para TypeScript

## 🔐 Seguridad Implementada

1. **Contraseñas**: Hasheadas con bcrypt (10 rounds)
2. **Sesiones**: Almacenadas en PostgreSQL (no en memoria)
3. **Protección de rutas**: Middlewares requireAuth y requireRole
4. **Validación**: Campos requeridos en formularios
5. **Prevención SQL Injection**: Queries parametrizadas con pg
6. **UNIQUE constraints**: Evita duplicados (aplicaciones, emails)

## 📋 Comandos de Gestión

### Instalación
```bash
npm install
```

### Desarrollo
```bash
npm run dev         # Servidor con recarga automática
npm run build       # Compilar TypeScript
npm start           # Ejecutar en producción
```

### Base de Datos
```bash
npm run db:init     # Crear DB y tablas
npm run db:seed     # Insertar datos de prueba
npm run hash        # Generar hash de contraseña
```

### Git
```bash
git init
git add .
git commit -m "Initial commit - UniTalento monolito"
git branch -M main
git remote add origin <tu-repo>
git push -u origin main
```

## 🧪 Testing Manual

### Flujo Completo de Prueba

1. **Iniciar servidor**: `npm run dev`
2. **Registrar estudiante**:
   - Ir a http://localhost:3000/auth/register
   - Tipo: Estudiante
   - Completar datos

3. **Agregar skills**:
   - Ir a Perfil
   - Agregar: JavaScript, React, HTML/CSS

4. **Explorar vacantes**:
   - Ver lista de vacantes
   - Filtrar por tipo: Pasantía
   - Ver detalle de "Desarrollador Frontend Junior"
   - Verificar match % (debería ser alto)

5. **Aplicar**:
   - Click en "Aplicar"
   - Verificar en "Mis Aplicaciones"
   - Estado: Recibida

6. **Cambiar a empresa**:
   - Logout
   - Login con empresa@test.com / Test123!

7. **Ver postulantes**:
   - Ir a "Mis Vacantes"
   - Click en "Postulantes" de la vacante
   - Ver estudiante con match %

8. **Cambiar estado**:
   - Seleccionar "En Revisión"
   - Actualizar

9. **Verificar como estudiante**:
   - Logout y login como estudiante
   - Ver "Mis Aplicaciones"
   - Verificar estado cambiado a "En Revisión"

## 📝 Notas Adicionales

- El proyecto está diseñado como **monolito** (no microservicios)
- **NO está listo para producción** (es para demo académica)
- Para producción se necesitaría:
  - HTTPS
  - Validaciones más robustas
  - Rate limiting
  - Tests automatizados
  - CI/CD
  - Logs estructurados
  - Monitoreo
  - Backups automáticos

## 🎓 Propósito Educativo

Este proyecto es ideal para:
- Aprender desarrollo full-stack
- Entender arquitectura monolítica
- Practicar TypeScript + Express + PostgreSQL
- Ver server-side rendering con EJS
- Implementar autenticación con sesiones
- Diseñar base de datos relacional
- Crear algoritmos de matching

---

**Autor**: Proyecto Universitario - UniTalento 2026
