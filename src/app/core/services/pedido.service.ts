import { Injectable, inject } from '@angular/core';
import { DetallePedido } from '../models/detalle-pedido.model';
import { EstadoPedido } from '../models/estado-pedido';
import { Pedido } from '../models/pedido.model';
import { PedidoRepository } from '../repositories/pedido.repository';

// Reglas de negocio de los pedidos. Los errores se lanzan como Error con mensaje en español.
@Injectable({ providedIn: 'root' })
export class PedidoService {
  private readonly repositorio = inject(PedidoRepository);

  // Suma de precio × cantidad, redondeada a 2 decimales.
  calcularPresupuesto(detalles: DetallePedido[]): number {
    const total = detalles.reduce((suma, d) => suma + d.precio * d.cantidad, 0);
    return Math.round(total * 100) / 100;
  }

  // La cantidad debe ser un entero mayor a cero.
  validarCantidad(cantidad: number): boolean {
    return typeof cantidad === 'number' && Number.isInteger(cantidad) && cantidad > 0;
  }

  registrarPedido(mesa: number, detalles: DetallePedido[]): Pedido {
    if (!Number.isInteger(mesa) || mesa < 1 || mesa > 10) {
      throw new Error('La mesa debe ser un número entero entre 1 y 10.');
    }
    if (!detalles || detalles.length === 0) {
      throw new Error('El pedido debe tener al menos un producto.');
    }
    if (detalles.some(d => !this.validarCantidad(d.cantidad))) {
      throw new Error('La cantidad de cada producto debe ser un entero mayor a cero.');
    }
    const pedido: Pedido = {
      id: this.repositorio.siguienteId(),
      mesa,
      fechaHora: new Date().toISOString(),
      detalles: detalles.map(d => ({ ...d, subtotal: Math.round(d.precio * d.cantidad * 100) / 100 })),
      presupuesto: this.calcularPresupuesto(detalles),
      estado: EstadoPedido.PENDIENTE
    };
    this.repositorio.guardar(pedido);
    return pedido;
  }

  // Pedidos ordenados por fecha y hora (el más antiguo primero), luego por id.
  listarPedidos(): Pedido[] {
    return this.repositorio.listar().sort((a, b) => {
      const diferencia = new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime();
      return diferencia !== 0 ? diferencia : a.id - b.id;
    });
  }

  cambiarEstado(id: number, nuevoEstado: EstadoPedido): Pedido {
    if (!Object.values(EstadoPedido).includes(nuevoEstado)) {
      throw new Error('El estado indicado no es válido.');
    }
    const pedido = this.repositorio.listar().find(p => p.id === id);
    if (!pedido) {
      throw new Error(`No existe el pedido número ${id}.`);
    }
    const actualizado: Pedido = { ...pedido, estado: nuevoEstado };
    this.repositorio.actualizar(actualizado);
    return actualizado;
  }
}
