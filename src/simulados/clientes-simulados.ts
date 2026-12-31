import { Injectable, Logger } from '@nestjs/common';
import { ClienteM2, ClienteM3, Desecho, NotificadorWebhooks } from '../contratos/clientes';
import { RobotSnapshot } from '../combates/schemas/robot-snapshot.schema';
import { EventoWebhook, TipoPieza } from '../common/enums/arena.enums';

/** M3 falso: un robot armado por jugador. B agrega mas casos. */
@Injectable()
export class ClienteM3Simulado extends ClienteM3 {
  async obtenerAlineacion(jugadorId: string): Promise<RobotSnapshot[]> {
    const pieza = { precio_lista: 300, hp_actual: 100, hp_max: 100 };
    return [
      {
        robot_id: `rob_${jugadorId}`,
        nombre_robot: 'MegaBot',
        hp_actual: 100,
        listo_combate: true,
        fuerza_total: 115,
        defensa_total: 145,
        chasis: {
          ...pieza,
          pieza_instancia_id: `chasis_${jugadorId}`,
          nombre_item: 'Chasis V2',
          tipo: TipoPieza.CHASIS,
          fuerza_bono: 30,
          defensa_bono: 25,
        },
        armas: [
          {
            ...pieza,
            pieza_instancia_id: `arma_${jugadorId}`,
            nombre_item: 'Laser Plasma X',
            tipo: TipoPieza.ARMA,
            fuerza_bono: 85,
            defensa_bono: 0,
          },
        ],
        escudo: {
          ...pieza,
          pieza_instancia_id: `escudo_${jugadorId}`,
          nombre_item: 'Titan T1',
          tipo: TipoPieza.ESCUDO,
          fuerza_bono: 0,
          defensa_bono: 120,
        },
      },
    ];
  }

  async obtenerAlias(jugadorId: string): Promise<string> {
    return `piloto_${jugadorId}`;
  }

  async acreditarSaldo(jugadorId: string, monto: number, referencia: string): Promise<void> {
    Logger.log(`Saldo simulado: ${jugadorId} +${monto} (${referencia})`);
  }

  async embargarPiezas(jugadorId: string, piezasIds: string[]): Promise<void> {
    Logger.log(`Embargo simulado a ${jugadorId}: ${piezasIds.join(', ')}`);
  }
}

@Injectable()
export class ClienteM2Simulado extends ClienteM2 {
  async enviarDesecho(desecho: Desecho): Promise<void> {
    Logger.log(`Desecho simulado del robot ${desecho.robot_id}`);
  }
}

@Injectable()
export class NotificadorSimulado extends NotificadorWebhooks {
  async notificar(evento: EventoWebhook): Promise<void> {
    Logger.log(`Aviso simulado: ${evento}`);
  }
}
