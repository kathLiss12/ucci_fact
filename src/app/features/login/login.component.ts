import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

// Pantalla de inicio de sesión con validación real.
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  usuario = '';
  contrasena = '';
  intentoEnviado = false;

  errorLogin = '';

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  ingresar(): void {
    this.intentoEnviado = true;
    // Validación visual: ambos campos son obligatorios.
    if (!this.usuario.trim() || !this.contrasena.trim()) {
      return;
    }
    this.errorLogin = '';
    if (!this.auth.login(this.usuario, this.contrasena)) {
      this.errorLogin = 'Usuario o contraseña incorrectos';
      return;
    }
    // Va al módulo que corresponde al rol.
    const rol = this.auth.rolActual();
    this.router.navigate([rol ? this.auth.rutaInicial(rol) : '/login']);
  }
}
