import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

/** API 37: limite opcional de resultados. */
export class RankingQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) limite?: number;
}

/** Un piloto dentro del ranking. */
export class PosicionRankingDto {
  posicion!: number;
  jugador_id!: string;
  alias!: string;
  victorias!: number;
  derrotas!: number;
  ratio_efectividad!: number;
}

/** API 37: respuesta. */
export class RankingDto {
  ranking!: PosicionRankingDto[];
}
