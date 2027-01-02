import { Injectable } from '@nestjs/common';
import {
  Ataque,
  Azar,
  DecisionCombate,
  EmbargoRobot,
  EntradaAsalto,
  EntradaGanador,
  Lado,
  MotorCombate,
  ResultadoAsalto,
} from '../contratos/motor-combate';
import { PiezaSnapshot, RobotSnapshot } from '../combates/schemas/robot-snapshot.schema';
import { Marcador } from '../combates/schemas/combate.schema';
import { ResultadoSimulacionDto, StatsRobotDto } from '../simulacion/dto/simulacion.dto';
import { MotivoCierre, TipoPieza } from '../common/enums/arena.enums';

const RNG_GOLPE_MIN = 0.5;
const RNG_GOLPE_RANGO = 0.7;
const RNG_DEFENSA_MIN = 0.3;
const RNG_DEFENSA_RANGO = 0.7;
const DANO_NETO_MINIMO = 5;
const FACTOR_DESGASTE_ESCUDO = 0.5;
const FACTOR_DESGASTE_ARMA = 0.2;
const LIMITE_ASALTOS_SIMULACION = 50;

/** Resumen de daños acumulados por ataque para desempates. */
interface ResumenDano {
  dano_p1: number;
  dano_p2: number;
  dano_bruto_p1: number;
  dano_bruto_p2: number;
}

/** Resultado interno de una partida simulada. */
interface ResultadoPartidaSimulada {
  ganador: Lado;
  asaltos: number;
}

/** Acumulador de estadísticas para la simulación rápida. */
interface AcumuladorSimulacion {
  victoriasA: number;
  victoriasB: number;
  totalAsaltos: number;
}

/**
 * Redondea un número a dos decimales evitando residuos de punto flotante.
 * @param valor Número a redondear.
 * @returns Número redondeado a 2 decimales.
 */
