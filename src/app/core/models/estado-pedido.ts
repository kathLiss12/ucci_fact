// Estados posibles de un pedido.
export enum EstadoPedido {
  PENDIENTE = 'PENDIENTE',
  EN_PREPARACION = 'EN_PREPARACION',
  LISTO = 'LISTO'
}

// Texto para mostrar en pantalla.
export const ETIQUETA_ESTADO: Record<EstadoPedido, string> = {
  [EstadoPedido.PENDIENTE]: 'PENDIENTE',
  [EstadoPedido.EN_PREPARACION]: 'EN PREPARACIÓN',
  [EstadoPedido.LISTO]: 'LISTO'
};
