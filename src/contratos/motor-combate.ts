import { RobotSnapshot, PiezaSnapshot } from '../combates/schemas/robot-snapshot.schema';
import { Marcador } from '../combates/schemas/combate.schema';
import { EventoCombate } from '../combates/schemas/evento-combate.schema';
import { StatsRobotDto, ResultadoSimulacionDto } from '../simulacion/dto/simulacion.dto';
import { MotivoCierre } from '../common/enums/arena.enums';

export type Lado = 'p1' | 'p2';
/** Devuelve un numero entre 0 y 1. Se recibe como parametro para poder probar. */
export type Azar = () => number;

/** Datos para resolver un asalto. */
export interface EntradaAsalto {
  robot_p1: RobotSnapshot;
  robot_p2: RobotSnapshot;
  azar: Azar;
}

/** Un ataque de un lado contra el otro. */
export interface Ataque {
  atacante: Lado;
  dano_bruto: number;
  dano_neto: number;
  rng_golpe: number;
  rng_defensa: number;
}

/** Resultado del asalto. Los robots son copias nuevas ya desgastadas. */
export interface ResultadoAsalto {
  robot_p1: RobotSnapshot;
  robot_p2: RobotSnapshot;
  ataques: Ataque[];
  ganador_asalto: Lado | null;
}

/** Datos para decidir si el combate termino y quien gano. */
export interface EntradaGanador {
  marcador: Marcador;
  asalto_actual: number;
  robots_p1: RobotSnapshot[];
  robots_p2: RobotSnapshot[];
  eventos: EventoCombate[];
  azar: Azar;
}

export interface DecisionCombate {
  ganador: Lado;
  motivo: MotivoCierre;
}

/** Lo que se le embarga a un robot. */
export interface EmbargoRobot {
  robot_id: string;
  hp_restante: number;
  piezas: PiezaSnapshot[];
}

/** Contrato del motor de combate (lo implementa B). Sin base de datos ni HTTP. */
export abstract class MotorCombate {
  /** Cada robot ataca una vez. No modifica los robots recibidos. */
  abstract resolverAsalto(entrada: EntradaAsalto): ResultadoAsalto;
  /** Devuelve null si el combate todavia no termina. */
  abstract decidirGanador(entrada: EntradaGanador): DecisionCombate | null;
  /** Robots con piezas bajo 25 %. */
  abstract listarEmbargos(robots: RobotSnapshot[]): EmbargoRobot[];
  /** Simula varias peleas sin guardar nada. */
  abstract simular(
    robotA: StatsRobotDto,
    robotB: StatsRobotDto,
    partidas: number,
    azar: Azar,
  ): ResultadoSimulacionDto;
}
