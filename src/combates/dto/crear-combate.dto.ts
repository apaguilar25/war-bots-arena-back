import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsString } from 'class-validator';
import { EstadoCombate } from '../../common/enums/arena.enums';

/** API 31: entrada para crear una sala 1v1. */
export class CrearCombateDto {
  @ApiProperty({ type: String })
  @IsString() @IsNotEmpty() jugador_p1_id!: string;
  @ApiProperty({ type: String })
  @IsString() @IsNotEmpty() jugador_p2_id!: string;
  @ApiProperty({ type: String, isArray: true })
  @IsArray() @ArrayNotEmpty() @IsString({ each: true }) robots_p1!: string[];
  @ApiProperty({ type: String, isArray: true })
  @IsArray() @ArrayNotEmpty() @IsString({ each: true }) robots_p2!: string[];
}

/** API 31: respuesta. */
export class CombateCreadoDto {
  @ApiProperty({ type: String })
  combate_id!: string;
  @ApiProperty({ enum: EstadoCombate })
  estado!: EstadoCombate;
}
