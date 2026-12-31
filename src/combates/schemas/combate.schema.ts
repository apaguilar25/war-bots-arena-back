import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { EstadoCombate, MotivoCierre } from '../../common/enums/arena.enums';
import { RobotSnapshot, RobotSnapshotSchema } from './robot-snapshot.schema';

/** Victorias de asalto de cada jugador. */
@Schema({ _id: false })
export class Marcador {
  @Prop({ default: 0 }) p1!: number;
  @Prop({ default: 0 }) p2!: number;
}
export const MarcadorSchema = SchemaFactory.createForClass(Marcador);

export type CombateDocument = HydratedDocument<Combate>;

/** Coleccion combates. */
@Schema({ collection: 'combates' })
export class Combate {
  @Prop({ required: true, unique: true }) combate_id!: string;
  @Prop({ required: true }) jugador_p1_id!: string;
  @Prop({ required: true }) jugador_p2_id!: string;
  @Prop({ type: [RobotSnapshotSchema], required: true }) robots_p1!: RobotSnapshot[];
  @Prop({ type: [RobotSnapshotSchema], required: true }) robots_p2!: RobotSnapshot[];
  @Prop({
    type: String,
    enum: Object.values(EstadoCombate),
    default: EstadoCombate.EN_PROGRESO,
  })
  estado!: EstadoCombate;
  @Prop({ default: 1 }) asalto_actual!: number;
  @Prop({ type: MarcadorSchema, default: () => ({ p1: 0, p2: 0 }) })
  marcador!: Marcador;
  @Prop() ganador_id?: string;
  @Prop() perdedor_id?: string;
  @Prop({ type: String, enum: Object.values(MotivoCierre) })
  motivo?: MotivoCierre;
  @Prop({ default: Date.now }) iniciado_en!: Date;
  @Prop() finalizado_en?: Date;
}
export const CombateSchema = SchemaFactory.createForClass(Combate);

// Indices para el historial por jugador.
CombateSchema.index({ jugador_p1_id: 1, iniciado_en: 1 });
CombateSchema.index({ jugador_p2_id: 1, iniciado_en: 1 });
