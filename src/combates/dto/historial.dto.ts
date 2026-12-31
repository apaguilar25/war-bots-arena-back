import { IsOptional, IsString } from 'class-validator';

/** API 38: filtro opcional. */
export class HistorialQueryDto {
  @IsOptional() @IsString() jugador_id?: string;
}

/** Un combate del historial. */
export class CombateHistoricoDto {
  combate_id!: string;
  fecha!: string;
  ganador!: string;
  log_resumen!: string;
}

/** API 38: respuesta. */
export class HistorialDto {
  historial!: CombateHistoricoDto[];
}
