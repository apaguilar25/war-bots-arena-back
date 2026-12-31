import { Combate } from '../combates/schemas/combate.schema';
import { EventoCombate } from '../combates/schemas/evento-combate.schema';
import { Liquidacion } from '../liquidacion/schemas/liquidacion.schema';
import { Suscripcion } from '../webhooks/schemas/suscripcion.schema';
import { EstadoLiquidacion, EventoWebhook } from '../common/enums/arena.enums';

/** Contratos de acceso a datos (los implementa B con MongoDB). */
export abstract class CombatesRepository {
  abstract crear(combate: Combate): Promise<Combate>;
  abstract buscarPorId(combateId: string): Promise<Combate | null>;
  abstract actualizar(combateId: string, cambios: Partial<Combate>): Promise<Combate | null>;
  /** Sin jugadorId devuelve todos. */
  abstract listar(jugadorId?: string): Promise<Combate[]>;
}

export abstract class EventosRepository {
  abstract registrar(eventos: EventoCombate[]): Promise<void>;
  abstract listarPorCombate(combateId: string): Promise<EventoCombate[]>;
}

export abstract class LiquidacionesRepository {
  abstract crear(liquidacion: Liquidacion): Promise<Liquidacion>;
  abstract buscarPorCombate(combateId: string): Promise<Liquidacion | null>;
  abstract cambiarEstado(combateId: string, estado: EstadoLiquidacion): Promise<void>;
}

export abstract class SuscripcionesRepository {
  abstract crear(suscripcion: Suscripcion): Promise<Suscripcion>;
  abstract buscarActivasPorEvento(evento: EventoWebhook): Promise<Suscripcion[]>;
}
