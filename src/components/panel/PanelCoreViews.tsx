import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Phone,
  Plus,
  Printer,
  RefreshCw,
  Send,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { DISTRICTS, ORDER_STATUS_META, ROLE_LABELS, calcOrderTotal, formatSom } from '../../data/seedData';
import type { Order, OrderStatus, TaskStatus } from '../../types/lalanaar';

/* ======================== 1. BUGUN (ROLE-ADAPTED) ======================== */
export function HomeView() {
  const {
    role,
    orders,
    products,
    shops,
    employees,
    tasks,
    groupedProposals,
    dailyGoal,
    kassaInSafe,
    setDailyGoal,
    navigatePanel,
    setMode,
    advanceOrderStatus,
    createTask,
    setTaskStatus,
    pushToast,
  } = useAppState();

  const [larisPrompt, setLarisPrompt] = useState('');
  const [larisAnswer, setLarisAnswer] = useState<{
    text: string;
    linkLabel?: string;
    linkRoute?: 'orders' | 'kassa' | 'stock' | 'shops' | 'tasks';
    suggestedTask?: { title: string; assigneeId: string; dueLabel: string };
  } | null>(null);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(dailyGoal));

  const newOrders = orders.filter((o) => o.status === 'yangi');
  const dealerOrders = orders.filter((o) => o.status === 'dilerda');
  const onWayOrders = orders.filter((o) => o.status === 'yolda');
  const driverOrders = orders.filter(
    (o) => o.driverId === 'e6' && (o.status === 'haydovchida' || o.status === 'yolda')
  );
  const lowStock = products.filter((p) => p.stockBlocks <= p.minStock);
  const silentShops = shops.filter((s) => s.segment === 'jim');
  const driverCashTotal = employees.reduce((acc, e) => acc + e.driverCash, 0);
  const todaySales = orders
    .filter((o) => o.status !== 'bekor')
    .reduce((acc, o) => acc + calcOrderTotal(o), 0);
  const goalPct = Math.min(100, Math.round((todaySales / Math.max(1, dailyGoal)) * 100));

  const runLaris = (q: string) => {
    const low = q.toLowerCase();
    if (low.includes('kunlik') || low.includes('hisobot')) {
      setLarisAnswer({
        text: `Bugun jami ${orders.length} ta buyurtma (${formatSom(todaySales)}, reja: ${goalPct}%). ${newOrders.length} ta yangi tasdiq kutyapti, ${dealerOrders.length} ta dilerda, ${onWayOrders.length} ta yo‘lda. Haydovchilarda ${formatSom(driverCashTotal)} naqd pul bor.`,
        linkLabel: 'Hisobotni ochish',
        linkRoute: 'orders',
      });
    } else if (low.includes('taklif') || low.includes('vazifa') || low.includes('muammo')) {
      setLarisAnswer({
        text: `Shaharcha agentlari ${groupedProposals.length} ta guruhli muammo topdi. Eng shoshilinchi: № 1212 (Baraka Market) 46 daqiqa kutyapti va ${lowStock.length} ta mahsulot qoldig‘i kam.`,
        linkLabel: 'Omborni ko‘rish',
        linkRoute: 'stock',
        suggestedTask: {
          title: 'Kam qolgan 3 ta mahsulot uchun zavodga so‘rov berish',
          assigneeId: 'e5',
          dueLabel: '3 soat',
        },
      });
    } else if (low.includes('mijoz') || low.includes("do'kon") || low.includes('jim')) {
      setLarisAnswer({
        text: `48 ta faol do‘kondan ${silentShops.length} tasi (Nurli Hayot — 19 kun, Chinar — 24 kun) 14+ kundan beri buyurtma bermagan. Ularni operator qo‘ng‘iroq navbatiga qo‘yish tavsiya etiladi.`,
        linkLabel: "Do'konlarga o'tish",
        linkRoute: 'shops',
      });
    } else {
      setLarisAnswer({
        text: `So‘rov bo‘yicha bazadagi joriy holat: ${newOrders.length} yangi buyurtma · ${lowStock.length} kam qoldiq · kassada ${formatSom(kassaInSafe)} · haydovchilarda ${formatSom(driverCashTotal)}.`,
        linkLabel: 'Buyurtmalarni ochish',
        linkRoute: 'orders',
      });
    }
  };

  /* ---- HAYDOVCHI: Ultra-simple mobile-first "Mening yo'lim" ---- */
  if (role === 'haydovchi') {
    const me = employees.find((e) => e.id === 'e6')!;
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-end justify-between border-b border-[var(--line)] pb-4">
          <div>
            <p className="text-xs text-[var(--muted)]">Haydovchi rejimi · Bobur Haydovchi</p>
            <h1 className="text-2xl font-semibold mt-0.5">Mening yo‘lim</h1>
          </div>
          <div className="text-right">
            <div className="text-xs text-[var(--muted)]">Qo‘limdagi naqd pul</div>
            <div className="font-mono-num text-lg font-semibold text-[var(--brand)]">{formatSom(me.driverCash)}</div>
          </div>
        </div>

        {driverOrders.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--muted)]">
            Hozir sizga biriktirilgan faol buyurtma yo‘q.
          </div>
        ) : (
          <div className="space-y-3">
            {driverOrders.map((o) => {
              const total = calcOrderTotal(o);
              return (
                <div key={o.id} className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[var(--muted)] font-mono-num">
                        № {o.id} · {o.district} · {ORDER_STATUS_META[o.status].label}
                      </div>
                      <h2 className="text-lg font-semibold mt-0.5">{o.shopName}</h2>
                    </div>
                    <div className="font-mono-num text-base font-semibold">{formatSom(total)}</div>
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {o.items.map((it) => `${it.name} × ${it.blocks} blok`).join(' · ')}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {o.status === 'haydovchida' ? (
                      <button
                        onClick={() => advanceOrderStatus(o.id, 'yolda')}
                        className="flex-1 min-h-[44px] px-4 rounded-lg bg-[var(--brand)] text-white font-semibold text-sm hover:bg-[var(--brand-hover)]"
                      >
                        Yo‘lga chiqdim
                      </button>
                    ) : (
                      <button
                        onClick={() => advanceOrderStatus(o.id, 'yakunlangan')}
                        className="flex-1 min-h-[44px] px-4 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700"
                      >
                        Yetkazildi ({formatSom(total)})
                      </button>
                    )}
                    <button
                      onClick={() => pushToast('Yandex Navigator manzil bilan ochiladi (tashqi ilova)', 'info')}
                      className="min-h-[44px] px-4 rounded-lg border border-[var(--line-strong)] text-sm font-semibold hover:bg-[var(--surface-hover)] inline-flex items-center gap-1.5"
                    >
                      <MapPin className="w-4 h-4" /> Yandex Yo‘l
                    </button>
                    <button
                      onClick={() => navigatePanel('order_detail', o.id)}
                      className="min-h-[44px] px-3 rounded-lg border border-[var(--line-strong)] text-sm hover:bg-[var(--surface-hover)]"
                    >
                      Tafsilot
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  /* ---- ADMIN / RAHBAR / OPERATOR / DILER ---- */
  const myTasks = tasks.filter(
    (t) =>
      t.status !== 'yopildi' &&
      t.status !== 'bekor' &&
      (role === 'admin' || role === 'rahbar' || t.assigneeRole === role)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[var(--muted)]">
            08.12.2026 · {ROLE_LABELS[role]} ko‘rinishi (rolga mos bosh ekran)
          </p>
          <h1 className="text-2xl font-semibold mt-0.5">Bugun</h1>
        </div>
        {(role === 'admin' || role === 'rahbar') && (
          <button
            onClick={() => setMode('shaharcha')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
          >
            Shaharcha 3D da ko‘rish <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 4-column flat KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => navigatePanel('orders')}
          className="text-left p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
        >
          <div className="text-xs text-[var(--muted)]">Tasdiq kutyapti (Yangi)</div>
          <div className="font-mono-num text-2xl font-semibold mt-1 text-amber-700 dark:text-amber-400">
            {newOrders.length}
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">Eng ko‘pi: 46 daq</div>
        </button>

        <button
          onClick={() => navigatePanel('orders')}
          className="text-left p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
        >
          <div className="text-xs text-[var(--muted)]">Dilerda / Yo‘lda</div>
          <div className="font-mono-num text-2xl font-semibold mt-1">
            {dealerOrders.length} / {onWayOrders.length}
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">Haydovchi biriktirish</div>
        </button>

        <button
          onClick={() => navigatePanel('stock')}
          className="text-left p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
        >
          <div className="text-xs text-[var(--muted)]">Kam qoldiq (≤ min)</div>
          <div className={`font-mono-num text-2xl font-semibold mt-1 ${lowStock.length > 0 ? 'text-red-600 dark:text-red-400' : ''}`}>
            {lowStock.length}
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">Omborchi nazoratida</div>
        </button>

        <button
          onClick={() => navigatePanel(role === 'operator' ? 'calls' : 'kassa')}
          className="text-left p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
        >
          <div className="text-xs text-[var(--muted)]">
            {role === 'operator' ? 'Jim do‘konlar (14+ kun)' : 'Haydovchilardagi naqd'}
          </div>
          <div className="font-mono-num text-2xl font-semibold mt-1">
            {role === 'operator' ? silentShops.length : `${(driverCashTotal / 1000000).toFixed(2)}M`}
          </div>
          <div className="text-xs text-[var(--muted)] mt-1">
            {role === 'operator' ? 'Qo‘ng‘iroq rejasida' : formatSom(driverCashTotal)}
          </div>
        </button>
      </div>

      {/* Daily Sales Goal for Admin / Rahbar */}
      {(role === 'admin' || role === 'rahbar') && (
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-[var(--muted)]">Kunlik savdo maqsadi</div>
              <div className="font-mono-num text-base font-semibold">
                {formatSom(todaySales)} <span className="text-[var(--muted)] font-normal">/ {formatSom(dailyGoal)} ({goalPct}%)</span>
              </div>
            </div>
            {editingGoal ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-36 px-2.5 py-1 text-xs font-mono-num rounded-md border border-[var(--line-strong)] bg-[var(--surface)]"
                />
                <button
                  onClick={() => {
                    setDailyGoal(Number(goalInput) || dailyGoal);
                    setEditingGoal(false);
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded-md bg-[var(--brand)] text-white"
                >
                  Saqlash
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setGoalInput(String(dailyGoal));
                  setEditingGoal(true);
                }}
                className="text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]"
              >
                Maqsadni o‘zgartirish
              </button>
            )}
          </div>
          <div className="h-2 rounded-full bg-[var(--surface-sub)] overflow-hidden">
            <div className="h-full bg-[var(--brand)] rounded-full transition-all" style={{ width: `${goalPct}%` }} />
          </div>
        </div>
      )}

      {/* Laris AI Assistant Card */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--brand)]" />
            <h2 className="text-sm font-semibold">Laris AI — ichki yordamchi</h2>
            <span className="text-xs text-[var(--muted)]">· faqat o‘qiydi va taklif beradi</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['Kunlik hisobot', 'Takliflar', 'Mijozlar hisoboti'].map((q) => (
              <button
                key={q}
                onClick={() => {
                  setLarisPrompt(q);
                  runLaris(q);
                }}
                className="px-2.5 py-1 text-xs rounded-md border border-[var(--line)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (larisPrompt.trim()) runLaris(larisPrompt);
          }}
          className="flex gap-2"
        >
          <input
            value={larisPrompt}
            onChange={(e) => setLarisPrompt(e.target.value)}
            placeholder="Savol yozing: masalan, «Bugungi savdo qancha?» yoki «Qaysi do‘kon jim?»"
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
          />
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--ink)] text-[var(--surface)] hover:opacity-90"
          >
            So‘rash
          </button>
        </form>
        {larisAnswer && (
          <div className="p-3 rounded-lg bg-[var(--surface-sub)] text-sm space-y-2">
            <p>{larisAnswer.text}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {larisAnswer.linkRoute && (
                <button
                  onClick={() => navigatePanel(larisAnswer.linkRoute!)}
                  className="font-semibold text-[var(--brand)] hover:underline"
                >
                  {larisAnswer.linkLabel} →
                </button>
              )}
              {larisAnswer.suggestedTask && role === 'admin' && (
                <>
                  <button
                    onClick={() => {
                      createTask({
                        title: larisAnswer.suggestedTask!.title,
                        description: 'Laris AI taklifi asosida admin tasdiqladi.',
                        assigneeId: larisAnswer.suggestedTask!.assigneeId,
                        dueLabel: larisAnswer.suggestedTask!.dueLabel,
                      });
                      setLarisAnswer((a) => (a ? { ...a, suggestedTask: undefined } : null));
                    }}
                    className="px-2.5 py-1 rounded bg-[var(--brand)] text-white font-semibold"
                  >
                    Ha, vazifa berilsin
                  </button>
                  <button
                    onClick={() => setLarisAnswer((a) => (a ? { ...a, suggestedTask: undefined } : null))}
                    className="px-2.5 py-1 rounded border border-[var(--line-strong)]"
                  >
                    Yo‘q
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Two-column actionable queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Left: Primary role queue */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">
              {role === 'diler' ? 'Haydovchi kutayotgan buyurtmalar' : 'Tasdiq navbati (Yangi)'}
            </h2>
            <button
              onClick={() => navigatePanel(role === 'operator' ? 'calls' : 'orders')}
              className="text-xs text-[var(--brand)] font-medium hover:underline"
            >
              Hammasini ko‘rish
            </button>
          </div>
          <div className="divide-y divide-[var(--line)] flex-1">
            {(role === 'diler' ? dealerOrders : newOrders).slice(0, 4).map((o) => (
              <div key={o.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <button
                  onClick={() => navigatePanel('order_detail', o.id)}
                  className="text-left min-w-0 hover:text-[var(--brand)]"
                >
                  <div className="font-medium truncate">
                    № {o.id} · {o.shopName}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {o.district} · {o.waitMinutes} daq kutyapti · {formatSom(calcOrderTotal(o))}
                  </div>
                </button>
                {role === 'diler' ? (
                  <button
                    onClick={() => advanceOrderStatus(o.id, 'haydovchida', { driverId: 'e6' })}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-[var(--brand)] text-white shrink-0"
                  >
                    Boburga berish
                  </button>
                ) : (
                  <button
                    onClick={() => advanceOrderStatus(o.id, 'dilerda')}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-[var(--brand)] text-white shrink-0"
                  >
                    Tasdiqlash
                  </button>
                )}
              </div>
            ))}
            {(role === 'diler' ? dealerOrders : newOrders).length === 0 && (
              <div className="py-8 text-center text-xs text-[var(--muted)]">Navbat bo‘sh — barchasi bajarilgan.</div>
            )}
          </div>
        </div>

        {/* Right: My open tasks */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Ochiq vazifalar ({myTasks.length})</h2>
            <button
              onClick={() => navigatePanel('tasks')}
              className="text-xs text-[var(--brand)] font-medium hover:underline"
            >
              Vazifalar →
            </button>
          </div>
          <div className="divide-y divide-[var(--line)] flex-1">
            {myTasks.slice(0, 4).map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <div className="font-medium truncate">{t.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {t.status === 'ishda' ? 'Ishda' : t.status === 'tekshiruvda' ? 'Tekshiruvda' : 'Yangi'} ·{' '}
                    <span className={t.overdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}>{t.dueLabel}</span>
                  </div>
                </div>
                {t.status === 'yangi' ? (
                  <button
                    onClick={() => setTaskStatus(t.id, 'ishda')}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[var(--line-strong)] hover:bg-[var(--surface-hover)] shrink-0"
                  >
                    Boshladim
                  </button>
                ) : (
                  <button
                    onClick={() => setTaskStatus(t.id, 'tekshiruvda', 'Bajarildi')}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-md border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 shrink-0"
                  >
                    Bajarildi
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================== 2. BUYURTMALAR ======================== */
export function OrdersView() {
  const { role, orders, employees, navigatePanel, bulkConfirmOrders, bulkAssignDriver, pushToast } = useAppState();
  const [statusTab, setStatusTab] = useState<'all' | OrderStatus>('all');
  const [district, setDistrict] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [assignDriverId, setAssignDriverId] = useState('e6');

  const drivers = employees.filter((e) => e.role === 'haydovchi' && e.active);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (role === 'haydovchi' && o.driverId !== 'e6') return false;
      if (statusTab !== 'all' && o.status !== statusTab) return false;
      if (district !== 'all' && o.district !== district) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        if (!String(o.id).includes(q) && !o.shopName.toLowerCase().includes(q) && !o.district.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [orders, role, statusTab, district, query]);

  const exportCsv = () => {
    const header = 'ID,Sana,Dokon,Tuman,Holat,Haydovchi,Summa\n';
    const rows = filtered
      .map((o) => `${o.id},"${o.createdAt}","${o.shopName}","${o.district}","${ORDER_STATUS_META[o.status].label}","${o.driverName || ''}",${calcOrderTotal(o)}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lal-anaar-buyurtmalar.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`${filtered.length} ta buyurtma CSV faylga yuklandi`, 'ok');
  };

  const toggleSelect = (id: number) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const tabs: { id: 'all' | OrderStatus; label: string }[] =
    role === 'haydovchi'
      ? [
          { id: 'all', label: 'Mening yo‘lim' },
          { id: 'yakunlangan', label: 'Yakunlangan' },
        ]
      : [
          { id: 'all', label: 'Hammasi' },
          { id: 'yangi', label: 'Yangi' },
          { id: 'dilerda', label: 'Dilerda' },
          { id: 'haydovchida', label: 'Haydovchida' },
          { id: 'yolda', label: "Yo'lda" },
          { id: 'yakunlangan', label: 'Yakunlangan' },
          { id: 'bekor', label: 'Bekor' },
        ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Buyurtmalar</h1>
          <p className="text-xs text-[var(--muted)]">
            To‘liq zanjir: Yangi → Dilerda → Haydovchida → Yo‘lda → Yakunlangan
          </p>
        </div>
        {(role === 'admin' || role === 'rahbar') && (
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
          >
            <Download className="w-3.5 h-3.5" /> Excel / CSV
          </button>
        )}
      </div>

      {/* Status segmented tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const count = t.id === 'all' ? orders.length : orders.filter((o) => o.status === t.id).length;
          return (
            <button
              key={t.id}
              onClick={() => {
                setStatusTab(t.id);
                setSelected([]);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                statusTab === t.id
                  ? 'bg-[var(--ink)] text-[var(--surface)]'
                  : 'bg-[var(--surface)] border border-[var(--line)] text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {t.label} <span className="font-mono-num opacity-75">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search & filters */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buyurtma №, do‘kon yoki tuman..."
          className="flex-1 min-w-[200px] px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
        />
        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
        >
          <option value="all">Barcha tumanlar</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        {(query || district !== 'all' || statusTab !== 'all') && (
          <button
            onClick={() => {
              setQuery('');
              setDistrict('all');
              setStatusTab('all');
            }}
            className="px-3 py-2 text-xs text-[var(--muted)] hover:text-[var(--ink)]"
          >
            Filtrlarni tozalash
          </button>
        )}
      </div>

      {/* Bulk actions bar */}
      {selected.length > 0 && (
        <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--brand-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold">{selected.length} ta buyurtma tanlandi</span>
          <div className="flex flex-wrap items-center gap-2">
            {(role === 'admin' || role === 'operator') && (
              <button
                onClick={() => {
                  bulkConfirmOrders(selected);
                  setSelected([]);
                }}
                className="px-3 py-1.5 rounded-md bg-[var(--brand)] text-white font-semibold"
              >
                Tasdiqlash → Dilerda
              </button>
            )}
            {(role === 'admin' || role === 'diler') && (
              <div className="flex items-center gap-1.5">
                <select
                  value={assignDriverId}
                  onChange={(e) => setAssignDriverId(e.target.value)}
                  className="px-2 py-1.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)]"
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    bulkAssignDriver(selected, assignDriverId);
                    setSelected([]);
                  }}
                  className="px-3 py-1.5 rounded-md bg-[var(--ink)] text-[var(--surface)] font-semibold"
                >
                  Haydovchi tayinlash
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* High-density clean table */}
      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
              <th className="py-2.5 px-3 w-8"></th>
              <th className="py-2.5 px-3 font-medium">Buyurtma</th>
              <th className="py-2.5 px-3 font-medium">Do‘kon · Tuman</th>
              <th className="py-2.5 px-3 font-medium">Holat</th>
              <th className="py-2.5 px-3 font-medium">Mas’ul</th>
              <th className="py-2.5 px-3 font-medium text-right">Summa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {filtered.map((o) => {
              const meta = ORDER_STATUS_META[o.status];
              return (
                <tr key={o.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="py-2.5 px-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(o.id)}
                      onChange={() => toggleSelect(o.id)}
                      aria-label={`Tanlash ${o.id}`}
                    />
                  </td>
                  <td className="py-2.5 px-3 cursor-pointer" onClick={() => navigatePanel('order_detail', o.id)}>
                    <div className="font-mono-num font-semibold">№ {o.id}</div>
                    <div className="text-xs text-[var(--muted)]">{o.source} · {o.createdAt}</div>
                  </td>
                  <td className="py-2.5 px-3 cursor-pointer" onClick={() => navigatePanel('order_detail', o.id)}>
                    <div className="font-medium">{o.shopName}</div>
                    <div className="text-xs text-[var(--muted)]">
                      {o.district}
                      {o.waitMinutes >= 30 && o.status !== 'yakunlangan' && o.status !== 'bekor' && (
                        <span className="text-red-600 dark:text-red-400"> · {o.waitMinutes} daq kutyapti</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-xs font-semibold ${meta.colorClass}`}>{meta.label}</span>
                  </td>
                  <td className="py-2.5 px-3 text-xs text-[var(--muted)]">{o.driverName || 'Tayinlanmagan'}</td>
                  <td className="py-2.5 px-3 text-right font-mono-num font-semibold">{formatSom(calcOrderTotal(o))}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-[var(--muted)]">
                  Mos buyurtma topilmadi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ======================== 3. BUYURTMA KARTOCHKASI (5-STEP) ======================== */
export function OrderDetailView() {
  const {
    role,
    orders,
    employees,
    selectedOrderId,
    navigatePanel,
    advanceOrderStatus,
    markOrderCalled,
    addOrderNote,
    applyOrderDamage,
    pushToast,
  } = useAppState();

  const order = orders.find((o) => o.id === selectedOrderId) || orders[0];
  const drivers = employees.filter((e) => e.role === 'haydovchi' && e.active);
  const [driverId, setDriverId] = useState(order?.driverId || 'e6');
  const [noteInput, setNoteInput] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [damageOpen, setDamageOpen] = useState(false);
  const [damageAmount, setDamageAmount] = useState('');
  const [damageReason, setDamageReason] = useState('');
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  if (!order) return null;
  const total = calcOrderTotal(order);
  const steps: { key: OrderStatus; label: string }[] = [
    { key: 'yangi', label: '1. Yangi' },
    { key: 'dilerda', label: '2. Dilerda' },
    { key: 'haydovchida', label: '3. Haydovchida' },
    { key: 'yolda', label: "4. Yo'lda" },
    { key: 'yakunlangan', label: '5. Yakunlangan' },
  ];
  const curIdx = ORDER_STATUS_META[order.status].step;

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <button onClick={() => navigatePanel('orders')} className="inline-flex items-center gap-1 hover:text-[var(--ink)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Buyurtmalar
        </button>
        <span>/</span>
        <span className="font-mono-num text-[var(--ink)] font-semibold">№ {order.id}</span>
      </div>

      {/* Header + Single Primary CTA + Yana menu */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold font-mono-num">
            Buyurtma № {order.id}
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            {order.shopName} · {order.district} · {order.source} · {order.createdAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {order.status === 'yangi' && (role === 'admin' || role === 'operator') && (
            <button
              onClick={() => advanceOrderStatus(order.id, 'dilerda')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]"
            >
              Tasdiqlash → Dilerda
            </button>
          )}
          {order.status === 'dilerda' && (role === 'admin' || role === 'diler') && (
            <div className="flex items-center gap-2">
              <select
                value={driverId}
                onChange={(e) => setDriverId(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
              >
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <button
                onClick={() => advanceOrderStatus(order.id, 'haydovchida', { driverId })}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]"
              >
                Haydovchi tayinlash
              </button>
            </div>
          )}
          {order.status === 'haydovchida' && (role === 'admin' || role === 'haydovchi' || role === 'diler') && (
            <button
              onClick={() => advanceOrderStatus(order.id, 'yolda')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] inline-flex items-center gap-1.5"
            >
              <Truck className="w-4 h-4" /> Yo‘lga chiqdim
            </button>
          )}
          {order.status === 'yolda' && (role === 'admin' || role === 'haydovchi') && (
            <button
              onClick={() => advanceOrderStatus(order.id, 'yakunlangan')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Yetkazildi ({formatSom(total)})
            </button>
          )}

          {/* Overflow Yana menu */}
          <div className="relative">
            <button
              onClick={() => setMoreOpen((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
            >
              <MoreHorizontal className="w-4 h-4" /> Yana
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-[var(--surface)] border border-[var(--line)] rounded-lg p-1.5 shadow-lg z-20 text-xs">
                <button
                  onClick={() => {
                    setInvoiceOpen(true);
                    setMoreOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded hover:bg-[var(--surface-hover)] flex items-center gap-2"
                >
                  <Printer className="w-3.5 h-3.5" /> Chop etish (Nakladnoy)
                </button>
                <button
                  onClick={() => {
                    setDamageOpen(true);
                    setMoreOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded hover:bg-[var(--surface-hover)]"
                >
                  Singan / qaytarish (−summa)
                </button>
                {(role === 'admin' || role === 'operator') && order.status !== 'bekor' && order.status !== 'yakunlangan' && (
                  <>
                    <div className="my-1 border-t border-[var(--line)]" />
                    <button
                      onClick={() => {
                        setCancelOpen(true);
                        setMoreOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded text-red-600 dark:text-red-400 hover:bg-red-500/10 font-semibold"
                    >
                      Buyurtmani bekor qilish
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5-step progress tracker */}
      {order.status === 'bekor' ? (
        <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/5 text-sm text-red-700 dark:text-red-400">
          Buyurtma bekor qilingan · Sabab: <strong>{order.cancelReason || 'ko‘rsatilmagan'}</strong>
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-2 p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          {steps.map((st, idx) => {
            const done = idx < curIdx;
            const active = idx === curIdx;
            return (
              <div key={st.key} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full ${
                    done ? 'bg-emerald-600' : active ? 'bg-[var(--brand)]' : 'bg-[var(--line)]'
                  }`}
                />
                <div className={`text-[11.5px] truncate ${active ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}`}>
                  {st.label}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Items table + Quick links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--line)] font-semibold text-sm">Mahsulot tarkibi</div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
                <th className="py-2 px-4 text-left font-medium">Mahsulot</th>
                <th className="py-2 px-4 text-right font-medium">Blok</th>
                <th className="py-2 px-4 text-right font-medium">Dona narxi</th>
                <th className="py-2 px-4 text-right font-medium">Jami</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {order.items.map((it) => (
                <tr key={it.productId}>
                  <td className="py-2.5 px-4">{it.name}</td>
                  <td className="py-2.5 px-4 text-right font-mono-num">{it.blocks} ({it.blocks * it.unitsPerBlock} d.)</td>
                  <td className="py-2.5 px-4 text-right font-mono-num">{formatSom(it.unitPrice)}</td>
                  <td className="py-2.5 px-4 text-right font-mono-num font-medium">
                    {formatSom(it.blocks * it.unitsPerBlock * it.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              {order.damagedDeduction > 0 && (
                <tr className="border-t border-[var(--line)] text-xs text-red-600 dark:text-red-400">
                  <td colSpan={3} className="py-2 px-4 text-right">Singan / qaytarish chegirmasi</td>
                  <td className="py-2 px-4 text-right font-mono-num">−{formatSom(order.damagedDeduction)}</td>
                </tr>
              )}
              <tr className="border-t border-[var(--line)] font-semibold">
                <td colSpan={3} className="py-3 px-4 text-right">Jami to‘lov</td>
                <td className="py-3 px-4 text-right font-mono-num text-base">{formatSom(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-2.5 text-xs">
          <div className="font-semibold text-sm">Tezkor havolalar</div>
          <button
            onClick={() => navigatePanel('shop_detail', order.shopId)}
            className="w-full text-left px-3 py-2 rounded-lg border border-[var(--line)] hover:bg-[var(--surface-hover)] flex items-center justify-between"
          >
            <span>Do‘kon kartochkasi</span> <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => navigatePanel('chat')}
            className="w-full text-left px-3 py-2 rounded-lg border border-[var(--line)] hover:bg-[var(--surface-hover)] flex items-center justify-between"
          >
            <span>OsonChat da yozish</span> <MessageSquare className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => navigatePanel('map')}
            className="w-full text-left px-3 py-2 rounded-lg border border-[var(--line)] hover:bg-[var(--surface-hover)] flex items-center justify-between"
          >
            <span>Xaritada ko‘rish</span> <MapPin className="w-3.5 h-3.5" />
          </button>
          {!order.calledConfirmed && (
            <button
              onClick={() => markOrderCalled(order.id)}
              className="w-full text-left px-3 py-2 rounded-lg border border-[var(--line)] hover:bg-[var(--surface-hover)] flex items-center justify-between"
            >
              <span>Qo‘ng‘iroq qilindi deb belgilash</span> <Phone className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => navigatePanel('stock')}
            className="w-full text-left px-3 py-2 rounded-lg border border-[var(--line)] hover:bg-[var(--surface-hover)] flex items-center justify-between"
          >
            <span>Omborga o‘tish</span> <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Notes & History */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <h2 className="text-sm font-semibold">Jarayon zanjiri va izohlar</h2>
        <div className="divide-y divide-[var(--line)] text-xs">
          {order.history.map((h, i) => (
            <div key={i} className="py-2 flex items-center justify-between gap-2">
              <span><strong>{h.actor}:</strong> {h.text}</span>
              <span className="font-mono-num text-[var(--muted)] shrink-0">{h.time}</span>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (noteInput.trim()) {
              addOrderNote(order.id, noteInput);
              setNoteInput('');
            }
          }}
          className="flex gap-2 pt-1"
        >
          <input
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Ichki izoh qo‘shish..."
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
          />
          <button type="submit" className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]">
            Qo‘shish
          </button>
        </form>
      </div>

      {/* Cancel guarded modal */}
      {cancelOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold">Buyurtma № {order.id} ni bekor qilish</h3>
                <p className="text-xs text-[var(--muted)] mt-1">Ombor rezervi avtomatik qaytadi va amal «Kim nima qildi»da muhim yozuv sifatida saqlanadi.</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sabab (majburiy)</label>
              <input
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Masalan: do'konchi rad etdi / dublikat"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setCancelOpen(false)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Orqaga</button>
              <button
                disabled={!cancelReason.trim()}
                onClick={() => {
                  advanceOrderStatus(order.id, 'bekor', { reason: cancelReason.trim() });
                  setCancelOpen(false);
                  setCancelReason('');
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white disabled:opacity-50"
              >
                Bekor qilishni tasdiqlash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Damage modal */}
      {damageOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Singan / qaytarish</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Chegirma summasi (so‘m)</label>
              <input
                type="number"
                value={damageAmount}
                onChange={(e) => setDamageAmount(e.target.value)}
                placeholder="Masalan: 94000"
                className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sabab (majburiy)</label>
              <input
                value={damageReason}
                onChange={(e) => setDamageReason(e.target.value)}
                placeholder="Masalan: 1 blok yo'lda shikastlangan"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDamageOpen(false)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Bekor</button>
              <button
                disabled={!Number(damageAmount) || !damageReason.trim()}
                onClick={() => {
                  applyOrderDamage(order.id, Number(damageAmount), damageReason.trim());
                  setDamageOpen(false);
                  setDamageAmount('');
                  setDamageReason('');
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white disabled:opacity-50"
              >
                Summani kamaytirish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice modal */}
      {invoiceOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[var(--surface)] border border-[var(--line)] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Nakladnoy · № {order.id}</h3>
              <button onClick={() => setInvoiceOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="text-xs space-y-1 border-y border-[var(--line)] py-3">
              <div><strong>Yetkazuvchi:</strong> Lal Anaar (Surxondaryo)</div>
              <div><strong>Qabul qiluvchi:</strong> {order.shopName} ({order.district})</div>
              <div><strong>Sana:</strong> {order.createdAt} · <strong>Haydovchi:</strong> {order.driverName || '—'}</div>
            </div>
            <div className="text-xs space-y-1">
              {order.items.map((it) => (
                <div key={it.productId} className="flex justify-between">
                  <span>{it.name} × {it.blocks} blok</span>
                  <span className="font-mono-num">{formatSom(it.blocks * it.unitsPerBlock * it.unitPrice)}</span>
                </div>
              ))}
              <div className="flex justify-between font-semibold text-sm pt-2 border-t border-[var(--line)]">
                <span>Jami</span>
                <span className="font-mono-num">{formatSom(total)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  window.print();
                  pushToast('Chop etish oynasi ochildi', 'info');
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
              >
                Chop etish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== 4. KUNLIK QO'NG'IROQLAR (INLINE CONFIRM!) ======================== */
export function CallsView() {
  const { orders, shops, advanceOrderStatus, setShopCallStatus, navigatePanel, pushToast } = useAppState();
  const [tab, setTab] = useState<'tasdiq' | 'taklif' | 'jim'>('tasdiq');
  const [queueIdx, setQueueIdx] = useState(0);

  const pendingOrders = orders.filter((o) => o.status === 'yangi');
  const inviteQueue = shops.filter((s) => s.segment !== 'jim');
  const silentQueue = shops.filter((s) => s.segment === 'jim');
  const activeShop = inviteQueue[queueIdx % Math.max(1, inviteQueue.length)];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Kunlik qo‘ng‘iroqlar</h1>
        <p className="text-xs text-[var(--muted)]">
          Yaxshilangan tuzilma: tasdiqlash shu sahifaning o‘zida (1 bosishda) + «Jim mijozlar» bo‘limi
        </p>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          onClick={() => setTab('tasdiq')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${tab === 'tasdiq' ? 'bg-[var(--brand)] text-white' : 'bg-[var(--surface)] border border-[var(--line)]'}`}
        >
          Buyurtmalarni tasdiqlash ({pendingOrders.length})
        </button>
        <button
          onClick={() => setTab('taklif')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${tab === 'taklif' ? 'bg-[var(--ink)] text-[var(--surface)]' : 'bg-[var(--surface)] border border-[var(--line)]'}`}
        >
          Ilovaga taklif ({inviteQueue.length})
        </button>
        <button
          onClick={() => setTab('jim')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${tab === 'jim' ? 'bg-[var(--ink)] text-[var(--surface)]' : 'bg-[var(--surface)] border border-[var(--line)]'}`}
        >
          Jim mijozlar · 10+ kun ({silentQueue.length})
        </button>
      </div>

      {tab === 'tasdiq' && (
        <div className="divide-y divide-[var(--line)] rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          {pendingOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--muted)]">
              <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-600" />
              Barcha yangi buyurtmalar tasdiqlangan!
            </div>
          ) : (
            pendingOrders.map((o: Order) => (
              <div key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm">
                    № {o.id} · {o.shopName} <span className="text-xs font-normal text-[var(--muted)]">({o.district})</span>
                  </div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {o.items.map((it) => `${it.name} × ${it.blocks}`).join(' · ')} ·{' '}
                    <span className="font-mono-num font-semibold text-[var(--ink)]">{formatSom(calcOrderTotal(o))}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => pushToast(`${o.shopName} raqamiga qo‘ng‘iroq qilinmoqda...`, 'info')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--line-strong)] inline-flex items-center gap-1 hover:bg-[var(--surface-hover)]"
                  >
                    <Phone className="w-3.5 h-3.5" /> Qo‘ng‘iroq
                  </button>
                  <button
                    onClick={() => advanceOrderStatus(o.id, 'dilerda')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Tasdiqladim
                  </button>
                  <button
                    onClick={() => navigatePanel('order_detail', o.id)}
                    className="px-2.5 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    Ochish
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'taklif' && activeShop && (
        <div className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] max-w-2xl space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-[var(--muted)]">Navbat: {(queueIdx % inviteQueue.length) + 1} / {inviteQueue.length} · {activeShop.district}</div>
              <h2 className="text-xl font-semibold mt-0.5">{activeShop.name}</h2>
              <p className="text-sm text-[var(--muted)]">{activeShop.owner} · {activeShop.phone}</p>
            </div>
            <button onClick={() => navigatePanel('shop_detail', activeShop.id)} className="text-xs font-semibold text-[var(--brand)] hover:underline">
              Do‘kon kartochkasi →
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setShopCallStatus(activeShop.id, 'buyurtma_oldi');
                navigatePanel('shop_detail', activeShop.id);
              }}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
            >
              Buyurtma oldi →
            </button>
            <button
              onClick={() => {
                setShopCallStatus(activeShop.id, 'kotarmadi');
                setQueueIdx((i) => i + 1);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]"
            >
              Ko‘tarmadi
            </button>
            <button
              onClick={() => {
                setShopCallStatus(activeShop.id, 'keyinroq');
                setQueueIdx((i) => i + 1);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]"
            >
              Keyinroq
            </button>
            <button
              onClick={() => {
                setShopCallStatus(activeShop.id, 'kerak_emas');
                setQueueIdx((i) => i + 1);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]"
            >
              Kerak emas
            </button>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] text-xs">
            <button onClick={() => setQueueIdx((i) => (i - 1 + inviteQueue.length) % inviteQueue.length)} className="hover:underline">
              ← Oldingisi
            </button>
            <button onClick={() => setQueueIdx((i) => i + 1)} className="hover:underline">
              Keyingisi →
            </button>
          </div>
        </div>
      )}

      {tab === 'jim' && (
        <div className="divide-y divide-[var(--line)] rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          {silentQueue.map((s) => (
            <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm">{s.name} · {s.district}</div>
                <div className="text-xs text-[var(--muted)]">
                  {s.daysSilent} kundan beri buyurtma yo‘q · Oxirgi sana: {s.lastOrderDate} · {s.phone}
                </div>
              </div>
              <button
                onClick={() => navigatePanel('shop_detail', s.id)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]"
              >
                Buyurtma yozish →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ======================== 5. JONLI XARITA (SURXONDARYO SVG) ======================== */
export function LiveMapView() {
  const { employees, orders, shops, navigatePanel } = useAppState();
  const [listOpen, setListOpen] = useState(true);
  const [focusDriver, setFocusDriver] = useState<string | null>(null);

  const drivers = employees.filter((e) => e.role === 'haydovchi' && e.driverLocation);
  const activeOrders = orders.filter((o) => o.status === 'yolda' || o.status === 'haydovchida');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Jonli xarita</h1>
          <p className="text-xs text-[var(--muted)]">Surxondaryo viloyati · haydovchilar va yo‘ldagi buyurtmalar</p>
        </div>
        <button
          onClick={() => setListOpen((v) => !v)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
        >
          {listOpen ? 'Ro‘yxatni yig‘ish' : 'Haydovchilar ro‘yxati'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {listOpen && (
          <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-2">
            <div className="text-xs font-semibold text-[var(--muted)] px-1">Smenadagi haydovchilar ({drivers.length})</div>
            {drivers.map((d) => {
              const cnt = activeOrders.filter((o) => o.driverId === d.id).length;
              return (
                <button
                  key={d.id}
                  onClick={() => setFocusDriver(focusDriver === d.id ? null : d.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    focusDriver === d.id ? 'border-[var(--brand)] bg-[var(--brand-soft)]' : 'border-[var(--line)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div className="font-semibold text-sm">{d.name}</div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {d.driverLocation?.district} · {cnt} ta faol buyurtma
                  </div>
                  {(d.driverLocation?.stoppedMinutes || 0) >= 30 && (
                    <div className="text-xs text-amber-700 dark:text-amber-400 mt-1 font-medium">
                      Bir joyda to‘xtab turibdi: {d.driverLocation?.stoppedMinutes} daq
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className={`${listOpen ? 'lg:col-span-2' : 'lg:col-span-3'} rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-hidden min-h-[380px] relative`}>
          <svg viewBox="0 0 100 100" className="w-full h-full min-h-[380px] bg-[var(--surface-sub)]">
            {/* Simplified Surxondaryo region contour & M-39 highway */}
            <path d="M 18 44 L 30 22 L 62 12 L 86 18 L 82 54 L 62 84 L 36 86 L 20 68 Z" className="fill-[var(--surface)] stroke-[var(--line-strong)]" strokeWidth="0.6" />
            <path d="M 25 42 L 34 66 L 46 74 L 58 58 L 64 44 L 70 34 L 76 24" fill="none" stroke="#94A3B8" strokeWidth="0.8" strokeDasharray="2 1.5" />

            {/* Shops */}
            {shops.map((s) => (
              <g key={s.id} transform={`translate(${s.coords.x}, ${s.coords.y})`} className="cursor-pointer" onClick={() => navigatePanel('shop_detail', s.id)}>
                <circle r="1.5" fill={s.segment === 'jim' ? '#D97706' : '#64748B'} />
                <text x="2.2" y="1" className="fill-[var(--muted)] text-[2.6px]">{s.district}</text>
              </g>
            ))}

            {/* Drivers */}
            {drivers.map((d) => {
              const loc = d.driverLocation!;
              const sel = focusDriver === d.id;
              return (
                <g key={d.id} transform={`translate(${loc.x}, ${loc.y})`} className="cursor-pointer" onClick={() => setFocusDriver(d.id)}>
                  {sel && <circle r="5.5" fill="#9B111E" fillOpacity="0.18" />}
                  <circle r="2.6" fill="#9B111E" stroke="#FFFFFF" strokeWidth="0.7" />
                  <text x="0" y="-3.8" textAnchor="middle" className="fill-[var(--ink)] text-[2.9px] font-semibold">
                    {d.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ======================== 6. OSONCHAT (2 TABS + TEMPLATES) ======================== */
export function ChatView() {
  const { chats, sendChatMessage, navigatePanel } = useAppState();
  const [kind, setKind] = useState<'dokon' | 'jamoa'>('dokon');
  const [activeId, setActiveId] = useState('c1');
  const [text, setText] = useState('');

  const list = chats.filter((c) => c.kind === kind);
  const active = chats.find((c) => c.id === activeId) || list[0];

  const templates = ['Buyurtmangiz yo‘lda!', 'Tasdiqlandi, rahmat.', 'Ertaga tushgacha yetkazamiz.'];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">OsonChat</h1>
        <p className="text-xs text-[var(--muted)]">Do‘konlar (Telegram) va ichki jamoa suhbatlari alohida ajratilgan</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-hidden min-h-[480px]">
        {/* Left thread list */}
        <div className="border-b lg:border-b-0 lg:border-r border-[var(--line)] flex flex-col">
          <div className="p-2 grid grid-cols-2 gap-1 border-b border-[var(--line)]">
            <button
              onClick={() => {
                setKind('dokon');
                const first = chats.find((c) => c.kind === 'dokon');
                if (first) setActiveId(first.id);
              }}
              className={`py-1.5 text-xs font-semibold rounded-md ${kind === 'dokon' ? 'bg-[var(--brand)] text-white' : 'hover:bg-[var(--surface-hover)]'}`}
            >
              Do‘konlar
            </button>
            <button
              onClick={() => {
                setKind('jamoa');
                const first = chats.find((c) => c.kind === 'jamoa');
                if (first) setActiveId(first.id);
              }}
              className={`py-1.5 text-xs font-semibold rounded-md ${kind === 'jamoa' ? 'bg-[var(--ink)] text-[var(--surface)]' : 'hover:bg-[var(--surface-hover)]'}`}
            >
              Jamoa
            </button>
          </div>
          <div className="divide-y divide-[var(--line)] flex-1 overflow-y-auto">
            {list.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`w-full text-left p-3 hover:bg-[var(--surface-hover)] flex items-start justify-between gap-2 ${
                  active?.id === c.id ? 'bg-[var(--surface-sub)]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{c.title}</div>
                  <div className="text-xs text-[var(--muted)] truncate">{c.subtitle}</div>
                </div>
                {c.unread > 0 && (
                  <span className="font-mono-num text-xs font-semibold text-[var(--brand)] shrink-0">{c.unread}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right messages */}
        {active && (
          <div className="lg:col-span-2 flex flex-col">
            <div className="px-4 py-3 border-b border-[var(--line)] flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm">{active.title}</div>
                <div className="text-xs text-[var(--muted)]">
                  {active.telegramLinked ? 'Yuborilgan xabar do‘konchining Telegramiga boradi' : 'Ichki jamoa guruhi'}
                </div>
              </div>
              {active.shopId && (
                <button
                  onClick={() => navigatePanel('shop_detail', active.shopId)}
                  className="text-xs font-semibold text-[var(--brand)] hover:underline"
                >
                  + Buyurtma / Kartochka
                </button>
              )}
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[var(--surface-sub)]">
              {active.messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[78%] rounded-xl px-3.5 py-2 text-sm border ${
                      m.sender === 'me'
                        ? 'bg-[var(--brand)] text-white border-transparent'
                        : 'bg-[var(--surface)] border-[var(--line)]'
                    }`}
                  >
                    <div className={`text-[11px] mb-0.5 ${m.sender === 'me' ? 'text-white/75' : 'text-[var(--muted)]'}`}>
                      {m.author} · {m.time}
                    </div>
                    <div>{m.text}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[var(--line)] space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {templates.map((tpl) => (
                  <button
                    key={tpl}
                    onClick={() => setText(tpl)}
                    className="px-2 py-1 text-[11px] rounded border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                  >
                    {tpl}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (text.trim()) {
                    sendChatMessage(active.id, text);
                    setText('');
                  }
                }}
                className="flex gap-2"
              >
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Xabar yozing..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--brand)] text-white text-xs font-semibold inline-flex items-center gap-1">
                  <Send className="w-3.5 h-3.5" /> Yuborish
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ======================== 7. VAZIFALAR (WITH NEW "ISHDA" STATUS + LIVE LOOP) ======================== */
export function TasksView() {
  const { role, tasks, employees, createTask, setTaskStatus, runAgentCheck, navigatePanel } = useAppState();
  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [assigneeId, setAssigneeId] = useState('e3');
  const [dueLabel, setDueLabel] = useState('2 soat');

  const visible = tasks.filter((t) => {
    if (filter !== 'all' && t.status !== filter) return false;
    return true;
  });

  const statusLabels: Record<TaskStatus, string> = {
    yangi: 'Yangi',
    ishda: 'Ishda',
    tekshiruvda: 'Tekshiruvda',
    yopildi: 'Yopildi',
    bekor: 'Bekor',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Vazifalar</h1>
          <p className="text-xs text-[var(--muted)]">
            Yangi «Ishda» holati bilan: Yangi → Ishda → Tekshiruvda → Yopildi (agent o‘zi tekshiradi)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => runAgentCheck()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Agent tekshiruvi
          </button>
          {(role === 'admin' || role === 'rahbar') && (
            <button
              onClick={() => setNewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Yangi vazifa
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {(['all', 'yangi', 'ishda', 'tekshiruvda', 'yopildi', 'bekor'] as const).map((st) => {
          const cnt = st === 'all' ? tasks.length : tasks.filter((t) => t.status === st).length;
          return (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                filter === st ? 'bg-[var(--ink)] text-[var(--surface)]' : 'bg-[var(--surface)] border border-[var(--line)]'
              }`}
            >
              {st === 'all' ? 'Hammasi' : statusLabels[st]} <span className="font-mono-num opacity-75">{cnt}</span>
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-[var(--line)] rounded-xl bg-[var(--surface)] border border-[var(--line)]">
        {visible.map((t) => {
          const emp = employees.find((e) => e.id === t.assigneeId);
          return (
            <div key={t.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="text-xs text-[var(--muted)] flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[var(--ink)]">{statusLabels[t.status]}</span>
                  <span>·</span>
                  <span>{emp?.name || 'Xodim'}</span>
                  <span>·</span>
                  <span className={t.overdue ? 'text-red-600 dark:text-red-400 font-semibold' : ''}>{t.dueLabel}</span>
                  {t.agentId && (
                    <>
                      <span>·</span>
                      <span>Agent: {t.agentId}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{t.telegramSent ? 'TG yuborildi' : 'Faqat panelda'}</span>
                </div>
                <div className="font-semibold text-sm">{t.title}</div>
                <div className="text-xs text-[var(--muted)]">{t.description}</div>
                {t.agentFeedback && (
                  <div className={`text-xs font-medium pt-0.5 ${t.status === 'yopildi' ? 'text-emerald-700 dark:text-emerald-400' : t.reopenCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-blue-700 dark:text-blue-400'}`}>
                    {t.agentFeedback}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {t.linkedOrderId && (
                  <button
                    onClick={() => navigatePanel('order_detail', t.linkedOrderId)}
                    className="px-2.5 py-1.5 text-xs rounded-md border border-[var(--line)] hover:bg-[var(--surface-hover)]"
                  >
                    № {t.linkedOrderId}
                  </button>
                )}
                {t.status === 'yangi' && (
                  <button
                    onClick={() => setTaskStatus(t.id, 'ishda')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-md border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]"
                  >
                    Ishda (boshladim)
                  </button>
                )}
                {(t.status === 'yangi' || t.status === 'ishda') && (
                  <button
                    onClick={() => setTaskStatus(t.id, 'tekshiruvda', 'Xodim bajarildi deb belgiladi')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-md bg-[var(--brand)] text-white"
                  >
                    Bajarildi
                  </button>
                )}
                {t.status === 'yopildi' && (role === 'admin' || role === 'rahbar') && (
                  <button
                    onClick={() => setTaskStatus(t.id, 'yangi')}
                    className="px-2.5 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    Qayta ochish
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {newOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Yangi vazifa</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Nima qilish kerak?</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Izoh</label>
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Mas’ul</label>
                <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="w-full px-2.5 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]">
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Muddat</label>
                <input value={dueLabel} onChange={(e) => setDueLabel(e.target.value)} className="w-full px-2.5 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setNewOpen(false)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Bekor</button>
              <button
                disabled={!title.trim()}
                onClick={() => {
                  createTask({ title, description: desc, assigneeId, dueLabel });
                  setTitle('');
                  setDesc('');
                  setNewOpen(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white disabled:opacity-50"
              >
                Yuborish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
