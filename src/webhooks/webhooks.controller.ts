import { ApiCreatedResponse, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { WebhooksService } from './webhooks.service';
import { SuscribirDto, SuscripcionCreadaDto } from './dto/suscribir.dto';

@ApiTags('Webhooks')
@ApiSecurity('x-api-key')
@UseGuards(ApiKeyGuard)
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('suscribir')
  @ApiOperation({ summary: 'API 40: suscribir webhook' })
  @ApiCreatedResponse({ type: SuscripcionCreadaDto })
  suscribir(@Body() datos: SuscribirDto) {
    return this.webhooksService.suscribir(datos);
  }
}
