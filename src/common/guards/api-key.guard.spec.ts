import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ApiKeyGuard } from './api-key.guard';

/** Crea un contexto falso con los headers indicados. */
const contextoCon = (headers: Record<string, string>): ExecutionContext =>
  ({
    switchToHttp: () => ({ getRequest: () => ({ headers }) }),
  }) as unknown as ExecutionContext;

describe('ApiKeyGuard', () => {
  beforeEach(() => {
    process.env.API_KEY = 'clave-de-prueba';
  });

  it('deja pasar con la clave correcta', () => {
    const contexto = contextoCon({ 'x-api-key': 'clave-de-prueba' });
    expect(new ApiKeyGuard().canActivate(contexto)).toBe(true);
  });

  it('rechaza sin clave', () => {
    expect(() => new ApiKeyGuard().canActivate(contextoCon({}))).toThrow(UnauthorizedException);
  });
});
