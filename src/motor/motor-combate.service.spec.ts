import { MotorCombateReal } from './motor-combate.service';
import { RobotSnapshot } from '../combates/schemas/robot-snapshot.schema';
import { EventoCombate } from '../combates/schemas/evento-combate.schema';
import { MotivoCierre, TipoPieza } from '../common/enums/arena.enums';

/**
 * Crea un robot de prueba personalizable para los escenarios unitarios.
 * @param overrides Propiedades a sobrescribir sobre el robot base.
 * @returns Snapshot de robot listo para pruebas.
 */
function crearRobotPrueba(overrides: Partial<RobotSnapshot> = {}): RobotSnapshot {
  const base: RobotSnapshot = {
    robot_id: 'rob_test',
    nombre_robot: 'BotPrueba',
    hp_actual: 100,
    listo_combate: true,
    fuerza_total: 100,
    defensa_total: 100,
    chasis: {
      pieza_instancia_id: 'chasis_1',
      nombre_item: 'Chasis Base',
      tipo: TipoPieza.CHASIS,
      precio_lista: 300,
      hp_actual: 100,
      hp_max: 100,
      fuerza_bono: 30,
      defensa_bono: 20,
    },
    armas: [
      {
        pieza_instancia_id: 'arma_1',
        nombre_item: 'Laser',
        tipo: TipoPieza.ARMA,
        precio_lista: 200,
        hp_actual: 100,
        hp_max: 100,
        fuerza_bono: 70,
        defensa_bono: 0,
      },
    ],
    escudo: {
      pieza_instancia_id: 'escudo_1',
      nombre_item: 'Escudo Titan',
      tipo: TipoPieza.ESCUDO,
      precio_lista: 250,
      hp_actual: 100,
      hp_max: 100,
      fuerza_bono: 0,
      defensa_bono: 80,
    },
  };
  return { ...base, ...overrides };
}

/**
 * Crea una función de azar determinística a partir de una secuencia fija.
 * @param valores Secuencia de valores entre 0 y 1 a retornar en orden.
 * @returns Función compatible con el tipo Azar.
 */
function crearAzarFijo(valores: number[]): () => number {
  let posicion = 0;
  return () => {
    const valor = valores[posicion % valores.length];
    posicion += 1;
    return valor;
  };
}

