import { Injectable } from '@nestjs/common';
import { EstadoSuscripcion } from '../common/enums/arena.enums';
import { SuscribirDto, SuscripcionCreadaDto } from './dto/suscribir.dto';

/** Logica de la API 40. Por ahora devuelve datos falsos. */
@Injectable()
export class WebhooksService {
  /** API 40. @param _datos modulo, url y eventos. */
  async suscribir(_datos: SuscribirDto): Promise<SuscripcionCreadaDto> {
    return { suscripcion_id: 'sub_001', estado: EstadoSuscripcion.ACTIVA };
  }
}
