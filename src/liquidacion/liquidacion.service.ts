import { Injectable } from '@nestjs/common';
import { TipoPieza } from '../common/enums/arena.enums';
import { EmbargoDto, LiquidacionDto, PremiosDto } from './dto/liquidacion.dto';

/** Logica de las APIs 35 y 36. Por ahora devuelve datos falsos. */
@Injectable()
export class LiquidacionService {
  /** API 35. @param _datos combate finalizado. */
  async liquidarPremios(_datos: LiquidacionDto): Promise<PremiosDto> {
    return { premios_acreditados: true };
  }

  /** API 36. @param _datos combate finalizado. */
  async procesarEmbargos(_datos: LiquidacionDto): Promise<EmbargoDto> {
    return {
      embargo_ejecutado: true,
      enviadas_a_m2: [{ pieza_instancia_id: 'item_042', tipo: TipoPieza.ARMA, hp_restante: 18 }],
    };
  }
}
