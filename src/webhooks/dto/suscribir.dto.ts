import { ArrayNotEmpty, IsArray, IsEnum, IsUrl } from 'class-validator';
import {
  EstadoSuscripcion,
  EventoWebhook,
  ModuloSuscriptor,
} from '../../common/enums/arena.enums';

/** API 40: entrada. */
export class SuscribirDto {
  @IsEnum(ModuloSuscriptor) modulo_suscriptor!: ModuloSuscriptor;
  @IsUrl({ require_tld: false }) callback_url!: string;
  @IsArray() @ArrayNotEmpty() @IsEnum(EventoWebhook, { each: true })
  eventos!: EventoWebhook[];
}

/** API 40: respuesta. */
export class SuscripcionCreadaDto {
  suscripcion_id!: string;
  estado!: EstadoSuscripcion;
}
