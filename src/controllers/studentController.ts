import { Request, Response } from 'express';
import { query } from '../config/database';

export const studentController = {
  // GET /student/dashboard
  dashboard: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;

      // Obtener perfil
      const profileResult = await query(
        'SELECT * FROM student_profiles WHERE id = $1',
        [profileId]
      );
      const profile = profileResult.rows[0];

      // Obtener mis aplicaciones
      const applicationsResult = await query(
        `SELECT a.*, j.title as job_title, j.job_type, j.location,
          cp.company_name
         FROM applications a
         JOIN jobs j ON a.job_id = j.id
         JOIN company_profiles cp ON j.company_profile_id = cp.id
         WHERE a.student_profile_id = $1
         ORDER BY a.created_at DESC
         LIMIT 5`,
        [profileId]
      );

      res.render('student/dashboard', {
        title: 'Dashboard Estudiante',
        profile,
        applications: applicationsResult.rows
      });
    } catch (error) {
      console.error('Error en dashboard:', error);
      res.status(500).send('Error al cargar dashboard');
    }
  },

  // GET /student/profile
  showProfile: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;

      const profileResult = await query(
        'SELECT * FROM student_profiles WHERE id = $1',
        [profileId]
      );

      const skillsResult = await query(
        `SELECT s.* FROM skills s
         JOIN student_skills ss ON s.id = ss.skill_id
         WHERE ss.student_profile_id = $1`,
        [profileId]
      );

      const allSkillsResult = await query('SELECT * FROM skills ORDER BY name');

      res.render('student/profile', {
        title: 'Mi Perfil',
        profile: profileResult.rows[0],
        mySkills: skillsResult.rows,
        allSkills: allSkillsResult.rows
      });
    } catch (error) {
      console.error('Error al cargar perfil:', error);
      res.status(500).send('Error al cargar perfil');
    }
  },

  // POST /student/profile/update
  updateProfile: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;
      const { first_name, last_name, university, career, bio } = req.body;

      await query(
        `UPDATE student_profiles
         SET first_name = $1, last_name = $2, university = $3, career = $4, bio = $5
         WHERE id = $6`,
        [first_name, last_name, university, career, bio, profileId]
      );

      req.flash('success', 'Perfil actualizado exitosamente');
      res.redirect('/student/profile');
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      req.flash('error', 'Error al actualizar perfil');
      res.redirect('/student/profile');
    }
  },

  // POST /student/skills/add
  addSkill: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;
      const { skill_id } = req.body;

      await query(
        'INSERT INTO student_skills (student_profile_id, skill_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [profileId, skill_id]
      );

      req.flash('success', 'Habilidad agregada');
      res.redirect('/student/profile');
    } catch (error) {
      console.error('Error al agregar skill:', error);
      req.flash('error', 'Error al agregar habilidad');
      res.redirect('/student/profile');
    }
  },

  // POST /student/skills/remove/:id
  removeSkill: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;
      const skillId = req.params.id;

      await query(
        'DELETE FROM student_skills WHERE student_profile_id = $1 AND skill_id = $2',
        [profileId, skillId]
      );

      req.flash('success', 'Habilidad eliminada');
      res.redirect('/student/profile');
    } catch (error) {
      console.error('Error al eliminar skill:', error);
      req.flash('error', 'Error al eliminar habilidad');
      res.redirect('/student/profile');
    }
  },

  // GET /student/jobs
  listJobs: async (req: Request, res: Response) => {
    try {
      const { search, type, location } = req.query;

      let queryText = `
        SELECT j.*, cp.company_name, cp.location as company_location,
        (SELECT COUNT(*) FROM job_skills WHERE job_id = j.id) as skills_count
        FROM jobs j
        JOIN company_profiles cp ON j.company_profile_id = cp.id
        WHERE j.is_active = true
      `;
      const params: any[] = [];

      if (search) {
        params.push(`%${search}%`);
        queryText += ` AND (j.title ILIKE $${params.length} OR j.description ILIKE $${params.length})`;
      }

      if (type) {
        params.push(type);
        queryText += ` AND j.job_type = $${params.length}`;
      }

      if (location) {
        params.push(`%${location}%`);
        queryText += ` AND j.location ILIKE $${params.length}`;
      }

      queryText += ' ORDER BY j.created_at DESC';

      const result = await query(queryText, params);

      res.render('student/jobs', {
        title: 'Explorar Vacantes',
        jobs: result.rows,
        filters: { search, type, location }
      });
    } catch (error) {
      console.error('Error al listar vacantes:', error);
      res.status(500).send('Error al cargar vacantes');
    }
  },

  // GET /student/jobs/:id
  viewJob: async (req: Request, res: Response) => {
    try {
      const jobId = req.params.id;
      const profileId = req.session.profileId;

      // Obtener vacante
      const jobResult = await query(
        `SELECT j.*, cp.company_name, cp.description as company_description, cp.location as company_location
         FROM jobs j
         JOIN company_profiles cp ON j.company_profile_id = cp.id
         WHERE j.id = $1`,
        [jobId]
      );

      if (jobResult.rows.length === 0) {
        return res.status(404).send('Vacante no encontrada');
      }

      const job = jobResult.rows[0];

      // Obtener skills requeridas
      const skillsResult = await query(
        `SELECT s.* FROM skills s
         JOIN job_skills js ON s.id = js.skill_id
         WHERE js.job_id = $1`,
        [jobId]
      );

      // Obtener mis skills
      const mySkillsResult = await query(
        `SELECT s.id FROM skills s
         JOIN student_skills ss ON s.id = ss.skill_id
         WHERE ss.student_profile_id = $1`,
        [profileId]
      );

      const mySkillIds = mySkillsResult.rows.map(row => row.id);
      const requiredSkills = skillsResult.rows;

      // Calcular match
      const matchedSkills = requiredSkills.filter(skill => mySkillIds.includes(skill.id));
      const matchPercentage = requiredSkills.length > 0
        ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
        : 0;

      // Verificar si ya aplicó
      const applicationResult = await query(
        'SELECT * FROM applications WHERE job_id = $1 AND student_profile_id = $2',
        [jobId, profileId]
      );

      const hasApplied = applicationResult.rows.length > 0;
      const application = applicationResult.rows[0];

      res.render('student/job-detail', {
        title: job.title,
        job,
        requiredSkills,
        matchedSkills,
        matchPercentage,
        hasApplied,
        application
      });
    } catch (error) {
      console.error('Error al ver vacante:', error);
      res.status(500).send('Error al cargar vacante');
    }
  },

  // POST /student/jobs/:id/apply
  applyToJob: async (req: Request, res: Response) => {
    const jobId = req.params.id; // Move outside try block so it's available in catch
    try {
      const profileId = req.session.profileId;

      // Calcular match
      const requiredSkillsResult = await query(
        'SELECT skill_id FROM job_skills WHERE job_id = $1',
        [jobId]
      );

      const mySkillsResult = await query(
        'SELECT skill_id FROM student_skills WHERE student_profile_id = $1',
        [profileId]
      );

      const requiredSkillIds = requiredSkillsResult.rows.map(r => r.skill_id);
      const mySkillIds = mySkillsResult.rows.map(r => r.skill_id);

      const matchedCount = requiredSkillIds.filter(id => mySkillIds.includes(id)).length;
      const matchPercentage = requiredSkillIds.length > 0
        ? Math.round((matchedCount / requiredSkillIds.length) * 100)
        : 0;

      // Crear aplicación
      await query(
        'INSERT INTO applications (job_id, student_profile_id, match_percentage) VALUES ($1, $2, $3)',
        [jobId, profileId, matchPercentage]
      );

      req.flash('success', 'Aplicación enviada exitosamente');
      res.redirect(`/student/jobs/${jobId}`);
    } catch (error: any) {
      console.error('Error al aplicar:', error);
      if (error.code === '23505') { // Unique violation
        req.flash('error', 'Ya aplicaste a esta vacante');
      } else {
        req.flash('error', 'Error al enviar aplicación');
      }
      res.redirect(`/student/jobs/${jobId}`);
    }
  },

  // GET /student/applications
  myApplications: async (req: Request, res: Response) => {
    try {
      const profileId = req.session.profileId;

      const result = await query(
        `SELECT a.*, j.title as job_title, j.job_type, j.location,
         cp.company_name
         FROM applications a
         JOIN jobs j ON a.job_id = j.id
         JOIN company_profiles cp ON j.company_profile_id = cp.id
         WHERE a.student_profile_id = $1
         ORDER BY a.created_at DESC`,
        [profileId]
      );

      res.render('student/applications', {
        title: 'Mis Postulaciones',
        applications: result.rows
      });
    } catch (error) {
      console.error('Error al cargar aplicaciones:', error);
      res.status(500).send('Error al cargar aplicaciones');
    }
  }
};
