import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CombatesService } from './combates.service';
import { CrearCombateDto } from './dto/crear-combate.dto';
import { EjecutarAsaltoDto } from './dto/ejecutar-asalto.dto';
import { FinalizarCombateDto } from './dto/finalizar-combate.dto';
import { HistorialQueryDto } from './dto/historial.dto';

@Controller('combates')
export class CombatesController {
  constructor(private readonly combatesService: CombatesService) {}

  @Post('crear')
  crear(@Body() datos: CrearCombateDto) {
    return this.combatesService.crear(datos);
  }

  @Post('ejecutar-asalto')
  @HttpCode(200)
  ejecutarAsalto(@Body() datos: EjecutarAsaltoDto) {
    return this.combatesService.ejecutarAsalto(datos);
  }

  @Get('historial')
  consultarHistorial(@Query() filtro: HistorialQueryDto) {
    return this.combatesService.consultarHistorial(filtro);
  }

  @Get(':id/estado')
  consultarEstado(@Param('id') combateId: string) {
    return this.combatesService.consultarEstado(combateId);
  }

  @Post(':id/finalizar')
  @HttpCode(200)
  finalizar(@Param('id') combateId: string, @Body() datos: FinalizarCombateDto) {
    return this.combatesService.finalizar(combateId, datos);
  }
}
