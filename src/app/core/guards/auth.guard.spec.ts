import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Rol } from '../models/rol';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';

const CLAVE = 'restaurante.sesion';

describe('authGuard', () => {
  let auth: AuthService;
  let router: Router;

  // Ejecuta el guard dentro del contexto de inyección de Angular.
  function ejecutar(rol: Rol): boolean | UrlTree {
    return TestBed.runInInjectionContext(() =>
      authGuard(rol)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    ) as boolean | UrlTree;
  }

  beforeEach(() => {
    sessionStorage.removeItem(CLAVE);
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => sessionStorage.removeItem(CLAVE));

  it('sin sesión redirige a /login', () => {
    const resultado = ejecutar(Rol.MOZO) as UrlTree;
    expect(router.serializeUrl(resultado)).toBe('/login');
  });

  it('con rol equivocado redirige a su propio módulo', () => {
    auth.login('cocina', 'cocina123');
    const resultado = ejecutar(Rol.MOZO) as UrlTree;
    expect(router.serializeUrl(resultado)).toBe('/cocina');
  });

  it('con el rol correcto permite el acceso', () => {
    auth.login('mozo', 'mozo123');
    expect(ejecutar(Rol.MOZO)).toBeTrue();
  });
});
