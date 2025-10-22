import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface Agreement {
  id: string;
  meeting_id: string;
  descripcion: string;
  estado: string;
  responsable_id: string;
  fecha_limite: string;
  created_at: string;
  updated_at: string;
  responsable_nombre?: string;
  meeting_fecha?: string;
  meeting_tipo?: string;
  dias_restantes?: number;
}

class AgreementService {
  async getAgreements(filters?: {
    estado?: string;
    responsable_id?: string;
    fecha_limite_desde?: string;
    fecha_limite_hasta?: string;
  }): Promise<{ agreements: Agreement[] }> {
    try {
      const params = new URLSearchParams();
      
      if (filters?.estado) {
        params.append('estado', filters.estado);
      }
      if (filters?.responsable_id) {
        params.append('responsable_id', filters.responsable_id);
      }
      if (filters?.fecha_limite_desde) {
        params.append('fecha_limite_desde', filters.fecha_limite_desde);
      }
      if (filters?.fecha_limite_hasta) {
        params.append('fecha_limite_hasta', filters.fecha_limite_hasta);
      }

      const response = await axios.get(
        `${API_BASE_URL}/agreements?${params.toString()}`
      );

      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.error || 'Error al obtener acuerdos');
      } else {
        throw new Error('Error de conexión');
      }
    }
  }

  async updateAgreement(id: string, updates: Partial<Agreement>): Promise<{ message: string }> {
    try {
      const response = await axios.put(`${API_BASE_URL}/agreements/${id}`, updates);
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.error || 'Error al actualizar acuerdo');
      } else {
        throw new Error('Error de conexión');
      }
    }
  }
}

export const agreementService = new AgreementService();