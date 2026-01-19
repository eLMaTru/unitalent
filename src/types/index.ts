// Types & Interfaces

export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: 'student' | 'company';
  created_at: Date;
}

export interface StudentProfile {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  university?: string;
  career?: string;
  bio?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CompanyProfile {
  id: number;
  user_id: number;
  company_name: string;
  description?: string;
  location?: string;
  website?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Skill {
  id: number;
  name: string;
  created_at: Date;
}

export interface Job {
  id: number;
  company_profile_id: number;
  title: string;
  description: string;
  job_type: 'pasantia' | 'tiempo_completo' | 'medio_tiempo';
  location?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Application {
  id: number;
  job_id: number;
  student_profile_id: number;
  status: 'recibida' | 'en_revision' | 'aceptado' | 'rechazado';
  match_percentage?: number;
  created_at: Date;
  updated_at: Date;
}
