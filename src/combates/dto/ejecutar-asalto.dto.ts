import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

/** API 32: entrada. asalto_num no tiene maximo por los desempates. */
export class EjecutarAsaltoDto {
  @IsString() @IsNotEmpty() combate_id!: string;
  @IsInt() @Min(1) asalto_num!: number;
  @IsOptional() @IsString() robot_p1_id?: string;
  @IsOptional() @IsString() robot_p2_id?: string;
}

/** API 32: respuesta. */
export class ResultadoAsaltoDto {
  dano_p1!: number;
  dano_p2!: number;
  hp_restante_p1!: number;
  hp_restante_p2!: number;
  log!: string;
}
