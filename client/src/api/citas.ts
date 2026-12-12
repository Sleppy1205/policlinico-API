// ============================================
// Endpoints de citas.
// - GET /api/citas            (administrador, medico, recepcionista)
// - GET /api/citas/mis-citas  (paciente autenticado)
// - POST /api/citas           (administrador, recepcionista)
// - PATCH /api/citas/:id      (administrador, recepcionista, medico propio)
// ============================================

import type { ActualizarCitaDto, Cita, CrearCitaDto } from '../types'
import { http } from './http'

export const citasApi = {
  listar: () => http.get<Cita[]>('/citas'),

  misCitas: () => http.get<Cita[]>('/citas/mis-citas'),

  obtener: (id: number) => http.get<Cita>(`/citas/${id}`),

  crear: (dto: CrearCitaDto) => http.post<Cita>('/citas', dto),

  actualizar: (id: number, dto: ActualizarCitaDto) =>
    http.patch<Cita>(`/citas/${id}`, dto),

  eliminar: (id: number) => http.delete<{ mensaje: string }>(`/citas/${id}`),
}
