import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ClienteM3 } from '../contratos/clientes';
import { Ataque, Lado, MotorCombate } from '../contratos/motor-combate';
import { CombatesRepository, EventosRepository } from '../contratos/repositorios';
import { EstadoCombate, TipoAccion } from '../common/enums/arena.enums';
import { Combate } from './schemas/combate.schema';
import { RobotSnapshot } from './schemas/robot-snapshot.schema';
import { CombateCreadoDto, CrearCombateDto } from './dto/crear-combate.dto';
import { EjecutarAsaltoDto, ResultadoAsaltoDto } from './dto/ejecutar-asalto.dto';
import { EstadoCombateDto, RobotEstadoDto } from './dto/estado-combate.dto';
import { CombateFinalizadoDto, FinalizarCombateDto } from './dto/finalizar-combate.dto';
import { HistorialDto, HistorialQueryDto } from './dto/historial.dto';
import { FinalizacionService } from './finalizacion.service';

/** Debajo de este HP un robot queda fuera (25 exacto sigue operativo). */
const HP_MINIMO = 25;

/** Casos de uso de las APIs 31 a 34 y 38. */
@Injectable()
export class CombatesService {
  constructor(
    private readonly combates: CombatesRepository,
    private readonly eventos: EventosRepository,
    private readonly clienteM3: ClienteM3,
    private readonly motor: MotorCombate,
    private readonly finalizacion: FinalizacionService,
  ) {}

  /**
   * API 31: valida las alineaciones en M3 y crea la sala.
   * @param datos jugadores y robots elegidos.
   */
  async crear(datos: CrearCombateDto): Promise<CombateCreadoDto> {
    const { jugador_p1_id, jugador_p2_id } = datos;
    if (jugador_p1_id === jugador_p2_id) {
      throw new BadRequestException('Los dos jugadores deben ser distintos');
    }

    // Las dos consultas son independientes: van en paralelo.
    const [alineacionP1, alineacionP2] = await Promise.all([
      this.clienteM3.obtenerAlineacion(jugador_p1_id),
      this.clienteM3.obtenerAlineacion(jugador_p2_id),
    ]);

    const combate: Combate = {
      combate_id: `cmb_${randomUUID()}`,
      jugador_p1_id,
      jugador_p2_id,
      robots_p1: this.seleccionarRobots(alineacionP1, datos.robots_p1),
      robots_p2: this.seleccionarRobots(alineacionP2, datos.robots_p2),
      estado: EstadoCombate.EN_PROGRESO,
      asalto_actual: 1,
      marcador: { p1: 0, p2: 0 },
      iniciado_en: new Date(),
    };
    await this.combates.crear(combate);

    return { combate_id: combate.combate_id, estado: combate.estado };
  }

  /**
   * API 32: ejecuta un asalto (un ataque por lado).
   * @param datos combate, numero de asalto y robots opcionales.
   */
  async ejecutarAsalto(datos: EjecutarAsaltoDto): Promise<ResultadoAsaltoDto> {
    const combate = await this.obtenerCombate(datos.combate_id);
    if (combate.estado === EstadoCombate.FINALIZADO) {
      throw new ConflictException('El combate ya esta finalizado');
    }
    if (datos.asalto_num !== combate.asalto_actual) {
      throw new ConflictException(`El asalto que toca es el ${combate.asalto_actual}`);
    }

    const decision = this.motor.decidirGanador({
      marcador: combate.marcador,
      asalto_actual: combate.asalto_actual,
      robots_p1: combate.robots_p1,
      robots_p2: combate.robots_p2,
      eventos: await this.eventos.listarPorCombate(combate.combate_id),
      azar: Math.random,
    });
    if (decision) throw new ConflictException('Ya hay ganador: finaliza el combate');

    const resultado = this.motor.resolverAsalto({
      robot_p1: this.elegirRobot(combate.robots_p1, datos.robot_p1_id),
      robot_p2: this.elegirRobot(combate.robots_p2, datos.robot_p2_id),
      azar: Math.random,
    });
    const { robot_p1, robot_p2, ataques, ganador_asalto } = resultado;

    // Se reemplaza solo el robot que peleo, sin modificar el arreglo original.
    await this.combates.actualizar(combate.combate_id, {
      robots_p1: this.reemplazar(combate.robots_p1, robot_p1),
      robots_p2: this.reemplazar(combate.robots_p2, robot_p2),
      marcador: {
        p1: combate.marcador.p1 + (ganador_asalto === 'p1' ? 1 : 0),
        p2: combate.marcador.p2 + (ganador_asalto === 'p2' ? 1 : 0),
      },
      asalto_actual: combate.asalto_actual + 1,
    });

    // Un evento por ataque, porque cada uno tiene su propio RNG.
    await this.eventos.registrar(
      ataques.map((ataque) => ({
        combate_id: combate.combate_id,
        asalto_num: datos.asalto_num,
        tipo_accion: TipoAccion.ATAQUE,
        dano_p1: ataque.atacante === 'p2' ? ataque.dano_neto : 0,
        dano_p2: ataque.atacante === 'p1' ? ataque.dano_neto : 0,
        dano_bruto_p1: ataque.atacante === 'p1' ? ataque.dano_bruto : 0,
        dano_bruto_p2: ataque.atacante === 'p2' ? ataque.dano_bruto : 0,
        hp_restante_p1: robot_p1.hp_actual,
        hp_restante_p2: robot_p2.hp_actual,
        rng_golpe: ataque.rng_golpe,
        rng_defensa: ataque.rng_defensa,
        creado_en: new Date(),
      })),
    );

    return {
      dano_p1: this.danoRecibido(ataques, 'p1'),
      dano_p2: this.danoRecibido(ataques, 'p2'),
      hp_restante_p1: robot_p1.hp_actual,
      hp_restante_p2: robot_p2.hp_actual,
      log: `Asalto ${datos.asalto_num}: ${ganador_asalto ? `gana ${ganador_asalto}` : 'empate'}`,
    };
  }

