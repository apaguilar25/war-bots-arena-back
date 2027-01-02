import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/app.config';

/**
 * Crea un generador determinístico en [0, 1] a partir de una secuencia cíclica.
 * @param valores Valores entre 0 y 1 a devolver en orden.
 * @returns Función compatible con Math.random.
 */
function crearAzarFijo(valores: number[]): () => number {
  let posicion = 0;
  return () => {
    const valor = valores[posicion % valores.length];
    posicion += 1;
    return valor;
  };
}

/** Prueba de integracion: flujo completo por HTTP, con M2 y M3 simulados. */
describe('Flujo de un combate', () => {
  let app: INestApplication;
  const base = '/api/v1/arena';

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('crea, pelea, finaliza y aparece en ranking e historial', async () => {
    const http = app.getHttpServer();
    const creado = await request(http)
      .post(`${base}/combates/crear`)
      .send({
        jugador_p1_id: 'a',
        jugador_p2_id: 'b',
        robots_p1: ['rob_a'],
        robots_p2: ['rob_b'],
      })
      .expect(201);
    const id = creado.body.combate_id;

    await request(http).post(`${base}/combates/${id}/finalizar`).expect(409);

    const randomOriginal = Math.random;
    Math.random = crearAzarFijo([0.8, 0.6, 0.2, 0.8]);
    try {
      await request(http)
        .post(`${base}/combates/ejecutar-asalto`)
        .send({ combate_id: id, asalto_num: 1 })
        .expect(200);
      await request(http)
        .post(`${base}/combates/ejecutar-asalto`)
        .send({ combate_id: id, asalto_num: 2 })
        .expect(200);
    } finally {
      Math.random = randomOriginal;
    }

    const fin = await request(http).post(`${base}/combates/${id}/finalizar`).expect(200);
    expect(fin.body.ganador_id).toBe('a');

    const ranking = await request(http).get(`${base}/ranking/global?limite=1`).expect(200);
    expect(ranking.body.ranking[0].jugador_id).toBe('a');
    const historial = await request(http).get(`${base}/combates/historial?jugador_id=b`).expect(200);
    expect(historial.body.historial.length).toBe(1);
  });
});