import { Rol } from './rol';

// Usuario de demostración (la contraseña es solo para la demo).
export interface Usuario {
  nombreUsuario: string;
  contrasena: string;
  rol: Rol;
}
