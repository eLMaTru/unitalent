# 🗄️ MODELADO DE BASE DE DATOS - UniTalento

## Diagrama Entidad-Relación (ERD)

```
┌─────────────────────┐
│       USERS         │
├─────────────────────┤
│ PK id (serial)      │
│    email (unique)   │
│    password_hash    │
│    role (enum)      │◄───┐
│    created_at       │    │
└─────────────────────┘    │
         │                 │
         │ 1               │ 1
         │                 │
    ┌────┴────┐           │
    │         │           │
    │ 1       │ 1         │
    ▼         ▼           │
┌──────────────┐  ┌──────────────────┐
│STUDENT_      │  │COMPANY_PROFILES  │
│PROFILES      │  ├──────────────────┤
├──────────────┤  │ PK id (serial)   │
│PK id (serial)│  │ FK user_id       │──┘
│FK user_id    │  │    company_name  │
│  first_name  │  │    description   │
│  last_name   │  │    location      │
│  university  │  │    website       │
│  career      │  │    created_at    │
│  bio         │  │    updated_at    │
│  created_at  │  └──────────────────┘
│  updated_at  │           │
└──────────────┘           │ 1
     │                     │
     │ 1                   │
     │                     ▼ *
     │              ┌──────────────┐
     │              │    JOBS      │
     │              ├──────────────┤
     │              │PK id (serial)│
     │              │FK company_   │
     │              │   profile_id │
     │              │  title       │
     │       ┌──────│  description │
     │       │      │  job_type    │
     │       │      │  location    │
     │       │      │  is_active   │
     │       │      │  created_at  │
     │       │      │  updated_at  │
     │       │      └──────────────┘
     │       │            │
     │       │            │ *
     │       │            │
     │  ┌────┴─────┐     │
     │  │          │     │
     │  │ *        │ *   │
     │  ▼          ▼     │
┌────┴────────┐ ┌───────┴──────┐
│STUDENT_     │ │  JOB_SKILLS  │
│SKILLS       │ │  (N:M)       │
│(N:M)        │ ├──────────────┤
├─────────────┤ │FK job_id     │
│FK student_  │ │FK skill_id   │
│   profile_id│ │  created_at  │
│FK skill_id  │ │              │
│  skill_level│ │  UNIQUE(job, │
│  created_at │ │  skill)      │
│             │ └──────────────┘
│  UNIQUE(    │        │
│  student,   │        │
│  skill)     │        │
└─────────────┘        │
     │                 │
     │ *               │ *
     │                 │
     └────►┌───────────┴──┐◄────┘
           │   SKILLS     │
           ├──────────────┤
           │PK id (serial)│
           │  name (uniq) │
           │  created_at  │
           └──────────────┘
                 ▲
                 │ *
                 │
     ┌───────────┴────────────┐
     │                        │
┌────┴──────────┐             │
│ APPLICATIONS  │             │
├───────────────┤             │
│PK id (serial) │             │
│FK job_id      │─────────────┘
│FK student_    │
│   profile_id  │
│  status (enum)│
│  match_%      │
│  created_at   │
│  updated_at   │
│               │
│  UNIQUE(job,  │
│  student)     │
└───────────────┘

┌───────────────┐
│   SESSION     │
│ (express-     │
│  session)     │
├───────────────┤
│PK sid         │
│  sess (json)  │
│  expire       │
└───────────────┘
```

---

## 📊 Tablas Detalladas

### 1. **users**
Tabla principal de autenticación.

| Campo          | Tipo        | Constraints      | Descripción                    |
|----------------|-------------|------------------|--------------------------------|
| id             | SERIAL      | PRIMARY KEY      | ID único del usuario           |
| email          | VARCHAR(255)| UNIQUE, NOT NULL | Email de inicio de sesión      |
| password_hash  | VARCHAR(255)| NOT NULL         | Contraseña hasheada (bcrypt)   |
| role           | user_role   | NOT NULL         | ENUM: 'student' o 'company'    |
| created_at     | TIMESTAMP   | DEFAULT NOW()    | Fecha de registro              |

**Índices:**
- `idx_users_email` en `email`

---

### 2. **student_profiles**
Perfil extendido para estudiantes.

