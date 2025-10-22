export interface User {
  id: string;
  nombre_completo: string;
  cargo: string;
  email: string;
  password_hash: string;
  role: 'ADMIN' | 'MIEMBRO';
  must_change_password: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Meeting {
  id: string;
  fecha: Date;
  tipo: 'ordinaria' | 'extraordinaria' | 'trimestral' | 'anual';
  descripcion: string;
  plan_anual_id?: string;
  created_by: string;
  created_at: Date;
}

export interface MeetingParticipant {
  meeting_id: string;
  user_id: string;
  asistencia: boolean;
  role_in_meeting: string;
}

export interface Agreement {
  id: string;
  meeting_id: string;
  descripcion: string;
  estado: 'pendiente' | 'en_progreso' | 'cumplido' | 'cancelado';
  responsable_id: string;
  fecha_limite: Date;
  created_at: Date;
  updated_at: Date;
}

export interface Activity {
  id: string;
  agreement_id?: string;
  meeting_id?: string;
  descripcion: string;
  responsable_id: string;
  fecha_limite: Date;
  estado: 'pendiente' | 'en_progreso' | 'cumplido' | 'cancelado';
  created_at: Date;
}

export interface PlanAnnual {
  id: string;
  year: number;
  descripcion: string;
  created_at: Date;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  target_table: string;
  target_id: string;
  details: string;
  created_at: Date;
}

export interface AuthRequest extends Express.Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    nombre_completo: string;
    email: string;
    role: string;
    must_change_password: boolean;
  };
}