import { describe, it, expect, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

function crearHost() {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
      getRequest: () => ({ url: '/api/pacientes/99', method: 'GET' }),
    }),
  };
  return { host: host as never, status, json };
}

describe('HttpExceptionFilter', () => {
  it('da formato uniforme a una HttpException (404)', () => {
    const { host, status, json } = crearHost();
    new HttpExceptionFilter().catch(new NotFoundException('Paciente con ID 99 no encontrado.'), host);

    expect(status).toHaveBeenCalledWith(404);
    const cuerpo = json.mock.calls[0][0];
    expect(cuerpo).toMatchObject({
      statusCode: 404,
      error: 'Not Found',
      message: 'Paciente con ID 99 no encontrado.',
      path: '/api/pacientes/99',
      method: 'GET',
    });
    expect(typeof cuerpo.timestamp).toBe('string');
  });

  it('conserva la lista de mensajes de validación (400)', () => {
    const { host, status, json } = crearHost();
    new HttpExceptionFilter().catch(
      new BadRequestException(['La cédula es obligatoria.', 'El correo es obligatorio.']),
      host,
    );
    expect(status).toHaveBeenCalledWith(400);
    expect(json.mock.calls[0][0].message).toEqual(['La cédula es obligatoria.', 'El correo es obligatorio.']);
  });

  it('un error de programación responde 500 genérico sin filtrar el detalle al cliente', () => {
    const { host, status, json } = crearHost();
    new HttpExceptionFilter().catch(new TypeError("Cannot read properties of undefined (reading 'id')"), host);

    expect(status).toHaveBeenCalledWith(500);
    const cuerpo = json.mock.calls[0][0];
    expect(cuerpo.message).toBe('Error interno del servidor.');
    expect(JSON.stringify(cuerpo)).not.toContain('Cannot read properties');
  });
});
