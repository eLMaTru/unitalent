import express from 'express';
import session from 'express-session';
import path from 'path';
import dotenv from 'dotenv';
import flash from 'express-flash';
import { pool } from './config/database';
import router from './routes';
import { locals } from './middlewares/auth';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar express-session con PostgreSQL
const pgSession = require('connect-pg-simple')(session);

app.use(session({
  store: new pgSession({
    pool: pool,
    tableName: 'session'
  }),
  secret: process.env.SESSION_SECRET || 'default-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 días
  }
}));

// Configurar flash messages
app.use(flash());

// Configurar vistas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Middleware para agregar variables locales a las vistas
app.use(locals);

// Express-ejs-layouts
const expressLayouts = require('express-ejs-layouts');
app.use(expressLayouts);
app.set('layout', 'layout');

// Rutas
app.use('/', router);

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Página no encontrada',
    layout: 'layout'
  });
});

// Manejo de errores
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).send('Error interno del servidor');
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 ================================================');
  console.log(`🚀 UniTalento corriendo en http://localhost:${PORT}`);
  console.log('🚀 ================================================');
  console.log('');
});
