# 📊 Guía Visual - UniTalento

## 🎨 Diagrama de Flujo de Usuario

### Flujo Completo del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                      LANDING PAGE                            │
│                   http://localhost:3000                      │
│                                                              │
│  [Iniciar Sesión]  [Registrarse]                           │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┴───────────────┐
        ▼                               ▼
┌───────────────┐              ┌───────────────┐
│   LOGIN       │              │   REGISTER    │
│               │              │               │
│ Email:        │              │ Email:        │
│ Password:     │              │ Password:     │
│               │              │ Tipo: ○Student│
│ [Submit]      │              │       ○Company│
└───────┬───────┘              └───────┬───────┘
        │                              │
        │         ┌────────────────────┘
        │         │
        ▼         ▼
    [Autenticación + Crear Sesión]
                  │
        ┌─────────┴─────────┐
        │                   │
        ▼                   ▼
┌───────────────┐   ┌───────────────┐
│   STUDENT     │   │   COMPANY     │
│   DASHBOARD   │   │   DASHBOARD   │
└───────────────┘   └───────────────┘
```

---

## 👨‍🎓 Flujo de Estudiante

```
STUDENT DASHBOARD
       │
       ├─► Mi Perfil
       │      │
       │      ├─► Editar información personal
       │      │      (nombre, universidad, carrera, bio)
       │      │
       │      └─► Gestionar Skills
       │             ├─► Agregar skill del catálogo
       │             └─► Eliminar skill
       │
       ├─► Explorar Vacantes
       │      │
       │      ├─► Buscar por título
       │      ├─► Filtrar por tipo (Pasantía/T.Completo/M.Tiempo)
       │      ├─► Filtrar por ubicación
       │      │
       │      └─► Ver Detalle de Vacante
       │             │
       │             ├─► Ver descripción completa
       │             ├─► Ver skills requeridas
       │             ├─► Ver % de compatibilidad
       │             │      (skills coincidentes / skills requeridos)
       │             │
       │             └─► [APLICAR] ──────┐
       │                                 │
       └─► Mis Aplicaciones              │
              │                          │
              └─► Ver lista ◄────────────┘
                     │
                     └─► Estado por vacante:
                           - 🔵 Recibida
                           - 🟡 En Revisión
                           - 🟢 Aceptado
                           - 🔴 Rechazado
```

---

## 🏢 Flujo de Empresa

```
COMPANY DASHBOARD
       │
       ├─► Mi Perfil
       │      └─► Editar información
       │             (nombre, descripción, ubicación, web)
       │
       ├─► Mis Vacantes
       │      │
       │      ├─► Ver lista de vacantes publicadas
       │      │      (activas/cerradas)
       │      │
       │      ├─► Crear Nueva Vacante
       │      │      │
       │      │      ├─► Título
       │      │      ├─► Descripción
       │      │      ├─► Tipo (Pasantía/T.Completo/M.Tiempo)
       │      │      ├─► Ubicación
       │      │      └─► Seleccionar Skills Requeridas
       │      │             (múltiples con checkboxes)
       │      │
       │      └─► Editar Vacante
       │             └─► Activar/Desactivar
       │
       └─► Ver Postulantes por Vacante
              │
              ├─► Lista ordenada por % Match (mayor a menor)
              │
              ├─► Ver perfil completo del estudiante
              │      ├─► Datos personales
              │      ├─► Universidad y carrera
              │      ├─► Bio
              │      └─► Lista de skills
              │
              └─► Cambiar Estado de Aplicación
                     │
                     ├─► Recibida
                     ├─► En Revisión
                     ├─► Aceptado
                     └─► Rechazado
                           │
                           └─► Estudiante lo ve actualizado
```

---

## 🔄 Algoritmo de Matching Visualizado

```
ESTUDIANTE                         VACANTE
┌──────────────────┐              ┌──────────────────┐
│ Skills:          │              │ Skills Requeridos│
│ • JavaScript ✓   │              │ • JavaScript     │
│ • React      ✓   │              │ • React          │
│ • Node.js    ✓   │              │ • HTML/CSS       │
│ • Git        ✓   │              │ • Git            │
│ • Python         │              │                  │
└──────────────────┘              └──────────────────┘
         │                                 │
         └─────────────┬───────────────────┘
                       ▼
              ┌────────────────┐
              │ CALCULAR MATCH │
              └────────┬───────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        │  Coincidentes = 4           │
        │  (JavaScript, React,         │
        │   HTML/CSS, Git)            │
        │                             │
        │  Requeridos = 4             │
        │                             │
        │  Match % = (4/4) * 100      │
        │          = 100%             │
        │                             │
        └──────────────┬──────────────┘
                       ▼
              ┌────────────────┐
              │  GUARDAR EN    │
              │  applications  │
              │  match_score   │
              └────────────────┘
```

---

## 🗄️ Modelo de Datos Simplificado

```
┌──────────┐
│  USERS   │
│  ────────│
│  id      │◄──────┐
│  email   │       │
│  password│       │
│  role    │       │
└──────────┘       │
                   │
    ┌──────────────┴──────────────┐
    │                             │
    ▼                             ▼