| Campo       | Tipo         | Constraints       | Descripción                  |
|-------------|--------------|-------------------|------------------------------|
| id          | SERIAL       | PRIMARY KEY       | ID del perfil                |
| user_id     | INTEGER      | FK → users.id     | Relación con usuario         |
| first_name  | VARCHAR(100) | NOT NULL          | Nombre del estudiante        |
| last_name   | VARCHAR(100) | NOT NULL          | Apellido del estudiante      |
| university  | VARCHAR(200) | NULL              | Universidad actual           |
| career      | VARCHAR(200) | NULL              | Carrera universitaria        |
| bio         | TEXT         | NULL              | Biografía/descripción        |
| created_at  | TIMESTAMP    | DEFAULT NOW()     | Fecha de creación            |
| updated_at  | TIMESTAMP    | DEFAULT NOW()     | Última actualización         |

**Relaciones:**
- 1:1 con `users` (un usuario → un perfil de estudiante)

**Índices:**
- `idx_student_profiles_user` en `user_id`

**Triggers:**
- `update_student_profiles_updated_at` (actualiza `updated_at` automáticamente)

---

### 3. **company_profiles**
Perfil extendido para empresas.

| Campo        | Tipo         | Constraints       | Descripción                  |
|--------------|--------------|-------------------|------------------------------|
| id           | SERIAL       | PRIMARY KEY       | ID del perfil                |
| user_id      | INTEGER      | FK → users.id     | Relación con usuario         |
| company_name | VARCHAR(200) | NOT NULL          | Nombre de la empresa         |
| description  | TEXT         | NULL              | Descripción de la empresa    |
| location     | VARCHAR(200) | NULL              | Ubicación física             |
| website      | VARCHAR(255) | NULL              | Sitio web corporativo        |
| created_at   | TIMESTAMP    | DEFAULT NOW()     | Fecha de creación            |
| updated_at   | TIMESTAMP    | DEFAULT NOW()     | Última actualización         |

**Relaciones:**
- 1:1 con `users` (un usuario → un perfil de empresa)
- 1:N con `jobs` (una empresa → muchas vacantes)

**Índices:**
- `idx_company_profiles_user` en `user_id`

**Triggers:**
- `update_company_profiles_updated_at`

---

### 4. **skills**
Catálogo de habilidades técnicas y profesionales.

| Campo      | Tipo         | Constraints       | Descripción              |
|------------|--------------|-------------------|--------------------------|
| id         | SERIAL       | PRIMARY KEY       | ID de la skill           |
| name       | VARCHAR(100) | UNIQUE, NOT NULL  | Nombre de la habilidad   |
| created_at | TIMESTAMP    | DEFAULT NOW()     | Fecha de creación        |

**Ejemplos de datos:**
- JavaScript, Python, React, Node.js
- Marketing Digital, Diseño Gráfico
- SQL, PostgreSQL, MongoDB

**Índices:**
- `idx_skills_name` en `name`

---

### 5. **student_skills** (Tabla de relación N:M)
Relaciona estudiantes con sus habilidades.

| Campo            | Tipo         | Constraints                  | Descripción              |
|------------------|--------------|------------------------------|--------------------------|
| student_profile_id| INTEGER     | FK → student_profiles.id     | ID del estudiante        |
| skill_id         | INTEGER      | FK → skills.id               | ID de la skill           |
| skill_level      | skill_level  | DEFAULT 'intermedio'         | ENUM: basico/intermedio/avanzado |
| created_at       | TIMESTAMP    | DEFAULT NOW()                | Fecha de asociación      |

**Constraints:**
- PRIMARY KEY compuesto: `(student_profile_id, skill_id)`
- UNIQUE para evitar duplicados

**Índices:**
- `idx_student_skills_student` en `student_profile_id`
- `idx_student_skills_skill` en `skill_id`

---

### 6. **jobs**
Vacantes publicadas por empresas.

| Campo              | Tipo         | Constraints                  | Descripción                  |
|--------------------|--------------|------------------------------|------------------------------|
| id                 | SERIAL       | PRIMARY KEY                  | ID de la vacante             |
| company_profile_id | INTEGER      | FK → company_profiles.id     | Empresa que publica          |
| title              | VARCHAR(200) | NOT NULL                     | Título del puesto            |
| description        | TEXT         | NOT NULL                     | Descripción detallada        |
| job_type           | job_type     | NOT NULL                     | ENUM: pasantia/tiempo_completo/medio_tiempo |
| location           | VARCHAR(200) | NULL                         | Ubicación del trabajo        |
| is_active          | BOOLEAN      | DEFAULT true                 | Si está activa o no          |
| created_at         | TIMESTAMP    | DEFAULT NOW()                | Fecha de publicación         |
| updated_at         | TIMESTAMP    | DEFAULT NOW()                | Última actualización         |

