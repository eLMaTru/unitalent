import { Request, Response } from 'express';
import { query } from '../config/database';

export const companyController = {
  // GET /company/dashboard
  dashboard: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;

      // Obtener perfil
      const profileResult = await query(
        'SELECT * FROM company_profiles WHERE id = $1',
        [profileId]
      );
      const profile = profileResult.rows[0];

      // Obtener mis vacantes
      const jobsResult = await query(
        `SELECT j.*,
         (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
         FROM jobs j
         WHERE j.company_profile_id = $1
         ORDER BY j.created_at DESC
         LIMIT 5`,
        [profileId]
      );

      // Estadísticas
      const statsResult = await query(
        `SELECT
          COUNT(DISTINCT j.id) as total_jobs,
          COUNT(DISTINCT CASE WHEN j.is_active THEN j.id END) as active_jobs,
          COUNT(a.id) as total_applications
         FROM jobs j
         LEFT JOIN applications a ON j.id = a.job_id
         WHERE j.company_profile_id = $1`,
        [profileId]
      );

      res.render('company/dashboard', {
        title: 'Dashboard Empresa',
        profile,
        jobs: jobsResult.rows,
        stats: statsResult.rows[0]
      });
    } catch (error) {
      console.error('Error en dashboard:', error);
      res.status(500).send('Error al cargar dashboard');
    }
  },

  // GET /company/profile
  showProfile: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;

      const result = await query(
        'SELECT * FROM company_profiles WHERE id = $1',
        [profileId]
      );

      res.render('company/profile', {
        title: 'Perfil de Empresa',
        profile: result.rows[0]
      });
    } catch (error) {
      console.error('Error al cargar perfil:', error);
      res.status(500).send('Error al cargar perfil');
    }
  },

  // POST /company/profile/update
  updateProfile: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;
      const { company_name, description, location, website } = req.body;

      await query(
        `UPDATE company_profiles
         SET company_name = $1, description = $2, location = $3, website = $4
         WHERE id = $5`,
        [company_name, description, location, website, profileId]
      );

      req.flash('success', 'Perfil actualizado exitosamente');
      res.redirect('/company/profile');
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      req.flash('error', 'Error al actualizar perfil');
      res.redirect('/company/profile');
    }
  },

  // GET /company/jobs
  listJobs: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;

      const result = await query(
        `SELECT j.*,
         (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
         FROM jobs j
         WHERE j.company_profile_id = $1
         ORDER BY j.created_at DESC`,
        [profileId]
      );

      res.render('company/jobs', {
        title: 'Mis Vacantes',
        jobs: result.rows
      });
    } catch (error) {
      console.error('Error al listar vacantes:', error);
      res.status(500).send('Error al cargar vacantes');
    }
  },

  // GET /company/jobs/new
  showNewJob: async (req: Request, res: Response) => {
    try {
      const skillsResult = await query('SELECT * FROM skills ORDER BY name');

      res.render('company/job-form', {
        title: 'Publicar Vacante',
        job: null,
        allSkills: skillsResult.rows,
        selectedSkills: []
      });
    } catch (error) {
      console.error('Error al cargar formulario:', error);
      res.status(500).send('Error al cargar formulario');
    }
  },

  // POST /company/jobs/create
  createJob: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;
      const { title, description, job_type, location, skills } = req.body;

      // Crear vacante
      const result = await query(
        `INSERT INTO jobs (company_profile_id, title, description, job_type, location)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [profileId, title, description, job_type, location || null]
      );

      const jobId = result.rows[0].id;

      // Agregar skills
      if (skills) {
        const skillIds = Array.isArray(skills) ? skills : [skills];
        for (const skillId of skillIds) {
          await query(
            'INSERT INTO job_skills (job_id, skill_id) VALUES ($1, $2)',
            [jobId, skillId]
          );
        }
      }

      req.flash('success', 'Vacante publicada exitosamente');
      res.redirect('/company/jobs');
    } catch (error) {
      console.error('Error al crear vacante:', error);
      req.flash('error', 'Error al publicar vacante');
      res.redirect('/company/jobs/new');
    }
  },

  // GET /company/jobs/:id/edit
  showEditJob: async (req: Request, res: Response) => {
    try {
      const jobId = req.params.id;
      const profileId = req.session.profileId;

      // Obtener vacante
      const jobResult = await query(
        'SELECT * FROM jobs WHERE id = $1 AND company_profile_id = $2',
        [jobId, profileId]
      );

      if (jobResult.rows.length === 0) {
        req.flash('error', 'Vacante no encontrada');
        return res.redirect('/company/jobs');
      }

      // Obtener todas las skills
      const allSkillsResult = await query('SELECT * FROM skills ORDER BY name');

      // Obtener skills seleccionadas
      const selectedSkillsResult = await query(
        'SELECT skill_id FROM job_skills WHERE job_id = $1',
        [jobId]
      );

      res.render('company/job-form', {
        title: 'Editar Vacante',
        job: jobResult.rows[0],
        allSkills: allSkillsResult.rows,
        selectedSkills: selectedSkillsResult.rows.map(r => r.skill_id)
      });
    } catch (error) {
      console.error('Error al cargar vacante:', error);
      res.status(500).send('Error al cargar vacante');
    }
  },

  // POST /company/jobs/:id/update
  updateJob: async (req: Request, res: Response) => {
    const jobId = req.params.id; // Move outside try block so it's available in catch
    try {
      const profileId = req.session.profileId;
      const { title, description, job_type, location, skills, is_active } = req.body;

      // Actualizar vacante
      await query(
        `UPDATE jobs
         SET title = $1, description = $2, job_type = $3, location = $4, is_active = $5
         WHERE id = $6 AND company_profile_id = $7`,
        [title, description, job_type, location || null, is_active === 'on', jobId, profileId]
      );

      // Eliminar skills existentes
      await query('DELETE FROM job_skills WHERE job_id = $1', [jobId]);

      // Agregar nuevas skills
      if (skills) {
        const skillIds = Array.isArray(skills) ? skills : [skills];
        for (const skillId of skillIds) {
          await query(
            'INSERT INTO job_skills (job_id, skill_id) VALUES ($1, $2)',
            [jobId, skillId]
          );
        }
      }

      req.flash('success', 'Vacante actualizada exitosamente');
      res.redirect('/company/jobs');
    } catch (error) {
      console.error('Error al actualizar vacante:', error);
      req.flash('error', 'Error al actualizar vacante');
      res.redirect(`/company/jobs/${jobId}/edit`);
    }
  },

  // GET /company/jobs/:id/applicants
  viewApplicants: async (req: Request, res: Response) => {
    try {
      const jobId = req.params.id;
      const profileId = req.session.profileId;

      // Verificar que la vacante pertenece a esta empresa
      const jobResult = await query(
        'SELECT * FROM jobs WHERE id = $1 AND company_profile_id = $2',
        [jobId, profileId]
      );

      if (jobResult.rows.length === 0) {
        req.flash('error', 'Vacante no encontrada');
        return res.redirect('/company/jobs');
      }

      const job = jobResult.rows[0];

      // Obtener aplicaciones con datos de estudiante
      const applicationsResult = await query(
        `SELECT a.*, sp.first_name, sp.last_name, sp.university, sp.career, sp.bio,
         (SELECT COUNT(*) FROM student_skills WHERE student_profile_id = a.student_profile_id) as skills_count
         FROM applications a
         JOIN student_profiles sp ON a.student_profile_id = sp.id
         WHERE a.job_id = $1
         ORDER BY a.match_percentage DESC, a.created_at ASC`,
        [jobId]
      );

      res.render('company/applicants', {
        title: `Postulantes - ${job.title}`,
        job,
        applications: applicationsResult.rows
      });
    } catch (error) {
      console.error('Error al ver postulantes:', error);
      res.status(500).send('Error al cargar postulantes');
    }
  },

  // POST /company/applications/:id/status
  updateApplicationStatus: async (req: Request, res: Response) => {
    try {
      const applicationId = req.params.id;
      const { status } = req.body;

      await query(
        'UPDATE applications SET status = $1 WHERE id = $2',
        [status, applicationId]
      );

      req.flash('success', 'Estado actualizado');
      res.redirect('back');
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      req.flash('error', 'Error al actualizar estado');
      res.redirect('back');
    }
  },

  // GET /company/applications/:id/student
  viewStudentProfile: async (req: Request, res: Response) => {
    try {
      const applicationId = req.params.id;

      const result = await query(
        `SELECT sp.*, a.status, a.match_percentage, a.created_at as applied_at,
         j.title as job_title
         FROM applications a
         JOIN student_profiles sp ON a.student_profile_id = sp.id
         JOIN jobs j ON a.job_id = j.id
         WHERE a.id = $1`,
        [applicationId]
      );

      if (result.rows.length === 0) {
        return res.status(404).send('Aplicación no encontrada');
      }

      const student = result.rows[0];

      // Obtener skills del estudiante
      const skillsResult = await query(
        `SELECT s.name FROM skills s
         JOIN student_skills ss ON s.id = ss.skill_id
         WHERE ss.student_profile_id = $1`,
        [student.id]
      );

      res.render('company/student-profile', {
        title: `Perfil de ${student.first_name} ${student.last_name}`,
        student,
        skills: skillsResult.rows
      });
    } catch (error) {
      console.error('Error al ver perfil:', error);
      res.status(500).send('Error al cargar perfil');
    }
  }
};
