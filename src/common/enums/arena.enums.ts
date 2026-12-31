/** Estados de un combate. */
export enum EstadoCombate {
  EN_PROGRESO = 'EN_PROGRESO',
  FINALIZADO = 'FINALIZADO',
}

/** Motivo por el que se cierra un combate. */
export enum MotivoCierre {
  KO = 'KO',
  PUNTOS = 'PUNTOS',
}

/** Estados de la liquidacion de premios. */
export enum EstadoLiquidacion {
  PENDIENTE = 'PENDIENTE',
  COMPLETADA = 'COMPLETADA',
  ERROR = 'ERROR',
}

/** Estados de una suscripcion a webhooks. */
export enum EstadoSuscripcion {
  ACTIVA = 'ACTIVA',
}

/** Modulos que pueden suscribirse. */
export enum ModuloSuscriptor {
  M1 = 'M1',
  M2 = 'M2',
  M3 = 'M3',
}

/** Eventos que se notifican por webhook. */
export enum EventoWebhook {
  FIN_DE_PELEA = 'fin_de_pelea',
  EMBARGO = 'embargo',
}

/** Tipos de pieza de un robot. */
export enum TipoPieza {
  CHASIS = 'chasis',
  ARMA = 'arma',
  ESCUDO = 'escudo',
}

/** Tipos de evento que se auditan en un combate. */
export enum TipoAccion {
  ATAQUE = 'ATAQUE',
  DESEQUIPAR = 'DESEQUIPAR',
  KO = 'KO',
  FIN_COMBATE = 'FIN_COMBATE',
}
