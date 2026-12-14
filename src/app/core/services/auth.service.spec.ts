import { TestBed } from '@angular/core/testing';
import { Rol } from '../models/rol';
import { AuthService } from './auth.service';

const CLAVE = 'restaurante.sesion';

describe('AuthService', () => {
  let auth: AuthService;

  beforeEach(() => {
    sessionStorage.removeItem(CLAVE);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => sessionStorage.removeItem(CLAVE));

  it('login correcto del mozo', () => {
    expect(auth.login('mozo', 'mozo123')).toBeTrue();
    expect(auth.rolActual()).toBe(Rol.MOZO);
  });

  it('login correcto de cocina', () => {
    expect(auth.login('cocina', 'cocina123')).toBeTrue();
    expect(auth.rolActual()).toBe(Rol.COCINA);
  });

  it('login con contraseña incorrecta falla y no abre sesión', () => {
    expect(auth.login('mozo', 'mala')).toBeFalse();
    expect(auth.login('cocina', 'mozo123')).toBeFalse();
    expect(auth.estaAutenticado()).toBeFalse();
  });

  it('login con usuario inexistente falla', () => {
    expect(auth.login('otro', 'mozo123')).toBeFalse();
  });

  it('el usuario se recorta (espacios al inicio y al final)', () => {
    expect(auth.login('  mozo  ', 'mozo123')).toBeTrue();
    expect(auth.usuarioActual()?.nombreUsuario).toBe('mozo');
  });

  it('rechaza usuario o contraseña vacíos', () => {
    expect(auth.login('', 'mozo123')).toBeFalse();
    expect(auth.login('   ', 'mozo123')).toBeFalse();
    expect(auth.login('mozo', '')).toBeFalse();
  });

  it('la sesión guardada no contiene la contraseña', () => {
    auth.login('mozo', 'mozo123');
    const texto = sessionStorage.getItem(CLAVE)!;
    expect(texto).not.toContain('mozo123');
    expect(Object.keys(JSON.parse(texto)).sort()).toEqual(['nombreUsuario', 'rol']);
  });

  it('logout borra la sesión', () => {
    auth.login('mozo', 'mozo123');
    auth.logout();
    expect(auth.estaAutenticado()).toBeFalse();
    expect(auth.usuarioActual()).toBeNull();
  });

  it('una sesión dañada se considera sin sesión', () => {
    sessionStorage.setItem(CLAVE, '{dañado');
    expect(auth.usuarioActual()).toBeNull();
    sessionStorage.setItem(CLAVE, JSON.stringify({ nombreUsuario: 'x', rol: 'ADMIN' }));
    expect(auth.usuarioActual()).toBeNull();
  });
});
