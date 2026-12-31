import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ErroresFilter } from './common/filters/errores.filter';
import { LogsInterceptor } from './common/interceptors/logs.interceptor';

const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14';

/**
 * Configuracion comun de la aplicacion. La usan main.ts y las pruebas.
 * @param app aplicacion de Nest.
 */
export function configurarApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1/arena');

  // CORS: solo los dominios del front (separados por coma).
  const origenes = (process.env.FRONT_URL ?? 'http://localhost:5500').split(',');
  app.enableCors({ origin: origenes });

  // Valida los DTOs, descarta campos sobrantes y convierte tipos.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new LogsInterceptor());
  app.useGlobalFilters(new ErroresFilter());

  const configuracion = new DocumentBuilder()
    .setTitle('WAR-BOTS Arena')
    .setDescription('APIs 31 a 40 del Modulo 4')
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'x-api-key')
    .build();

  // Los archivos visuales se cargan de un CDN para que funcionen en Vercel.
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, configuracion), {
    customCssUrl: `${CDN}/swagger-ui.min.css`,
    customJs: [`${CDN}/swagger-ui-bundle.js`, `${CDN}/swagger-ui-standalone-preset.js`],
  });
}
