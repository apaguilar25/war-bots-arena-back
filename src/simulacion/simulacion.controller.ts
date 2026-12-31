import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { SimulacionService } from './simulacion.service';
import { SimulacionDto } from './dto/simulacion.dto';

@Controller('simulacion')
export class SimulacionController {
  constructor(private readonly simulacionService: SimulacionService) {}

  @Post('rapida')
  @HttpCode(200)
  simular(@Body() datos: SimulacionDto) {
    return this.simulacionService.simular(datos);
  }
}
