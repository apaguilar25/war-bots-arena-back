import { BadGatewayException, ConflictException } from '@nestjs/common';
import { LiquidacionService } from './liquidacion.service';
import { ClienteM2Simulado, ClienteM3Simulado, NotificadorSimulado } from '../simulados/clientes-simulados';
import { MotorSimulado } from '../simulados/motor-simulado';
import { CombatesEnMemoria, LiquidacionesEnMemoria } from '../simulados/repositorios-en-memoria';
import { EstadoCombate, EstadoLiquidacion } from '../common/enums/arena.enums';

/** M3 falso que anota los pagos y puede fallar. */
class M3Espia extends ClienteM3Simulado {
  pagos: number[] = [];
  falla = false;

  async acreditarSaldo(_jugadorId: string, monto: number): Promise<void> {
    if (this.falla) throw new Error('sin conexion');
    this.pagos = [...this.pagos, monto];
  }
}

describe('LiquidacionService', () => {
  let combates: CombatesEnMemoria;
  let liquidaciones: LiquidacionesEnMemoria;
  let m3: M3Espia;
  let servicio: LiquidacionService;

  const guardar = (estado: EstadoCombate) =>
    combates.crear({
      combate_id: 'c1',
      jugador_p1_id: 'a',
      jugador_p2_id: 'b',
      robots_p1: [],
      robots_p2: [],
      estado,
      asalto_actual: 3,
      marcador: { p1: 2, p2: 0 },
      ganador_id: 'a',
      perdedor_id: 'b',
      iniciado_en: new Date(),
    });

  beforeEach(() => {
    combates = new CombatesEnMemoria();
    liquidaciones = new LiquidacionesEnMemoria();
    m3 = new M3Espia();
    servicio = new LiquidacionService(
      combates,
      liquidaciones,
      new ClienteM2Simulado(),
      m3,
      new MotorSimulado(),
      new NotificadorSimulado(),
    );
  });

  it('paga 300 y 100 una sola vez', async () => {
    await guardar(EstadoCombate.FINALIZADO);
    await servicio.liquidarPremios({ combate_id: 'c1' });
    await servicio.liquidarPremios({ combate_id: 'c1' });
    expect(m3.pagos).toEqual([300, 100]);
  });

  it('marca ERROR si M3 falla', async () => {
    await guardar(EstadoCombate.FINALIZADO);
    m3.falla = true;
    await expect(servicio.liquidarPremios({ combate_id: 'c1' })).rejects.toThrow(BadGatewayException);
    expect((await liquidaciones.buscarPorCombate('c1'))?.estado).toBe(EstadoLiquidacion.ERROR);
  });

  it('no paga un combate en progreso', async () => {
    await guardar(EstadoCombate.EN_PROGRESO);
    await expect(servicio.liquidarPremios({ combate_id: 'c1' })).rejects.toThrow(ConflictException);
  });
});
