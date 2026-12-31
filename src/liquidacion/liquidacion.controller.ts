import { Body, Controller, HttpCode, Post, Put } from '@nestjs/common';
import { LiquidacionService } from './liquidacion.service';
import { LiquidacionDto } from './dto/liquidacion.dto';

@Controller('liquidacion')
export class LiquidacionController {
  constructor(private readonly liquidacionService: LiquidacionService) {}

  @Put('premios')
  liquidarPremios(@Body() datos: LiquidacionDto) {
    return this.liquidacionService.liquidarPremios(datos);
  }

  @Post('embargos')
  @HttpCode(200)
  procesarEmbargos(@Body() datos: LiquidacionDto) {
    return this.liquidacionService.procesarEmbargos(datos);
  }
}