  /** API 33. @param combateId identificador del combate. */
  async consultarEstado(combateId: string): Promise<EstadoCombateDto> {
    const combate = await this.obtenerCombate(combateId);
    return {
      combate_id: combate.combate_id,
      estado: combate.estado,
      asalto_actual: combate.asalto_actual,
      marcador: combate.marcador,
      robots_p1: combate.robots_p1.map((robot) => this.aEstado(robot)),
      robots_p2: combate.robots_p2.map((robot) => this.aEstado(robot)),
    };
  }

  /**
   * API 34: delega el cierre en el Facade.
   * @param combateId id de la ruta.
   * @param datos id opcional del body; si no coincide responde 400.
   */
  async finalizar(combateId: string, datos: FinalizarCombateDto): Promise<CombateFinalizadoDto> {
    if (datos?.combate_id && datos.combate_id !== combateId) {
      throw new BadRequestException('El combate_id del body no coincide con la ruta');
    }
    return this.finalizacion.finalizar(combateId);
  }

  /** API 38. @param filtro jugador opcional. */
  async consultarHistorial(filtro: HistorialQueryDto): Promise<HistorialDto> {
    const combates = await this.combates.listar(filtro.jugador_id);
    return {
      historial: combates
        .filter((combate) => combate.estado === EstadoCombate.FINALIZADO)
        .map((combate) => ({
          combate_id: combate.combate_id,
          fecha: (combate.finalizado_en ?? combate.iniciado_en).toISOString(),
          ganador: combate.ganador_id ?? '',
          log_resumen: `${combate.motivo}: ${combate.marcador.p1}-${combate.marcador.p2}`,
        })),
    };
  }

  /** Busca un combate o responde 404. */
  private async obtenerCombate(combateId: string): Promise<Combate> {
    const combate = await this.combates.buscarPorId(combateId);
    if (!combate) throw new NotFoundException(`No existe el combate ${combateId}`);
    return combate;
  }

  /** Deja los robots pedidos; todos deben estar en la alineacion y listos. */
  private seleccionarRobots(alineacion: RobotSnapshot[], ids: string[]): RobotSnapshot[] {
    const elegidos = alineacion.filter(
      (robot) => robot.listo_combate && ids.filter((id) => id === robot.robot_id).length > 0,
    );
    if (elegidos.length !== ids.length) {
      throw new BadRequestException('Hay robots que no estan listos en la alineacion');
    }
    return elegidos;
  }

  /** El robot pedido o, si no se pide, el primero operativo. */
  private elegirRobot(robots: RobotSnapshot[], robotId?: string): RobotSnapshot {
    const robot = robots.filter(
      (item) => item.hp_actual >= HP_MINIMO && (!robotId || item.robot_id === robotId),
    )[0];
    if (!robot) throw new BadRequestException('Ese robot no esta operativo');
    return robot;
  }

  private reemplazar(robots: RobotSnapshot[], nuevo: RobotSnapshot): RobotSnapshot[] {
    return robots.map((robot) => (robot.robot_id === nuevo.robot_id ? nuevo : robot));
  }

  /** Suma el dano neto que le hizo el rival a un lado. */
  private danoRecibido(ataques: Ataque[], lado: Lado): number {
    return ataques
      .filter((ataque) => ataque.atacante !== lado)
      .reduce((acum, current, index, array) => acum + current.dano_neto, 0);
  }

  private aEstado(robot: RobotSnapshot): RobotEstadoDto {
    return {
      robot_id: robot.robot_id,
      nombre_robot: robot.nombre_robot,
      hp_restante: robot.hp_actual,
      fuerza_total: robot.fuerza_total,
      defensa_total: robot.defensa_total,
      armas: robot.armas.map((arma) => ({
        nombre_item: arma.nombre_item,
        hp_actual: arma.hp_actual,
      })),
      escudo: robot.escudo && {
        nombre_item: robot.escudo.nombre_item,
        hp_actual: robot.escudo.hp_actual,
      },
    };
  }
}
