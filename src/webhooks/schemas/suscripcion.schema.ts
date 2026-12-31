import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import {
  EstadoSuscripcion,
  EventoWebhook,
  ModuloSuscriptor,
} from '../../common/enums/arena.enums';

export type SuscripcionDocument = HydratedDocument<Suscripcion>;

/** Coleccion suscripciones. */
@Schema({ collection: 'suscripciones' })
export class Suscripcion {
  @Prop({ required: true, unique: true }) suscripcion_id!: string;
  @Prop({ required: true, type: String, enum: Object.values(ModuloSuscriptor) })
  modulo_suscriptor!: ModuloSuscriptor;
  @Prop({ required: true }) callback_url!: string;
  @Prop({ required: true, type: [String], enum: Object.values(EventoWebhook) })
  eventos!: EventoWebhook[];
  @Prop({
    type: String,
    enum: Object.values(EstadoSuscripcion),
    default: EstadoSuscripcion.ACTIVA,
  })
  estado!: EstadoSuscripcion;
  @Prop({ default: Date.now }) creado_en!: Date;
}
export const SuscripcionSchema = SchemaFactory.createForClass(Suscripcion);

SuscripcionSchema.index({ modulo_suscriptor: 1, callback_url: 1 });
