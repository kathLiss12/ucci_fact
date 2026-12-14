import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../shared/header.component';
import { DetallePedido } from '../../core/models/detalle-pedido.model';
import { Plato } from '../../core/models/plato.model';
import { MenuService } from '../../core/services/menu.service';
import { PedidoService } from '../../core/services/pedido.service';

// Emoji decorativo por id de plato (solo para la pantalla).
const EMOJIS: Record<number, string> = { 1: '🥩', 2: '🍛', 3: '🍗', 4: '🍚', 5: '🍝' };

// Pantalla de gestión de pedidos (rol MOZO), conectada a los servicios.
@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [FormsModule, HeaderComponent],
  templateUrl: './pedidos.component.html',
  styleUrl: './pedidos.component.css'
})
export class PedidosComponent {
  private readonly menuService = inject(MenuService);
  private readonly pedidoService = inject(PedidoService);

  // Menú que viene del servicio.
  platos: Plato[] = this.menuService.listarPlatos();
  mesas = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  mesaSeleccionada = 1;
  // Cantidad escrita en cada tarjeta (por id de plato).
  cantidades: Record<number, number> = {};
  detalle: DetallePedido[] = [];
  mensaje = '';
  mensajeEsError = false;

  emoji(plato: Plato): string {
    return EMOJIS[plato.id] ?? '🍽️';
  }

  cantidadDe(plato: Plato): number {
    return this.cantidades[plato.id] ?? 1;
  }

  agregar(plato: Plato): void {
    const cantidad = Number(this.cantidadDe(plato));
    if (!this.pedidoService.validarCantidad(cantidad)) {
      this.mostrarMensaje(`Cantidad no válida para ${plato.nombre}: debe ser un número entero mayor a cero.`, true);
      return;
    }
    const existente = this.detalle.find(d => d.plato.id === plato.id);
    if (existente) {
      // Mismo plato: se suman las cantidades.
      existente.cantidad += cantidad;
      existente.subtotal = this.pedidoService.calcularPresupuesto([existente]);
    } else {
      const linea: DetallePedido = { plato, precio: plato.precio, cantidad, subtotal: 0 };
      // El subtotal lo calcula el servicio (sin duplicar la matemática aquí).
      linea.subtotal = this.pedidoService.calcularPresupuesto([linea]);
      this.detalle.push(linea);
    }
    this.cantidades[plato.id] = 1;
    this.mensaje = '';
  }

  quitar(indice: number): void {
    this.detalle.splice(indice, 1);
  }

  get total(): number {
    return this.pedidoService.calcularPresupuesto(this.detalle);
  }

  registrar(): void {
    try {
      const pedido = this.pedidoService.registrarPedido(this.mesaSeleccionada, this.detalle);
      this.mostrarMensaje(
        `Pedido #${pedido.id} registrado para la Mesa ${pedido.mesa}. Presupuesto: ${this.moneda(pedido.presupuesto)}`,
        false
      );
      this.detalle = [];
    } catch (error) {
      this.mostrarMensaje(error instanceof Error ? error.message : 'No se pudo registrar el pedido.', true);
    }
  }

  private mostrarMensaje(texto: string, esError: boolean): void {
    this.mensaje = texto;
    this.mensajeEsError = esError;
  }

  // Formato de dinero: S/ 25.00
  moneda(valor: number): string {
    return 'S/ ' + valor.toFixed(2);
  }
}
