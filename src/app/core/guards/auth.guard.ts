import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../models/rol';
import { AuthService } from '../services/auth.service';

// Protege una ruta: pide sesión y, si se indica, un rol concreto.
export const authGuard = (rolRequerido: Rol): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const sesion = auth.usuarioActual();
  if (!sesion) return router.createUrlTree(['/login']);
  if (sesion.rol !== rolRequerido) return router.createUrlTree([auth.rutaInicial(sesion.rol)]);
  return true;
};

// Para /login: si ya hay sesión, va directo al módulo del usuario.
export const loginGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const sesion = auth.usuarioActual();
  return sesion ? router.createUrlTree([auth.rutaInicial(sesion.rol)]) : true;
};
