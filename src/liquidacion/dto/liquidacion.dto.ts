import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { TipoPieza } from '../../common/enums/arena.enums';

/** APIs 35 y 36: entrada. */
export class LiquidacionDto {
  @ApiProperty({ type: String })
  @IsString() @IsNotEmpty() combate_id!: string;
}

/** API 35: respuesta. */
export class PremiosDto {
  @ApiProperty({ type: Boolean })
  premios_acreditados!: boolean;
}

/** Pieza enviada a la Chatarreria. */
export class PiezaEnviadaDto {
  @ApiProperty({ type: String })
  pieza_instancia_id!: string;
  @ApiProperty({ enum: TipoPieza })
  tipo!: TipoPieza;
  @ApiProperty({ type: Number })
  hp_restante!: number;
}

/** API 36: respuesta. */
export class EmbargoDto {
  @ApiProperty({ type: Boolean })
  embargo_ejecutado!: boolean;
  @ApiProperty({ type: () => PiezaEnviadaDto, isArray: true })
  enviadas_a_m2!: PiezaEnviadaDto[];
}
