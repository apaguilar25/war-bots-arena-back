import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CombatesModule } from './combates/combates.module';
import { LiquidacionModule } from './liquidacion/liquidacion.module';
import { RankingModule } from './ranking/ranking.module';
import { SimulacionModule } from './simulacion/simulacion.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { ProveedoresModule } from './simulados/proveedores.module';

/** Modulo raiz: une los modulos de la Arena. */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // lee el archivo .env
    ProveedoresModule,
    CombatesModule,
    LiquidacionModule,
    RankingModule,
    SimulacionModule,
    WebhooksModule,
  ],
})
export class AppModule {}
