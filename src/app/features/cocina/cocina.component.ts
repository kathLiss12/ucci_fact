import { Component, inject } from '@angular/core';
import { HeaderComponent } from '../shared/header.component';
import { ETIQUETA_ESTADO, EstadoPedido } from '../../core/models/estado-pedido';
import { Pedido } from '../../core/models/pedido.model';
import { PedidoService } from '../../core/services/pedido.service';

// Pantalla de la pizarra de cocina (rol COCINA), conectada a PedidoService.
@Component({
  selector: 'app-cocina',
  standalone: true,
  imports: [HeaderComponent],
  templateUrl: './cocina.component.html',
  styleUrl: './cocina.component.css'
})
export class CocinaComponent {
  private readonly pedidoService = inject(PedidoService);

  estados: EstadoPedido[] = [EstadoPedido.PENDIENTE, EstadoPedido.EN_PREPARACION, EstadoPedido.LISTO];
  // Pedidos ya ordenados por hora de registro (los ordena el servicio).
  pedidos: Pedido[] = this.pedidoService.listarPedidos();
  error = '';

  etiqueta(estado: EstadoPedido): string {
    return ETIQUETA_ESTADO[estado];
  }

  // Hora en formato HH:mm a partir de la fecha ISO.
  hora(fechaHora: string): string {
    const fecha = new Date(fechaHora);
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
  }

  // Clase CSS según el estado.
  claseEstado(estado: EstadoPedido): string {
    if (estado === EstadoPedido.PENDIENTE) return 'pendiente';
    if (estado === EstadoPedido.EN_PREPARACION) return 'preparacion';
    return 'listo';
  }

  cambiarEstado(pedido: Pedido, estado: EstadoPedido): void {
    try {
      this.pedidoService.cambiarEstado(pedido.id, estado);
      this.error = '';
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo cambiar el estado.';
    }
    this.pedidos = this.pedidoService.listarPedidos();
  }

  // Vuelve a leer los pedidos guardados.
  actualizar(): void {
    this.pedidos = this.pedidoService.listarPedidos();
  }
}
