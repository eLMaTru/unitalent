-- Datos de prueba para UniTalento
-- Ejecutar: psql -U postgres -d unitalento -f database/seed.sql

-- Insertar skills comunes
INSERT INTO skills (name) VALUES
('JavaScript'),
('Python'),
('Java'),
('React'),
('Node.js'),
('SQL'),
('HTML/CSS'),
('Git'),
('TypeScript'),
('MongoDB'),
('PostgreSQL'),
('Express'),
('Angular'),
('Vue.js'),
('PHP'),
('Laravel'),
('Django'),
('Spring Boot'),
('Docker'),
('AWS'),
('Marketing Digital'),
('Excel'),
('Photoshop'),
('Figma'),
('Inglés'),
('Atención al Cliente'),
('Ventas'),
('Contabilidad'),
('Recursos Humanos'),
('Gestión de Proyectos')
ON CONFLICT (name) DO NOTHING;

-- Usuario estudiante de prueba
-- Email: estudiante@test.com | Password: Test123!
INSERT INTO users (email, password_hash, role) VALUES
('estudiante@test.com', '$2b$10$v/K0Nhfr3btgEFsYn182yOsBe6yraYkkwhoLEAvScEA2WDxvBqTCW', 'student');

INSERT INTO student_profiles (user_id, first_name, last_name, university, career, bio) VALUES
((SELECT id FROM users WHERE email = 'estudiante@test.com'),
 'Juan',
 'Pérez',
 'UASD',
 'Ingeniería de Software',
 'Estudiante apasionado por el desarrollo web y las nuevas tecnologías');

-- Asociar skills al estudiante
INSERT INTO student_skills (student_profile_id, skill_id) VALUES
((SELECT id FROM student_profiles WHERE user_id = (SELECT id FROM users WHERE email = 'estudiante@test.com')),
 (SELECT id FROM skills WHERE name = 'JavaScript')),
((SELECT id FROM student_profiles WHERE user_id = (SELECT id FROM users WHERE email = 'estudiante@test.com')),
 (SELECT id FROM skills WHERE name = 'React')),
((SELECT id FROM student_profiles WHERE user_id = (SELECT id FROM users WHERE email = 'estudiante@test.com')),
 (SELECT id FROM skills WHERE name = 'Node.js'));

-- Usuario empresa de prueba
-- Email: empresa@test.com | Password: Test123!
INSERT INTO users (email, password_hash, role) VALUES
('empresa@test.com', '$2b$10$v/K0Nhfr3btgEFsYn182yOsBe6yraYkkwhoLEAvScEA2WDxvBqTCW', 'company');

INSERT INTO company_profiles (user_id, company_name, description, location, website) VALUES
((SELECT id FROM users WHERE email = 'empresa@test.com'),
 'TechRD Solutions',
 'Empresa líder en desarrollo de software en República Dominicana',
 'Santo Domingo',
 'https://techrd.com.do');

-- Vacante de prueba
INSERT INTO jobs (company_profile_id, title, description, job_type, location, is_active) VALUES
((SELECT id FROM company_profiles WHERE user_id = (SELECT id FROM users WHERE email = 'empresa@test.com')),
 'Desarrollador Frontend Junior',
 'Buscamos estudiante o recién graduado con pasión por el desarrollo web. Trabajarás con React y TypeScript en proyectos reales.',
 'pasantia',
 'Santo Domingo',
 true);

-- Skills requeridas para la vacante
INSERT INTO job_skills (job_id, skill_id) VALUES
((SELECT id FROM jobs WHERE title = 'Desarrollador Frontend Junior'),
 (SELECT id FROM skills WHERE name = 'JavaScript')),
((SELECT id FROM jobs WHERE title = 'Desarrollador Frontend Junior'),
 (SELECT id FROM skills WHERE name = 'React')),
((SELECT id FROM jobs WHERE title = 'Desarrollador Frontend Junior'),
 (SELECT id FROM skills WHERE name = 'HTML/CSS')),
((SELECT id FROM jobs WHERE title = 'Desarrollador Frontend Junior'),
 (SELECT id FROM skills WHERE name = 'Git'));

SELECT 'Datos de prueba insertados exitosamente' AS status;
SELECT 'Credenciales de prueba:' AS info;
SELECT 'Estudiante: estudiante@test.com / Test123!' AS credentials_student;
SELECT 'Empresa: empresa@test.com / Test123!' AS credentials_company;
