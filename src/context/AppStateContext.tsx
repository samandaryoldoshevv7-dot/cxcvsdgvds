import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BUILDINGS,
  INITIAL_AGENTS,
  INITIAL_AGENT_MESSAGES,
  INITIAL_AUDIT,
  INITIAL_CHATS,
  INITIAL_EMPLOYEES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_PROPOSALS,
  INITIAL_SHOPS,
  INITIAL_TASKS,
  ROLE_LABELS,
  calcOrderTotal,
  formatSom,
} from '../data/seedData';
import { PAGE_STRUCTURE_OPTIONS } from '../data/guideData';
import type {
  AgentId,
  AgentInfo,
  AgentMessage,
  AgentProposal,
  AuditEntry,
  AutonomyLevel,
  BuildingId,
  ChatThread,
  DismissReason,
  Employee,
  HealthColor,
  Order,
  OrderItem,
  OrderStatus,
  PanelRoute,
  PanelTask,
  Product,
  Shop,
  TaskStatus,
  ToastItem,
  TruckEvent,
  UserRole,
  WorkspaceMode,
} from '../types/lalanaar';

const STORAGE_KEY = 'lal_anaar_unified_v13_state';

interface PersistedState {
  dark: boolean;
  mode: WorkspaceMode;
  role: UserRole;
  orders: Order[];
  products: Product[];
  shops: Shop[];
  employees: Employee[];
  agents: AgentInfo[];
  proposals: AgentProposal[];
  tasks: PanelTask[];
  agentMessages: AgentMessage[];
  chats: ChatThread[];
  audit: AuditEntry[];
  agentsStopped: boolean;
  dailyGoal: number;
  kassaInSafe: number;
  kassaInBank: number;
  dayClosed: boolean;
  inShift: boolean;
  readQuestions: number[];
  doneRoadmap: string[];
  pageChoices: Record<string, { choice: 1 | 2 | 3; note: string }>;
}

function defaultPageChoices(): Record<string, { choice: 1 | 2 | 3; note: string }> {
  const map: Record<string, { choice: 1 | 2 | 3; note: string }> = {};
  for (const p of PAGE_STRUCTURE_OPTIONS) {
    map[p.id] = { choice: p.recommended, note: '' };
  }
  return map;
}

function createInitialState(): PersistedState {
  return {
    dark: false,
    mode: 'shaharcha',
    role: 'admin',
    orders: INITIAL_ORDERS,
    products: INITIAL_PRODUCTS,
    shops: INITIAL_SHOPS,
    employees: INITIAL_EMPLOYEES,
    agents: INITIAL_AGENTS,
    proposals: INITIAL_PROPOSALS,
    tasks: INITIAL_TASKS,
    agentMessages: INITIAL_AGENT_MESSAGES,
    chats: INITIAL_CHATS,
    audit: INITIAL_AUDIT,
    agentsStopped: false,
    dailyGoal: 12000000,
    kassaInSafe: 2140000,
    kassaInBank: 4850000,
    dayClosed: false,
    inShift: true,
    readQuestions: [],
    doneRoadmap: [],
    pageChoices: defaultPageChoices(),
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...createInitialState(),
      ...parsed,
      pageChoices: { ...defaultPageChoices(), ...(parsed.pageChoices || {}) },
    };
  } catch {
    return createInitialState();
  }
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export interface GroupedProposal {
  key: string;
  agentId: AgentId;
  buildingId: BuildingId;
  ruleKey: string;
  groupTitle: string;
  items: AgentProposal[];
  overdueCount: number;
  highCount: number;
}

