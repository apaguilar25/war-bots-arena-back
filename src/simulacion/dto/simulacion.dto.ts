import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDefined, IsNumber, IsPositive, Min, ValidateNested } from 'class-validator';

/** Estadisticas de un robot a simular. */
export class StatsRobotDto {
  @ApiProperty({ type: Number })
  @IsNumber() @Min(0) fuerza_total!: number;
  @ApiProperty({ type: Number })
  @IsNumber() @Min(0) defensa_total!: number;
  @ApiProperty({ type: Number })
  @IsNumber() @IsPositive() hp_max!: number;
}

/** API 39: entrada. */
export class SimulacionDto {
  @ApiProperty({ type: () => StatsRobotDto })
  @IsDefined() @ValidateNested() @Type(() => StatsRobotDto)
  stats_robot_a!: StatsRobotDto;

  @ApiProperty({ type: () => StatsRobotDto })
  @IsDefined() @ValidateNested() @Type(() => StatsRobotDto)
  stats_robot_b!: StatsRobotDto;
}

/** API 39: respuesta. */
export class ResultadoSimulacionDto {
  @ApiProperty({ type: Number })
  winrate_a!: number;
  @ApiProperty({ type: Number })
  winrate_b!: number;
  @ApiProperty({ type: Number })
  promedio_asaltos!: number;
}
