import { Controller, Get, Query } from '@nestjs/common';
import { RankingService } from './ranking.service';
import { RankingQueryDto } from './dto/ranking.dto';

@Controller('ranking')
export class RankingController {
  constructor(private readonly rankingService: RankingService) {}

  @Get('global')
  consultarGlobal(@Query() filtro: RankingQueryDto) {
    return this.rankingService.consultarGlobal(filtro);
  }
}
