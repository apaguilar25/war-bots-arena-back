import { Global, Module, Provider } from '@nestjs/common';
import { MotorCombate } from '../contratos/motor-combate';
import { MotorCombateReal } from '../motor/motor-combate.service';
import { ClienteM2, ClienteM3, NotificadorWebhooks } from '../contratos/clientes';
import {
  CombatesRepository,
  EventosRepository,
  LiquidacionesRepository,
  SuscripcionesRepository,
} from '../contratos/repositorios';
import {
  ClienteM2Simulado,
  ClienteM3Simulado,
  NotificadorSimulado,
} from './clientes-simulados';
import {
  CombatesEnMemoria,
  EventosEnMemoria,
  LiquidacionesEnMemoria,
  SuscripcionesEnMemoria,
} from './repositorios-en-memoria';

/**
 * Une cada contrato con su implementacion. B solo cambia useClass
 * cuando tenga la version real.
 */
const proveedores: Provider[] = [
  { provide: MotorCombate, useClass: MotorCombateReal },
  { provide: ClienteM2, useClass: ClienteM2Simulado },
  { provide: ClienteM3, useClass: ClienteM3Simulado },
  { provide: NotificadorWebhooks, useClass: NotificadorSimulado },
  { provide: CombatesRepository, useClass: CombatesEnMemoria },
  { provide: EventosRepository, useClass: EventosEnMemoria },
  { provide: LiquidacionesRepository, useClass: LiquidacionesEnMemoria },
  { provide: SuscripcionesRepository, useClass: SuscripcionesEnMemoria },
];

@Global()
@Module({
  providers: proveedores,
  exports: [
    MotorCombate,
    ClienteM2,
    ClienteM3,
    NotificadorWebhooks,
    CombatesRepository,
    EventosRepository,
    LiquidacionesRepository,
    SuscripcionesRepository,
  ],
})
export class ProveedoresModule {}
