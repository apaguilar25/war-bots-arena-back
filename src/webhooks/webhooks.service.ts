import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { SuscripcionesRepository } from '../contratos/repositorios';
import { EstadoSuscripcion } from '../common/enums/arena.enums';
import { SuscribirDto, SuscripcionCreadaDto } from './dto/suscribir.dto';

/** Caso de uso de la API 40. */
@Injectable()
export class WebhooksService {
  constructor(private readonly suscripciones: SuscripcionesRepository) {}

  /** @param datos modulo, url y eventos. */
  async suscribir(datos: SuscribirDto): Promise<SuscripcionCreadaDto> {
    const suscripcion = await this.suscripciones.crear({
      ...datos,
      suscripcion_id: `sub_${randomUUID()}`,
      estado: EstadoSuscripcion.ACTIVA,
      creado_en: new Date(),
    });
    return { suscripcion_id: suscripcion.suscripcion_id, estado: suscripcion.estado };
  }
}
