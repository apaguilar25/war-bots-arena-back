import { ApiOkResponse, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { Body, Controller, HttpCode, Post, Put, UseGuards } from '@nestjs/common';
import { LiquidacionService } from './liquidacion.service';
import { LiquidacionDto, PremiosDto, EmbargoDto } from './dto/liquidacion.dto';

@ApiTags('Liquidacion')
@ApiSecurity('x-api-key')
@UseGuards(ApiKeyGuard)
@Controller('liquidacion')
export class LiquidacionController {
  constructor(private readonly liquidacionService: LiquidacionService) {}

  @Put('premios')
  @ApiOperation({ summary: 'API 35: liquidar premios' })
  @ApiOkResponse({ type: PremiosDto })
  liquidarPremios(@Body() datos: LiquidacionDto) {
    return this.liquidacionService.liquidarPremios(datos);
  }

  @Post('embargos')
  @ApiOperation({ summary: 'API 36: procesar embargos' })
  @ApiOkResponse({ type: EmbargoDto })
  @HttpCode(200)
  procesarEmbargos(@Body() datos: LiquidacionDto) {
    return this.liquidacionService.procesarEmbargos(datos);
  }
}