┌──────────────┐         ┌───────────────┐
│STUDENT_      │         │COMPANY_       │
│PROFILES      │         │PROFILES       │
│──────────────│         │───────────────│
│id            │         │id             │
│user_id       │         │user_id        │
│first_name    │         │company_name   │
│last_name     │         │description    │
│university    │         │location       │
│career        │         └───────┬───────┘
└──────┬───────┘                 │
       │                         │
       │   ┌──────────┐          │
       │   │  SKILLS  │          │
       │   │  ────────│          │
       │   │  id      │          │
       │   │  name    │          │
       │   └────┬─────┘          │
       │        │                │
       ├────────┤                │
       │        │                │
       ▼        ▼                ▼
┌──────────────┐         ┌──────────────┐
│STUDENT_SKILLS│         │  JOB_SKILLS  │
│──────────────│         │──────────────│
│student_id    │         │job_id        │
│skill_id      │         │skill_id      │
└──────────────┘         └──────┬───────┘
                                │
                                ▼
                         ┌──────────────┐
                         │    JOBS      │
                         │──────────────│
                         │id            │
                         │company_id    │
                         │title         │
                         │description   │
                         │job_type      │
                         └──────┬───────┘
                                │
                                ▼
                         ┌──────────────┐
                         │APPLICATIONS  │
                         │──────────────│
                         │id            │
                         │job_id        │
                         │student_id    │
                         │status        │
                         │match_%       │
                         └──────────────┘
```

---

## 🎯 Estados de una Aplicación

```
   ESTUDIANTE APLICA
          │
          ▼
   ┌──────────────┐
   │   RECIBIDA   │ ◄─── Estado inicial automático
   └──────┬───────┘
          │
          │ Empresa revisa
          ▼
   ┌──────────────┐
   │ EN REVISIÓN  │ ◄─── Empresa cambia estado
   └──────┬───────┘
          │
          │ Empresa decide
          ▼
   ┌──────────────┐
   │  ENTREVISTA  │ ◄─── Programar entrevista (opcional)
   └──────┬───────┘
          │
    ┌─────┴─────┐
    │           │
    ▼           ▼
┌─────────┐ ┌─────────┐
│ACEPTADO │ │RECHAZADO│ ◄─── Estados finales
└─────────┘ └─────────┘
```

---

## 🖥️ Estructura de Vistas (UI)

```
┌────────────────────────────────────────────┐
│          NAVBAR (Bootstrap 5)              │
│  UniTalento | Dashboard | ... | [Salir]   │
└────────────────────────────────────────────┘
│
├─► FLASH MESSAGES (si hay)
│   ┌────────────────────────────────────┐
│   │ ✓ Perfil actualizado exitosamente │
│   └────────────────────────────────────┘
│
├─► CONTENIDO PRINCIPAL
│   (Varía según la página)
│
└─► FOOTER
    ┌────────────────────────────────────────┐
    │ © 2026 UniTalento - República Dom.    │
    └────────────────────────────────────────┘
```

---

## 🎨 Componentes Bootstrap Usados

### Cards
```html
┌────────────────────────┐
│  [Card Header]         │
├────────────────────────┤
│  Contenido             │
│  • Texto               │
│  • Badges              │
│  • Botones             │
└────────────────────────┘
```

### Badges de Estado
```
🔵 Recibida      - badge bg-secondary
🟡 En Revisión   - badge bg-info
🟢 Aceptado      - badge bg-success
🔴 Rechazado     - badge bg-danger
```

### Formularios
```html
┌─────────────────────────┐
│ Label:                  │
│ [Input text/select]     │
│ (Validación HTML5)      │
└─────────────────────────┘
```

---

## 📱 Responsive Design

```
DESKTOP (>768px)          MOBILE (<768px)
┌─────┬─────┐            ┌──────────┐
│ 8   │ 4   │            │ Content  │
│ col │ col │            │ Full     │
│     │     │            │ Width    │
└─────┴─────┘            └──────────┘

Navbar: Completo          Navbar: Hamburger ☰
```

---

## 🔐 Flujo de Autenticación

```
1. Usuario ingresa credenciales
          │
          ▼
2. POST /auth/login
          │
          ▼
3. Buscar user en DB
          │
    ┌─────┴─────┐
    │           │
 No existe   Existe
    │           │
    ▼           ▼
  Error   Verificar password (bcrypt)
            │
      ┌─────┴─────┐
      │           │
   Inválido    Válido
      │           │
      ▼           ▼
    Error    Crear sesión en DB
                  │
                  ▼
             Guardar en cookie
                  │
                  ▼
             Redirigir según rol
```

---

## 📊 Colores y Temas

```
PRIMARY:   #0d6efd (Azul Bootstrap)
SUCCESS:   #198754 (Verde)
DANGER:    #dc3545 (Rojo)
WARNING:   #ffc107 (Amarillo)
INFO:      #0dcaf0 (Cyan)
SECONDARY: #6c757d (Gris)

Matching:
  >= 70%  → Verde (Excelente)
  40-69%  → Amarillo (Bueno)
  < 40%   → Gris (Bajo)
```

---

## 🚀 Comandos Quick Reference

```bash
# Setup inicial
npm install
psql -U postgres -f database/init.sql
npm run hash
# (actualizar seed.sql con hash)
psql -U postgres -d unitalento -f database/seed.sql

# Desarrollo
npm run dev          # Puerto 3000

# Verificar DB
psql -U postgres -d unitalento
\dt                  # Listar tablas
SELECT * FROM users; # Ver usuarios
```

---

Esta guía visual complementa la documentación técnica y facilita
la comprensión del flujo y estructura de UniTalento.
