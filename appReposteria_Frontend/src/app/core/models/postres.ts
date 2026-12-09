export interface Postres {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

export type PostresPayload = Omit<Postres, 'id'>;
