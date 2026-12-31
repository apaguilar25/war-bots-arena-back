import { Injectable } from '@nestjs/common';
import { ClienteM3 } from '../contratos/clientes';
import { CombatesRepository } from '../contratos/repositorios';
import { EstadoCombate } from '../common/enums/arena.enums';
import { RankingDto, RankingQueryDto } from './dto/ranking.dto';

interface Marca {
  victorias: number;
  derrotas: number;
}

/** Caso de uso de la API 37. El ranking se calcula de los combates finalizados. */
@Injectable()
export class RankingService {
  constructor(
    private readonly combates: CombatesRepository,
    private readonly clienteM3: ClienteM3,
  ) {}

  /** @param filtro limite opcional de resultados. */
  async consultarGlobal({ limite }: RankingQueryDto): Promise<RankingDto> {
    const todos = await this.combates.listar();

    // 1. Contar victorias y derrotas por jugador.
    const marcas = todos
      .filter((combate) => combate.estado === EstadoCombate.FINALIZADO)
      .reduce(
        (acum, current, index, array) => {
          const ganador = current.ganador_id as string;
          const perdedor = current.perdedor_id as string;
          const g = acum[ganador] ?? { victorias: 0, derrotas: 0 };
          const p = acum[perdedor] ?? { victorias: 0, derrotas: 0 };
          return {
            ...acum,
            [ganador]: { ...g, victorias: g.victorias + 1 },
            [perdedor]: { ...p, derrotas: p.derrotas + 1 },
          };
        },
        {} as Record<string, Marca>,
      );

    // 2. Ordenar con reduce: cada piloto se inserta en su lugar.
    const ordenados = Object.keys(marcas)
      .map((jugador_id) => ({
        jugador_id,
        ...marcas[jugador_id],
        ratio_efectividad:
          marcas[jugador_id].victorias /
          (marcas[jugador_id].victorias + marcas[jugador_id].derrotas),
      }))
      .reduce(
        (acum, current, index, array) => {
          const vaAntes = (otro: typeof current) =>
            otro.victorias > current.victorias ||
            (otro.victorias === current.victorias &&
              otro.ratio_efectividad >= current.ratio_efectividad);
          return [
            ...acum.filter((otro) => vaAntes(otro)),
            current,
            ...acum.filter((otro) => !vaAntes(otro)),
          ];
        },
        [] as (Marca & { jugador_id: string; ratio_efectividad: number })[],
      );

    // 3. Numerar, aplicar el limite y pedir los alias en paralelo.
    const numerados = ordenados
      .reduce(
        (acum, current, index, array) => [...acum, { ...current, posicion: index + 1 }],
        [] as ((typeof ordenados)[number] & { posicion: number })[],
      )
      .filter((piloto) => !limite || piloto.posicion <= limite);

    return {
      ranking: await Promise.all(
        numerados.map(async (piloto) => ({
          ...piloto,
          alias: await this.clienteM3.obtenerAlias(piloto.jugador_id),
        })),
      ),
    };
  }
}
