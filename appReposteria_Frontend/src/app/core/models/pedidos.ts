import type { Cliente } from './cliente';
import type { Postres } from './postres';

export interface DetallesPedido {
  id: number;
  pedido_id: number;
  postre_id: number;
  postre?: Postres;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Pedidos {
  id: number;
  cliente_id: number;
  cliente?: Cliente;
  /** AAAA-MM-DD */
  fecha_pedido: string;
  /** AAAA-MM-DD */
  fecha_entrega: string;
  estado: 'pendiente' | 'entregado';
  total: number;
  detalles?: DetallesPedido[];
}

/** Al editar no se cambian los postres. */
export interface PedidosUpdatePayload {
  cliente_id: number;
  fecha_pedido: string;
  fecha_entrega: string;
}

export interface PedidosPayload extends PedidosUpdatePayload {
  postres: { id: number; cantidad: number }[];
}
