import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { MotivoCierre } from '../../common/enums/arena.enums';

/** API 34: entrada opcional. Debe coincidir con el :id de la ruta. */
export class FinalizarCombateDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional() @IsString() combate_id?: string;
}

/** API 34: respuesta. */
export class CombateFinalizadoDto {
  @ApiProperty({ type: String })
  ganador_id!: string;
  @ApiProperty({ type: String })
  perdedor_id!: string;
  @ApiProperty({ enum: MotivoCierre })
  motivo!: MotivoCierre;
}
