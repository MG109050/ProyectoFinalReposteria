export interface Cliente {
  id: number;
  telefono: string;
  nombre: string;
  direccion: string;
}

export type ClientePayload = Omit<Cliente, 'id'>;
