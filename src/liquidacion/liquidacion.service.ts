import {
  BadGatewayException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ClienteM2, ClienteM3, NotificadorWebhooks } from '../contratos/clientes';
import { MotorCombate } from '../contratos/motor-combate';
import { CombatesRepository, LiquidacionesRepository } from '../contratos/repositorios';
import { Combate } from '../combates/schemas/combate.schema';
import { RobotSnapshot } from '../combates/schemas/robot-snapshot.schema';
import { EstadoCombate, EstadoLiquidacion, EventoWebhook } from '../common/enums/arena.enums';
import { EmbargoDto, LiquidacionDto, PremiosDto } from './dto/liquidacion.dto';

const PREMIO_GANADOR = 300;
const PREMIO_PARTICIPANTE = 100;

/** Casos de uso de las APIs 35 y 36. Todo se lee de la base, no del cliente. */
@Injectable()
export class LiquidacionService {
  constructor(
    private readonly combates: CombatesRepository,
    private readonly liquidaciones: LiquidacionesRepository,
    private readonly clienteM2: ClienteM2,
    private readonly clienteM3: ClienteM3,
    private readonly motor: MotorCombate,
    private readonly notificador: NotificadorWebhooks,
  ) {}

  /** API 35: paga 300 y 100, sin pagar dos veces. */
  async liquidarPremios({ combate_id }: LiquidacionDto): Promise<PremiosDto> {
    const combate = await this.obtenerFinalizado(combate_id);
    const previa = await this.liquidaciones.buscarPorCombate(combate_id);
    if (previa?.estado === EstadoLiquidacion.COMPLETADA) return { premios_acreditados: true };

    const ganador = combate.ganador_id as string;
    const perdedor = combate.perdedor_id as string;
    if (!previa) {
      await this.liquidaciones.crear({
        combate_id,
        ganador_id: ganador,
        perdedor_id: perdedor,
        premio_ganador: PREMIO_GANADOR,
        premio_participante: PREMIO_PARTICIPANTE,
        estado: EstadoLiquidacion.PENDIENTE,
      });
    }

    try {
      // La referencia permite a M3 ignorar un reintento repetido.
      await Promise.all([
        this.clienteM3.acreditarSaldo(ganador, PREMIO_GANADOR, `${combate_id}-ganador`),
        this.clienteM3.acreditarSaldo(perdedor, PREMIO_PARTICIPANTE, `${combate_id}-perdedor`),
      ]);
    } catch {
      await this.liquidaciones.cambiarEstado(combate_id, EstadoLiquidacion.ERROR);
      throw new BadGatewayException('M3 no pudo acreditar los premios');
    }
    await this.liquidaciones.cambiarEstado(combate_id, EstadoLiquidacion.COMPLETADA);
    return { premios_acreditados: true };
  }

  /** API 36: retira en M3, entrega a M2 y avisa. */
  async procesarEmbargos({ combate_id }: LiquidacionDto): Promise<EmbargoDto> {
    const combate = await this.obtenerFinalizado(combate_id);
    const embargos = [
      ...this.embargosDe(combate.jugador_p1_id, combate.robots_p1),
      ...this.embargosDe(combate.jugador_p2_id, combate.robots_p2),
    ];

    try {
      await Promise.all(
        embargos.map(async (embargo) => {
          // Primero sale del inventario y despues llega a la Chatarreria.
          await this.clienteM3.embargarPiezas(
            embargo.jugador_id,
            embargo.piezas.map((pieza) => pieza.pieza_instancia_id),
          );
          await this.clienteM2.enviarDesecho({
            robot_id: embargo.robot_id,
            combate_id,
            jugador_anterior_id: embargo.jugador_id,
            hp_restante: embargo.hp_restante,
            piezas_embargadas: embargo.piezas,
          });
          await this.notificador.notificar(EventoWebhook.EMBARGO, {
            evento: EventoWebhook.EMBARGO,
            combate_id,
            jugador_id: embargo.jugador_id,
            piezas: embargo.piezas,
            fecha: new Date().toISOString(),
          });
        }),
      );
    } catch {
      throw new BadGatewayException('No se pudo completar el embargo en M2 o M3');
    }

    return {
      embargo_ejecutado: embargos.length > 0,
      enviadas_a_m2: embargos.reduce(
        (acum, current, index, array) => [
          ...acum,
          ...current.piezas.map((pieza) => ({
            pieza_instancia_id: pieza.pieza_instancia_id,
            tipo: pieza.tipo,
            hp_restante: pieza.hp_actual,
          })),
        ],
        [] as EmbargoDto['enviadas_a_m2'],
      ),
    };
  }

  /** Embargos de un jugador, con su id. */
  private embargosDe(jugadorId: string, robots: RobotSnapshot[]) {
    return this.motor
      .listarEmbargos(robots)
      .map((embargo) => ({ ...embargo, jugador_id: jugadorId }));
  }

  /** El combate debe existir y estar finalizado. */
  private async obtenerFinalizado(combateId: string): Promise<Combate> {
    const combate = await this.combates.buscarPorId(combateId);
    if (!combate) throw new NotFoundException(`No existe el combate ${combateId}`);
    if (combate.estado !== EstadoCombate.FINALIZADO) {
      throw new ConflictException('El combate no esta finalizado');
    }
    return combate;
  }
}
