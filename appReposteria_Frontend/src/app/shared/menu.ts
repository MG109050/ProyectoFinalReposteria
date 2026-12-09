export interface OpcionMenu {
  titulo: string;
  descripcion: string;
  url: string;
  icono: string;
}

/**
 * Secciones del menú lateral y de la pantalla de inicio.
 */
export const OPCIONES_MENU: OpcionMenu[] = [
  { titulo: 'Inicio', descripcion: 'Pantalla principal', url: '/home', icono: 'home-outline' },
  { titulo: 'Postres', descripcion: 'Catálogo, precios y stock', url: '/postres', icono: 'ice-cream-outline' },
  { titulo: 'Clientes', descripcion: 'Alta y consulta de clientes', url: '/clientes', icono: 'people-outline' },
  { titulo: 'Avisos', descripcion: 'Promociones y comunicados', url: '/avisos', icono: 'megaphone-outline' },
  { titulo: 'Pedidos', descripcion: 'Ventas y entregas', url: '/pedidos', icono: 'receipt-outline' },
];
