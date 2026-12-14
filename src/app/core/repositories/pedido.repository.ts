import { Injectable } from '@angular/core';
import { Pedido } from '../models/pedido.model';

const CLAVE_PEDIDOS = 'restaurante.pedidos';
const CLAVE_ULTIMO_ID = 'restaurante.ultimoPedidoId';

// Único lugar que lee y escribe pedidos en localStorage.
@Injectable({ providedIn: 'root' })
export class PedidoRepository {
  listar(): Pedido[] {
    try {
      const texto = localStorage.getItem(CLAVE_PEDIDOS);
      if (!texto) return [];
      const datos = JSON.parse(texto);
      return Array.isArray(datos) ? (datos as Pedido[]) : [];
    } catch {
      // localStorage no disponible o JSON inválido: se trata como lista vacía.
      return [];
    }
  }

  guardar(pedido: Pedido): void {
    const pedidos = this.listar();
    pedidos.push(pedido);
    this.escribir(pedidos);
  }

  actualizar(pedido: Pedido): void {
    const pedidos = this.listar().map(p => (p.id === pedido.id ? pedido : p));
    this.escribir(pedidos);
  }

  // Devuelve el siguiente id consecutivo (1, 2, 3...) y lo recuerda.
  siguienteId(): number {
    const mayorGuardado = this.listar().reduce((mayor, p) => Math.max(mayor, p.id), 0);
    let ultimo = 0;
    try {
      ultimo = Number(localStorage.getItem(CLAVE_ULTIMO_ID)) || 0;
    } catch {
      ultimo = 0;
    }
    const siguiente = Math.max(ultimo, mayorGuardado) + 1;
    try {
      localStorage.setItem(CLAVE_ULTIMO_ID, String(siguiente));
    } catch {
      // Sin almacenamiento: se usa el id calculado igualmente.
    }
    return siguiente;
  }

  // Borra todo (útil para pruebas).
  limpiar(): void {
    try {
      localStorage.removeItem(CLAVE_PEDIDOS);
      localStorage.removeItem(CLAVE_ULTIMO_ID);
    } catch {
      // Sin almacenamiento: no hay nada que borrar.
    }
  }

  private escribir(pedidos: Pedido[]): void {
    try {
      localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(pedidos));
    } catch {
      // Sin almacenamiento: no se puede guardar.
    }
  }
}
