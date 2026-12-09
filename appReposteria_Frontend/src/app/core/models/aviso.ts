export interface Aviso {
  id: number;
  titulo: string;
  texto: string;
  /** AAAA-MM-DD */
  fecha: string;
}

export type AvisoPayload = Omit<Aviso, 'id'>;
