# WAR-BOTS - Arena de combate (back)

Servidor desarrollado con **NestJS** para el modulo de Arena de WAR-BOTS. Permite crear combates de robots 1v1 al mejor de 3 asaltos, pagar premios, embargar piezas danadas, consultar el ranking y el historial, simular peleas y suscribirse a eventos.

## Contenido

1. [Requisitos](#requisitos)
2. [Instalacion y ejecucion](#instalacion-y-ejecucion)
3. [URLs del servidor](#urls-del-servidor)
4. [API REST](#api-rest)
5. [Reglas del combate](#reglas-del-combate)
6. [AOP y seguridad](#aop-y-seguridad)
7. [Integraciones con otros modulos](#integraciones-con-otros-modulos)
8. [Pruebas](#pruebas)
9. [Arquitectura y estructura del proyecto](#arquitectura-y-estructura-del-proyecto)
10. [Despliegue](#despliegue)
11. [GitFlow](#gitflow)
12. [Equipo](#equipo)

## Requisitos

- [Node.js](https://nodejs.org/) **24** y npm
- [Git](https://git-scm.com/)

## Instalacion y ejecucion

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone https://github.com/apaguilar25/war-bots-arena-back.git
   cd war-bots-arena-back
   npm install
   ```

2. Crear el archivo de variables de entorno a partir del ejemplo:

   ```bash
   # Windows (CMD o PowerShell)
   copy .env.example .env

   # Linux o macOS
   cp .env.example .env
   ```

3. Iniciar el servidor:

   ```bash
   # modo desarrollo (se reinicia al guardar cambios)
   npm run start:dev

   # modo produccion (requiere compilar antes)
   npm run build
   npm run start:prod
   ```

### Variables de entorno

| Variable | Descripcion | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `API_KEY` | Clave compartida entre modulos | (secreta) |
| `FRONT_URL` | Dominios del front permitidos, separados por coma | `http://localhost:5500` |
| `MONGODB_URI` | Conexion a MongoDB (pendiente) | |
| `M2_URL` | URL de la Chatarreria (pendiente) | |
| `M3_URL` | URL del Garaje (pendiente) | |
| `USE_MOCKS` | Usar versiones simuladas (pendiente) | `true` |

El archivo `.env` **no se sube al repositorio**; solo se incluye `.env.example` como plantilla.

## URLs del servidor

| Recurso | Local | Produccion |
|---|---|---|
| API REST | http://localhost:3000/api/v1/arena | https://war-bots-arena-back.vercel.app/api/v1/arena |
| Swagger | http://localhost:3000/api/docs | https://war-bots-arena-back.vercel.app/api/docs |

## API REST

Prefijo de todas las rutas: `/api/v1/arena`.

| API | Metodo y ruta | Descripcion | Exito |
|---|---|---|---|
| 31 | `POST /combates/crear` | Crea una sala 1v1 | 201 |
| 32 | `POST /combates/ejecutar-asalto` | Ejecuta un asalto | 200 |
| 33 | `GET /combates/:id/estado` | Estado, marcador y HP | 200 |
| 34 | `POST /combates/:id/finalizar` | Declara ganador y liquida | 200 |
| 35 | `PUT /liquidacion/premios` | Paga los premios (requiere API key) | 200 |
| 36 | `POST /liquidacion/embargos` | Procesa embargos (requiere API key) | 200 |
| 37 | `GET /ranking/global` | Ranking, con `limite` opcional | 200 |
| 38 | `GET /combates/historial` | Historial, con `jugador_id` opcional | 200 |
| 39 | `POST /simulacion/rapida` | Simula 100 peleas | 200 |
| 40 | `POST /webhooks/suscribir` | Suscribe un modulo (requiere API key) | 201 |

### Errores

Todos los errores tienen el mismo formato:

```json
{
  "statusCode": 404,
  "mensaje": "No existe el combate cmb_x",
  "ruta": "/api/v1/arena/combates/cmb_x/estado",
  "fecha": "2026-12-31T15:00:00.000Z"
}
```

| Codigo | Cuando ocurre |
|---|---|
| `400` | Datos invalidos o robot no disponible |
| `401` | API key ausente o incorrecta |
| `404` | El combate no existe |
| `409` | El estado del combate no permite la accion |
| `502` | Fallo la comunicacion con otro modulo |

## Reglas del combate

- Al mejor de 3 asaltos. Cada asalto es un ataque de cada robot y lo gana quien haga mas dano neto.
- Dano bruto = fuerza x RNG (0.5 a 1.2). Mitigacion = defensa x RNG (0.3 a 1.0).
- Dano neto = max(5, bruto - mitigacion).
- KO y embargo solo con HP menor a 25 % (25 exacto no cuenta).
- Premios: 300 creditos al ganador y 100 al perdedor.
- Desempates, en orden: porcentaje de HP, asaltos extra, dano neto total, dano bruto acumulado y sorteo.

> El motor de combate real esta pendiente: hoy se usa una version simulada.

## AOP y seguridad

| Aspecto | Archivo | Responsabilidad |
|---|---|---|
| Guard | `common/guards/api-key.guard.ts` | Exige `x-api-key` en las rutas entre servidores |
| Pipe | `app.config.ts` (`ValidationPipe`) | Valida y convierte los datos de entrada |
| Interceptor | `common/interceptors/logs.interceptor.ts` | Registra cada peticion y su duracion |
| Filter | `common/filters/errores.filter.ts` | Da el mismo formato a los errores |

## Integraciones con otros modulos

| Modulo | Uso |
|---|---|
| M3 (Garaje) | Alineacion, alias, saldo y embargo de piezas |
| M2 (Chatarreria) | Recepcion de las piezas embargadas |
| M1, M2 y M3 | Avisos `fin_de_pelea` y `embargo` a quienes se suscriban |

> Pendiente: documentar la implementacion real de MongoDB, clientes y webhooks.

## Pruebas

```bash
# unitarias
npm test

# integracion (flujo completo por HTTP)
npm run test:e2e

# cobertura
npm run test:cov
```

## Arquitectura y estructura del proyecto

```
Peticion HTTP --> Controller --> Service --> Contratos (motor, repositorios, clientes)
```

| Patron | Donde |
|---|---|
| Facade | `combates/finalizacion.service.ts` |
| Repository | `contratos/repositorios.ts` |
| Adapter e inyeccion de dependencias | `contratos/` y `simulados/proveedores.module.ts` |
| Observer | `contratos/clientes.ts` (`NotificadorWebhooks`) |

```
src/
├── main.ts, app.module.ts, app.config.ts
├── common/        Enums, guard, filter e interceptor
├── contratos/     Lo que deben cumplir motor, datos y clientes
├── simulados/     Versiones temporales
├── combates/      APIs 31 a 34 y 38
├── liquidacion/   APIs 35 y 36
├── ranking/       API 37
├── simulacion/    API 39
└── webhooks/      API 40
test/              Pruebas de integracion
```

## Despliegue

El back se despliega en **Vercel** de forma automatica con cada cambio en `main`. Variables necesarias en Vercel: `API_KEY`, `FRONT_URL`, `USE_MOCKS` y:

```
NODE_OPTIONS=--experimental-require-module
```

Sin `NODE_OPTIONS` el servidor falla al arrancar con `ERR_REQUIRE_ESM`, porque NestJS 12 se publica como ES Modules y el proyecto compila a CommonJS.

## GitFlow

| Rama | Uso |
|---|---|
| `main` | Version entregable. Solo recibe merges desde `release/*` |
| `develop` | Rama de integracion |
| `feature/*` | Una rama por tarea, creada desde `develop` |
| `release/*` | Preparacion de la entrega, fusionada en `main` y `develop` |
| `hotfix/*` | Arreglos urgentes sobre `main` |

## Equipo

- Andrea Aguilar
- Joan Briceño
- Miguel Veliz
