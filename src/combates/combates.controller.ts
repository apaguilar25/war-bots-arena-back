import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EstadoCombateDto } from './dto/estado-combate.dto';
import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CombatesService } from './combates.service';
import { CrearCombateDto, CombateCreadoDto } from './dto/crear-combate.dto';
import { EjecutarAsaltoDto, ResultadoAsaltoDto } from './dto/ejecutar-asalto.dto';
import { FinalizarCombateDto, CombateFinalizadoDto } from './dto/finalizar-combate.dto';
import { HistorialQueryDto, HistorialDto } from './dto/historial.dto';

@ApiTags('Combates')
@Controller('combates')
export class CombatesController {
  constructor(private readonly combatesService: CombatesService) {}

  @Post('crear')
  @ApiOperation({ summary: 'API 31: crear sala 1v1' })
  @ApiCreatedResponse({ type: CombateCreadoDto })
  crear(@Body() datos: CrearCombateDto) {
    return this.combatesService.crear(datos);
  }

  @Post('ejecutar-asalto')
  @ApiOperation({ summary: 'API 32: ejecutar asalto' })
  @ApiOkResponse({ type: ResultadoAsaltoDto })
  @HttpCode(200)
  ejecutarAsalto(@Body() datos: EjecutarAsaltoDto) {
    return this.combatesService.ejecutarAsalto(datos);
  }

  @Get('historial')
  @ApiOperation({ summary: 'API 38: historial de combates' })
  @ApiOkResponse({ type: HistorialDto })
  consultarHistorial(@Query() filtro: HistorialQueryDto) {
    return this.combatesService.consultarHistorial(filtro);
  }

  @Get(':id/estado')
  @ApiOperation({ summary: 'API 33: estado del duelo' })
  @ApiOkResponse({ type: EstadoCombateDto })
  consultarEstado(@Param('id') combateId: string) {
    return this.combatesService.consultarEstado(combateId);
  }

  @Post(':id/finalizar')
  @ApiOperation({ summary: 'API 34: finalizar combate' })
  @ApiOkResponse({ type: CombateFinalizadoDto })
  @HttpCode(200)
  finalizar(@Param('id') combateId: string, @Body() datos: FinalizarCombateDto) {
    return this.combatesService.finalizar(combateId, datos);
  }
}
