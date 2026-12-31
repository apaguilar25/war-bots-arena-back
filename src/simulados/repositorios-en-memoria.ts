import { Injectable } from '@nestjs/common';
import {
  CombatesRepository,
  EventosRepository,
  LiquidacionesRepository,
  SuscripcionesRepository,
} from '../contratos/repositorios';
import { Combate } from '../combates/schemas/combate.schema';
import { EventoCombate } from '../combates/schemas/evento-combate.schema';
import { Liquidacion } from '../liquidacion/schemas/liquidacion.schema';
import { Suscripcion } from '../webhooks/schemas/suscripcion.schema';
import { EstadoLiquidacion, EventoWebhook } from '../common/enums/arena.enums';

/** Versiones temporales en memoria. No sirven en produccion. */
@Injectable()
export class CombatesEnMemoria extends CombatesRepository {
  private combates: Combate[] = [];

  async crear(combate: Combate): Promise<Combate> {
    this.combates = [...this.combates, combate];
    return combate;
  }

  async buscarPorId(combateId: string): Promise<Combate | null> {
    return this.combates.filter((combate) => combate.combate_id === combateId)[0] ?? null;
  }

  async actualizar(combateId: string, cambios: Partial<Combate>): Promise<Combate | null> {
    this.combates = this.combates.map((combate) =>
      combate.combate_id === combateId ? { ...combate, ...cambios } : combate,
    );
    return this.buscarPorId(combateId);
  }

  async listar(jugadorId?: string): Promise<Combate[]> {
    return this.combates.filter(
      (combate) =>
        !jugadorId ||
        combate.jugador_p1_id === jugadorId ||
        combate.jugador_p2_id === jugadorId,
    );
  }
}

@Injectable()
export class EventosEnMemoria extends EventosRepository {
  private eventos: EventoCombate[] = [];

  async registrar(eventos: EventoCombate[]): Promise<void> {
    this.eventos = [...this.eventos, ...eventos];
  }

  async listarPorCombate(combateId: string): Promise<EventoCombate[]> {
    return this.eventos.filter((evento) => evento.combate_id === combateId);
  }
}

@Injectable()
export class LiquidacionesEnMemoria extends LiquidacionesRepository {
  private liquidaciones: Liquidacion[] = [];

  async crear(liquidacion: Liquidacion): Promise<Liquidacion> {
    this.liquidaciones = [...this.liquidaciones, liquidacion];
    return liquidacion;
  }

  async buscarPorCombate(combateId: string): Promise<Liquidacion | null> {
    return this.liquidaciones.filter((item) => item.combate_id === combateId)[0] ?? null;
  }

  async cambiarEstado(combateId: string, estado: EstadoLiquidacion): Promise<void> {
    this.liquidaciones = this.liquidaciones.map((item) =>
      item.combate_id === combateId ? { ...item, estado } : item,
    );
  }
}

@Injectable()
export class SuscripcionesEnMemoria extends SuscripcionesRepository {
  private suscripciones: Suscripcion[] = [];

  async crear(suscripcion: Suscripcion): Promise<Suscripcion> {
    this.suscripciones = [...this.suscripciones, suscripcion];
    return suscripcion;
  }

  async buscarActivasPorEvento(evento: EventoWebhook): Promise<Suscripcion[]> {
    return this.suscripciones.filter(
      (item) => item.eventos.filter((nombre) => nombre === evento).length > 0,
    );
  }
}
