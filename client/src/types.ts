// ============================================
// Tipos compartidos por el cliente web.
// Reflejan el contrato publicado en Swagger:
//   http://localhost:3000/api/docs
// Los enum de NestJS/TypeORM viajan como strings.
// ============================================

export const ROLES = ['administrador', 'medico', 'recepcionista', 'paciente'] as const
export type RolUsuario = (typeof ROLES)[number]

export const SEXOS = ['masculino', 'femenino'] as const
export type Sexo = (typeof SEXOS)[number]

export const ESTADOS_CITA = ['pendiente', 'confirmada', 'cancelada', 'completada'] as const
export type EstadoCita = (typeof ESTADOS_CITA)[number]

export const ETIQUETAS_ESTADO: Record<EstadoCita, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  cancelada: 'Cancelada',
  completada: 'Completada',
}

/** Usuario autenticado (la API nunca devuelve el hash de la contraseña). */
export interface Usuario {
  id: number
  nombre: string
  cedula: string
  email: string
  rol: RolUsuario
  activo: boolean
  creadoEn?: string
  actualizadoEn?: string
}

export interface CredencialesLogin {
  email: string
  password: string
}

/** Respuesta de POST /api/auth/login y POST /api/auth/register. */
export interface RespuestaAuth {
  access_token: string
  usuario: Usuario
}

export interface Paciente {
  id: number
  nombre: string
  cedula: string
  telefono: string
  email: string
  fechaNac: string
  sexo: Sexo
  alergias: string | null
  creadoEn?: string
  actualizadoEn?: string
}

export interface CrearPacienteDto {
  nombre: string
  cedula: string
  telefono: string
  email: string
  fechaNac: string
  sexo: Sexo
  alergias?: string
}

export type ActualizarPacienteDto = Partial<CrearPacienteDto>

export interface ConsultaPacientes {
  page?: number
  limit?: number
  search?: string
  orderBy?: 'nombre' | 'cedula' | 'fechaNac' | 'creadoEn'
  orderDir?: 'ASC' | 'DESC'
}

/** Respuesta paginada de GET /api/pacientes. */
export interface Pagina<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface Cita {
  id: number
  paciente: Paciente
  medico: Usuario
  fecha: string
  hora: string
  motivo: string
  estado: EstadoCita
  creadoEn?: string
}

export interface CrearCitaDto {
  pacienteId: number
  medicoId: number
  fecha: string
  hora: string
  motivo: string
}

export interface ActualizarCitaDto extends Partial<CrearCitaDto> {
  estado?: EstadoCita
}
