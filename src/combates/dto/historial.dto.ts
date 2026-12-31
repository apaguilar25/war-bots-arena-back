import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

/** API 38: filtro opcional. */
export class HistorialQueryDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional() @IsString() jugador_id?: string;
}

/** Un combate del historial. */
export class CombateHistoricoDto {
  @ApiProperty({ type: String })
  combate_id!: string;
  @ApiProperty({ type: String })
  fecha!: string;
  @ApiProperty({ type: String })
  ganador!: string;
  @ApiProperty({ type: String })
  log_resumen!: string;
}

/** API 38: respuesta. */
export class HistorialDto {
  @ApiProperty({ type: () => CombateHistoricoDto, isArray: true })
  historial!: CombateHistoricoDto[];
}
