import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

/** API 32: entrada. asalto_num no tiene maximo por los desempates. */
export class EjecutarAsaltoDto {
  @ApiProperty({ type: String })
  @IsString() @IsNotEmpty() combate_id!: string;
  @ApiProperty({ type: Number })
  @IsInt() @Min(1) asalto_num!: number;
  @ApiPropertyOptional({ type: String })
  @IsOptional() @IsString() robot_p1_id?: string;
  @ApiPropertyOptional({ type: String })
  @IsOptional() @IsString() robot_p2_id?: string;
}

/** API 32: respuesta. */
export class ResultadoAsaltoDto {
  @ApiProperty({ type: Number })
  dano_p1!: number;
  @ApiProperty({ type: Number })
  dano_p2!: number;
  @ApiProperty({ type: Number })
  hp_restante_p1!: number;
  @ApiProperty({ type: Number })
  hp_restante_p2!: number;
  @ApiProperty({ type: String })
  log!: string;
}
