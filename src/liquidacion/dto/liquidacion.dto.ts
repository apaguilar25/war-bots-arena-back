import { IsNotEmpty, IsString } from 'class-validator';
import { TipoPieza } from '../../common/enums/arena.enums';

/** APIs 35 y 36: entrada. */
export class LiquidacionDto {
  @IsString() @IsNotEmpty() combate_id!: string;
}

/** API 35: respuesta. */
export class PremiosDto {
  premios_acreditados!: boolean;
}

/** Pieza enviada a la Chatarreria. */
export class PiezaEnviadaDto {
  pieza_instancia_id!: string;
  tipo!: TipoPieza;
  hp_restante!: number;
}

/** API 36: respuesta. */
export class EmbargoDto {
  embargo_ejecutado!: boolean;
  enviadas_a_m2!: PiezaEnviadaDto[];
}
