import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { NotificadorWebhooks } from '../contratos/clientes';
import { MotorCombate } from '../contratos/motor-combate';
import { CombatesRepository, EventosRepository } from '../contratos/repositorios';
import { EstadoCombate, EventoWebhook, TipoAccion } from '../common/enums/arena.enums';
import { LiquidacionService } from '../liquidacion/liquidacion.service';
import { CombateFinalizadoDto } from './dto/finalizar-combate.dto';

/**
 * Patron Facade: un solo metodo coordina todo el cierre de un combate
 * (ganador, premios, embargos y avisos).
 */
@Injectable()
export class FinalizacionService {
  private readonly logger = new Logger('Finalizacion');

  constructor(
    private readonly combates: CombatesRepository,
    private readonly eventos: EventosRepository,
    private readonly motor: MotorCombate,
    private readonly liquidacion: LiquidacionService,
    private readonly notificador: NotificadorWebhooks,
  ) {}

  /**
   * @param combateId combate a cerrar.
   * @returns ganador, perdedor y motivo.
   */
  async finalizar(combateId: string): Promise<CombateFinalizadoDto> {
    const combate = await this.combates.buscarPorId(combateId);
    if (!combate) throw new NotFoundException(`No existe el combate ${combateId}`);
    if (combate.estado === EstadoCombate.FINALIZADO) {
      throw new ConflictException('El combate ya esta finalizado');
    }

    // 1. El motor decide si ya hay ganador.
    const decision = this.motor.decidirGanador({
      marcador: combate.marcador,
      asalto_actual: combate.asalto_actual,
      robots_p1: combate.robots_p1,
      robots_p2: combate.robots_p2,
      eventos: await this.eventos.listarPorCombate(combateId),
      azar: Math.random,
    });
    if (!decision) throw new ConflictException('El combate todavia no tiene ganador');

    const ganaP1 = decision.ganador === 'p1';
    const resultado: CombateFinalizadoDto = {
      ganador_id: ganaP1 ? combate.jugador_p1_id : combate.jugador_p2_id,
      perdedor_id: ganaP1 ? combate.jugador_p2_id : combate.jugador_p1_id,
      motivo: decision.motivo,
    };

    // 2. Se guarda el resultado antes de llamar a otros modulos.
    await this.combates.actualizar(combateId, {
      ...resultado,
      estado: EstadoCombate.FINALIZADO,
      finalizado_en: new Date(),
    });
    await this.eventos.registrar([
      {
        combate_id: combateId,
        asalto_num: combate.asalto_actual,
        tipo_accion: TipoAccion.FIN_COMBATE,
        dano_p1: 0,
        dano_p2: 0,
        dano_bruto_p1: 0,
        dano_bruto_p2: 0,
        creado_en: new Date(),
      },
    ]);

    // 3. Premios y embargos son independientes. Si uno falla, el resultado
    //    se conserva y se reintenta con la API 35 o 36.
    const tareas = await Promise.allSettled([
      this.liquidacion.liquidarPremios({ combate_id: combateId }),
      this.liquidacion.procesarEmbargos({ combate_id: combateId }),
    ]);
    tareas
      .filter((tarea) => tarea.status === 'rejected')
      .map((tarea) => this.logger.error(`Pendiente en ${combateId}: ${JSON.stringify(tarea)}`));

    // 4. Aviso a los suscriptores.
    await this.notificador.notificar(EventoWebhook.FIN_DE_PELEA, {
      evento: EventoWebhook.FIN_DE_PELEA,
      combate_id: combateId,
      ...resultado,
      fecha: new Date().toISOString(),
    });

    return resultado;
  }
}
