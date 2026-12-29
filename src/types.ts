export type StoreStatus = 'authorized' | 'expiring';

export interface StoreItem {
  id: string;
  name: string;
  platform: '天猫';
  category: string;
  wangwang: string;
  status: StoreStatus;
  authExpireAt: string;
  lastSyncAt: string;
  commissionRate: number; // 天猫平台扣点率，例如 0.035
  adRate: number; // 推广费占比，例如 0.082
  color: string;
}

export type ProductArtType =
  | 'table'
  | 'chair'
  | 'lamp'
  | 'sofa'
  | 'tea'
  | 'mug'
  | 'pot'
  | 'plate'
  | 'charger'
  | 'keyboard'
  | 'hub'
  | 'stand'
  | 'candle'
  | 'diffuser'
  | 'silk'
  | 'vase';

export interface ProductItem {
  id: string;
  skuCode: string;
  name: string;
  spec: string;
  category: string;
  storeId: string;
  price: number;
  cost: number;
  stock: number;
  safetyStock: number;
  sales30d: number;
  status: 'on_sale' | 'off_sale';
  artType: ProductArtType;
  warehouse: '华东嘉兴主仓' | '华南佛山仓' | '华北廊坊仓';
  sharedPool: number;
  allocations: { storeId: string; allocated: number }[];
}

export type OrderStatus =
  | 'pending_payment'
  | 'pending_shipment'
  | 'shipped'
  | 'completed'
  | 'after_sale'
  | 'refunded';

export interface OrderItemLine {
  productId: string;
  skuCode: string;
  name: string;
  spec: string;
  artType: ProductArtType;
  price: number;
  cost: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderNo: string;
  storeId: string;
  buyerNick: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  createdAt: string; // YYYY-MM-DD HH:mm:ss
  paidAt?: string;
  shippedAt?: string;
  status: OrderStatus;
  items: OrderItemLine[];
  totalAmount: number;
  totalCost: number;
  logisticsCompany?: string;
  trackingNo?: string;
  buyerNote?: string;
  afterSaleReason?: string;
  afterSaleResolution?: string;
  isSyncedDelta?: boolean; // 标记为当日新增同步订单，用于实时叠加看板统计
  refundedDelta?: boolean; // 标记为本次会话内同意退款的订单
}

export interface DailyStoreMetric {
  date: string; // YYYY-MM-DD
  storeId: string;
  gmv: number;
  refundAmount: number;
  orders: number;
  cost: number;
}

export interface SystemSettings {
  companyName: string;
  creditCode: string;
  defaultWarehouse: string;
  autoSyncInterval: string;
  lowStockThreshold: number;
  autoAuditOrders: boolean;
  smsNotifyOnAlert: boolean;
}

export interface AuthSession {
  loggedIn: boolean;
  userEmail: string;
  userName: string;
  roleName: string;
  loginAt: string;
}

export interface AppState {
  session: AuthSession;
  stores: StoreItem[];
  products: ProductItem[];
  orders: OrderRecord[];
  dailyMetrics: DailyStoreMetric[];
  settings: SystemSettings;
  lastGlobalSyncAt: string;
}

export type TimeRangeKey = 'today' | '7d' | '30d';
