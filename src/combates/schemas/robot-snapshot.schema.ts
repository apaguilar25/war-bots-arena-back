import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { TipoPieza } from '../../common/enums/arena.enums';

/** Copia de una pieza tal como la entrega M3. */
@Schema({ _id: false })
export class PiezaSnapshot {
  @Prop({ required: true }) pieza_instancia_id!: string;
  @Prop() sku?: string;
  @Prop({ required: true }) nombre_item!: string;
  @Prop({ required: true, type: String, enum: Object.values(TipoPieza) })
  tipo!: TipoPieza;
  @Prop({ default: 0 }) fuerza_bono!: number;
  @Prop({ default: 0 }) defensa_bono!: number;
  @Prop({ required: true }) precio_lista!: number;
  @Prop() imagen_url?: string;
  @Prop({ required: true }) hp_actual!: number;
  @Prop({ required: true }) hp_max!: number;
}
export const PiezaSnapshotSchema = SchemaFactory.createForClass(PiezaSnapshot);

/** Copia de un robot al crear el combate. El desgaste se guarda aqui. */
@Schema({ _id: false })
export class RobotSnapshot {
  @Prop({ required: true }) robot_id!: string;
  @Prop({ required: true }) nombre_robot!: string;
  @Prop({ required: true }) hp_actual!: number;
  @Prop({ default: true }) listo_combate!: boolean;
  @Prop({ required: true }) fuerza_total!: number;
  @Prop({ required: true }) defensa_total!: number;
  @Prop({ required: true, type: PiezaSnapshotSchema }) chasis!: PiezaSnapshot;
  @Prop({ type: [PiezaSnapshotSchema], default: [] }) armas!: PiezaSnapshot[];
  @Prop({ type: PiezaSnapshotSchema }) escudo?: PiezaSnapshot;
}
export const RobotSnapshotSchema = SchemaFactory.createForClass(RobotSnapshot);
