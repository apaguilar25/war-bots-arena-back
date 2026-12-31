import { Injectable } from '@nestjs/common';
import {
  DecisionCombate,
  EmbargoRobot,
  EntradaAsalto,
  EntradaGanador,
  MotorCombate,
  ResultadoAsalto,
} from '../contratos/motor-combate';
import { ResultadoSimulacionDto } from '../simulacion/dto/simulacion.dto';
import { MotivoCierre } from '../common/enums/arena.enums';

/** Motor falso con resultados fijos, mientras B programa el real. */
@Injectable()
export class MotorSimulado extends MotorCombate {
  resolverAsalto({ robot_p1, robot_p2 }: EntradaAsalto): ResultadoAsalto {
    return {
      robot_p1: { ...robot_p1, hp_actual: robot_p1.hp_actual - 5 },
      robot_p2: { ...robot_p2, hp_actual: robot_p2.hp_actual - 8 },
      ataques: [
        { atacante: 'p1', dano_bruto: 20, dano_neto: 8, rng_golpe: 1, rng_defensa: 0.5 },
        { atacante: 'p2', dano_bruto: 15, dano_neto: 5, rng_golpe: 0.8, rng_defensa: 0.6 },
      ],
      ganador_asalto: 'p1',
    };
  }

  decidirGanador({ marcador }: EntradaGanador): DecisionCombate | null {
    if (marcador.p1 >= 2) return { ganador: 'p1', motivo: MotivoCierre.PUNTOS };
    if (marcador.p2 >= 2) return { ganador: 'p2', motivo: MotivoCierre.PUNTOS };
    return null;
  }

  listarEmbargos(): EmbargoRobot[] {
    return [];
  }

  simular(): ResultadoSimulacionDto {
    return { winrate_a: 0.6, winrate_b: 0.4, promedio_asaltos: 2.5 };
  }
}
