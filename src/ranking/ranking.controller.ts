import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Controller, Get, Query } from '@nestjs/common';
import { RankingService } from './ranking.service';
import { RankingQueryDto, RankingDto } from './dto/ranking.dto';

@ApiTags('Ranking')
@Controller('ranking')
export class RankingController {
  constructor(private readonly rankingService: RankingService) {}

  @Get('global')
  @ApiOperation({ summary: 'API 37: ranking global' })
  @ApiOkResponse({ type: RankingDto })
  consultarGlobal(@Query() filtro: RankingQueryDto) {
    return this.rankingService.consultarGlobal(filtro);
  }
}
