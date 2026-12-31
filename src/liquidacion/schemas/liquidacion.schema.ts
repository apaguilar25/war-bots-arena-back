import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { EstadoLiquidacion } from '../../common/enums/arena.enums';

export type LiquidacionDocument = HydratedDocument<Liquidacion>;

/** Coleccion liquidaciones. combate_id es unico para no pagar dos veces. */
@Schema({
  collection: 'liquidaciones',
  timestamps: { createdAt: 'creado_en', updatedAt: 'actualizado_en' },
})
export class Liquidacion {
  @Prop({ required: true, unique: true }) combate_id!: string;
  @Prop({ required: true }) ganador_id!: string;
  @Prop({ required: true }) perdedor_id!: string;
  @Prop({ default: 300 }) premio_ganador!: number;
  @Prop({ default: 100 }) premio_participante!: number;
  @Prop({
    type: String,
    enum: Object.values(EstadoLiquidacion),
    default: EstadoLiquidacion.PENDIENTE,
  })
  estado!: EstadoLiquidacion;
}
export const LiquidacionSchema = SchemaFactory.createForClass(Liquidacion);