**Relaciones:**
- N:1 con `company_profiles` (muchas vacantes → una empresa)
- 1:N con `applications` (una vacante → muchas aplicaciones)
- N:M con `skills` a través de `job_skills`

**Índices:**
- `idx_jobs_company` en `company_profile_id`
- `idx_jobs_active` en `is_active`

**Triggers:**
- `update_jobs_updated_at`

---

### 7. **job_skills** (Tabla de relación N:M)
Skills requeridas para cada vacante.

| Campo      | Tipo      | Constraints       | Descripción              |
|------------|-----------|-------------------|--------------------------|
| job_id     | INTEGER   | FK → jobs.id      | ID de la vacante         |
| skill_id   | INTEGER   | FK → skills.id    | ID de la skill requerida |
| created_at | TIMESTAMP | DEFAULT NOW()     | Fecha de asociación      |

**Constraints:**
- PRIMARY KEY compuesto: `(job_id, skill_id)`
- UNIQUE para evitar duplicados

**Índices:**
- `idx_job_skills_job` en `job_id`
- `idx_job_skills_skill` en `skill_id`

---

### 8. **applications**
Postulaciones de estudiantes a vacantes.

| Campo              | Tipo              | Constraints                  | Descripción                  |
|--------------------|-------------------|------------------------------|------------------------------|
| id                 | SERIAL            | PRIMARY KEY                  | ID de la aplicación          |
| job_id             | INTEGER           | FK → jobs.id                 | Vacante aplicada             |
| student_profile_id | INTEGER           | FK → student_profiles.id     | Estudiante que aplica        |
| status             | application_status| DEFAULT 'recibida'           | ENUM: recibida/en_revision/aceptado/rechazado |
| match_percentage   | INTEGER           | NULL                         | % de compatibilidad (0-100)  |
| created_at         | TIMESTAMP         | DEFAULT NOW()                | Fecha de aplicación          |
| updated_at         | TIMESTAMP         | DEFAULT NOW()                | Última actualización         |

**Constraints:**
- UNIQUE `(job_id, student_profile_id)` - un estudiante solo puede aplicar una vez por vacante

**Índices:**
- `idx_applications_job` en `job_id`
- `idx_applications_student` en `student_profile_id`
- `idx_applications_status` en `status`

**Triggers:**
- `update_applications_updated_at`

**Lógica de matching:**
```
match_percentage = (skills_coincidentes / skills_requeridos) * 100
```

---

### 9. **session**
Tabla para express-session (gestión de sesiones).

| Campo  | Tipo      | Constraints       | Descripción              |
|--------|-----------|-------------------|--------------------------|
| sid    | VARCHAR   | PRIMARY KEY       | Session ID               |
| sess   | JSON      | NOT NULL          | Datos de la sesión       |
| expire | TIMESTAMP | NOT NULL          | Fecha de expiración      |

**Índices:**
- `idx_session_expire` en `expire` (para limpieza automática)

---

## 🔗 Relaciones del Sistema

### Relaciones 1:1
- `users` ↔ `student_profiles` (un usuario estudiante tiene un perfil)
- `users` ↔ `company_profiles` (un usuario empresa tiene un perfil)

### Relaciones 1:N
- `company_profiles` → `jobs` (una empresa tiene muchas vacantes)
- `jobs` → `applications` (una vacante tiene muchas aplicaciones)
- `student_profiles` → `applications` (un estudiante tiene muchas aplicaciones)

### Relaciones N:M (Many-to-Many)
- `student_profiles` ↔ `skills` (a través de `student_skills`)
  - Un estudiante tiene muchas skills
  - Una skill la tienen muchos estudiantes

- `jobs` ↔ `skills` (a través de `job_skills`)
  - Una vacante requiere muchas skills
  - Una skill es requerida por muchas vacantes

---

## 📐 ENUMs Definidos

### `user_role`
```sql
CREATE TYPE user_role AS ENUM ('student', 'company');
```

### `job_type`
```sql
CREATE TYPE job_type AS ENUM ('pasantia', 'tiempo_completo', 'medio_tiempo');
```

### `application_status`
```sql
CREATE TYPE application_status AS ENUM ('recibida', 'en_revision', 'aceptado', 'rechazado');
```

### `skill_level`
```sql
CREATE TYPE skill_level AS ENUM ('basico', 'intermedio', 'avanzado');
```

