import { Request, Response, NextFunction } from 'express';

// Middleware para verificar que el usuario esté autenticado
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    req.flash('error', 'Debes iniciar sesión para acceder');
    return res.redirect('/auth/login');
  }
  next();
}

// Middleware para verificar rol específico
export function requireRole(role: 'student' | 'company') {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      req.flash('error', 'Debes iniciar sesión');
      return res.redirect('/auth/login');
    }

    if (req.session.role !== role) {
      req.flash('error', 'No tienes permisos para acceder a esta página');
      return res.redirect('/');
    }

    next();
  };
}

// Middleware para redirigir si ya está autenticado
export function redirectIfAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session.userId) {
    const role = req.session.role;
    if (role === 'student') {
      return res.redirect('/student/dashboard');
    } else if (role === 'company') {
      return res.redirect('/company/dashboard');
    }
  }
  next();
}

// Middleware para agregar variables locales a las vistas
export function locals(req: Request, res: Response, next: NextFunction) {
  res.locals.user = req.session.userId ? {
    id: req.session.userId,
    role: req.session.role,
    profileId: req.session.profileId
  } : null;
  res.locals.messages = req.flash();
  next();
}
