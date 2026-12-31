import { SimulacionService } from './simulacion.service';
import { MotorSimulado } from '../simulados/motor-simulado';

describe('SimulacionService', () => {
  it('devuelve winrates que suman 1', async () => {
    const robot = { fuerza_total: 100, defensa_total: 100, hp_max: 100 };
    const resultado = await new SimulacionService(new MotorSimulado()).simular({
      stats_robot_a: robot,
      stats_robot_b: robot,
    });
    expect(resultado.winrate_a + resultado.winrate_b).toBe(1);
  });
});
