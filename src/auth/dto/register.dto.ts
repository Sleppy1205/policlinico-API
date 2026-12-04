import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail, IsNotEmpty, IsString, Length, MinLength,
} from 'class-validator';

// Registro PÚBLICO: siempre crea un usuario con rol "paciente".
// No acepta "rol" ni "activo" (el ValidationPipe con forbidNonWhitelisted
// responde 400 si se envían). Las cuentas de personal las crea un
// administrador con POST /api/usuarios.
export class RegisterDto {
  @ApiProperty({ example: 'Juan Pérez', minLength: 2, maxLength: 100 })
  @IsString({ message: 'El nombre debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @Length(2, 100, { message: 'El nombre debe tener entre 2 y 100 caracteres.' })
  nombre: string;

  @ApiProperty({ example: '1300000005', description: 'Cédula de 10 caracteres.' })
  @IsString({ message: 'La cédula debe ser texto.' })
  @IsNotEmpty({ message: 'La cédula es obligatoria.' })
  @Length(10, 10, { message: 'La cédula debe tener exactamente 10 caracteres.' })
  cedula: string;

  @ApiProperty({ example: 'juan@email.com' })
  @IsEmail({}, { message: 'El correo electrónico no tiene un formato válido.' })
  @IsNotEmpty({ message: 'El correo es obligatorio.' })
  email: string;

  @ApiProperty({ example: '123456', minLength: 6 })
  @IsString({ message: 'La contraseña debe ser texto.' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  password: string;
}
