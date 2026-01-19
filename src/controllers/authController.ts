import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { query } from '../config/database';

export const authController = {
  // GET /auth/login
  showLogin: (req: Request, res: Response) => {
    res.render('auth/login', { title: 'Iniciar Sesión' });
  },

  // POST /auth/login
  login: async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
      // Buscar usuario
      const result = await query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        req.flash('error', 'Credenciales inválidas');
        return res.redirect('/auth/login');
      }

      const user = result.rows[0];

      // Verificar contraseña
      const validPassword = await bcrypt.compare(password, user.password_hash);

      if (!validPassword) {
        req.flash('error', 'Credenciales inválidas');
        return res.redirect('/auth/login');
      }

      // Obtener profileId
      let profileId;
      if (user.role === 'student') {
        const profileResult = await query(
          'SELECT id FROM student_profiles WHERE user_id = $1',
          [user.id]
        );
        profileId = profileResult.rows[0]?.id;
      } else if (user.role === 'company') {
        const profileResult = await query(
          'SELECT id FROM company_profiles WHERE user_id = $1',
          [user.id]
        );
        profileId = profileResult.rows[0]?.id;
      }

      // Crear sesión
      req.session.userId = user.id;
      req.session.role = user.role;
      req.session.profileId = profileId;

      req.flash('success', 'Bienvenido a UniTalento');

      // Redirigir según rol
      if (user.role === 'student') {
        return res.redirect('/student/dashboard');
      } else {
        return res.redirect('/company/dashboard');
      }
    } catch (error) {
      console.error('Error en login:', error);
      req.flash('error', 'Error al iniciar sesión');
      res.redirect('/auth/login');
    }
  },

  // GET /auth/register
  showRegister: (req: Request, res: Response) => {
    res.render('auth/register', { title: 'Registrarse' });
  },

  // POST /auth/register
  register: async (req: Request, res: Response) => {
    const { email, password, role, first_name, last_name, company_name } = req.body;

    try {
      // Validar email único
      const existingUser = await query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );

      if (existingUser.rows.length > 0) {
        req.flash('error', 'El email ya está registrado');
        return res.redirect('/auth/register');
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      // Insertar usuario
      const userResult = await query(
        'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
        [email, passwordHash, role]
      );

      const userId = userResult.rows[0].id;

      // Crear perfil según rol
      let profileId;
      if (role === 'student') {
        const profileResult = await query(
          'INSERT INTO student_profiles (user_id, first_name, last_name) VALUES ($1, $2, $3) RETURNING id',
          [userId, first_name, last_name]
        );
        profileId = profileResult.rows[0].id;
      } else if (role === 'company') {
        const profileResult = await query(
          'INSERT INTO company_profiles (user_id, company_name) VALUES ($1, $2) RETURNING id',
          [userId, company_name]
        );
        profileId = profileResult.rows[0].id;
      }

      // Crear sesión
      req.session.userId = userId;
      req.session.role = role;
      req.session.profileId = profileId;

      req.flash('success', 'Registro exitoso. ¡Bienvenido a UniTalento!');

      // Redirigir según rol
      if (role === 'student') {
        return res.redirect('/student/dashboard');
      } else {
        return res.redirect('/company/dashboard');
      }
    } catch (error) {
      console.error('Error en registro:', error);
      req.flash('error', 'Error al registrarse');
      res.redirect('/auth/register');
    }
  },

  // GET /auth/logout
  logout: (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('Error al cerrar sesión:', err);
      }
      res.redirect('/');
    });
  }
};
