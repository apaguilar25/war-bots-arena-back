import { EstadoCombate } from '../../common/enums/arena.enums';

/** Accesorio tal como lo muestra la sala. */
export class AccesorioEstadoDto {
  nombre_item!: string;
  hp_actual!: number;
}

/** Robot tal como lo muestra la sala. */
export class RobotEstadoDto {
  robot_id!: string;
  nombre_robot!: string;
  hp_restante!: number;
  fuerza_total!: number;
  defensa_total!: number;
  armas!: AccesorioEstadoDto[];
  escudo?: AccesorioEstadoDto;
}

/** API 33: estado en vivo, con HP. */
export class EstadoCombateDto {
  combate_id!: string;
  estado!: EstadoCombate;
  asalto_actual!: number;
  marcador!: { p1: number; p2: number };
  robots_p1!: RobotEstadoDto[];
  robots_p2!: RobotEstadoDto[];
}
