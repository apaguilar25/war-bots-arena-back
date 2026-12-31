import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

/** API 37: limite opcional de resultados. */
export class RankingQueryDto {
  @ApiPropertyOptional({ type: Number })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) limite?: number;
}

/** Un piloto dentro del ranking. */
export class PosicionRankingDto {
  @ApiProperty({ type: Number })
  posicion!: number;
  @ApiProperty({ type: String })
  jugador_id!: string;
  @ApiProperty({ type: String })
  alias!: string;
  @ApiProperty({ type: Number })
  victorias!: number;
  @ApiProperty({ type: Number })
  derrotas!: number;
  @ApiProperty({ type: Number })
  ratio_efectividad!: number;
}

/** API 37: respuesta. */
export class RankingDto {
  @ApiProperty({ type: () => PosicionRankingDto, isArray: true })
  ranking!: PosicionRankingDto[];
}
