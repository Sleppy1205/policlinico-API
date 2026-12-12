// ============================================
// Matriz de permisos del cliente.
// Refleja la matriz de roles de la API (ver README de la raíz):
// las rutas protegidas y los botones se muestran según el rol.
// La API sigue siendo la autoridad final: si algo no está permitido
// responde 403 y el cliente muestra el error.
// ============================================

import type { RolUsuario } from '../types'

export const PERMISOS = [
  'pacientes:leer',
  'pacientes:crear',
  'pacientes:editar',
  'pacientes:eliminar',
  'citas:leer',
  'citas:crear',
  'citas:editar',
  'citas:eliminar',
  'citas:propias',
] as const

export type Permiso = (typeof PERMISOS)[number]

const MATRIZ: Record<RolUsuario, readonly Permiso[]> = {
  administrador: [
    'pacientes:leer',
    'pacientes:crear',
    'pacientes:editar',
    'pacientes:eliminar',
    'citas:leer',
    'citas:crear',
    'citas:editar',
    'citas:eliminar',
  ],
  medico: ['pacientes:leer', 'citas:leer', 'citas:editar'],
  recepcionista: [
    'pacientes:leer',
    'pacientes:crear',
    'pacientes:editar',
    'citas:leer',
    'citas:crear',
    'citas:editar',
  ],
  paciente: ['citas:propias'],
}

export const ETIQUETAS_ROL: Record<RolUsuario, string> = {
  administrador: 'Administrador',
  medico: 'Médico',
  recepcionista: 'Recepcionista',
  paciente: 'Paciente',
}

export function tienePermiso(rol: RolUsuario | null, permiso: Permiso): boolean {
  if (!rol) return false
  return MATRIZ[rol].includes(permiso)
}

export function permisosDeRol(rol: RolUsuario): readonly Permiso[] {
  return MATRIZ[rol]
}
