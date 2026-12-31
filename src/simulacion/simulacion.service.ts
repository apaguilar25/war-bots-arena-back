import { Injectable } from '@nestjs/common';
import { ResultadoSimulacionDto, SimulacionDto } from './dto/simulacion.dto';

/** Logica de la API 39. Por ahora devuelve datos falsos. */
@Injectable()
export class SimulacionService {
  /** API 39. @param _datos estadisticas de ambos robots. */
  async simular(_datos: SimulacionDto): Promise<ResultadoSimulacionDto> {
    return { winrate_a: 0.6, winrate_b: 0.4, promedio_asaltos: 2.5 };
  }
}
