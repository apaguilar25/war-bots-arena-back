import { Module } from '@nestjs/common';
import { CombatesController } from './combates.controller';
import { CombatesService } from './combates.service';

@Module({
  controllers: [CombatesController],
  providers: [CombatesService],
})
export class CombatesModule {}
