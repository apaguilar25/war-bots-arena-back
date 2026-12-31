import { Injectable } from '@nestjs/common';
import { RankingDto, RankingQueryDto } from './dto/ranking.dto';

/** Logica de la API 37. Por ahora devuelve datos falsos. */
@Injectable()
export class RankingService {
  /** API 37. @param _filtro limite opcional. */
  async consultarGlobal(_filtro: RankingQueryDto): Promise<RankingDto> {
    return {
      ranking: [
        {
          posicion: 1,
          jugador_id: 'jug_101',
          alias: 'piloto_azul',
          victorias: 12,
          derrotas: 3,
          ratio_efectividad: 0.8,
        },
      ],
    };
  }
}