function redondear2(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/**
 * Redondea un número a cuatro decimales para proporciones y RNG.
 * @param valor Número a redondear.
 * @returns Número redondeado a 4 decimales.
 */
function redondear4(valor: number): number {
  return Math.round(valor * 10000) / 10000;
}

/**
 * Determina si un HP está estrictamente por debajo del 25 % de su máximo.
 * Exactamente 25 % devuelve false.
 * @param hpActual Vida actual.
 * @param hpMax Vida máxima.
 * @returns true si HP < 25 %, false en caso contrario.
 */
function estaBajoUmbralEmbargo(hpActual: number, hpMax: number): boolean {
  if (hpMax <= 0) {
    return true;
  }
  return hpActual * 4 < hpMax;
}

/**
 * Verifica si una pieza sigue operativa (HP >= 25 %).
 * @param pieza Instantánea de la pieza a evaluar.
 * @returns true si la pieza no está bajo el umbral de embargo.
 */
function esPiezaOperativa(pieza: PiezaSnapshot): boolean {
  return !estaBajoUmbralEmbargo(pieza.hp_actual, pieza.hp_max);
}

/**
 * Verifica si un robot sigue operativo para combatir.
 * @param robot Instantánea del robot a evaluar.
 * @returns true si está listo para combate y su chasis conserva al menos 25 % de HP.
 */
function esRobotOperativo(robot: RobotSnapshot): boolean {
  return robot.listo_combate && esPiezaOperativa(robot.chasis);
}

/**
 * Calcula la fuerza total vigente del robot (chasis + armas operativas).
 * @param robot Instantánea del robot.
 * @returns Fuerza total activa.
 */
function calcularFuerzaActiva(robot: RobotSnapshot): number {
  const bonoArmas = robot.armas
    .filter((arma) => esPiezaOperativa(arma))
    .reduce(
      (acumulado, arma, _indice, _lista) => acumulado + arma.fuerza_bono,
      0,
    );
  return robot.chasis.fuerza_bono + bonoArmas;
}

/**
 * Calcula la defensa total vigente del robot (chasis + escudo operativo si existe).
 * @param robot Instantánea del robot.
 * @returns Defensa total activa.
 */
function calcularDefensaActiva(robot: RobotSnapshot): number {
  const bonoEscudo =
    robot.escudo && esPiezaOperativa(robot.escudo) ? robot.escudo.defensa_bono : 0;
  return robot.chasis.defensa_bono + bonoEscudo;
}

/**
 * Calcula el porcentaje global de HP restante de la alineación de un jugador.
 * @param robots Lista de robots del jugador.
 * @returns Fracción entre 0 y 1 correspondiente al HP restante total.
 */
function calcularPorcentajeHpRestante(robots: RobotSnapshot[]): number {
  const totales = robots.reduce(
    (acumulado, robot, _indice, _lista) => ({
      actual: acumulado.actual + Math.max(0, robot.chasis.hp_actual),
      maximo: acumulado.maximo + Math.max(0, robot.chasis.hp_max),
    }),
    { actual: 0, maximo: 0 },
  );
  return totales.maximo > 0 ? totales.actual / totales.maximo : 0;
}

/**
 * Construye una copia de robot para la simulación rápida a partir de sus stats.
 * @param id Identificador temporal del robot simulado.
 * @param stats Estadísticas de entrada del robot.
 * @returns Snapshot compatible con el motor de combate.
 */
function crearRobotSimulado(id: string, stats: StatsRobotDto): RobotSnapshot {
  return {
    robot_id: id,
    nombre_robot: id,
    hp_actual: stats.hp_max,
    listo_combate: true,
    fuerza_total: stats.fuerza_total,
    defensa_total: stats.defensa_total,
    chasis: {
      pieza_instancia_id: `chasis_${id}`,
      nombre_item: `Chasis ${id}`,
      tipo: TipoPieza.CHASIS,
      precio_lista: 0,
      hp_actual: stats.hp_max,
      hp_max: stats.hp_max,
      fuerza_bono: stats.fuerza_total,
      defensa_bono: stats.defensa_total,
    },
    armas: [],
    escudo: undefined,
  };
}
/**
 * Crea una copia de una pieza con un nuevo valor de HP sin usar spread sobre la clase.
 * @param pieza Instantánea original de la pieza.
 * @param hpActual Nuevo HP actual.
 * @returns Nueva copia de la pieza.
 */
function clonarPieza(pieza: PiezaSnapshot, hpActual: number): PiezaSnapshot {
  return {
    pieza_instancia_id: pieza.pieza_instancia_id,
    nombre_item: pieza.nombre_item,
    tipo: pieza.tipo,
    precio_lista: pieza.precio_lista,
    hp_actual: hpActual,
    hp_max: pieza.hp_max,
    fuerza_bono: pieza.fuerza_bono,
    defensa_bono: pieza.defensa_bono,
  };
}

/**
 * Implementación real del motor de combate 1v1 de WAR-BOTS.
 * Es lógica pura: no accede a base de datos ni realiza llamadas HTTP.
 */
@Injectable()
export class MotorCombateReal extends MotorCombate {
  /**
   * Genera un valor de RNG_Golpe en el rango [0.5, 1.2].
   * @param azar Función generadora de números en [0, 1].
   * @returns Factor aleatorio de golpe.
   */
  private generarRngGolpe(azar: Azar): number {
    return redondear4(RNG_GOLPE_MIN + azar() * RNG_GOLPE_RANGO);
  }

  /**
   * Genera un valor de RNG_Defensa en el rango [0.3, 1.0].
   * @param azar Función generadora de números en [0, 1].
   * @returns Factor aleatorio de defensa.
   */
  private generarRngDefensa(azar: Azar): number {
    return redondear4(RNG_DEFENSA_MIN + azar() * RNG_DEFENSA_RANGO);
  }

  /**
   * Calcula un ataque individual de un robot contra otro sin mutar estados.
   * @param atacante Lado que ejecuta el ataque ('p1' o 'p2').
   * @param robotAtacante Robot que ataca.
   * @param robotDefensor Robot que recibe el golpe.
   * @param azar Función generadora de números aleatorios.
   * @returns Detalle numérico del ataque ejecutado.
   */
  private calcularAtaque(
    atacante: Lado,
    robotAtacante: RobotSnapshot,
    robotDefensor: RobotSnapshot,
    azar: Azar,
  ): Ataque {
    const rngGolpe = this.generarRngGolpe(azar);
    const rngDefensa = this.generarRngDefensa(azar);
    const danoBruto = redondear2(calcularFuerzaActiva(robotAtacante) * rngGolpe);
    const mitigacion = redondear2(calcularDefensaActiva(robotDefensor) * rngDefensa);
    const danoNeto = redondear2(Math.max(DANO_NETO_MINIMO, danoBruto - mitigacion));

    return {
      atacante,
      dano_bruto: danoBruto,
      dano_neto: danoNeto,
      rng_golpe: rngGolpe,
      rng_defensa: rngDefensa,
    };
  }

  /**
   * Aplica el daño recibido y el desgaste de armas/escudo devolviendo una copia nueva del robot.
   * @param robot Snapshot original del robot.
   * @param danoBrutoPropio Daño bruto causado por este robot en el asalto.
   * @param danoNetoRecibido Daño neto recibido en este asalto.
   * @returns Nueva copia del robot con HP y estadísticas activas actualizadas.
   */
  private aplicarDesgasteRobot(
    robot: RobotSnapshot,
    danoBrutoPropio: number,
    danoNetoRecibido: number,
  ): RobotSnapshot {
    const desgasteArma = Math.round(danoBrutoPropio * FACTOR_DESGASTE_ARMA);
    const desgasteEscudo = Math.round(danoNetoRecibido * FACTOR_DESGASTE_ESCUDO);

    const nuevoHpChasis = Math.max(0, redondear2(robot.chasis.hp_actual - danoNetoRecibido));
    const nuevoChasis = clonarPieza(robot.chasis, nuevoHpChasis);

    const nuevasArmas: PiezaSnapshot[] = robot.armas.map((arma) =>
      clonarPieza(
        arma,
        esPiezaOperativa(arma) ? Math.max(0, arma.hp_actual - desgasteArma) : arma.hp_actual,
      ),
    );

    const nuevoEscudo: PiezaSnapshot | undefined = robot.escudo
      ? clonarPieza(
          robot.escudo,
          esPiezaOperativa(robot.escudo)
            ? Math.max(0, robot.escudo.hp_actual - desgasteEscudo)
            : robot.escudo.hp_actual,
        )
      : undefined;

    const bonoArmasActivas = nuevasArmas
      .filter((arma) => esPiezaOperativa(arma))
      .reduce((acumulado, arma, _indice, _lista) => acumulado + arma.fuerza_bono, 0);
    const bonoEscudoActivo =
      nuevoEscudo && esPiezaOperativa(nuevoEscudo) ? nuevoEscudo.defensa_bono : 0;

    return {
      robot_id: robot.robot_id,
      nombre_robot: robot.nombre_robot,
      hp_actual: nuevoHpChasis,
      listo_combate: esPiezaOperativa(nuevoChasis),
      fuerza_total: nuevoChasis.fuerza_bono + bonoArmasActivas,
      defensa_total: nuevoChasis.defensa_bono + bonoEscudoActivo,
      chasis: nuevoChasis,
      armas: nuevasArmas,
      escudo: nuevoEscudo,
    };
  }

  /**
   * Resuelve un asalto completo: un ataque de cada robot sin modificar las entradas.
   * @param entrada Robots participantes y generador de azar.
   * @returns Copias desgastadas de ambos robots, ataques y ganador del asalto.
   */
  resolverAsalto(entrada: EntradaAsalto): ResultadoAsalto {
    const { robot_p1, robot_p2, azar } = entrada;

    const ataqueP1 = this.calcularAtaque('p1', robot_p1, robot_p2, azar);
    const ataqueP2 = this.calcularAtaque('p2', robot_p2, robot_p1, azar);

    const nuevoP1 = this.aplicarDesgasteRobot(robot_p1, ataqueP1.dano_bruto, ataqueP2.dano_neto);
    const nuevoP2 = this.aplicarDesgasteRobot(robot_p2, ataqueP2.dano_bruto, ataqueP1.dano_neto);

    const ganadorAsalto: Lado | null =
      ataqueP1.dano_neto > ataqueP2.dano_neto
        ? 'p1'
        : ataqueP2.dano_neto > ataqueP1.dano_neto
          ? 'p2'
          : null;

    return {
      robot_p1: nuevoP1,
      robot_p2: nuevoP2,
      ataques: [ataqueP1, ataqueP2],
      ganador_asalto: ganadorAsalto,
    };
  }

  /**
   * Evalúa si el combate finalizó y aplica la cadena completa de desempates.
   * @param marcador Marcador actual de asaltos ganados.
   * @param asaltoActual Número del asalto recién concluido.
   * @param robotsP1 Alineación actual del jugador 1.
   * @param robotsP2 Alineación actual del jugador 2.
   * @param resumenDanos Daños netos y brutos acumulados en el combate.
   * @param azar Generador de azar para el sorteo final en caso de empate absoluto.
   * @returns Decisión de ganador y motivo, o null si el combate continúa.
   */
  private decidirGanadorInterno(
    marcador: Marcador,
    asaltoActual: number,
    robotsP1: RobotSnapshot[],
    robotsP2: RobotSnapshot[],
    resumenDanos: ResumenDano[],
    azar: Azar,
  ): DecisionCombate | null {
    const p1Operativos = robotsP1.filter((robot) => esRobotOperativo(robot)).length;
    const p2Operativos = robotsP2.filter((robot) => esRobotOperativo(robot)).length;

    if (p1Operativos > 0 && p2Operativos === 0) {
      return { ganador: 'p1', motivo: MotivoCierre.KO };
    }
    if (p2Operativos > 0 && p1Operativos === 0) {
      return { ganador: 'p2', motivo: MotivoCierre.KO };
    }

    if (p1Operativos === 0 && p2Operativos === 0) {
      const acumulados = resumenDanos.reduce(
        (acum, item, _indice, _lista) => ({
          netoP1: acum.netoP1 + item.dano_p1,
          netoP2: acum.netoP2 + item.dano_p2,
          brutoP1: acum.brutoP1 + item.dano_bruto_p1,
          brutoP2: acum.brutoP2 + item.dano_bruto_p2,
        }),
        { netoP1: 0, netoP2: 0, brutoP1: 0, brutoP2: 0 },
      );

      if (acumulados.netoP1 !== acumulados.netoP2) {
        return {
          ganador: acumulados.netoP1 > acumulados.netoP2 ? 'p1' : 'p2',
          motivo: MotivoCierre.KO,
        };
      }
      if (acumulados.brutoP1 !== acumulados.brutoP2) {
        return {
          ganador: acumulados.brutoP1 > acumulados.brutoP2 ? 'p1' : 'p2',
          motivo: MotivoCierre.KO,
        };
      }
      return {
        ganador: azar() < 0.5 ? 'p1' : 'p2',
        motivo: MotivoCierre.KO,
      };
    }

    if (marcador.p1 >= 2 && marcador.p1 > marcador.p2) {
      return { ganador: 'p1', motivo: MotivoCierre.PUNTOS };
    }
    if (marcador.p2 >= 2 && marcador.p2 > marcador.p1) {
      return { ganador: 'p2', motivo: MotivoCierre.PUNTOS };
    }

    if (asaltoActual >= 3) {
      if (marcador.p1 !== marcador.p2) {
        return {
          ganador: marcador.p1 > marcador.p2 ? 'p1' : 'p2',
          motivo: MotivoCierre.PUNTOS,
        };
      }

      const porcentajeP1 = calcularPorcentajeHpRestante(robotsP1);
      const porcentajeP2 = calcularPorcentajeHpRestante(robotsP2);

      if (porcentajeP1 !== porcentajeP2) {
        return {
          ganador: porcentajeP1 > porcentajeP2 ? 'p1' : 'p2',
          motivo: MotivoCierre.PUNTOS,
        };
      }
    }

    return null;
  }

  /**
   * Decide si el combate terminó y quién es el ganador según el reglamento oficial.
   * @param entrada Estado actual del marcador, asalto, alineaciones, eventos y azar.
   * @returns Ganador y motivo de cierre, o null si aún no termina.
   */
  decidirGanador(entrada: EntradaGanador): DecisionCombate | null {
    const resumenDanos: ResumenDano[] = entrada.eventos.map((evento) => ({
      dano_p1: evento.dano_p1 ?? 0,
      dano_p2: evento.dano_p2 ?? 0,
      dano_bruto_p1: evento.dano_bruto_p1 ?? 0,
      dano_bruto_p2: evento.dano_bruto_p2 ?? 0,
    }));

    return this.decidirGanadorInterno(
      entrada.marcador,
      entrada.asalto_actual,
      entrada.robots_p1,
      entrada.robots_p2,
      resumenDanos,
      entrada.azar,
    );
  }

  /**
   * Lista los robots y piezas sujetas a embargo (HP estrictamente menor a 25 %).
   * Si el chasis cae bajo 25 %, se embarga el robot completo con todas sus piezas.
   * @param robots Lista de robots del combate.
   * @returns Lista de embargos aplicables.
   */
  listarEmbargos(robots: RobotSnapshot[]): EmbargoRobot[] {
    return robots
      .map((robot): EmbargoRobot => {
        const todasLasPiezas: PiezaSnapshot[] = [
          robot.chasis,
          ...robot.armas,
          ...(robot.escudo ? [robot.escudo] : []),
        ];

        if (estaBajoUmbralEmbargo(robot.chasis.hp_actual, robot.chasis.hp_max)) {
          return {
            robot_id: robot.robot_id,
            hp_restante: robot.chasis.hp_actual,
            piezas: todasLasPiezas,
          };
        }

        const accesoriosEmbargados: PiezaSnapshot[] = [
          ...robot.armas.filter((arma) => estaBajoUmbralEmbargo(arma.hp_actual, arma.hp_max)),
          ...(robot.escudo && estaBajoUmbralEmbargo(robot.escudo.hp_actual, robot.escudo.hp_max)
            ? [robot.escudo]
            : []),
        ];

        return {
          robot_id: robot.robot_id,
          hp_restante: robot.chasis.hp_actual,
          piezas: accesoriosEmbargados,
        };
      })
      .filter((embargo) => embargo.piezas.length > 0);
  }

  /**
   * Ejecuta recursivamente los asaltos de una partida simulada hasta obtener un ganador.
   * @param robotP1 Estado actual del robot A.
   * @param robotP2 Estado actual del robot B.
   * @param marcador Marcador acumulado de la partida.
   * @param asaltoActual Número del asalto a disputar.
   * @param resumenDanos Historial de daños de la partida.
   * @param azar Generador de azar.
   * @returns Ganador de la partida y total de asaltos disputados.
   */
  private simularPartidaRecursiva(
    robotP1: RobotSnapshot,
    robotP2: RobotSnapshot,
    marcador: Marcador,
    asaltoActual: number,
    resumenDanos: ResumenDano[],
    azar: Azar,
  ): ResultadoPartidaSimulada {
    const resultado = this.resolverAsalto({ robot_p1: robotP1, robot_p2: robotP2, azar });

    const nuevoMarcador: Marcador = {
      p1: marcador.p1 + (resultado.ganador_asalto === 'p1' ? 1 : 0),
      p2: marcador.p2 + (resultado.ganador_asalto === 'p2' ? 1 : 0),
    };

    const ataqueP1 = resultado.ataques.filter((ataque) => ataque.atacante === 'p1')[0];
    const ataqueP2 = resultado.ataques.filter((ataque) => ataque.atacante === 'p2')[0];

    const nuevoResumen: ResumenDano[] = [
      ...resumenDanos,
      {
        dano_p1: ataqueP1 ? ataqueP1.dano_neto : 0,
        dano_p2: ataqueP2 ? ataqueP2.dano_neto : 0,
        dano_bruto_p1: ataqueP1 ? ataqueP1.dano_bruto : 0,
        dano_bruto_p2: ataqueP2 ? ataqueP2.dano_bruto : 0,
      },
    ];

    const decision = this.decidirGanadorInterno(
      nuevoMarcador,
      asaltoActual,
      [resultado.robot_p1],
      [resultado.robot_p2],
      nuevoResumen,
      azar,
    );

    if (decision) {
      return { ganador: decision.ganador, asaltos: asaltoActual };
    }

    if (asaltoActual >= LIMITE_ASALTOS_SIMULACION) {
      return {
        ganador: azar() < 0.5 ? 'p1' : 'p2',
        asaltos: asaltoActual,
      };
    }

    return this.simularPartidaRecursiva(
      resultado.robot_p1,
      resultado.robot_p2,
      nuevoMarcador,
      asaltoActual + 1,
      nuevoResumen,
      azar,
    );
  }

  /**
   * Simula múltiples partidas en memoria sin persistir datos ni modificar el ranking.
   * @param robotA Estadísticas del robot A.
   * @param robotB Estadísticas del robot B.
   * @param partidas Cantidad de combates a simular.
   * @param azar Generador de números aleatorios en [0, 1].
   * @returns Tasas de victoria y promedio de asaltos.
   */
  simular(
    robotA: StatsRobotDto,
    robotB: StatsRobotDto,
    partidas: number,
    azar: Azar,
  ): ResultadoSimulacionDto {
    if (partidas <= 0) {
      return { winrate_a: 0, winrate_b: 0, promedio_asaltos: 0 };
    }

    const resumen = Array.from({ length: partidas }).reduce<AcumuladorSimulacion>(
      (acum, _item, _indice, _lista) => {
        const partida = this.simularPartidaRecursiva(
          crearRobotSimulado('sim_a', robotA),
          crearRobotSimulado('sim_b', robotB),
          { p1: 0, p2: 0 },
          1,
          [],
          azar,
        );

        return {
          victoriasA: acum.victoriasA + (partida.ganador === 'p1' ? 1 : 0),
          victoriasB: acum.victoriasB + (partida.ganador === 'p2' ? 1 : 0),
          totalAsaltos: acum.totalAsaltos + partida.asaltos,
        };
      },
      { victoriasA: 0, victoriasB: 0, totalAsaltos: 0 },
    );

    return {
      winrate_a: redondear4(resumen.victoriasA / partidas),
      winrate_b: redondear4(resumen.victoriasB / partidas),
      promedio_asaltos: redondear2(resumen.totalAsaltos / partidas),
    };
  }
}