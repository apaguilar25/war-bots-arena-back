import { RobotSnapshot, PiezaSnapshot } from '../combates/schemas/robot-snapshot.schema';
import { EventoWebhook } from '../common/enums/arena.enums';

/** Cuerpo que se envia a la Chatarreria (API 12). */
export interface Desecho {
  robot_id: string;
  combate_id: string;
  jugador_anterior_id: string;
  hp_restante: number;
  piezas_embargadas: PiezaSnapshot[];
}

/** Llamadas al Modulo 3 (lo implementa B). */
export abstract class ClienteM3 {
  abstract obtenerAlineacion(jugadorId: string): Promise<RobotSnapshot[]>;
  abstract obtenerAlias(jugadorId: string): Promise<string>;
  /** La referencia evita acreditar dos veces. */
  abstract acreditarSaldo(jugadorId: string, monto: number, referencia: string): Promise<void>;
  abstract embargarPiezas(jugadorId: string, piezasIds: string[]): Promise<void>;
}

/** Llamadas al Modulo 2 (lo implementa B). */
export abstract class ClienteM2 {
  abstract enviarDesecho(desecho: Desecho): Promise<void>;
}

/** Envio de avisos a los suscriptores (lo implementa B). */
export abstract class NotificadorWebhooks {
  /** El fallo de un suscriptor no debe detener a los demas. */
  abstract notificar(evento: EventoWebhook, datos: object): Promise<void>;
}
