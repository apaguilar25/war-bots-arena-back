import { Type } from 'class-transformer';
import { IsDefined, IsNumber, IsPositive, Min, ValidateNested } from 'class-validator';

/** Estadisticas de un robot a simular. */
export class StatsRobotDto {
  @IsNumber() @Min(0) fuerza_total!: number;
  @IsNumber() @Min(0) defensa_total!: number;
  @IsNumber() @IsPositive() hp_max!: number;
}

/** API 39: entrada. */
export class SimulacionDto {
  @IsDefined() @ValidateNested() @Type(() => StatsRobotDto)
  stats_robot_a!: StatsRobotDto;

  @IsDefined() @ValidateNested() @Type(() => StatsRobotDto)
  stats_robot_b!: StatsRobotDto;
}

/** API 39: respuesta. */
export class ResultadoSimulacionDto {
  winrate_a!: number;
  winrate_b!: number;
  promedio_asaltos!: number;
}
