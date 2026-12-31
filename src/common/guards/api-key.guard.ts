import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

/** Solo deja pasar peticiones con el header x-api-key correcto. */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  /**
   * @param contexto peticion en curso.
   * @returns true si la clave coincide; si no, responde 401.
   */
  canActivate(contexto: ExecutionContext): boolean {
    const peticion = contexto.switchToHttp().getRequest();
    const claveEsperada = process.env.API_KEY;
    if (!claveEsperada || peticion.headers['x-api-key'] !== claveEsperada) {
      throw new UnauthorizedException('API key ausente o incorrecta');
    }
    return true;
  }
}
