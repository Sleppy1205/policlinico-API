// ============================================
// Corrección de la Etapa 3.
// La migración inicial creó estado_cita_enum con los valores
// ('pendiente','atendida','cancelada'), pero la entidad Cita usa
// ('pendiente','confirmada','cancelada','completada'). Sin este ajuste,
// PATCH /api/citas/:id con estado "confirmada" o "completada" falla en PostgreSQL.
// 'atendida' (dato antiguo) pasa a 'completada'.
// ============================================

import { MigrationInterface, QueryRunner } from 'typeorm';

export class AjustarEstadoCita1730000000000 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TYPE "estado_cita_enum" RENAME TO "estado_cita_enum_old"`);
    await queryRunner.query(`
      CREATE TYPE "estado_cita_enum" AS ENUM ('pendiente', 'confirmada', 'cancelada', 'completada')
    `);
    await queryRunner.query(`ALTER TABLE "citas" ALTER COLUMN "estado" DROP DEFAULT`);
    await queryRunner.query(`
      ALTER TABLE "citas" ALTER COLUMN "estado" TYPE "estado_cita_enum"
      USING (CASE "estado"::text WHEN 'atendida' THEN 'completada' ELSE "estado"::text END)::"estado_cita_enum"
    `);
    await queryRunner.query(`ALTER TABLE "citas" ALTER COLUMN "estado" SET DEFAULT 'pendiente'`);
    await queryRunner.query(`DROP TYPE "estado_cita_enum_old"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TYPE "estado_cita_enum" RENAME TO "estado_cita_enum_new"`);
    await queryRunner.query(`
      CREATE TYPE "estado_cita_enum" AS ENUM ('pendiente', 'atendida', 'cancelada')
    `);
    await queryRunner.query(`ALTER TABLE "citas" ALTER COLUMN "estado" DROP DEFAULT`);
    await queryRunner.query(`
      ALTER TABLE "citas" ALTER COLUMN "estado" TYPE "estado_cita_enum"
      USING (CASE "estado"::text
               WHEN 'completada' THEN 'atendida'
               WHEN 'confirmada' THEN 'pendiente'
               ELSE "estado"::text END)::"estado_cita_enum"
    `);
    await queryRunner.query(`ALTER TABLE "citas" ALTER COLUMN "estado" SET DEFAULT 'pendiente'`);
    await queryRunner.query(`DROP TYPE "estado_cita_enum_new"`);
  }
}
