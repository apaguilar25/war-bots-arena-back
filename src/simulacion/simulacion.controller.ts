import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { SimulacionService } from './simulacion.service';
import { SimulacionDto, ResultadoSimulacionDto } from './dto/simulacion.dto';

@ApiTags('Simulacion')
@Controller('simulacion')
export class SimulacionController {
  constructor(private readonly simulacionService: SimulacionService) {}

  @Post('rapida')
  @ApiOperation({ summary: 'API 39: simulacion rapida' })
  @ApiOkResponse({ type: ResultadoSimulacionDto })
  @HttpCode(200)
  simular(@Body() datos: SimulacionDto) {
    return this.simulacionService.simular(datos);
  }
}
