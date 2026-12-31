import { BadRequestException, Injectable } from '@nestjs/common';
import { EstadoCombate, MotivoCierre } from '../common/enums/arena.enums';
import { CombateCreadoDto, CrearCombateDto } from './dto/crear-combate.dto';
import { EjecutarAsaltoDto, ResultadoAsaltoDto } from './dto/ejecutar-asalto.dto';
import { EstadoCombateDto, RobotEstadoDto } from './dto/estado-combate.dto';
import { CombateFinalizadoDto, FinalizarCombateDto } from './dto/finalizar-combate.dto';
import { HistorialDto, HistorialQueryDto } from './dto/historial.dto';

/** Logica de las APIs 31 a 34 y 38. Por ahora devuelve datos falsos. */
@Injectable()
export class CombatesService {
  /** API 31. @param _datos jugadores y robots elegidos. */
  async crear(_datos: CrearCombateDto): Promise<CombateCreadoDto> {
    return { combate_id: 'cmb_001', estado: EstadoCombate.EN_PROGRESO };
  }

  /** API 32. @param datos combate, asalto y robots elegidos. */
  async ejecutarAsalto(datos: EjecutarAsaltoDto): Promise<ResultadoAsaltoDto> {
    return {
      dano_p1: 5,
      dano_p2: 8,
      hp_restante_p1: 95,
      hp_restante_p2: 92,
      log: `Asalto ${datos.asalto_num} procesado`,
    };
  }

  /** API 33. @param combateId identificador del combate. */
  async consultarEstado(combateId: string): Promise<EstadoCombateDto> {
    const robot: RobotEstadoDto = {
      robot_id: 'rob_101',
      nombre_robot: 'MegaBot',
      hp_restante: 95,
      fuerza_total: 115,
      defensa_total: 145,
      armas: [{ nombre_item: 'Laser Plasma X', hp_actual: 79 }],
      escudo: { nombre_item: 'Titan T1', hp_actual: 68 },
    };
    return {
      combate_id: combateId,
      estado: EstadoCombate.EN_PROGRESO,
      asalto_actual: 2,
      marcador: { p1: 1, p2: 0 },
      robots_p1: [robot],
      robots_p2: [{ ...robot, robot_id: 'rob_202', hp_restante: 92 }],
    };
  }

  /**
   * API 34.
   * @param combateId id de la ruta.
   * @param datos id opcional del body; si no coincide responde 400.
   */
  async finalizar(combateId: string, datos: FinalizarCombateDto): Promise<CombateFinalizadoDto> {
    if (datos?.combate_id && datos.combate_id !== combateId) {
      throw new BadRequestException('El combate_id del body no coincide con la ruta');
    }
    return { ganador_id: 'jug_101', perdedor_id: 'jug_202', motivo: MotivoCierre.PUNTOS };
  }

  /** API 38. @param filtro jugador opcional. */
  async consultarHistorial(filtro: HistorialQueryDto): Promise<HistorialDto> {
    return {
      historial: [
        {
          combate_id: 'cmb_001',
          fecha: '2026-10-12T10:00:00Z',
          ganador: filtro.jugador_id ?? 'jug_101',
          log_resumen: 'Combate finalizado',
        },
      ],
    };
  }
}
