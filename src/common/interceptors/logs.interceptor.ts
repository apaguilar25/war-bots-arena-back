import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

/** Registra cada peticion atendida y cuanto tardo. */
@Injectable()
export class LogsInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Peticiones');

  /**
   * @param contexto peticion en curso.
   * @param siguiente ejecuta el controller.
   */
  intercept(contexto: ExecutionContext, siguiente: CallHandler): Observable<unknown> {
    const { method, url } = contexto.switchToHttp().getRequest();
    const inicio = Date.now();
    return siguiente
      .handle()
      .pipe(tap(() => this.logger.log(`${method} ${url} - ${Date.now() - inicio} ms`)));
  }
}