interface AppStateContextValue extends PersistedState {
  panelRoute: PanelRoute;
  selectedOrderId: number;
  selectedShopId: string;
  selectedProductId: string;
  toasts: ToastItem[];
  truckEvents: TruckEvent[];
  groupedProposals: GroupedProposal[];
  buildingHealth: Record<BuildingId, HealthColor>;
  setDark: (v: boolean) => void;
  setMode: (m: WorkspaceMode) => void;
  setRole: (r: UserRole) => void;
  navigatePanel: (route: PanelRoute, entityId?: number | string) => void;
  openInPanel: (route: PanelRoute, entityId?: number | string) => void;
  pushToast: (text: string, tone?: ToastItem['tone']) => void;
  toggleShift: () => void;
  setDailyGoal: (v: number) => void;
  // Orders
  advanceOrderStatus: (orderId: number, next: OrderStatus, opts?: { driverId?: string; reason?: string }) => void;
  bulkConfirmOrders: (ids: number[]) => void;
  bulkAssignDriver: (ids: number[], driverId: string) => void;
  markOrderCalled: (orderId: number) => void;
  addOrderNote: (orderId: number, note: string) => void;
  applyOrderDamage: (orderId: number, deduction: number, reason: string) => void;
  createPhoneOrder: (shopId: string, items: OrderItem[], note?: string) => Order | null;
  // Stock & products
  addStockIn: (productId: string, blocks: number, note?: string) => void;
  updateProduct: (productId: string, patch: { name?: string; price?: number; costPrice?: number | null; reason?: string }) => void;
  // Shops
  updateShop: (shopId: string, patch: Partial<Shop>) => void;
  setShopCallStatus: (shopId: string, status: NonNullable<Shop['callStatus']>) => void;
  // Kassa
  acceptDriverCash: (driverId: string) => void;
  closeCashDay: () => void;
  // Employees
  addEmployee: (emp: { name: string; login: string; role: UserRole; phone: string }) => void;
  toggleEmployeeActive: (empId: string, reason?: string) => void;
  resetEmployeePassword: (empId: string) => string;
  // Chat
  sendChatMessage: (threadId: string, text: string) => void;
  // Tasks & Agent Loop
  createTask: (t: { title: string; description: string; assigneeId: string; dueLabel: string; linkedOrderId?: number }) => void;
  setTaskStatus: (taskId: string, status: TaskStatus, note?: string) => void;
  dismissProposal: (proposalId: string, reason: DismissReason) => void;
  runAgentCheck: (silent?: boolean) => { closed: number; reopened: number };
  toggleAgentsStop: (reason: string) => void;
  setAgentAutonomy: (agentId: AgentId, level: AutonomyLevel) => void;
  triggerDemoTruck: (orderId?: number) => void;
  // Guide
  toggleReadQuestion: (id: number) => void;
  toggleDoneRoadmap: (id: string) => void;
  setPageChoice: (pageId: string, choice: 1 | 2 | 3, note?: string) => void;
  resetDemoState: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [panelRoute, setPanelRoute] = useState<PanelRoute>('home');
  const [selectedOrderId, setSelectedOrderId] = useState<number>(1212);
  const [selectedShopId, setSelectedShopId] = useState<string>('s1');
  const [selectedProductId, setSelectedProductId] = useState<string>('p1');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [truckEvents, setTruckEvents] = useState<TruckEvent[]>([
    { id: 'tr-init', orderId: 1206, label: '№ 1206 · Surxon Savdo', route: ['garaj', 'ombor', 'dokonlar', 'kassa'], createdAt: Date.now() },
  ]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.dark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [state.dark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const pushToast = useCallback((text: string, tone: ToastItem['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const actorName = useCallback((role: UserRole) => {
    if (role === 'admin') return "Sardor Yo'ldoshev";
    if (role === 'rahbar') return 'Samandar Rahbar';
    if (role === 'operator') return 'Malika Azizova';
    if (role === 'diler') return 'Rustam Diler';
    return 'Bobur Haydovchi';
  }, []);

  const appendAudit = (
    prev: AuditEntry[],
    entry: Omit<AuditEntry, 'id' | 'time'>
  ): AuditEntry[] => [
    { ...entry, id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, time: nowTime() },
    ...prev,
  ];

  const triggerDemoTruck = useCallback((orderId = 1206) => {
    const ev: TruckEvent = {
      id: `tr-${Date.now()}`,
      orderId,
      label: `№ ${orderId} yetkazish`,
      route: ['garaj', 'ombor', 'dokonlar', 'kassa'],
      createdAt: Date.now(),
    };
    setTruckEvents((prev) => [...prev.slice(-3), ev]);
    pushToast(`Yuk mashinasi № ${orderId} yo‘lga chiqdi (Garaj → Ombor → Do‘kon → Kassa)`, 'info');
  }, [pushToast]);

  const setDark = useCallback((v: boolean) => setState((s) => ({ ...s, dark: v })), []);
  const setMode = useCallback((m: WorkspaceMode) => setState((s) => ({ ...s, mode: m })), []);
  const setRole = useCallback((r: UserRole) => {
    setState((s) => ({ ...s, role: r }));
    setPanelRoute('home');
    pushToast(`Rol almashtirildi: ${ROLE_LABELS[r]}`, 'info');
  }, [pushToast]);

  const navigatePanel = useCallback((route: PanelRoute, entityId?: number | string) => {
    if (route === 'order_detail' && typeof entityId === 'number') setSelectedOrderId(entityId);
    if (route === 'shop_detail' && typeof entityId === 'string') setSelectedShopId(entityId);
    if (route === 'product_detail' && typeof entityId === 'string') setSelectedProductId(entityId);
    setPanelRoute(route);
  }, []);

  const openInPanel = useCallback((route: PanelRoute, entityId?: number | string) => {
    navigatePanel(route, entityId);
    setState((s) => ({ ...s, mode: 'panel' }));
  }, [navigatePanel]);

  const toggleShift = useCallback(() => {
    setState((s) => {
      const next = !s.inShift;
      return {
        ...s,
        inShift: next,
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'tizim',
          important: false,
          text: next ? 'Smenani boshladi' : 'Smenani tugatdi',
        }),
      };
    });
    pushToast('Smena holati yangilandi', 'ok');
  }, [actorName, pushToast]);

  const setDailyGoal = useCallback((v: number) => {
    setState((s) => ({ ...s, dailyGoal: Math.max(1000000, v) }));
    pushToast(`Kunlik maqsad yangilandi: ${formatSom(v)}`, 'ok');
  }, [pushToast]);

  const isConditionResolved = (
    ruleKey: string | undefined,
    st: Pick<PersistedState, 'orders' | 'products' | 'employees' | 'chats' | 'shops'>,
    linked: { orderId?: number; productId?: string; shopId?: string }
  ): boolean => {
    if (!ruleKey) return true;
    if (ruleKey === 'order_unconfirmed_30m' && linked.orderId) {
      const o = st.orders.find((x) => x.id === linked.orderId);
      return !o || o.status !== 'yangi';
    }
    if (ruleKey === 'order_no_driver_60m' && linked.orderId) {
      const o = st.orders.find((x) => x.id === linked.orderId);
      return !o || (o.status !== 'dilerda' && o.status !== 'yangi');
    }
    if (ruleKey === 'driver_not_departed_2h' && linked.orderId) {
      const o = st.orders.find((x) => x.id === linked.orderId);
      return !o || o.status === 'yolda' || o.status === 'yakunlangan' || o.status === 'bekor';
    }
    if (ruleKey === 'low_stock_10' && linked.productId) {
      const p = st.products.find((x) => x.id === linked.productId);
      return !p || p.stockBlocks > 10;
    }
    if (ruleKey === 'cash_not_collected' && linked.orderId) {
      const o = st.orders.find((x) => x.id === linked.orderId);
      return !o || o.cashCollected;
    }
    if (ruleKey === 'chat_unanswered' && linked.shopId) {
      const c = st.chats.find((x) => x.shopId === linked.shopId);
      return !c || c.unread === 0;
    }
    if (ruleKey === 'shop_silent_14d' && linked.shopId) {
      const sh = st.shops.find((x) => x.id === linked.shopId);
      return !sh || sh.callStatus === 'buyurtma_oldi' || sh.daysSilent < 14;
    }
    return true;
  };

  const advanceOrderStatus = useCallback(
    (orderId: number, next: OrderStatus, opts?: { driverId?: string; reason?: string }) => {
      setState((s) => {
        const order = s.orders.find((o) => o.id === orderId);
        if (!order) return s;
        const driver = opts?.driverId ? s.employees.find((e) => e.id === opts.driverId) : undefined;
        const total = calcOrderTotal(order);
        const actor = actorName(s.role);

        const updatedOrders = s.orders.map((o) => {
          if (o.id !== orderId) return o;
          const histText =
            next === 'dilerda'
              ? 'Tasdiqlandi → Dilerda'
              : next === 'haydovchida'
              ? `${driver?.name || 'Haydovchi'} tayinlandi → Haydovchida`
              : next === 'yolda'
              ? "Yo'lga chiqdim → Yo'lda"
              : next === 'yakunlangan'
              ? `Yetkazildi (${formatSom(total)})`
              : `Bekor qilindi (Sabab: ${opts?.reason || '—'})`;
          return {
            ...o,
            status: next,
            waitMinutes: next === 'yakunlangan' || next === 'bekor' ? 0 : 1,
            driverId: driver ? driver.id : o.driverId,
            driverName: driver ? driver.name : o.driverName,
            cancelReason: next === 'bekor' ? opts?.reason : o.cancelReason,
            history: [...o.history, { time: nowTime(), actor, text: histText }],
          };
        });

        let updatedEmployees = s.employees;
        if (next === 'yakunlangan' && order.driverId) {
          updatedEmployees = s.employees.map((e) =>
            e.id === order.driverId ? { ...e, driverCash: e.driverCash + total, todayDone: e.todayDone + 1 } : e
          );
        }

        let updatedProducts = s.products;
        if (next === 'haydovchida') {
          updatedProducts = s.products.map((p) => {
            const it = order.items.find((x) => x.productId === p.id);
            if (!it) return p;
            return { ...p, reservedBlocks: p.reservedBlocks + it.blocks };
          });
        } else if (next === 'yakunlangan') {
          updatedProducts = s.products.map((p) => {
            const it = order.items.find((x) => x.productId === p.id);
            if (!it) return p;
            return {
              ...p,
              stockBlocks: Math.max(0, p.stockBlocks - it.blocks),
              reservedBlocks: Math.max(0, p.reservedBlocks - it.blocks),
            };
          });
        } else if (next === 'bekor') {
          updatedProducts = s.products.map((p) => {
            const it = order.items.find((x) => x.productId === p.id);
            if (!it) return p;
            return { ...p, reservedBlocks: Math.max(0, p.reservedBlocks - it.blocks) };
          });
        }

        // Auto-sync resolved proposals if agents are active
        let updatedProposals = s.proposals;
        let updatedTasks = s.tasks;
        const tempState = { ...s, orders: updatedOrders, products: updatedProducts, employees: updatedEmployees };
        if (!s.agentsStopped) {
          updatedProposals = s.proposals.map((pr) => {
            if (pr.status !== 'ochiq') return pr;
            const ok = isConditionResolved(pr.ruleKey, tempState, {
              orderId: pr.linkedOrderId,
              productId: pr.linkedProductId,
              shopId: pr.linkedShopId,
            });
            return ok ? { ...pr, status: 'yopilgan' } : pr;
          });
          updatedTasks = s.tasks.map((t) => {
            if (t.status === 'yopildi' || t.status === 'bekor' || !t.ruleKey) return t;
            const ok = isConditionResolved(t.ruleKey, tempState, {
              orderId: t.linkedOrderId,
              productId: t.linkedProductId,
              shopId: t.linkedShopId,
            });
            return ok
              ? { ...t, status: 'yopildi', overdue: false, agentFeedback: 'Agent tekshirdi: muammo hal bo‘ldi.' }
              : t;
          });
        }

        const cancelCountToday =
          next === 'bekor' ? s.audit.filter((a) => a.category === 'bekor').length + 1 : 0;

        return {
          ...s,
          orders: updatedOrders,
          employees: updatedEmployees,
          products: updatedProducts,
          proposals: updatedProposals,
          tasks: updatedTasks,
          audit: appendAudit(s.audit, {
            actor,
            role: s.role,
            category: next === 'bekor' ? 'bekor' : 'buyurtma',
            important: next === 'bekor' || next === 'yakunlangan',
            suspicious: cancelCountToday >= 3,
            linkedOrderId: orderId,
            text:
              next === 'bekor'
                ? `Buyurtma № ${orderId} bekor qilindi (Sabab: ${opts?.reason || '—'})`
                : `Buyurtma № ${orderId} → ${next}`,
          }),
        };
      });

      if (next === 'yolda') {
        triggerDemoTruck(orderId);
      } else {
        pushToast(`Buyurtma № ${orderId} yangilandi`, next === 'bekor' ? 'warn' : 'ok');
      }
    },
    [actorName, pushToast, triggerDemoTruck]
  );

  const bulkConfirmOrders = useCallback((ids: number[]) => {
    ids.forEach((id) => advanceOrderStatus(id, 'dilerda'));
  }, [advanceOrderStatus]);

  const bulkAssignDriver = useCallback((ids: number[], driverId: string) => {
    ids.forEach((id) => advanceOrderStatus(id, 'haydovchida', { driverId }));
  }, [advanceOrderStatus]);

  const markOrderCalled = useCallback((orderId: number) => {
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              calledConfirmed: true,
              history: [...o.history, { time: nowTime(), actor: actorName(s.role), text: "Qo'ng'iroq qilindi" }],
            }
          : o
      ),
    }));
    pushToast(`№ ${orderId} — qo‘ng‘iroq qilindi deb belgilandi`, 'ok');
  }, [actorName, pushToast]);

  const addOrderNote = useCallback((orderId: number, note: string) => {
    if (!note.trim()) return;
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              notes: [...o.notes, note.trim()],
              history: [...o.history, { time: nowTime(), actor: actorName(s.role), text: `Izoh: ${note.trim()}` }],
            }
          : o
      ),
    }));
    pushToast('Ichki izoh qo‘shildi', 'info');
  }, [actorName, pushToast]);

  const applyOrderDamage = useCallback((orderId: number, deduction: number, reason: string) => {
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              damagedDeduction: o.damagedDeduction + deduction,
              history: [
                ...o.history,
                { time: nowTime(), actor: actorName(s.role), text: `Singan/qaytarish: −${formatSom(deduction)} (${reason})` },
              ],
            }
          : o
      ),
      audit: appendAudit(s.audit, {
        actor: actorName(s.role),
        role: s.role,
        category: 'pul',
        important: true,
        linkedOrderId: orderId,
        text: `№ ${orderId} singan/qaytarish: −${formatSom(deduction)} (${reason})`,
      }),
    }));
    pushToast(`Summa ${formatSom(deduction)} ga kamaytirildi`, 'warn');
  }, [actorName, pushToast]);

  const createPhoneOrder = useCallback(
    (shopId: string, items: OrderItem[], note?: string): Order | null => {
      const shop = state.shops.find((x) => x.id === shopId);
      if (!shop || items.length === 0) return null;
      const newId = Math.max(...state.orders.map((o) => o.id), 1212) + 1;
      const created: Order = {
        id: newId,
        shopId: shop.id,
        shopName: shop.name,
        district: shop.district,
        source: "Qo'ng'iroq",
        status: 'yangi',
        createdAt: `08.12, ${nowTime()}`,
        waitMinutes: 1,
        items,
        damagedDeduction: 0,
        cashCollected: false,
        notes: note?.trim() ? [note.trim()] : [],
        history: [{ time: nowTime(), actor: actorName(state.role), text: 'Telefon buyurtma yozildi' }],
      };
      setState((s) => ({
        ...s,
        orders: [created, ...s.orders],
        shops: s.shops.map((sh) =>
          sh.id === shopId ? { ...sh, segment: 'faol', daysSilent: 0, lastOrderDate: '08.12.2026', callStatus: 'buyurtma_oldi' } : sh
        ),
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'buyurtma',
          important: false,
          linkedOrderId: newId,
          text: `Yangi telefon buyurtma № ${newId} (${shop.name})`,
        }),
      }));
      pushToast(`Buyurtma № ${newId} yaratildi`, 'ok');
      return created;
    },
    [actorName, pushToast, state.orders, state.role, state.shops]
  );

  const addStockIn = useCallback((productId: string, blocks: number, note?: string) => {
    if (blocks <= 0) return;
    setState((s) => {
      const prod = s.products.find((p) => p.id === productId);
      if (!prod) return s;
      const updatedProducts = s.products.map((p) =>
        p.id === productId ? { ...p, stockBlocks: p.stockBlocks + blocks } : p
      );
      const nextStock = prod.stockBlocks + blocks;
      const updatedProposals =
        nextStock > 10 && !s.agentsStopped
          ? s.proposals.map((pr) => (pr.linkedProductId === productId && pr.status === 'ochiq' ? { ...pr, status: 'yopilgan' as const } : pr))
          : s.proposals;
      const updatedTasks =
        nextStock > 10 && !s.agentsStopped
          ? s.tasks.map((t) =>
              t.linkedProductId === productId && t.status !== 'yopildi'
                ? { ...t, status: 'yopildi' as const, overdue: false, agentFeedback: 'Omborchi agent tekshirdi: qoldiq yetarli.' }
                : t
            )
          : s.tasks;
      return {
        ...s,
        products: updatedProducts,
        proposals: updatedProposals,
        tasks: updatedTasks,
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'tizim',
          important: false,
          text: `Ombor kirim: ${prod.name} +${blocks} blok${note ? ` (${note})` : ''}`,
        }),
      };
    });
    pushToast(`Omborga +${blocks} blok kirim qilindi`, 'ok');
  }, [actorName, pushToast]);

  const updateProduct = useCallback(
    (productId: string, patch: { name?: string; price?: number; costPrice?: number | null; reason?: string }) => {
      setState((s) => {
        const prod = s.products.find((p) => p.id === productId);
        if (!prod) return s;
        const priceChanged = patch.price !== undefined && patch.price !== prod.price;
        return {
          ...s,
          products: s.products.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  name: patch.name ?? p.name,
                  price: patch.price ?? p.price,
                  costPrice: patch.costPrice !== undefined ? patch.costPrice : p.costPrice,
                  priceHistory: priceChanged
                    ? [
                        {
                          date: '08.12.2026',
                          by: actorName(s.role),
                          from: p.price,
                          to: patch.price!,
                          reason: patch.reason || 'Narx yangilandi',
                        },
                        ...p.priceHistory,
                      ]
                    : p.priceHistory,
                }
              : p
          ),
          audit: priceChanged
            ? appendAudit(s.audit, {
                actor: actorName(s.role),
                role: s.role,
                category: 'narx',
                important: true,
                text: `${prod.name} narxi: ${formatSom(prod.price)} → ${formatSom(patch.price!)} (Sabab: ${patch.reason || '—'})`,
              })
            : s.audit,
        };
      });
      pushToast('Mahsulot ma’lumoti saqlandi', 'ok');
    },
    [actorName, pushToast]
  );

  const updateShop = useCallback((shopId: string, patch: Partial<Shop>) => {
    setState((s) => ({
      ...s,
      shops: s.shops.map((sh) => (sh.id === shopId ? { ...sh, ...patch } : sh)),
    }));
    pushToast('Do‘kon ma’lumoti saqlandi', 'ok');
  }, [pushToast]);

  const setShopCallStatus = useCallback((shopId: string, status: NonNullable<Shop['callStatus']>) => {
    setState((s) => ({
      ...s,
      shops: s.shops.map((sh) => (sh.id === shopId ? { ...sh, callStatus: status } : sh)),
    }));
    pushToast('Qo‘ng‘iroq natijasi yozildi', 'info');
  }, [pushToast]);

  const acceptDriverCash = useCallback((driverId: string) => {
    setState((s) => {
      const driver = s.employees.find((e) => e.id === driverId);
      if (!driver || driver.driverCash <= 0) return s;
      const amount = driver.driverCash;
      const updatedOrders = s.orders.map((o) =>
        o.driverId === driverId && o.status === 'yakunlangan' ? { ...o, cashCollected: true } : o
      );
      const updatedProposals = s.proposals.map((pr) =>
        pr.ruleKey === 'cash_not_collected' && pr.status === 'ochiq' && driver.id === 'e6'
          ? { ...pr, status: 'yopilgan' as const }
          : pr
      );
      const updatedTasks = s.tasks.map((t) =>
        t.ruleKey === 'cash_not_collected' && driver.id === 'e6'
          ? { ...t, status: 'yopildi' as const, overdue: false, agentFeedback: 'Kassir agent tekshirdi: pul kassada.' }
          : t
      );
      return {
        ...s,
        kassaInSafe: s.kassaInSafe + amount,
        employees: s.employees.map((e) => (e.id === driverId ? { ...e, driverCash: 0 } : e)),
        orders: updatedOrders,
        proposals: updatedProposals,
        tasks: updatedTasks,
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'pul',
          important: true,
          text: `${driver.name}dan ${formatSom(amount)} kassaga qabul qilindi`,
        }),
      };
    });
    pushToast('Naqd pul kassaga qabul qilindi', 'ok');
  }, [actorName, pushToast]);

  const closeCashDay = useCallback(() => {
    setState((s) => ({
      ...s,
      dayClosed: true,
      audit: appendAudit(s.audit, {
        actor: actorName(s.role),
        role: s.role,
        category: 'pul',
        important: true,
        text: `Kassa kuni yopildi (Kassada: ${formatSom(s.kassaInSafe)})`,
      }),
    }));
    pushToast('Kassa kuni muhrlandi va yopildi', 'ok');
  }, [actorName, pushToast]);

  const addEmployee = useCallback((emp: { name: string; login: string; role: UserRole; phone: string }) => {
    const initials = emp.name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    const newEmp: Employee = {
      id: `e-${Date.now()}`,
      name: emp.name.trim(),
      initials: initials || 'X',
      login: emp.login.trim(),
      role: emp.role,
      phone: emp.phone.trim() || '+998 90 ••• •• ••',
      active: true,
      inShift: false,
      lastLogin: 'Hali kirmagan',
      todayDone: 0,
      dailyPlan: 10,
      driverCash: 0,
    };
    setState((s) => ({
      ...s,
      employees: [newEmp, ...s.employees],
      audit: appendAudit(s.audit, {
        actor: actorName(s.role),
        role: s.role,
        category: 'parol',
        important: true,
        text: `Yangi xodim qo‘shildi: ${newEmp.name} (${ROLE_LABELS[newEmp.role]})`,
      }),
    }));
    pushToast(`${newEmp.name} qo‘shildi`, 'ok');
  }, [actorName, pushToast]);

  const toggleEmployeeActive = useCallback((empId: string, reason?: string) => {
    setState((s) => {
      const emp = s.employees.find((e) => e.id === empId);
      if (!emp) return s;
      const next = !emp.active;
      return {
        ...s,
        employees: s.employees.map((e) => (e.id === empId ? { ...e, active: next, inShift: next ? e.inShift : false } : e)),
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'parol',
          important: true,
          text: `${emp.name} ${next ? 'yoqildi' : `bloklandi (${reason || 'sabab ko‘rsatilmagan'})`}`,
        }),
      };
    });
    pushToast('Xodim holati yangilandi', 'warn');
  }, [actorName, pushToast]);

  const resetEmployeePassword = useCallback((empId: string) => {
    const temp = `LA-${Math.floor(1000 + Math.random() * 9000)}`;
    setState((s) => {
      const emp = s.employees.find((e) => e.id === empId);
      return {
        ...s,
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'parol',
          important: true,
          text: `${emp?.name || empId} uchun vaqtinchalik parol berildi`,
        }),
      };
    });
    pushToast(`Vaqtinchalik parol: ${temp}`, 'info');
    return temp;
  }, [actorName, pushToast]);

  const sendChatMessage = useCallback((threadId: string, text: string) => {
    if (!text.trim()) return;
    setState((s) => {
      const thread = s.chats.find((c) => c.id === threadId);
      const updatedChats = s.chats.map((c) =>
        c.id === threadId
          ? {
              ...c,
              unread: 0,
              messages: [
                ...c.messages,
                { id: `m-${Date.now()}`, sender: 'me' as const, author: actorName(s.role), text: text.trim(), time: nowTime() },
              ],
            }
          : c
      );
      const updatedProposals =
        thread?.shopId
          ? s.proposals.map((pr) => (pr.ruleKey === 'chat_unanswered' && pr.linkedShopId === thread.shopId ? { ...pr, status: 'yopilgan' as const } : pr))
          : s.proposals;
      const updatedTasks =
        thread?.shopId
          ? s.tasks.map((t) =>
              t.ruleKey === 'chat_unanswered' && t.linkedShopId === thread.shopId
                ? { ...t, status: 'yopildi' as const, agentFeedback: 'Operator yordamchisi tekshirdi: javob yuborildi.' }
                : t
            )
          : s.tasks;
      return { ...s, chats: updatedChats, proposals: updatedProposals, tasks: updatedTasks };
    });
  }, [actorName]);

  const createTask = useCallback(
    (t: { title: string; description: string; assigneeId: string; dueLabel: string; linkedOrderId?: number }) => {
      setState((s) => {
        const emp = s.employees.find((e) => e.id === t.assigneeId);
        const task: PanelTask = {
          id: `t-${Date.now()}`,
          title: t.title.trim(),
          description: t.description.trim(),
          assigneeId: t.assigneeId,
          assigneeRole: emp?.role || 'operator',
          dueLabel: t.dueLabel || '2 soat',
          overdue: false,
          status: 'yangi',
          linkedOrderId: t.linkedOrderId,
          telegramSent: true,
          reopenCount: 0,
          createdAt: nowTime(),
        };
        return {
          ...s,
          tasks: [task, ...s.tasks],
          audit: appendAudit(s.audit, {
            actor: actorName(s.role),
            role: s.role,
            category: 'tizim',
            important: false,
            text: `Yangi vazifa: «${task.title}» → ${emp?.name || 'xodim'}`,
          }),
        };
      });
      pushToast('Vazifa berildi (Telegram xabari yuborildi)', 'ok');
    },
    [actorName, pushToast]
  );

  const setTaskStatus = useCallback((taskId: string, status: TaskStatus, note?: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status,
              completionNote: note !== undefined ? note : t.completionNote,
              agentFeedback:
                status === 'tekshiruvda'
                  ? 'Agent qayta tekshiruvi kutilmoqda («Agent tekshiruvi» tugmasini bosing).'
                  : t.agentFeedback,
            }
          : t
      ),
      audit: appendAudit(s.audit, {
        actor: actorName(s.role),
        role: s.role,
        category: 'tizim',
        important: false,
        text: `Vazifa holati → ${status}${note ? ` (${note})` : ''}`,
      }),
    }));
    if (status === 'tekshiruvda') {
      pushToast('«Bajarildi» belgilandi — agent qayta tekshiruvi kutilmoqda', 'info');
    } else if (status === 'ishda') {
      pushToast('Vazifa «Ishda» holatiga o‘tkazildi', 'ok');
    }
  }, [actorName, pushToast]);

  const dismissProposal = useCallback((proposalId: string, reason: DismissReason) => {
    const reasonText =
      reason === 'notogri_signal'
        ? "noto'g'ri signal"
        : reason === 'ataylab'
        ? 'ataylab qilingan'
        : 'keyinroq (24 soat)';
    setState((s) => {
      const pr = s.proposals.find((x) => x.id === proposalId);
      if (!pr) return s;
      return {
        ...s,
        proposals: s.proposals.map((x) => (x.id === proposalId ? { ...x, status: 'rad', dismissReason: reason } : x)),
        tasks: pr.taskId
          ? s.tasks.map((t) => (t.id === pr.taskId && t.status !== 'yopildi' ? { ...t, status: 'bekor', agentFeedback: `Rahbar bekor qildi: ${reasonText}` } : t))
          : s.tasks,
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'agent',
          important: true,
          text: `Taklif rad etildi («${pr.title}») — Sabab: ${reasonText}`,
        }),
      };
    });
    pushToast(`Taklif yopildi (${reasonText})`, 'warn');
  }, [actorName, pushToast]);

  const runAgentCheck = useCallback(
    (silent = false): { closed: number; reopened: number } => {
      if (state.agentsStopped) {
        if (!silent) pushToast('Agentlar STOP rejimida — avval yoqing', 'warn');
        return { closed: 0, reopened: 0 };
      }
      let closed = 0;
      let reopened = 0;

      setState((s) => {
        const newAudits: AuditEntry[] = [];
        const updatedTasks = s.tasks.map((t) => {
          if (t.status !== 'tekshiruvda') return t;
          const resolved = isConditionResolved(t.ruleKey, s, {
            orderId: t.linkedOrderId,
            productId: t.linkedProductId,
            shopId: t.linkedShopId,
          });
          if (resolved) {
            closed += 1;
            newAudits.push({
              id: `a-chk-${Date.now()}-${t.id}`,
              time: nowTime(),
              actor: `${t.agentId || 'Agent'} (tekshiruv)`,
              role: 'agent',
              category: 'agent',
              important: false,
              linkedOrderId: t.linkedOrderId,
              text: `Agent tekshirdi: «${t.title}» — muammo hal bo‘ldi, vazifa yopildi.`,
            });
            return {
              ...t,
              status: 'yopildi' as const,
              overdue: false,
              agentFeedback: 'Agent tekshirdi: muammo hal bo‘ldi (yopildi).',
            };
          } else {
            reopened += 1;
            newAudits.push({
              id: `a-re-${Date.now()}-${t.id}`,
              time: nowTime(),
              actor: `${t.agentId || 'Agent'} (tekshiruv)`,
              role: 'agent',
              category: 'agent',
              important: true,
              linkedOrderId: t.linkedOrderId,
              text: `Agent qayta ochdi: «${t.title}» — muammo hali bazada turibdi!`,
            });
            return {
              ...t,
              status: 'yangi' as const,
              overdue: true,
              reopenCount: t.reopenCount + 1,
              agentFeedback: 'Agent tekshirdi: muammo hali bor! Vazifa qayta ochildi.',
            };
          }
        });

        const updatedProposals = s.proposals.map((pr) => {
          if (pr.status !== 'ochiq') return pr;
          const resolved = isConditionResolved(pr.ruleKey, s, {
            orderId: pr.linkedOrderId,
            productId: pr.linkedProductId,
            shopId: pr.linkedShopId,
          });
          return resolved ? { ...pr, status: 'yopilgan' as const } : pr;
        });

        return {
          ...s,
          tasks: updatedTasks,
          proposals: updatedProposals,
          audit: [...newAudits, ...s.audit],
        };
      });

      if (!silent) {
        if (reopened > 0 && closed === 0) {
          pushToast(`Agent tekshirdi: ${reopened} ta vazifa qayta ochildi (muammo hali hal bo‘lmagan!)`, 'err');
        } else if (closed > 0 && reopened === 0) {
          pushToast(`Agent tekshirdi: ${closed} ta vazifa tasdiqlandi va yopildi`, 'ok');
        } else if (closed > 0 || reopened > 0) {
          pushToast(`Tekshiruv: ${closed} yopildi, ${reopened} qayta ochildi`, 'warn');
        } else {
          pushToast('Barcha 8 agent tekshiruvni tugatdi — yangi o‘zgarish yo‘q', 'info');
        }
      }
      return { closed, reopened };
    },
    [pushToast, state.agentsStopped]
  );

  const toggleAgentsStop = useCallback((reason: string) => {
    setState((s) => {
      const next = !s.agentsStopped;
      return {
        ...s,
        agentsStopped: next,
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'agent',
          important: true,
          text: next
            ? `BARCHA AGENTLAR TO‘XTATILDI (STOP) — Sabab: ${reason || 'Admin qarori'}`
            : 'Barcha agentlar qayta ishga tushirildi',
        }),
      };
    });
    pushToast('Agentlar holati o‘zgartirildi', 'warn');
  }, [actorName, pushToast]);

  const setAgentAutonomy = useCallback((agentId: AgentId, level: AutonomyLevel) => {
    setState((s) => {
      const ag = s.agents.find((a) => a.id === agentId);
      if (!ag) return s;
      if (agentId === 'kassir' && level > 1) {
        return s;
      }
      return {
        ...s,
        agents: s.agents.map((a) => (a.id === agentId ? { ...a, autonomy: level } : a)),
        audit: appendAudit(s.audit, {
          actor: actorName(s.role),
          role: s.role,
          category: 'agent',
          important: true,
          text: `${ag.name} avtonomiya darajasi → ${level}`,
        }),
      };
    });
    pushToast('Avtonomiya darajasi saqlandi', 'ok');
  }, [actorName, pushToast]);

  const toggleReadQuestion = useCallback((id: number) => {
    setState((s) => ({
      ...s,
      readQuestions: s.readQuestions.includes(id)
        ? s.readQuestions.filter((x) => x !== id)
        : [...s.readQuestions, id],
    }));
  }, []);

  const toggleDoneRoadmap = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      doneRoadmap: s.doneRoadmap.includes(id)
        ? s.doneRoadmap.filter((x) => x !== id)
        : [...s.doneRoadmap, id],
    }));
  }, []);

  const setPageChoice = useCallback((pageId: string, choice: 1 | 2 | 3, note?: string) => {
    setState((s) => ({
      ...s,
      pageChoices: {
        ...s.pageChoices,
        [pageId]: {
          choice,
          note: note !== undefined ? note : s.pageChoices[pageId]?.note || '',
        },
      },
    }));
  }, []);

  const resetDemoState = useCallback(() => {
    const fresh = createInitialState();
    setState((prev) => ({ ...fresh, dark: prev.dark, mode: prev.mode }));
    localStorage.removeItem(STORAGE_KEY);
    pushToast('Namoyish ma’lumotlari boshlang‘ich holatga qaytarildi', 'info');
  }, [pushToast]);

  const groupedProposals = useMemo<GroupedProposal[]>(() => {
    const map = new Map<string, GroupedProposal>();
    for (const pr of state.proposals) {
      if (pr.status !== 'ochiq') continue;
      const key = `${pr.agentId}:${pr.ruleKey}`;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(pr);
        if (pr.overdue) existing.overdueCount += 1;
        if (pr.severity === 'high') existing.highCount += 1;
      } else {
        map.set(key, {
          key,
          agentId: pr.agentId,
          buildingId: pr.buildingId,
          ruleKey: pr.ruleKey,
          groupTitle: pr.groupTitle,
          items: [pr],
          overdueCount: pr.overdue ? 1 : 0,
          highCount: pr.severity === 'high' ? 1 : 0,
        });
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => b.overdueCount - a.overdueCount || b.highCount - a.highCount || b.items.length - a.items.length
    );
  }, [state.proposals]);

  const buildingHealth = useMemo<Record<BuildingId, HealthColor>>(() => {
    const out = {} as Record<BuildingId, HealthColor>;
    for (const b of BUILDINGS) {
      if (state.agentsStopped && b.agentId) {
        out[b.id] = 'gray';
        continue;
      }
      const open = state.proposals.filter((p) => p.buildingId === b.id && p.status === 'ochiq');
      if (open.some((p) => p.severity === 'high' || p.overdue)) {
        out[b.id] = 'red';
      } else if (open.length > 0) {
        out[b.id] = 'yellow';
      } else if (b.id === 'baza') {
        out[b.id] = 'green';
      } else {
        out[b.id] = 'green';
      }
    }
    // Central tower reflects overall worst state
    if (state.agentsStopped) {
      out.minora = 'gray';
    } else if (Object.values(out).some((c) => c === 'red')) {
      out.minora = 'red';
    } else if (Object.values(out).some((c) => c === 'yellow')) {
      out.minora = 'yellow';
    } else {
      out.minora = 'green';
    }
    return out;
  }, [state.agentsStopped, state.proposals]);

  const value: AppStateContextValue = {
    ...state,
    panelRoute,
    selectedOrderId,
    selectedShopId,
    selectedProductId,
    toasts,
    truckEvents,
    groupedProposals,
    buildingHealth,
    setDark,
    setMode,
    setRole,
    navigatePanel,
    openInPanel,
    pushToast,
    toggleShift,
    setDailyGoal,
    advanceOrderStatus,
    bulkConfirmOrders,
    bulkAssignDriver,
    markOrderCalled,
    addOrderNote,
    applyOrderDamage,
    createPhoneOrder,
    addStockIn,
    updateProduct,
    updateShop,
    setShopCallStatus,
    acceptDriverCash,
    closeCashDay,
    addEmployee,
    toggleEmployeeActive,
    resetEmployeePassword,
    sendChatMessage,
    createTask,
    setTaskStatus,
    dismissProposal,
    runAgentCheck,
    toggleAgentsStop,
    setAgentAutonomy,
    triggerDemoTruck,
    toggleReadQuestion,
    toggleDoneRoadmap,
    setPageChoice,
    resetDemoState,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
