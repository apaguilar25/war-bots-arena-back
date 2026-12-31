import { Injectable } from '@nestjs/common';
import { MotorCombate } from '../contratos/motor-combate';
import { ResultadoSimulacionDto, SimulacionDto } from './dto/simulacion.dto';

const PARTIDAS = 100;

/** Caso de uso de la API 39. No crea combates ni toca el ranking. */
@Injectable()
export class SimulacionService {
  constructor(private readonly motor: MotorCombate) {}

  /** @param datos estadisticas de ambos robots. */
  async simular(datos: SimulacionDto): Promise<ResultadoSimulacionDto> {
    return this.motor.simular(datos.stats_robot_a, datos.stats_robot_b, PARTIDAS, Math.random);
  }
}
