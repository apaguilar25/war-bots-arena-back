import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoCombate } from '../../common/enums/arena.enums';

/** Victorias de asalto. */
export class MarcadorDto {
  @ApiProperty({ type: Number })
  p1!: number;
  @ApiProperty({ type: Number })
  p2!: number;
}

/** Accesorio tal como lo muestra la sala. */
export class AccesorioEstadoDto {
  @ApiProperty({ type: String })
  nombre_item!: string;
  @ApiProperty({ type: Number })
  hp_actual!: number;
}

/** Robot tal como lo muestra la sala. */
export class RobotEstadoDto {
  @ApiProperty({ type: String })
  robot_id!: string;
  @ApiProperty({ type: String })
  nombre_robot!: string;
  @ApiProperty({ type: Number })
  hp_restante!: number;
  @ApiProperty({ type: Number })
  fuerza_total!: number;
  @ApiProperty({ type: Number })
  defensa_total!: number;
  @ApiProperty({ type: () => AccesorioEstadoDto, isArray: true })
  armas!: AccesorioEstadoDto[];
  @ApiPropertyOptional({ type: () => AccesorioEstadoDto })
  escudo?: AccesorioEstadoDto;
}

/** API 33: estado en vivo, con HP. */
export class EstadoCombateDto {
  @ApiProperty({ type: String })
  combate_id!: string;
  @ApiProperty({ enum: EstadoCombate })
  estado!: EstadoCombate;
  @ApiProperty({ type: Number })
  asalto_actual!: number;
  @ApiProperty({ type: MarcadorDto })
  marcador!: MarcadorDto;
  @ApiProperty({ type: () => RobotEstadoDto, isArray: true })
  robots_p1!: RobotEstadoDto[];
  @ApiProperty({ type: () => RobotEstadoDto, isArray: true })
  robots_p2!: RobotEstadoDto[];
}
