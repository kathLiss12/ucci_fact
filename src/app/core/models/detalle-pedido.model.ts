import { Plato } from './plato.model';

// Una línea del pedido: plato, precio al momento del pedido, cantidad y subtotal.
export interface DetallePedido {
  plato: Plato;
  precio: number;
  cantidad: number;
  subtotal: number;
}
