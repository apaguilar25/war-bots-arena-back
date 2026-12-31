import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsUrl } from 'class-validator';
import {
  EstadoSuscripcion,
  EventoWebhook,
  ModuloSuscriptor,
} from '../../common/enums/arena.enums';

/** API 40: entrada. */
export class SuscribirDto {
  @ApiProperty({ enum: ModuloSuscriptor })
  @IsEnum(ModuloSuscriptor) modulo_suscriptor!: ModuloSuscriptor;
  @ApiProperty({ type: String })
  @IsUrl({ require_tld: false }) callback_url!: string;
  @ApiProperty({ enum: EventoWebhook, isArray: true })
  @IsArray() @ArrayNotEmpty() @IsEnum(EventoWebhook, { each: true })
  eventos!: EventoWebhook[];
}

/** API 40: respuesta. */
export class SuscripcionCreadaDto {
  @ApiProperty({ type: String })
  suscripcion_id!: string;
  @ApiProperty({ enum: EstadoSuscripcion })
  estado!: EstadoSuscripcion;
}
