import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

/** Arranca el servidor de la Arena. */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1/arena');
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
