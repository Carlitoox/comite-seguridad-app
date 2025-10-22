import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface Meeting {
  id: string;
  fecha: string;
  tipo: string;
  descripcion: string;
  plan_anual_id?: string;
  created_by: string;
  created_at: string;
  participantes_count?: number;
  acuerdos_count?: number;
  created_by_name?: string;
}

export interface CreateMeetingData {
  fecha: string;
  tipo: string;
  descripcion: string;
  plan_anual_id?: string;
  participantes: Array<{
    user_id: string;
    role_in_meeting: string;
  }>;
  acuerdos: Array<{
    descripcion: string;
    responsable_id: string;
    fecha_limite: string;
  }>;
}

class MeetingService {
  async getMeetings(filters?: {
    fecha_desde?: string;
    fecha_hasta?: string;
    tipo?: string;
  }): Promise<{ meetings: Meeting[] }> {
    try {
      const params = new URLSearchParams();
      
      if (filters?.fecha_desde) {
        params.append('fecha_desde', filters.fecha_desde);
      }
      if (filters?.fecha_hasta) {
        params.append('fecha_hasta', filters.fecha_hasta);
      }
      if (filters?.tipo) {
        params.append('tipo', filters.tipo);
      }

      const response = await axios.get(
        `${API_BASE_URL}/meetings?${params.toString()}`
      );

      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.error || 'Error al obtener reuniones');
      } else {
        throw new Error('Error de conexión');
      }
    }
  }

  async getMeetingById(id: string): Promise<{ meeting: any }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/meetings/${id}`);
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.error || 'Error al obtener reunión');
      } else {
        throw new Error('Error de conexión');
      }
    }
  }

  async createMeeting(meetingData: CreateMeetingData): Promise<{ message: string; meeting: any }> {
    try {
      const response = await axios.post(`${API_BASE_URL}/meetings`, meetingData);
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.error || 'Error al crear reunión');
      } else {
        throw new Error('Error de conexión');
      }
    }
  }

  async updateMeeting(id: string, updates: Partial<Meeting>): Promise<{ message: string }> {
    try {
      const response = await axios.put(`${API_BASE_URL}/meetings/${id}`, updates);
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.error || 'Error al actualizar reunión');
      } else {
        throw new Error('Error de conexión');
      }
    }
  }
}

export const meetingService = new MeetingService();