# 🚀 Inicio Rápido - UniTalento

## Pasos para ejecutar el proyecto en 5 minutos

### 1. Instalar dependencias

```bash
cd unitalento
npm install
```

### 2. Configurar PostgreSQL

Asegúrate de tener PostgreSQL instalado y corriendo.

### 3. Crear la base de datos

```bash
psql -U postgres -f database/init.sql
```

Si te pide contraseña, ingresa la de tu usuario `postgres`.

### 4. Generar hash de contraseñas para datos de prueba

```bash
npm run hash
```

Copia el hash generado y actualiza el archivo `database/seed.sql` en las líneas donde dice:

```sql
'$2b$10$rBV2H6Kq7V/9nQXJ4XQKxOqZ8jFZ9K3Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9Z9e'
```

Reemplaza con el hash que acabas de generar.

### 5. Insertar datos de prueba

```bash
psql -U postgres -d unitalento -f database/seed.sql
```

### 6. Verificar archivo .env

El archivo `.env` ya está creado con valores por defecto. Si usas una contraseña diferente para PostgreSQL, actualiza:

```env
DB_PASSWORD=tu_password
```

### 7. Iniciar el servidor

```bash
npm run dev
```

### 8. Abrir en el navegador

Ir a: **http://localhost:3000**

### 9. Probar la aplicación

**Credenciales de prueba**:

Estudiante:
- Email: `estudiante@test.com`
- Password: `Test123!`

Empresa:
- Email: `empresa@test.com`
- Password: `Test123!`

---

## ⚡ Comandos Útiles

```bash
# Desarrollo con recarga automática
npm run dev

# Compilar TypeScript
npm run build

# Ejecutar en producción
npm start

# Generar hash de contraseña
npm run hash

# Reiniciar base de datos
psql -U postgres -f database/init.sql

# Re-insertar datos de prueba
psql -U postgres -d unitalento -f database/seed.sql
```

---

## 🎯 Funcionalidades Principales

### Como Estudiante:
1. Registrarte y crear tu perfil
2. Agregar tus habilidades (skills)
3. Buscar vacantes
4. Ver compatibilidad (match %) con cada vacante
5. Aplicar a vacantes
6. Ver estado de tus postulaciones

### Como Empresa:
1. Registrarte y crear perfil de empresa
2. Publicar vacantes
3. Especificar habilidades requeridas
4. Ver postulantes ordenados por compatibilidad
5. Cambiar estado de postulaciones
6. Ver perfil completo de candidatos

---

## 📖 Documentación Completa

- **README.md**: Documentación detallada
- **ESTRUCTURA.md**: Estructura del proyecto y base de datos
- Este archivo: Inicio rápido

---

## ❓ Solución de Problemas Comunes

### Error: "Cannot find module 'express'"

```bash
npm install
```

### Error: "relation does not exist"

```bash
psql -U postgres -f database/init.sql
```

### Error: "Invalid credentials" al hacer login

Asegúrate de haber actualizado el hash de contraseñas en `seed.sql` con el generado por `npm run hash`.

### Puerto 3000 ya en uso

Cambia el puerto en `.env`:

```env
PORT=3001
```

---

## ✅ Checklist de Instalación

- [ ] Node.js instalado (v18+)
- [ ] PostgreSQL instalado y corriendo
- [ ] Dependencias instaladas (`npm install`)
- [ ] Base de datos creada (`init.sql`)
- [ ] Hash de contraseñas actualizado en `seed.sql`
- [ ] Datos de prueba insertados (`seed.sql`)
- [ ] Archivo `.env` configurado
- [ ] Servidor corriendo (`npm run dev`)
- [ ] Aplicación accesible en http://localhost:3000

---

**¡Listo! Ya puedes explorar UniTalento** 🎓
