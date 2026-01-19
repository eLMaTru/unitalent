import { Router } from 'express';
import { authController } from '../controllers/authController';
import { studentController } from '../controllers/studentController';
import { companyController } from '../controllers/companyController';
import { requireAuth, requireRole, redirectIfAuth } from '../middlewares/auth';

const router = Router();

// Home
router.get('/', (req, res) => {
  res.render('index', { title: 'UniTalento - Inicio' });
});

// Auth routes
router.get('/auth/login', redirectIfAuth, authController.showLogin);
router.post('/auth/login', authController.login);
router.get('/auth/register', redirectIfAuth, authController.showRegister);
router.post('/auth/register', authController.register);
router.get('/auth/logout', authController.logout);

// Student routes
router.get('/student/dashboard', requireRole('student'), studentController.dashboard);
router.get('/student/profile', requireRole('student'), studentController.showProfile);
router.post('/student/profile/update', requireRole('student'), studentController.updateProfile);
router.post('/student/skills/add', requireRole('student'), studentController.addSkill);
router.post('/student/skills/remove/:id', requireRole('student'), studentController.removeSkill);
router.get('/student/jobs', requireRole('student'), studentController.listJobs);
router.get('/student/jobs/:id', requireRole('student'), studentController.viewJob);
router.post('/student/jobs/:id/apply', requireRole('student'), studentController.applyToJob);
router.get('/student/applications', requireRole('student'), studentController.myApplications);

// Company routes
router.get('/company/dashboard', requireRole('company'), companyController.dashboard);
router.get('/company/profile', requireRole('company'), companyController.showProfile);
router.post('/company/profile/update', requireRole('company'), companyController.updateProfile);
router.get('/company/jobs', requireRole('company'), companyController.listJobs);
router.get('/company/jobs/new', requireRole('company'), companyController.showNewJob);
router.post('/company/jobs/create', requireRole('company'), companyController.createJob);
router.get('/company/jobs/:id/edit', requireRole('company'), companyController.showEditJob);
router.post('/company/jobs/:id/update', requireRole('company'), companyController.updateJob);
router.get('/company/jobs/:id/applicants', requireRole('company'), companyController.viewApplicants);
router.post('/company/applications/:id/status', requireRole('company'), companyController.updateApplicationStatus);
router.get('/company/applications/:id/student', requireRole('company'), companyController.viewStudentProfile);

export default router;
