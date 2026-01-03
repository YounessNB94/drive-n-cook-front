export type FranchiseApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PaymentMethod = 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'POINTS';
export type SupplyOrderStatus = 'DRAFT' | 'CONFIRMED' | 'READY' | 'COLLECTED';
export type AppointmentType = 'SUPPLY_PICKUP' | 'TRUCK_PICKUP';
export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
export type SaleChannel = 'ON_SITE' | 'RESERVATION';
export type RevenueGranularity = 'day' | 'week' | 'month';
export type ReportType = 'SALES_STATS' | 'TOP_ITEMS' | 'REVENUE';
export type ReportStatus = 'PENDING' | 'READY' | 'FAILED';
export type MenuStatus = 'DRAFT' | 'PUBLISHED';
export type CustomerOrderType = 'ON_SITE' | 'RESERVATION';
export type CustomerOrderStatus = 'CREATED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
export type TruckStatus = 'ASSIGNED' | 'IN_SERVICE' | 'IN_REPAIR';
export type IncidentStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Franchisee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  companyName: string;
  address: string;
  createdAt: string;
  avatarUrl?: string;
  accentColor?: string;
}

export interface FranchiseApplication {
  id: number;
  status: FranchiseApplicationStatus;
  paid: boolean;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FranchiseApplicationRequest {
  note: string;
}

export interface FranchiseApplicationPatch {
  paid?: boolean;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
}

export interface Warehouse {
  id: number;
  name: string;
  address: string;
  phone?: string;
}

export interface InventoryItem {
  id: number;
  warehouseId: number;
  name: string;
  unit: string;
  availableQuantity: number;
}

export interface SupplyOrder {
  id: number;
  code: string;
  status: SupplyOrderStatus;
  pickupWarehouseId?: number;
  pickupWarehouseName?: string;
  plannedDate?: string;
  paid: boolean;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupplyOrderPatch {
  pickupWarehouseId?: number;
  status?: SupplyOrderStatus;
  paid?: boolean;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
}

export interface SupplyOrderItem {
  id: number;
  supplyOrderId: number;
  inventoryItemId: number;
  inventoryItemName: string;
  unit: string;
  quantity: number;
}

export interface SupplyOrderItemPatch {
  quantity: number;
}

export interface Appointment {
  id: number;
  type: AppointmentType;
  warehouseId: number;
  warehouseName: string;
  supplyOrderId?: number;
  supplyOrderCode?: string;
  truckId?: number;
  truckName?: string;
  datetime: string;
  status: AppointmentStatus;
}

export interface Truck {
  id: number;
  name: string;
  plateNumber: string;
  status?: TruckStatus;
  currentWarehouseId?: number;
  currentWarehouseName?: string;
}

export interface Incident {
  id: number;
  truckId: number;
  description: string;
  status: IncidentStatus;
  severity?: IncidentSeverity;
  createdAt: string;
  resolvedAt?: string;
}

export interface MaintenanceRecord {
  id: number;
  truckId: number;
  date: string;
  description: string;
}

export interface Sale {
  id: number;
  date: string;
  menuItemId?: number;
  quantity: number;
  totalAmount: number;
  channel: SaleChannel;
}

export interface RevenuePoint {
  periodStart: string;
  periodEnd: string;
  amount: number;
  granularity?: RevenueGranularity;
}

export interface ReportRequestPayload {
  type: ReportType;
  from: string;
  to: string;
}

export interface Report {
  id: number;
  type: ReportType;
  from: string;
  to: string;
  status: ReportStatus;
  createdAt: string;
  readyAt?: string;
}

export interface Menu {
  id: number;
  status: MenuStatus;
  updatedAt: string;
}

export interface MenuItem {
  id: number;
  menuId: number;
  name: string;
  priceCash: number;
  pointsPrice?: number;
  available: boolean;
}

export interface LoyaltyCard {
  id: number;
  customerRef: string;
  code: string;
  pointsBalance: number;
  createdAt: string;
}

export interface CustomerOrder {
  id: number;
  type: CustomerOrderType;
  status: CustomerOrderStatus;
  loyaltyCardId?: number;
  paid: boolean;
  paymentMethod?: Extract<PaymentMethod, 'CASH' | 'POINTS'>;
  totalCash: number;
  totalPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerOrderItem {
  id: number;
  customerOrderId: number;
  menuItemId: number;
  quantity: number;
}

export interface SalesSnapshot {
  todayAmount: number;
  trendVsYesterday: number;
}

export interface FranchiseTerms {
  version: string;
  entryFeeText: string;
  royaltyText: string;
  supplyRuleText: string;
  content: string;
}

export const mockFranchisee: Franchisee = {
  id: 42,
  firstName: 'Clara',
  lastName: 'Rousseau',
  email: 'clara.rousseau@example.com',
  phone: '+33 6 45 87 12 90',
  companyName: 'Camion Vert Paris Nord',
  address: '54 avenue du Front Populaire, 93210 Saint-Denis, France',
  createdAt: '2024-06-15T10:12:00Z',
  avatarUrl: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80',
  accentColor: '#2F5D50',
};

export const mockApplications: FranchiseApplication[] = [
  {
    id: 301,
    status: 'PENDING',
    paid: true,
    paymentMethod: 'BANK_TRANSFER',
    paymentRef: 'VIR-4587',
    createdAt: '2025-12-18T09:32:00Z',
    updatedAt: '2025-12-20T16:10:00Z',
  },
  {
    id: 296,
    status: 'APPROVED',
    paid: true,
    paymentMethod: 'CARD',
    paymentRef: 'CB-9931',
    createdAt: '2025-11-02T14:05:00Z',
    updatedAt: '2025-11-15T08:45:00Z',
  },
  {
    id: 284,
    status: 'REJECTED',
    paid: false,
    createdAt: '2025-09-10T10:20:00Z',
    updatedAt: '2025-09-18T12:05:00Z',
  },
];

export const mockSupplyOrders: SupplyOrder[] = [
  {
    id: 880,
    code: 'SO-880',
    status: 'CONFIRMED',
    pickupWarehouseId: 12,
    pickupWarehouseName: 'Hub Saint-Denis',
    plannedDate: '2026-01-04T07:30:00Z',
    paid: false,
    createdAt: '2025-12-22T08:15:00Z',
    updatedAt: '2025-12-28T10:45:00Z',
  },
  {
    id: 874,
    code: 'SO-874',
    status: 'READY',
    pickupWarehouseId: 11,
    pickupWarehouseName: 'Dépôt Nanterre',
    plannedDate: '2025-12-28T08:00:00Z',
    paid: true,
    paymentMethod: 'CARD',
    paymentRef: 'CB-0042',
    createdAt: '2025-12-10T14:02:00Z',
    updatedAt: '2025-12-26T09:20:00Z',
  },
  {
    id: 861,
    code: 'SO-861',
    status: 'DRAFT',
    pickupWarehouseId: 18,
    pickupWarehouseName: 'Plateforme Montreuil',
    paid: false,
    createdAt: '2025-12-01T11:30:00Z',
    updatedAt: '2025-12-15T16:00:00Z',
  },
];

export const mockSupplyOrderItemsByOrderId: Record<number, SupplyOrderItem[]> = {
  880: [
    {
      id: 5001,
      supplyOrderId: 880,
      inventoryItemId: 9001,
      inventoryItemName: 'Pain brioche signature',
      unit: 'pièce',
      quantity: 180,
    },
    {
      id: 5002,
      supplyOrderId: 880,
      inventoryItemId: 9003,
      inventoryItemName: 'Sauce Chimichurri verte',
      unit: 'bidon 2L',
      quantity: 6,
    },
  ],
  874: [
    {
      id: 5101,
      supplyOrderId: 874,
      inventoryItemId: 9201,
      inventoryItemName: 'Huile d’olive AOP',
      unit: 'bidon 5L',
      quantity: 4,
    },
  ],
  861: [],
};

export const mockAppointments: Appointment[] = [
  {
    id: 511,
    type: 'SUPPLY_PICKUP',
    warehouseId: 12,
    warehouseName: 'Hub Saint-Denis',
    supplyOrderId: 880,
    supplyOrderCode: 'SO-880',
    datetime: '2026-01-04T07:30:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 498,
    type: 'TRUCK_PICKUP',
    warehouseId: 18,
    warehouseName: 'Plateforme Montreuil',
    truckId: 301,
    truckName: 'Camion Atlas',
    datetime: '2026-01-02T09:00:00Z',
    status: 'COMPLETED',
  },
];

export const mockSalesSnapshot: SalesSnapshot = {
  todayAmount: 3280,
  trendVsYesterday: 12,
};

export const mockFranchiseTerms: FranchiseTerms = {
  version: '2025-01',
  entryFeeText: '50 000 € (camion personnalisé inclus)',
  royaltyText: '4% du chiffre mensuel + 320 € support réseau',
  supplyRuleText: '80% des matières premières via les entrepôts partenaires',
  content:
    'Le franchisé exploite un camion gourmet identitaire Driv’n Cook. Le contrat prévoit un accompagnement national, un accès prioritaire aux entrepôts et un plan média d’ouverture. La marge cible repose sur un mix midi corporate + événements privés. Les engagements RSE incluent sourcing responsable, packaging recyclable et reporting mensuel.',
};

export const mockTrucks: Truck[] = [
  {
    id: 301,
    name: 'Camion Atlas',
    plateNumber: 'GT-908-LP',
    status: 'IN_SERVICE',
    currentWarehouseId: 12,
    currentWarehouseName: 'Hub Saint-Denis',
  },
  {
    id: 315,
    name: 'Camion Emeraude',
    plateNumber: 'FX-552-BN',
    status: 'ASSIGNED',
    currentWarehouseId: 18,
    currentWarehouseName: 'Plateforme Montreuil',
  },
];

export const mockTruckIncidents: Incident[] = [
  {
    id: 9101,
    truckId: 301,
    description: 'Vibration à grande vitesse détectée',
    status: 'IN_PROGRESS',
    severity: 'HIGH',
    createdAt: '2025-12-30T07:45:00Z',
  },
  {
    id: 9097,
    truckId: 301,
    description: 'Panne du module réfrigéré arrière',
    status: 'OPEN',
    severity: 'MEDIUM',
    createdAt: '2025-12-28T16:10:00Z',
  },
  {
    id: 9074,
    truckId: 301,
    description: 'Remplacement charnière service',
    status: 'RESOLVED',
    severity: 'LOW',
    createdAt: '2025-12-18T09:15:00Z',
    resolvedAt: '2025-12-19T13:40:00Z',
  },
];

export const mockIncidentById: Record<number, Incident> = mockTruckIncidents.reduce((acc, incident) => {
  acc[incident.id] = incident;
  return acc;
}, {} as Record<number, Incident>);

export const mockFocusedIncidentId: number | null = mockTruckIncidents.length > 0 ? mockTruckIncidents[0].id : null;

export const mockTruckMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: 7801,
    truckId: 301,
    date: '2025-12-20T08:30:00Z',
    description: 'Vidange moteur + filtre à huile',
  },
  {
    id: 7755,
    truckId: 301,
    date: '2025-11-25T14:00:00Z',
    description: 'Contrôle système électrique et batterie auxiliaire',
  },
  {
    id: 7702,
    truckId: 301,
    date: '2025-10-10T10:15:00Z',
    description: 'Changement pneus arrière',
  },
];

export const mockWarehouses: Warehouse[] = [
  {
    id: 12,
    name: 'Hub Saint-Denis',
    address: '18 rue des Entrepôts, 93200 Saint-Denis',
    phone: '+33 1 48 20 10 10',
  },
  {
    id: 18,
    name: 'Plateforme Montreuil',
    address: '5 avenue du Progrès, 93100 Montreuil',
    phone: '+33 1 43 63 22 11',
  },
  {
    id: 25,
    name: 'Base Orly Logistique',
    address: 'Zone Cargo 3, 94310 Orly',
  },
];

export const mockInventoryByWarehouse: Record<number, InventoryItem[]> = {
  12: [
    { id: 9001, warehouseId: 12, name: 'Pain brioche signature', unit: 'pièce', availableQuantity: 420 },
    { id: 9002, warehouseId: 12, name: 'Boeuf effiloché confit', unit: 'kg', availableQuantity: 38 },
    { id: 9003, warehouseId: 12, name: 'Sauce Chimichurri verte', unit: 'bidon 2L', availableQuantity: 14 },
  ],
  18: [
    { id: 9101, warehouseId: 18, name: 'Galettes maïs bio', unit: 'pièce', availableQuantity: 260 },
    { id: 9102, warehouseId: 18, name: 'Fromage tomme affinée', unit: 'kg', availableQuantity: 22 },
  ],
  25: [
    { id: 9201, warehouseId: 25, name: 'Huile d’olive AOP', unit: 'bidon 5L', availableQuantity: 9 },
    { id: 9202, warehouseId: 25, name: 'Mix aromatique signature', unit: 'sachet', availableQuantity: 120 },
    { id: 9203, warehouseId: 25, name: 'Boissons artisanales agrumes', unit: 'caisse 24', availableQuantity: 35 },
  ],
};

export const mockMenu: Menu = {
  id: 1,
  status: 'PUBLISHED',
  updatedAt: '2025-12-27T16:45:00Z',
};

export const mockMenuItems: MenuItem[] = [
  { id: 1101, menuId: 1, name: 'Signature Burger Vert', priceCash: 14.5, pointsPrice: 1100, available: true },
  { id: 1102, menuId: 1, name: 'Wrap Croquant Orly', priceCash: 12.9, pointsPrice: 980, available: true },
  { id: 1103, menuId: 1, name: 'Bowl Montreuil Vegan', priceCash: 11.2, available: true },
  { id: 1104, menuId: 1, name: 'Dessert Chocolat Noir', priceCash: 6.4, available: true },
];

export const mockLoyaltyCards: LoyaltyCard[] = [
  {
    id: 801,
    customerRef: 'Nina / 06 88 11 22 33',
    code: 'NINA-3382',
    pointsBalance: 1800,
    createdAt: '2025-03-02T11:45:00Z',
  },
  {
    id: 802,
    customerRef: 'Thomas / thomas@studio.fr',
    code: 'THOM-5581',
    pointsBalance: 640,
    createdAt: '2025-07-19T08:30:00Z',
  },
  {
    id: 803,
    customerRef: 'Entreprise GreenWave',
    code: 'GREEN-9020',
    pointsBalance: 3250,
    createdAt: '2025-10-04T15:12:00Z',
  },
];

const buildOrderTotals = (items: CustomerOrderItem[]): { totalCash: number; totalPoints: number } => {
  return items.reduce(
    (acc, item) => {
      const menu = mockMenuItems.find((menuItem) => menuItem.id === item.menuItemId);
      const cash = (menu?.priceCash ?? 0) * item.quantity;
      const points = (menu?.pointsPrice ?? 0) * item.quantity;
      return { totalCash: acc.totalCash + cash, totalPoints: acc.totalPoints + points };
    },
    { totalCash: 0, totalPoints: 0 },
  );
};

export const mockCustomerOrderItemsByOrderId: Record<number, CustomerOrderItem[]> = {
  9101: [
    { id: 1, customerOrderId: 9101, menuItemId: 1101, quantity: 4 },
    { id: 2, customerOrderId: 9101, menuItemId: 1104, quantity: 4 },
  ],
  9102: [
    { id: 3, customerOrderId: 9102, menuItemId: 1102, quantity: 6 },
  ],
};

export const mockCustomerOrders: CustomerOrder[] = Object.entries(mockCustomerOrderItemsByOrderId).map(([orderId, items]) => {
  const totals = buildOrderTotals(items);
  const numericId = Number(orderId);
  if (numericId === 9101) {
    return {
      id: numericId,
      type: 'ON_SITE',
      status: 'READY',
      loyaltyCardId: 801,
      paid: true,
      paymentMethod: 'CASH',
      totalCash: totals.totalCash,
      totalPoints: totals.totalPoints,
      createdAt: '2025-12-27T11:20:00Z',
      updatedAt: '2025-12-28T09:05:00Z',
    };
  }
  return {
    id: numericId,
    type: 'RESERVATION',
    status: 'PREPARING',
    paid: false,
    totalCash: totals.totalCash,
    totalPoints: totals.totalPoints,
    createdAt: '2025-12-29T15:40:00Z',
    updatedAt: '2025-12-29T15:40:00Z',
  };
});

export const mockSales: Sale[] = [
  {
    id: 7001,
    date: '2025-12-27T12:10:00Z',
    menuItemId: 1101,
    quantity: 12,
    totalAmount: 174,
    channel: 'ON_SITE',
  },
  {
    id: 7002,
    date: '2025-12-27T13:45:00Z',
    menuItemId: 1102,
    quantity: 8,
    totalAmount: 103.2,
    channel: 'RESERVATION',
  },
  {
    id: 7003,
    date: '2025-12-28T10:05:00Z',
    menuItemId: 1103,
    quantity: 6,
    totalAmount: 67.2,
    channel: 'ON_SITE',
  },
  {
    id: 7004,
    date: '2025-12-28T11:20:00Z',
    menuItemId: 1104,
    quantity: 10,
    totalAmount: 64,
    channel: 'ON_SITE',
  },
  {
    id: 7005,
    date: '2025-12-29T18:30:00Z',
    menuItemId: 1101,
    quantity: 5,
    totalAmount: 72.5,
    channel: 'RESERVATION',
  },
];

export const mockRevenues: RevenuePoint[] = [
  {
    periodStart: '2025-12-22',
    periodEnd: '2025-12-28',
    amount: 18250,
    granularity: 'week',
  },
  {
    periodStart: '2025-12-29',
    periodEnd: '2026-01-04',
    amount: 19580,
    granularity: 'week',
  },
  {
    periodStart: '2026-01-05',
    periodEnd: '2026-01-11',
    amount: 20540,
    granularity: 'week',
  },
];

export const mockReports: Report[] = [
  {
    id: 1001,
    type: 'SALES_STATS',
    from: '2025-12-01',
    to: '2025-12-15',
    status: 'READY',
    createdAt: '2025-12-15T09:40:00Z',
    readyAt: '2025-12-15T09:42:00Z',
  },
  {
    id: 1002,
    type: 'TOP_ITEMS',
    from: '2025-12-16',
    to: '2025-12-30',
    status: 'PENDING',
    createdAt: '2025-12-30T18:10:00Z',
  },
  {
    id: 1003,
    type: 'REVENUE',
    from: '2025-11-01',
    to: '2025-12-31',
    status: 'FAILED',
    createdAt: '2025-12-31T07:25:00Z',
  },
];
