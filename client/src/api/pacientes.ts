// ============================================
// Endpoints del recurso principal: pacientes.
// GET /api/pacientes admite page, limit, search, orderBy y orderDir.
// ============================================

import type {
  ActualizarPacienteDto,
  ConsultaPacientes,
  CrearPacienteDto,
  Paciente,
  Pagina,
} from '../types'
import { http } from './http'

export const pacientesApi = {
  listar: (consulta: ConsultaPacientes = {}) =>
    http.get<Pagina<Paciente>>('/pacientes', {
      query: {
        page: consulta.page,
        limit: consulta.limit,
        search: consulta.search,
        orderBy: consulta.orderBy,
        orderDir: consulta.orderDir,
      },
    }),

  obtener: (id: number) => http.get<Paciente>(`/pacientes/${id}`),

  crear: (dto: CrearPacienteDto) => http.post<Paciente>('/pacientes', dto),

  actualizar: (id: number, dto: ActualizarPacienteDto) =>
    http.patch<Paciente>(`/pacientes/${id}`, dto),

  eliminar: (id: number) =>
    http.delete<{ mensaje: string }>(`/pacientes/${id}`),
}
