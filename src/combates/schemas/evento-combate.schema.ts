import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { TipoAccion } from '../../common/enums/arena.enums';

export type EventoCombateDocument = HydratedDocument<EventoCombate>;

/**
 * Coleccion eventos_combate. Se guarda un evento por cada ataque,
 * porque cada ataque tiene su propio RNG.
 * dano_p1 y dano_p2: dano neto RECIBIDO por cada jugador.
 * dano_bruto_p1 y dano_bruto_p2: dano bruto HECHO por cada jugador (desempate).
 */
@Schema({ collection: 'eventos_combate' })
export class EventoCombate {
  @Prop({ required: true }) combate_id!: string;
  @Prop({ required: true }) asalto_num!: number;
  @Prop({ type: String, enum: Object.values(TipoAccion) })
  tipo_accion?: TipoAccion;
  @Prop({ default: 0 }) dano_p1!: number;
  @Prop({ default: 0 }) dano_p2!: number;
  @Prop({ default: 0 }) dano_bruto_p1!: number;
  @Prop({ default: 0 }) dano_bruto_p2!: number;
  @Prop() hp_restante_p1?: number;
  @Prop() hp_restante_p2?: number;
  @Prop({ min: 0.5, max: 1.2 }) rng_golpe?: number;
  @Prop({ min: 0.3, max: 1.0 }) rng_defensa?: number;
  @Prop({ default: Date.now }) creado_en!: Date;
}
export const EventoCombateSchema = SchemaFactory.createForClass(EventoCombate);

EventoCombateSchema.index({ combate_id: 1, asalto_num: 1, creado_en: 1 });
