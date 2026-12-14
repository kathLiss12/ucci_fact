import { DetallePedido } from './detalle-pedido.model';
import { EstadoPedido } from './estado-pedido';

export interface Pedido {
  id: number;
  mesa: number;
  // Fecha y hora en formato ISO (texto), para que se guarde bien en JSON/localStorage.
  fechaHora: string;
  detalles: DetallePedido[];
  presupuesto: number;
  estado: EstadoPedido;
}
