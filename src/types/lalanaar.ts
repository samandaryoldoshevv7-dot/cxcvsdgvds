export type WorkspaceMode = 'shaharcha' | 'panel' | 'guide' | 'original';

export type UserRole = 'admin' | 'rahbar' | 'operator' | 'diler' | 'haydovchi';

export type PanelRoute =
  | 'home'
  | 'orders'
  | 'order_detail'
  | 'calls'
  | 'map'
  | 'chat'
  | 'tasks'
  | 'stock'
  | 'kassa'
  | 'stats'
  | 'shops'
  | 'shop_detail'
  | 'products'
  | 'product_detail'
  | 'users'
  | 'jamoa'
  | 'audit'
  | 'profile'
  | 'login_preview';

export type OrderStatus =
  | 'yangi'
  | 'dilerda'
  | 'haydovchida'
  | 'yolda'
  | 'yakunlangan'
  | 'bekor';

export type OrderSource = 'Ilova' | 'Telegram bot' | "Qo'ng'iroq";

export interface OrderItem {
  productId: string;
  name: string;
  blocks: number;
  unitPrice: number; // per bottle/unit
  unitsPerBlock: number;
}

export interface OrderEvent {
  time: string;
  actor: string;
  text: string;
}

export interface Order {
  id: number;
  shopId: string;
  shopName: string;
  district: string;
  source: OrderSource;
  status: OrderStatus;
  createdAt: string;
  waitMinutes: number;
  driverId?: string;
  driverName?: string;
  items: OrderItem[];
  damagedDeduction: number;
  cashCollected: boolean;
  cancelReason?: string;
  calledConfirmed?: boolean;
  notes: string[];
  history: OrderEvent[];
}

export interface Product {
  id: string;
  name: string;
  category: string;
  unitsPerBlock: number;
  price: number;
  costPrice: number | null;
  stockBlocks: number;
  reservedBlocks: number;
  minStock: number;
  active: boolean;
  priceHistory: { date: string; by: string; from: number; to: number; reason: string }[];
}

export type ShopSegment = 'faol' | 'jim' | 'yangi';

export interface Shop {
  id: string;
  name: string;
  owner: string;
  phone: string;
  district: string;
  address: string;
  segment: ShopSegment;
  lastOrderDate: string;
  daysSilent: number;
  monthlyTotal: number;
  debt: number;
  rating: number;
  verified: boolean;
  coords: { x: number; y: number };
  callStatus?: 'navbat' | 'kotarmadi' | 'keyinroq' | 'kerak_emas' | 'buyurtma_oldi';
}

export interface Employee {
  id: string;
  name: string;
  initials: string;
  login: string;
  role: UserRole;
  phone: string;
  active: boolean;
  inShift: boolean;
  lastLogin: string;
  todayDone: number;
  dailyPlan: number;
  driverCash: number;
  driverLocation?: { x: number; y: number; district: string; stoppedMinutes?: number };
}

export type TaskStatus = 'yangi' | 'ishda' | 'tekshiruvda' | 'yopildi' | 'bekor';

export type DismissReason = 'notogri_signal' | 'ataylab' | 'keyinroq';

export interface PanelTask {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeRole: UserRole;
  dueLabel: string;
  overdue: boolean;
  status: TaskStatus;
  agentId?: AgentId;
  proposalId?: string;
  linkedOrderId?: number;
  linkedProductId?: string;
  linkedShopId?: string;
  ruleKey?: string;
  telegramSent: boolean;
  completionNote?: string;
  agentFeedback?: string;
  reopenCount: number;
  createdAt: string;
}

export type HealthColor = 'green' | 'yellow' | 'red' | 'gray';

export type AgentId =
  | 'bosh'
  | 'qabulchi'
  | 'dispetcher'
  | 'kassir'
  | 'operator_yordamchi'
  | 'omborchi'
  | 'qorovul'
  | 'dokon_kuzatuvchi'
  | 'arxivchi';

export type BuildingId =
  | 'minora'
  | 'panel'
  | 'bot'
  | 'operator'
  | 'dokonlar'
  | 'ombor'
  | 'garaj'
  | 'kassa'
  | 'server'
  | 'baza'
  | 'zaxira';

export type DistrictZone = 'Markaz' | 'Savdo' | 'Sanoat' | 'Moliya' | 'Texnik';

export type AutonomyLevel = 0 | 1 | 2 | 3;

export interface AgentInfo {
  id: AgentId;
  name: string;
  buildingId: BuildingId;
  stage: 'prod' | 'staging' | 'signal_only';
  roleSummary: string;
  rules: string[];
  autonomy: AutonomyLevel;
  lockedReason?: string;
  falsePositiveRate: number;
  savedCount: number;
}

export interface BuildingMetricLight {
  key: 'speed' | 'load' | 'errors' | 'capacity';
  label: string;
  value: string;
  status: HealthColor;
}

export interface BuildingLayerInfo {
  floor: number;
  title: string;
  summary: string;
  items: string[];
}

export interface BuildingSpec {
  id: BuildingId;
  name: string;
  shortName: string;
  zone: DistrictZone;
  description: string;
  agentId?: AgentId;
  panelRoute: PanelRoute;
  pos: [number, number]; // x, z in 3D world
  size: [number, number, number]; // w, h, d
  accent: string;
  lights: BuildingMetricLight[];
  layers: BuildingLayerInfo[];
}

export interface AgentProposal {
  id: string;
  agentId: AgentId;
  buildingId: BuildingId;
  ruleKey: string;
  groupTitle: string;
  title: string;
  detail: string;
  severity: 'normal' | 'high';
  status: 'ochiq' | 'yopilgan' | 'rad';
  dismissReason?: DismissReason;
  linkedOrderId?: number;
  linkedProductId?: string;
  linkedShopId?: string;
  taskId?: string;
  createdAt: string;
  dueLabel: string;
  overdue: boolean;
}

export interface AgentMessage {
  id: string;
  from: AgentId;
  to: AgentId;
  fromBuilding: BuildingId;
  toBuilding: BuildingId;
  text: string;
  time: string;
  active: boolean;
}

export interface ChatThread {
  id: string;
  kind: 'dokon' | 'jamoa';
  title: string;
  subtitle: string;
  shopId?: string;
  unread: number;
  telegramLinked: boolean;
  messages: { id: string; sender: 'me' | 'them'; author: string; text: string; time: string }[];
}

export interface AuditEntry {
  id: string;
  time: string;
  actor: string;
  role: UserRole | 'agent';
  category: 'pul' | 'narx' | 'bekor' | 'parol' | 'buyurtma' | 'agent' | 'tizim';
  important: boolean;
  suspicious?: boolean;
  text: string;
  linkedOrderId?: number;
}

export interface TruckEvent {
  id: string;
  orderId: number;
  label: string;
  route: BuildingId[];
  createdAt: number;
}

export interface GuideQuestion {
  id: number;
  section: 'A' | 'B' | 'C' | 'D' | 'E';
  sectionTitle: string;
  question: string;
  taklif: string;
  nega: string;
  bosqich: string;
  xavf: string;
  topImpact?: boolean;
}

export interface RoadmapStep {
  id: string;
  dayRange: string;
  phase: string;
  title: string;
  action: string;
  verify: string;
  impact: 'yuqori' | 'orta';
}

export interface PageStructureOption {
  id: string;
  group: string;
  name: string;
  purpose: string;
  roles: string;
  recommended: 1 | 2 | 3;
  why: string;
  ideas: [string, string, string];
}

export interface ToastItem {
  id: string;
  text: string;
  tone: 'info' | 'ok' | 'warn' | 'err';
}
