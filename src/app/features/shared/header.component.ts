import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

// Barra superior compartida por las pantallas de mozo y cocina.
@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // Usuario y rol de la sesión actual, por ejemplo "mozo (MOZO)".
  get usuario(): string {
    const sesion = this.auth.usuarioActual();
    return sesion ? `${sesion.nombreUsuario} (${sesion.rol})` : '';
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
