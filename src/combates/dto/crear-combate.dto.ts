import { ArrayNotEmpty, IsArray, IsNotEmpty, IsString } from 'class-validator';
import { EstadoCombate } from '../../common/enums/arena.enums';

/** API 31: entrada para crear una sala 1v1. */
export class CrearCombateDto {
  @IsString() @IsNotEmpty() jugador_p1_id!: string;
  @IsString() @IsNotEmpty() jugador_p2_id!: string;
  @IsArray() @ArrayNotEmpty() @IsString({ each: true }) robots_p1!: string[];
  @IsArray() @ArrayNotEmpty() @IsString({ each: true }) robots_p2!: string[];
}

/** API 31: respuesta. */
export class CombateCreadoDto {
  combate_id!: string;
  estado!: EstadoCombate;
}