---

## 🔒 Constraints y Validaciones

### Integridad Referencial
- Todas las FKs tienen `ON DELETE CASCADE` para eliminar datos relacionados
- Las relaciones mantienen consistencia automáticamente

### Unicidad
- `users.email` - un email por usuario
- `skills.name` - nombres de skills únicos
- `(job_id, student_profile_id)` en `applications` - evita aplicaciones duplicadas
- `(student_profile_id, skill_id)` en `student_skills` - evita skills duplicadas
- `(job_id, skill_id)` en `job_skills` - evita skills duplicadas

### Validaciones de Negocio
- `match_percentage` debe estar entre 0 y 100 (validado en aplicación)
- `is_active` controla visibilidad de vacantes
- `role` determina el tipo de perfil asociado

---

## 🎯 Algoritmo de Matching

El sistema calcula automáticamente la compatibilidad entre estudiantes y vacantes:

```typescript
// Pseudocódigo
function calculateMatch(studentId, jobId) {
  const requiredSkills = getJobSkills(jobId)
  const studentSkills = getStudentSkills(studentId)

  const matchedSkills = requiredSkills.filter(skill =>
    studentSkills.includes(skill)
  )

  const matchPercentage = requiredSkills.length > 0
    ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
    : 0

  return matchPercentage
}
```

**Ejemplo:**
- Vacante requiere: `[JavaScript, React, Node.js, SQL]` (4 skills)
- Estudiante tiene: `[JavaScript, React, Python]` (3 skills, 2 coinciden)
- Match = `(2 / 4) * 100 = 50%`

---

## 📈 Índices para Optimización

### Índices Simples
- Todas las FKs tienen índices automáticos
- `users.email` para búsquedas de login
- `skills.name` para búsquedas de skills
- `jobs.is_active` para filtrar vacantes activas

### Índices Compuestos
- `(student_profile_id, skill_id)` en student_skills
- `(job_id, skill_id)` en job_skills
- `(job_id, student_profile_id)` en applications

### Índices de Timestamp
- `session.expire` para limpieza de sesiones expiradas

---

## 🔄 Triggers Automáticos

### `update_updated_at()`
Función reutilizable que actualiza el campo `updated_at`:

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

**Aplicado a:**
- `student_profiles`
- `company_profiles`
- `jobs`
- `applications`

---

## 💾 Consultas Comunes

### 1. Obtener vacantes con match para un estudiante
```sql
SELECT
  j.*,
  cp.company_name,
  (
    SELECT COUNT(*)::DECIMAL / NULLIF(COUNT(*) FILTER (WHERE js.skill_id IS NOT NULL), 0) * 100
    FROM job_skills js
    LEFT JOIN student_skills ss ON js.skill_id = ss.skill_id
      AND ss.student_profile_id = $1
    WHERE js.job_id = j.id
  ) as match_percentage
FROM jobs j
JOIN company_profiles cp ON j.company_profile_id = cp.id
WHERE j.is_active = true
ORDER BY match_percentage DESC;
```

### 2. Postulantes de una vacante ordenados por match
```sql
SELECT
  sp.first_name,
  sp.last_name,
  a.match_percentage,
  a.status
FROM applications a
JOIN student_profiles sp ON a.student_profile_id = sp.id
WHERE a.job_id = $1
ORDER BY a.match_percentage DESC;
```

### 3. Skills de un estudiante
```sql
SELECT s.name, ss.skill_level
FROM student_skills ss
JOIN skills s ON ss.skill_id = s.id
WHERE ss.student_profile_id = $1
ORDER BY s.name;
```

---

## 📊 Estadísticas del Modelo

- **Total de tablas:** 9
- **Total de ENUMs:** 4
- **Relaciones 1:1:** 2
- **Relaciones 1:N:** 3
- **Relaciones N:M:** 2
- **Triggers:** 4
- **Índices:** ~15

---

## 🚀 Normalización

El modelo está en **Tercera Forma Normal (3NF)**:

✅ **1NF:** Todos los campos son atómicos
✅ **2NF:** No hay dependencias parciales
✅ **3NF:** No hay dependencias transitivas

**Ventajas:**
- Elimina redundancia de datos
- Facilita actualizaciones
- Mantiene integridad referencial
- Optimiza consultas con índices estratégicos

---

**Diseñado por:** Claude Sonnet 4.5 (Anthropic)
**Versión:** 1.0.0
**Fecha:** Enero 2026
