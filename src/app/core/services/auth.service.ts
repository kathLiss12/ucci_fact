import { Injectable } from '@angular/core';
import { Rol } from '../models/rol';
import { Usuario } from '../models/usuario.model';

const CLAVE_SESION = 'restaurante.sesion';

// Datos de la sesión: nunca se guarda la contraseña.
export interface Sesion {
  nombreUsuario: string;
  rol: Rol;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Usuarios de demostración definidos en código.
  private readonly usuarios: Usuario[] = [
    { nombreUsuario: 'mozo', contrasena: 'mozo123', rol: Rol.MOZO },
    { nombreUsuario: 'cocina', contrasena: 'cocina123', rol: Rol.COCINA }
  ];

  // Devuelve true si las credenciales son correctas y abre la sesión.
  login(usuario: string, contrasena: string): boolean {
    const nombre = (usuario ?? '').trim();
    if (!nombre || !contrasena) return false;
    const encontrado = this.usuarios.find(u => u.nombreUsuario === nombre && u.contrasena === contrasena);
    if (!encontrado) return false;
    this.guardarSesion({ nombreUsuario: encontrado.nombreUsuario, rol: encontrado.rol });
    return true;
  }

  logout(): void {
    try {
      sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      // Sin almacenamiento: no hay sesión que borrar.
    }
  }

  estaAutenticado(): boolean {
    return this.usuarioActual() !== null;
  }

  usuarioActual(): Sesion | null {
    try {
      const texto = sessionStorage.getItem(CLAVE_SESION);
      if (!texto) return null;
      const datos = JSON.parse(texto);
      const rolValido = datos && Object.values(Rol).includes(datos.rol);
      if (!rolValido || typeof datos.nombreUsuario !== 'string') return null;
      return { nombreUsuario: datos.nombreUsuario, rol: datos.rol as Rol };
    } catch {
      // Sesión dañada o almacenamiento no disponible: se considera sin sesión.
      return null;
    }
  }

  rolActual(): Rol | null {
    return this.usuarioActual()?.rol ?? null;
  }

  // Ruta inicial de cada rol.
  rutaInicial(rol: Rol): string {
    return rol === Rol.COCINA ? '/cocina' : '/pedidos';
  }

  private guardarSesion(sesion: Sesion): void {
    try {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    } catch {
      // Sin almacenamiento: la sesión no se podrá conservar.
    }
  }
}
