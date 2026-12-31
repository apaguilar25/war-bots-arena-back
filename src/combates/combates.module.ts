import { Module } from '@nestjs/common';
import { CombatesController } from './combates.controller';
import { CombatesService } from './combates.service';
import { FinalizacionService } from './finalizacion.service';
import { LiquidacionModule } from '../liquidacion/liquidacion.module';

@Module({
  imports: [LiquidacionModule],
  controllers: [CombatesController],
  providers: [CombatesService, FinalizacionService],
})
export class CombatesModule {}
