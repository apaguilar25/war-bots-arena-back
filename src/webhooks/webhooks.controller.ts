import { Body, Controller, Post } from '@nestjs/common';
import { WebhooksService } from './webhooks.service';
import { SuscribirDto } from './dto/suscribir.dto';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('suscribir')
  suscribir(@Body() datos: SuscribirDto) {
    return this.webhooksService.suscribir(datos);
  }
}
