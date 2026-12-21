export const ROLES = [
  {
    id: 'cliente',
    label: 'Cliente',
    subtitle: 'Carta & Compras',
    deviceLabel: 'Móvil / Web Pública',
    description: 'Explora el menú, arma tu pedido, elige mesa o domicilio y haz seguimiento en vivo.',
  },
  {
    id: 'mesero',
    label: 'Mesero',
    subtitle: 'Salón & Pedidos',
    deviceLabel: 'Tablet POS Salón',
    description: 'Gestiona mesas, toma comandas, entrega platos listos y genera cuentas.',
  },
  {
    id: 'cocina',
    label: 'Jefe de Cocina',
    subtitle: 'KDS & Insumos',
    deviceLabel: 'Monitor KDS Cocina',
    description: 'Controla la cola de preparación en tiempo real y reporta alertas de stock.',
  },
  {
    id: 'admin',
    label: 'Administrativo',
    subtitle: 'Ventas, Stock & Equipo',
    deviceLabel: 'Panel Gerencial',
    description: 'Dashboard de ventas, control de inventario, proveedores y administración de empleados.',
  },
  {
    id: 'contador',
    label: 'Contador',
    subtitle: 'Contabilidad & Facturas',
    deviceLabel: 'Suite Contable',
    description: 'Libro diario, facturas electrónicas, impuestos (IVA), egresos y estado de resultados.',
  },
];

export const MENU_CATEGORIES = ['Todos', 'Entradas', 'Platos Fuertes', 'Bebidas', 'Postres'];

export const WEEKLY_SALES = [
  { day: 'Lun', salon: 1240, web: 380 },
  { day: 'Mar', salon: 1490, web: 410 },
  { day: 'Mié', salon: 1780, web: 520 },
  { day: 'Jue', salon: 2310, web: 640 },
  { day: 'Vie', salon: 3420, web: 910 },
  { day: 'Sáb', salon: 4180, web: 1150 },
  { day: 'Dom', salon: 2890, web: 890 },
];
