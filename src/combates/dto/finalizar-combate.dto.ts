import { IsOptional, IsString } from 'class-validator';
import { MotivoCierre } from '../../common/enums/arena.enums';

/** API 34: entrada opcional. Debe coincidir con el :id de la ruta. */
export class FinalizarCombateDto {
  @IsOptional() @IsString() combate_id?: string;
}

/** API 34: respuesta. */
export class CombateFinalizadoDto {
  ganador_id!: string;
  perdedor_id!: string;
  motivo!: MotivoCierre;
}
