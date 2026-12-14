import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login.component';
import { PedidosComponent } from './features/pedidos/pedidos.component';
import { CocinaComponent } from './features/cocina/cocina.component';
import { authGuard, loginGuard } from './core/guards/auth.guard';
import { Rol } from './core/models/rol';

// Rutas de la aplicación. /pedidos es para MOZO y /cocina para COCINA.
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, canActivate: [loginGuard] },
  { path: 'pedidos', component: PedidosComponent, canActivate: [authGuard(Rol.MOZO)] },
  { path: 'cocina', component: CocinaComponent, canActivate: [authGuard(Rol.COCINA)] },
  { path: '**', redirectTo: 'login' }
];