describe('MotorCombateReal', () => {
  const motor = new MotorCombateReal();

  it('aplica daño mínimo de 5 cuando la mitigación supera al daño bruto', () => {
    const p1 = crearRobotPrueba({
      robot_id: 'p1',
      armas: [],
      fuerza_total: 20,
      chasis: { ...crearRobotPrueba().chasis, fuerza_bono: 20, defensa_bono: 20 },
    });
    const p2 = crearRobotPrueba({
      robot_id: 'p2',
      defensa_total: 200,
      escudo: { ...crearRobotPrueba().escudo!, defensa_bono: 180 },
    });

    const resultado = motor.resolverAsalto({
      robot_p1: p1,
      robot_p2: p2,
      azar: crearAzarFijo([0, 1, 0, 1]),
    });

    const ataqueP1 = resultado.ataques.filter((a) => a.atacante === 'p1')[0];
    expect(ataqueP1.dano_neto).toBe(5);
    expect(resultado.robot_p2.hp_actual).toBe(95);
    expect(p2.hp_actual).toBe(100);
  });

  it('desgasta escudo con round(neto * 0.5) y cada arma con round(bruto * 0.2)', () => {
    const p1 = crearRobotPrueba({ robot_id: 'p1' });
    const p2 = crearRobotPrueba({ robot_id: 'p2' });

    // azar=0.5 => rng_golpe=0.85, rng_defensa=0.65
    // bruto=100*0.85=85, mitigacion=100*0.65=65 => neto=20
    const resultado = motor.resolverAsalto({
      robot_p1: p1,
      robot_p2: p2,
      azar: crearAzarFijo([0.5]),
    });

    expect(resultado.robot_p1.armas[0].hp_actual).toBe(100 - Math.round(85 * 0.2));
    expect(resultado.robot_p2.escudo?.hp_actual).toBe(100 - Math.round(20 * 0.5));
    expect(resultado.ganador_asalto).toBeNull();
  });

  it('permite pelear a un robot sin armas usando sus atributos nativos', () => {
    const sinArmas = crearRobotPrueba({
      robot_id: 'nudo',
      armas: [],
      escudo: undefined,
      fuerza_total: 30,
      defensa_total: 20,
    });
    const rival = crearRobotPrueba({
      robot_id: 'rival',
      armas: [],
      escudo: undefined,
      fuerza_total: 30,
      defensa_total: 20,
    });

    // azar=1 => rng_golpe=1.2, rng_defensa=1.0 => bruto=36, mit=20, neto=16
    const resultado = motor.resolverAsalto({
      robot_p1: sinArmas,
      robot_p2: rival,
      azar: crearAzarFijo([1]),
    });

    const ataqueP1 = resultado.ataques.filter((a) => a.atacante === 'p1')[0];
    expect(ataqueP1.dano_bruto).toBe(36);
    expect(ataqueP1.dano_neto).toBe(16);
  });

  it('no embarga ni marca KO con exactamente 25 % de HP, pero sí bajo 25 %', () => {
    const exacto25 = crearRobotPrueba({
      robot_id: 'exacto',
      hp_actual: 25,
      chasis: { ...crearRobotPrueba().chasis, hp_actual: 25, hp_max: 100 },
      armas: [{ ...crearRobotPrueba().armas[0], hp_actual: 25, hp_max: 100 }],
      escudo: { ...crearRobotPrueba().escudo!, hp_actual: 25, hp_max: 100 },
    });

    const bajo25 = crearRobotPrueba({
      robot_id: 'bajo',
      hp_actual: 24.9,
      listo_combate: false,
      chasis: { ...crearRobotPrueba().chasis, hp_actual: 24.9, hp_max: 100 },
    });

    expect(motor.listarEmbargos([exacto25])).toEqual([]);

    const embargos = motor.listarEmbargos([bajo25]);
    expect(embargos).toHaveLength(1);
    expect(embargos[0].robot_id).toBe('bajo');
    expect(embargos[0].piezas).toHaveLength(3);
  });

  it('desequipa un accesorio bajo 25 % para asaltos restantes y lo incluye en embargos', () => {
    const robot = crearRobotPrueba({
      robot_id: 'arma_fragil',
      armas: [{ ...crearRobotPrueba().armas[0], hp_actual: 26, hp_max: 100 }],
    });
    const rival = crearRobotPrueba({ robot_id: 'rival' });

    const resultado = motor.resolverAsalto({
      robot_p1: robot,
      robot_p2: rival,
      azar: crearAzarFijo([1, 0, 0, 1]),
    });

    // El arma pierde round(120 * 0.2) = 24 => queda en 2 HP (<25%) y se desequipa
    expect(resultado.robot_p1.armas[0].hp_actual).toBe(2);
    expect(resultado.robot_p1.fuerza_total).toBe(30);

    const embargos = motor.listarEmbargos([resultado.robot_p1]);
    expect(embargos).toHaveLength(1);
    expect(embargos[0].piezas).toHaveLength(1);
    expect(embargos[0].piezas[0].pieza_instancia_id).toBe('arma_1');
  });

  it('declara KO cuando un jugador queda sin robots operativos', () => {
    const p1 = crearRobotPrueba({ robot_id: 'p1', hp_actual: 80 });
    const p2Ko = crearRobotPrueba({
      robot_id: 'p2',
      hp_actual: 10,
      listo_combate: false,
      chasis: { ...crearRobotPrueba().chasis, hp_actual: 10, hp_max: 100 },
    });

    const decision = motor.decidirGanador({
      marcador: { p1: 1, p2: 0 },
      asalto_actual: 1,
      robots_p1: [p1],
      robots_p2: [p2Ko],
      eventos: [],
      azar: crearAzarFijo([0.5]),
    });

    expect(decision).toEqual({ ganador: 'p1', motivo: MotivoCierre.KO });
  });

  it('desempata tras 3 asaltos por mayor porcentaje de HP y sigue a asalto 4 si empatan', () => {
    const p1 = crearRobotPrueba({
      robot_id: 'p1',
      hp_actual: 60,
      chasis: { ...crearRobotPrueba().chasis, hp_actual: 60, hp_max: 100 },
    });
    const p2Menor = crearRobotPrueba({
      robot_id: 'p2',
      hp_actual: 40,
      chasis: { ...crearRobotPrueba().chasis, hp_actual: 40, hp_max: 100 },
    });
    const p2Igual = crearRobotPrueba({
      robot_id: 'p2_eq',
      hp_actual: 60,
      chasis: { ...crearRobotPrueba().chasis, hp_actual: 60, hp_max: 100 },
    });

    expect(
      motor.decidirGanador({
        marcador: { p1: 1, p2: 1 },
        asalto_actual: 3,
        robots_p1: [p1],
        robots_p2: [p2Menor],
        eventos: [],
        azar: crearAzarFijo([0.5]),
      }),
    ).toEqual({ ganador: 'p1', motivo: MotivoCierre.PUNTOS });

    expect(
      motor.decidirGanador({
        marcador: { p1: 1, p2: 1 },
        asalto_actual: 3,
        robots_p1: [p1],
        robots_p2: [p2Igual],
        eventos: [],
        azar: crearAzarFijo([0.5]),
      }),
    ).toBeNull();
  });

  it('desempata doble KO por daño neto, luego daño bruto y finalmente sorteo', () => {
    const ko = (id: string) =>
      crearRobotPrueba({
        robot_id: id,
        hp_actual: 10,
        listo_combate: false,
        chasis: { ...crearRobotPrueba().chasis, hp_actual: 10, hp_max: 100 },
      });

    const eventosNeto = [
      { dano_p1: 90, dano_p2: 80, dano_bruto_p1: 100, dano_bruto_p2: 100 } as EventoCombate,
    ];
    expect(
      motor.decidirGanador({
        marcador: { p1: 1, p2: 1 },
        asalto_actual: 2,
        robots_p1: [ko('a')],
        robots_p2: [ko('b')],
        eventos: eventosNeto,
        azar: crearAzarFijo([0.9]),
      }),
    ).toEqual({ ganador: 'p1', motivo: MotivoCierre.KO });

    const eventosBruto = [
      { dano_p1: 80, dano_p2: 80, dano_bruto_p1: 95, dano_bruto_p2: 110 } as EventoCombate,
    ];
    expect(
      motor.decidirGanador({
        marcador: { p1: 1, p2: 1 },
        asalto_actual: 2,
        robots_p1: [ko('a')],
        robots_p2: [ko('b')],
        eventos: eventosBruto,
        azar: crearAzarFijo([0.1]),
      }),
    ).toEqual({ ganador: 'p2', motivo: MotivoCierre.KO });

    const eventosEmpateTotal = [
      { dano_p1: 80, dano_p2: 80, dano_bruto_p1: 100, dano_bruto_p2: 100 } as EventoCombate,
    ];
    expect(
      motor.decidirGanador({
        marcador: { p1: 1, p2: 1 },
        asalto_actual: 2,
        robots_p1: [ko('a')],
        robots_p2: [ko('b')],
        eventos: eventosEmpateTotal,
        azar: crearAzarFijo([0.2]),
      }),
    ).toEqual({ ganador: 'p1', motivo: MotivoCierre.KO });
  });

  it('simula 100 peleas sin guardar estado y devuelve winrates consistentes', () => {
    const resultado = motor.simular(
      { fuerza_total: 120, defensa_total: 100, hp_max: 100 },
      { fuerza_total: 40, defensa_total: 30, hp_max: 100 },
      100,
      crearAzarFijo([0.5]),
    );

    expect(resultado.winrate_a).toBe(1);
    expect(resultado.winrate_b).toBe(0);
    expect(resultado.promedio_asaltos).toBeGreaterThanOrEqual(1);
  });
});