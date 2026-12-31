import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';

/** Da el mismo formato a todos los errores de la API. */
@Catch()
export class ErroresFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errores');

  /**
   * @param error lo que se lanzo.
   * @param host acceso a la peticion y la respuesta.
   */
  catch(error: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const peticion = http.getRequest();
    const esHttp = error instanceof HttpException;
    // Los errores no previstos son 500 y no muestran detalles internos.
    const statusCode = esHttp ? error.getStatus() : 500;
    const detalle = esHttp ? error.getResponse() : 'Error interno del servidor';
    const mensaje =
      typeof detalle === 'string' ? detalle : (detalle as { message?: unknown }).message;

    this.logger.error(
      `${peticion.method} ${peticion.url} ${statusCode}`,
      esHttp ? undefined : String(error),
    );

    http.getResponse().status(statusCode).json({
      statusCode,
      mensaje,
      ruta: peticion.url,
      fecha: new Date().toISOString(),
    });
  }
}
