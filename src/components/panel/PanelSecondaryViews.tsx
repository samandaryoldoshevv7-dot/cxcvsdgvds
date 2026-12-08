import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { DISTRICTS, ORDER_STATUS_META, ROLE_LABELS, calcOrderTotal, formatSom } from '../../data/seedData';
import type { ShopSegment, UserRole } from '../../types/lalanaar';

/* ======================== 8. OMBOR ======================== */
export function StockView() {
  const { role, products, addStockIn, navigatePanel } = useAppState();
  const [inModal, setInModal] = useState(false);
  const [prodId, setProdId] = useState(products[1]?.id || 'p2');
  const [blocks, setBlocks] = useState('20');
  const [note, setNote] = useState('');

  const missingCost = products.filter((p) => p.costPrice === null).length;
  const sorted = useMemo(
    () => [...products].sort((a, b) => Number(a.stockBlocks <= a.minStock ? 0 : 1) - Number(b.stockBlocks <= b.minStock ? 0 : 1)),
    [products]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Ombor</h1>
          <p className="text-xs text-[var(--muted)]">Kam qolgan mahsulotlar avtomatik tepada ko‘rsatiladi</p>
        </div>
        {(role === 'admin' || role === 'diler') && (
          <button
            onClick={() => setInModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
          >
            <Plus className="w-3.5 h-3.5" /> + Kirim
          </button>
        )}
      </div>

      {missingCost > 0 && role === 'admin' && (
        <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>
            <strong>{missingCost} ta mahsulotning tannarxi kiritilmagan</strong> — foyda (marja) to‘liq hisoblanmayapti.
          </span>
          <button onClick={() => navigatePanel('products')} className="font-semibold text-[var(--brand)] hover:underline">
            Mahsulotlarga o‘tish →
          </button>
        </div>
      )}

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
              <th className="py-2.5 px-4 text-left font-medium">Mahsulot</th>
              <th className="py-2.5 px-4 text-left font-medium">Bo‘lim</th>
              <th className="py-2.5 px-4 text-right font-medium">Qoldiq (blok)</th>
              <th className="py-2.5 px-4 text-right font-medium">Rezerv</th>
              <th className="py-2.5 px-4 text-right font-medium">Erkin</th>
              <th className="py-2.5 px-4 text-left font-medium">Holat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {sorted.map((p) => {
              const low = p.stockBlocks <= p.minStock;
              const free = Math.max(0, p.stockBlocks - p.reservedBlocks);
              return (
                <tr
                  key={p.id}
                  onClick={() => navigatePanel('product_detail', p.id)}
                  className="hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  <td className="py-2.5 px-4 font-medium">{p.name}</td>
                  <td className="py-2.5 px-4 text-xs text-[var(--muted)]">{p.category}</td>
                  <td className={`py-2.5 px-4 text-right font-mono-num font-semibold ${low ? 'text-red-600 dark:text-red-400' : ''}`}>
                    {p.stockBlocks}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono-num text-[var(--muted)]">{p.reservedBlocks}</td>
                  <td className="py-2.5 px-4 text-right font-mono-num">{free}</td>
                  <td className="py-2.5 px-4 text-xs">
                    {low ? (
                      <span className="text-red-600 dark:text-red-400 font-semibold">Kam qoldi (min {p.minStock})</span>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400">Yetarli</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {inModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Omborga kirim (+ blok)</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Mahsulot</label>
              <select value={prodId} onChange={(e) => setProdId(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (hozir: {p.stockBlocks})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Qo‘shiladigan blok soni</label>
              <input type="number" value={blocks} onChange={(e) => setBlocks(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Izoh</label>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Zavoddan keldi" className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setInModal(false)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Bekor</button>
              <button
                disabled={Number(blocks) <= 0}
                onClick={() => {
                  addStockIn(prodId, Number(blocks), note);
                  setNote('');
                  setInModal(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
              >
                Kirimni saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== 9. KASSA (4-STEP + GUARDED) ======================== */
export function KassaView() {
  const { role, employees, kassaInSafe, kassaInBank, dayClosed, acceptDriverCash, closeCashDay } = useAppState();
  const [showIdle, setShowIdle] = useState(false);
  const [acceptTarget, setAcceptTarget] = useState<{ id: string; name: string; amount: number } | null>(null);
  const [closeModal, setCloseModal] = useState(false);
  const [checkedConfirm, setCheckedConfirm] = useState(false);

  const drivers = employees.filter((e) => e.role === 'haydovchi');
  const withCash = drivers.filter((d) => d.driverCash > 0);
  const idleDrivers = drivers.filter((d) => d.driverCash === 0);
  const totalInDrivers = withCash.reduce((acc, d) => acc + d.driverCash, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Kassa</h1>
          <p className="text-xs text-[var(--muted)]">Pul harakati faqat odam qarori bilan — agent aralashmaydi</p>
        </div>
        {(role === 'admin' || role === 'diler') && !dayClosed && (
          <button
            onClick={() => {
              setCheckedConfirm(false);
              setCloseModal(true);
            }}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--ink)] text-[var(--surface)] hover:opacity-90"
          >
            Kunni yopish
          </button>
        )}
      </div>

      {/* 4-step cash pipeline */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">1. Haydovchilarda</div>
          <div className={`font-mono-num text-lg font-semibold mt-1 ${totalInDrivers > 0 ? 'text-amber-700 dark:text-amber-400' : ''}`}>
            {formatSom(totalInDrivers)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">2. Kassada (naqd)</div>
          <div className="font-mono-num text-lg font-semibold mt-1">{formatSom(kassaInSafe)}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">3. Bankda</div>
          <div className="font-mono-num text-lg font-semibold mt-1">{formatSom(kassaInBank)}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">4. Kun holati</div>
          <div className={`text-sm font-semibold mt-1.5 ${dayClosed ? 'text-emerald-700 dark:text-emerald-400' : 'text-[var(--ink)]'}`}>
            {dayClosed ? 'Yopilgan (muhrlangan)' : 'Ochiq'}
          </div>
        </div>
      </div>

      {/* Drivers with cash */}
      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] divide-y divide-[var(--line)]">
        <div className="px-4 py-3 font-semibold text-sm">Pul topshirishi kerak bo‘lgan haydovchilar ({withCash.length})</div>
        {withCash.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">
            <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-emerald-600" />
            Haydovchilarda qarzdorlik yo‘q.
          </div>
        ) : (
          withCash.map((d) => (
            <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm">{d.name}</div>
                <div className="text-xs text-[var(--muted)]">Bugun {d.todayDone} ta yetkazish · {d.phone}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-num text-base font-semibold">{formatSom(d.driverCash)}</span>
                {(role === 'admin' || role === 'diler') && !dayClosed && (
                  <button
                    onClick={() => setAcceptTarget({ id: d.id, name: d.name, amount: d.driverCash })}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
                  >
                    Qabul qilish
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div>
        <button
          onClick={() => setShowIdle((v) => !v)}
          className="text-xs text-[var(--muted)] hover:text-[var(--ink)] inline-flex items-center gap-1"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showIdle ? 'rotate-180' : ''}`} />
          Bugun harakati yo‘q haydovchilar ({idleDrivers.length})
        </button>
        {showIdle && (
          <div className="mt-2 rounded-lg bg-[var(--surface)] border border-[var(--line)] divide-y divide-[var(--line)] text-xs">
            {idleDrivers.map((d) => (
              <div key={d.id} className="px-4 py-2.5 flex justify-between">
                <span>{d.name}</span>
                <span className="font-mono-num text-[var(--muted)]">0 so‘m</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Guarded Accept Cash Modal */}
      {acceptTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Naqd pulni qabul qilish</h3>
            <p className="text-sm text-[var(--muted)]">
              <strong>{acceptTarget.name}</strong>dan <strong className="font-mono-num text-[var(--ink)]">{formatSom(acceptTarget.amount)}</strong> qabul qilmoqdasiz. Tasdiqlangach uning qarzi 0 ga tushadi.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setAcceptTarget(null)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Bekor</button>
              <button
                onClick={() => {
                  acceptDriverCash(acceptTarget.id);
                  setAcceptTarget(null);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
              >
                Ha, qabul qildim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2-step Guarded Close Day Modal */}
      {closeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold">Kunni yopish (qaytarib bo‘lmaydi)</h3>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Kassada: <strong className="font-mono-num">{formatSom(kassaInSafe)}</strong>.
                  {totalInDrivers > 0 && ` Diqqat: haydovchilarda hali ${formatSom(totalInDrivers)} qolgan!`}
                </p>
              </div>
            </div>
            <label className="flex items-start gap-2 text-xs cursor-pointer p-2.5 rounded-lg border border-[var(--line)]">
              <input type="checkbox" checked={checkedConfirm} onChange={(e) => setCheckedConfirm(e.target.checked)} className="mt-0.5" />
              <span>Naqd pulni sanadim va kun yakunini muhrlashga roziman.</span>
            </label>
            <div className="flex justify-end gap-2">
              <button onClick={() => setCloseModal(false)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Bekor</button>
              <button
                disabled={!checkedConfirm}
                onClick={() => {
                  closeCashDay();
                  setCloseModal(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white disabled:opacity-50"
              >
                Kunni muhrlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== 10. HISOBOT ======================== */
export function StatsView() {
  const { orders, agents } = useAppState();
  const [period, setPeriod] = useState<'bugun' | 'hafta' | 'oy'>('bugun');
  const mult = period === 'bugun' ? 1 : period === 'hafta' ? 6.4 : 26.2;

  const baseRevenue = orders.filter((o) => o.status !== 'bekor').reduce((a, o) => a + calcOrderTotal(o), 0);
  const byDistrict = DISTRICTS.slice(0, 6).map((d) => {
    const val = orders
      .filter((o) => o.district === d && o.status !== 'bekor')
      .reduce((a, o) => a + calcOrderTotal(o), 0);
    return { d, val: Math.round((val || 450000) * mult) };
  });
  const maxVal = Math.max(...byDistrict.map((x) => x.val), 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Hisobot</h1>
          <p className="text-xs text-[var(--muted)]">Savdo, yetkazish va agentlar samaradorligi</p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--line)]">
          {(['bugun', 'hafta', 'oy'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 text-xs font-semibold rounded-md capitalize ${period === p ? 'bg-[var(--brand)] text-white' : 'text-[var(--muted)]'}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">Umumiy savdo</div>
          <div className="font-mono-num text-lg font-semibold mt-1">{formatSom(baseRevenue * mult)}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">Buyurtmalar soni</div>
          <div className="font-mono-num text-lg font-semibold mt-1">{Math.round(orders.length * mult)} ta</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">Tasdiqlash o‘rtacha vaqti</div>
          <div className="font-mono-num text-lg font-semibold mt-1">19 daq</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">Agentlar qutqargan</div>
          <div className="font-mono-num text-lg font-semibold mt-1 text-emerald-700 dark:text-emerald-400">
            {agents.reduce((a, x) => a + x.savedCount, 0)} ta
          </div>
        </div>
      </div>

      <div className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <h2 className="text-sm font-semibold">Tumanlar bo‘yicha savdo (Surxondaryo)</h2>
        <div className="space-y-2.5">
          {byDistrict.map((item) => (
            <div key={item.d} className="grid grid-cols-12 items-center gap-3 text-xs">
              <div className="col-span-3 sm:col-span-2 truncate text-[var(--ink-2)]">{item.d}</div>
              <div className="col-span-6 sm:col-span-7 h-2.5 rounded-full bg-[var(--surface-sub)] overflow-hidden">
                <div className="h-full bg-[var(--brand)] rounded-full" style={{ width: `${(item.val / maxVal) * 100}%` }} />
              </div>
              <div className="col-span-3 text-right font-mono-num font-medium">{formatSom(item.val)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ======================== 11. DO'KONLAR & KARTOCHKA ======================== */
export function ShopsView() {
  const { shops, navigatePanel, pushToast } = useAppState();
  const [seg, setSeg] = useState<'all' | ShopSegment>('all');
  const [q, setQ] = useState('');

  const list = shops.filter((s) => {
    if (seg !== 'all' && s.segment !== seg) return false;
    if (q.trim() && !s.name.toLowerCase().includes(q.toLowerCase()) && !s.district.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Do‘konlar</h1>
          <p className="text-xs text-[var(--muted)]">48 ta faol mijoz · 1 460 ta ulanish arafasida (namuna: {shops.length})</p>
        </div>
        <button
          onClick={() => pushToast('Tanlangan jim do‘konlar operator qo‘ng‘iroq navbatiga qo‘shildi', 'ok')}
          className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
        >
          Operatorga berish
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'faol', 'jim', 'yangi'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setSeg(k)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${seg === k ? 'bg-[var(--ink)] text-[var(--surface)]' : 'bg-[var(--surface)] border border-[var(--line)]'}`}
          >
            {k === 'all' ? 'Hammasi' : k === 'faol' ? 'Faol (30 kun)' : k === 'jim' ? 'Jim (10+ kun)' : 'Yangi'}
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Do‘kon yoki tuman..."
          className="flex-1 min-w-[180px] px-3 py-1.5 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
        />
      </div>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
              <th className="py-2.5 px-4 text-left font-medium">Do‘kon</th>
              <th className="py-2.5 px-4 text-left font-medium">Tuman</th>
              <th className="py-2.5 px-4 text-left font-medium">Holat</th>
              <th className="py-2.5 px-4 text-left font-medium">Oxirgi buyurtma</th>
              <th className="py-2.5 px-4 text-right font-medium">Oylik summa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {list.map((s) => (
              <tr key={s.id} onClick={() => navigatePanel('shop_detail', s.id)} className="hover:bg-[var(--surface-hover)] cursor-pointer">
                <td className="py-2.5 px-4">
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-[var(--muted)]">{s.owner} · {s.phone}</div>
                </td>
                <td className="py-2.5 px-4 text-xs text-[var(--muted)]">{s.district}</td>
                <td className="py-2.5 px-4 text-xs font-semibold">
                  {s.segment === 'faol' && <span className="text-emerald-700 dark:text-emerald-400">Faol</span>}
                  {s.segment === 'jim' && <span className="text-amber-700 dark:text-amber-400">Jim ({s.daysSilent} kun)</span>}
                  {s.segment === 'yangi' && <span className="text-blue-700 dark:text-blue-400">Yangi</span>}
                </td>
                <td className="py-2.5 px-4 text-xs font-mono-num text-[var(--muted)]">{s.lastOrderDate}</td>
                <td className="py-2.5 px-4 text-right font-mono-num font-semibold">{formatSom(s.monthlyTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ShopDetailView() {
  const { shops, orders, products, selectedShopId, navigatePanel, updateShop, createPhoneOrder } = useAppState();
  const shop = shops.find((s) => s.id === selectedShopId) || shops[0];
  const [owner, setOwner] = useState(shop?.owner || '');
  const [address, setAddress] = useState(shop?.address || '');
  const [orderModal, setOrderModal] = useState(false);
  const [prodId, setProdId] = useState('p1');
  const [qty, setQty] = useState('5');

  if (!shop) return null;
  const shopOrders = orders.filter((o) => o.shopId === shop.id);
  const lastOrder = shopOrders[0];

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <button onClick={() => navigatePanel('shops')} className="inline-flex items-center gap-1 hover:text-[var(--ink)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Do‘konlar
        </button>
        <span>/</span>
        <span className="text-[var(--ink)] font-semibold">{shop.name}</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{shop.name}</h1>
          <p className="text-sm text-[var(--muted)]">{shop.district} · {shop.phone}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {lastOrder && (
            <button
              onClick={() => {
                const created = createPhoneOrder(shop.id, lastOrder.items, 'Oxirgi buyurtma takrorlandi');
                if (created) navigatePanel('order_detail', created.id);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Yana shu buyurtma
            </button>
          )}
          <button
            onClick={() => setOrderModal(true)}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
          >
            + Telefon buyurtma yozish
          </button>
        </div>
      </div>

      {/* Top 3 KPI numbers */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">Oxirgi buyurtma</div>
          <div className="font-mono-num text-base font-semibold mt-1">{shop.lastOrderDate}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">Oylik summa</div>
          <div className="font-mono-num text-base font-semibold mt-1">{formatSom(shop.monthlyTotal)}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
          <div className="text-xs text-[var(--muted)]">Qarz</div>
          <div className={`font-mono-num text-base font-semibold mt-1 ${shop.debt > 0 ? 'text-red-600 dark:text-red-400' : ''}`}>
            {formatSom(shop.debt)}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Egasi</label>
          <input value={owner} onChange={(e) => setOwner(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Manzil</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
        </div>
        <div className="sm:col-span-2 flex justify-end">
          <button
            onClick={() => updateShop(shop.id, { owner, address })}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--ink)] text-[var(--surface)]"
          >
            Saqlash
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] divide-y divide-[var(--line)]">
        <div className="px-4 py-3 font-semibold text-sm">Buyurtmalar tarixi ({shopOrders.length})</div>
        {shopOrders.map((o) => (
          <button
            key={o.id}
            onClick={() => navigatePanel('order_detail', o.id)}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[var(--surface-hover)] text-sm"
          >
            <div>
              <span className="font-mono-num font-semibold">№ {o.id}</span> · <span className="text-xs text-[var(--muted)]">{o.createdAt}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-semibold ${ORDER_STATUS_META[o.status].colorClass}`}>{ORDER_STATUS_META[o.status].label}</span>
              <span className="font-mono-num font-semibold">{formatSom(calcOrderTotal(o))}</span>
            </div>
          </button>
        ))}
      </div>

      {orderModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Telefon buyurtma · {shop.name}</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Mahsulot</label>
              <select value={prodId} onChange={(e) => setProdId(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — {formatSom(p.price)} ({p.unitsPerBlock} d.)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Blok soni</label>
              <input type="number" value={qty} onChange={(e) => setQty(e.target.value)} className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setOrderModal(false)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Bekor</button>
              <button
                onClick={() => {
                  const p = products.find((x) => x.id === prodId)!;
                  const created = createPhoneOrder(shop.id, [
                    { productId: p.id, name: p.name, blocks: Math.max(1, Number(qty)), unitPrice: p.price, unitsPerBlock: p.unitsPerBlock },
                  ]);
                  setOrderModal(false);
                  if (created) navigatePanel('order_detail', created.id);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white"
              >
                Buyurtma yaratish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== 12. MAHSULOTLAR & KARTOCHKA ======================== */
export function ProductsView() {
  const { products, navigatePanel } = useAppState();
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Mahsulotlar</h1>
          <p className="text-xs text-[var(--muted)]">Sotuv narxi, tannarx, blok o‘lchami (narx o‘zgarishi auditga yoziladi)</p>
        </div>
        <button onClick={() => navigatePanel('stock')} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]">
          Omborda ko‘rish →
        </button>
      </div>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
              <th className="py-2.5 px-4 text-left font-medium">Mahsulot</th>
              <th className="py-2.5 px-4 text-left font-medium">Blok</th>
              <th className="py-2.5 px-4 text-right font-medium">Sotuv narxi</th>
              <th className="py-2.5 px-4 text-right font-medium">Tannarx</th>
              <th className="py-2.5 px-4 text-right font-medium">Marja</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {products.map((p) => {
              const margin = p.costPrice ? Math.round(((p.price - p.costPrice) / p.price) * 100) : null;
              return (
                <tr key={p.id} onClick={() => navigatePanel('product_detail', p.id)} className="hover:bg-[var(--surface-hover)] cursor-pointer">
                  <td className="py-2.5 px-4">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-[var(--muted)]">{p.category}</div>
                  </td>
                  <td className="py-2.5 px-4 text-xs text-[var(--muted)]">{p.unitsPerBlock} dona</td>
                  <td className="py-2.5 px-4 text-right font-mono-num font-semibold">{formatSom(p.price)}</td>
                  <td className="py-2.5 px-4 text-right font-mono-num text-xs">
                    {p.costPrice !== null ? formatSom(p.costPrice) : <span className="text-amber-700 dark:text-amber-400">kiritilmagan</span>}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono-num text-xs">
                    {margin !== null ? `${margin}%` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProductDetailView() {
  const { role, products, selectedProductId, navigatePanel, updateProduct } = useAppState();
  const prod = products.find((p) => p.id === selectedProductId) || products[0];
  const [price, setPrice] = useState(String(prod?.price || 0));
  const [cost, setCost] = useState(prod?.costPrice !== null && prod?.costPrice !== undefined ? String(prod.costPrice) : '');
  const [reason, setReason] = useState('');

  if (!prod) return null;
  const priceChanged = Number(price) !== prod.price;

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <button onClick={() => navigatePanel('products')} className="inline-flex items-center gap-1 hover:text-[var(--ink)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Mahsulotlar
        </button>
        <span>/</span>
        <span className="text-[var(--ink)] font-semibold">{prod.name}</span>
      </div>

      <h1 className="text-2xl font-semibold">{prod.name}</h1>

      <div className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Sotuv narxi (1 dona, so‘m)</label>
            <input
              type="number"
              disabled={role !== 'admin'}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tannarx (so‘m)</label>
            <input
              type="number"
              disabled={role !== 'admin'}
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="kiritilmagan"
              className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] disabled:opacity-60"
            />
          </div>
        </div>
        {priceChanged && role === 'admin' && (
          <div>
            <label className="block text-xs font-semibold mb-1">Narx o‘zgarishi sababi (majburiy)</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Masalan: yangi partiya tannarxi"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
            />
          </div>
        )}
        {role === 'admin' && (
          <div className="flex justify-end">
            <button
              disabled={priceChanged && !reason.trim()}
              onClick={() => {
                updateProduct(prod.id, {
                  price: Number(price),
                  costPrice: cost.trim() ? Number(cost) : null,
                  reason: reason.trim(),
                });
                setReason('');
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white disabled:opacity-50"
            >
              Saqlash
            </button>
          </div>
        )}
      </div>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] divide-y divide-[var(--line)]">
        <div className="px-4 py-3 font-semibold text-sm">Narx tarixi</div>
        {prod.priceHistory.length === 0 ? (
          <div className="p-4 text-xs text-[var(--muted)]">Hali narx o‘zgartirilmagan.</div>
        ) : (
          prod.priceHistory.map((h, i) => (
            <div key={i} className="px-4 py-2.5 text-xs flex justify-between gap-2">
              <span>{h.by}: <span className="font-mono-num">{formatSom(h.from)} → {formatSom(h.to)}</span> ({h.reason})</span>
              <span className="font-mono-num text-[var(--muted)]">{h.date}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ======================== 13. XODIMLAR (WITH PERMISSIONS MATRIX) ======================== */
export function UsersView() {
  const { role, employees, addEmployee, toggleEmployeeActive, resetEmployeePassword } = useAppState();
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [login, setLogin] = useState('');
  const [empRole, setEmpRole] = useState<UserRole>('operator');
  const [phone, setPhone] = useState('');

  if (role !== 'admin' && role !== 'rahbar') {
    return (
      <div className="p-8 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-center text-sm text-[var(--muted)]">
        <Lock className="w-6 h-6 mx-auto mb-2" /> Bu bo‘lim faqat Admin (va o‘qish uchun Rahbar) uchun.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Xodimlar</h1>
          <p className="text-xs text-[var(--muted)]">Akkauntlar, rollar va ruxsatlar matritsasi</p>
        </div>
        {role === 'admin' && (
          <button onClick={() => setNewOpen(true)} className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white inline-flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Yangi xodim
          </button>
        )}
      </div>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
              <th className="py-2.5 px-4 text-left font-medium">Xodim</th>
              <th className="py-2.5 px-4 text-left font-medium">Rol</th>
              <th className="py-2.5 px-4 text-left font-medium">Holat</th>
              <th className="py-2.5 px-4 text-right font-medium">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {employees.map((e) => (
              <tr key={e.id}>
                <td className="py-2.5 px-4">
                  <div className="font-medium">{e.name}</div>
                  <div className="text-xs text-[var(--muted)] font-mono-num">{e.login} · {e.lastLogin}</div>
                </td>
                <td className="py-2.5 px-4 text-xs">{ROLE_LABELS[e.role]}</td>
                <td className="py-2.5 px-4 text-xs">
                  <span className={e.active ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-red-600 dark:text-red-400 font-medium'}>
                    {e.active ? (e.inShift ? 'Faol · smenada' : 'Faol') : 'Bloklangan'}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right text-xs space-x-2">
                  {role === 'admin' && (
                    <>
                      <button onClick={() => resetEmployeePassword(e.id)} className="text-[var(--muted)] hover:text-[var(--ink)]">Parol</button>
                      <button
                        onClick={() => toggleEmployeeActive(e.id, 'Admin qarori')}
                        className={e.active ? 'text-red-600 dark:text-red-400' : 'text-emerald-600'}
                      >
                        {e.active ? 'Bloklash' : 'Yoqish'}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Role permissions matrix */}
      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
        <div className="px-4 py-3 border-b border-[var(--line)] font-semibold text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--brand)]" /> Kim nimalarni ko‘radi (ruxsatlar jadvali)
        </div>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--line)] text-[var(--muted)]">
              <th className="py-2 px-4 text-left">Rol</th>
              <th className="py-2 px-3">Shaharcha 3D</th>
              <th className="py-2 px-3">Tasdiqlash</th>
              <th className="py-2 px-3">Haydovchi</th>
              <th className="py-2 px-3">Kassa</th>
              <th className="py-2 px-3">Narx / STOP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)] text-center">
            {[
              ['Admin', 'Ha', 'Ha', 'Ha', 'Ha', 'Ha'],
              ['Rahbar', 'Ha', 'Ko‘radi', 'Ko‘radi', 'Ko‘radi', 'Yo‘q'],
              ['Operator', 'Yo‘q', 'Ha', 'Yo‘q', 'Yo‘q', 'Yo‘q'],
              ['Diler', 'Yo‘q', 'Ko‘radi', 'Ha', 'Ha', 'Yo‘q'],
              ['Haydovchi', 'Yo‘q', 'Yo‘q', 'O‘z yo‘li', 'O‘z puli', 'Yo‘q'],
            ].map((row) => (
              <tr key={row[0]}>
                <td className="py-2 px-4 text-left font-semibold">{row[0]}</td>
                {row.slice(1).map((cell, i) => (
                  <td key={i} className={`py-2 px-3 ${cell === 'Ha' ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-[var(--muted)]'}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {newOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Yangi xodim</h3>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ism familiya" className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            <input value={login} onChange={(e) => setLogin(e.target.value)} placeholder="Login (lotincha)" className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            <select value={empRole} onChange={(e) => setEmpRole(e.target.value as UserRole)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]">
              <option value="operator">Operator</option>
              <option value="diler">Diler / ombor</option>
              <option value="haydovchi">Haydovchi</option>
              <option value="rahbar">Rahbar</option>
              <option value="admin">Admin</option>
            </select>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefon" className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setNewOpen(false)} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Bekor</button>
              <button
                disabled={!name.trim() || !login.trim()}
                onClick={() => {
                  addEmployee({ name, login, role: empRole, phone });
                  setName('');
                  setLogin('');
                  setPhone('');
                  setNewOpen(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white disabled:opacity-50"
              >
                Qo‘shish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== 14. JAMOA FAOLIYATI ======================== */
export function TeamActivityView() {
  const { employees, navigatePanel } = useAppState();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Jamoa faoliyati</h1>
        <p className="text-xs text-[var(--muted)]">Kim smenada va kunlik reja bajarilishi (%)</p>
      </div>
      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] divide-y divide-[var(--line)]">
        {employees.map((e) => {
          const pct = Math.min(100, Math.round((e.todayDone / Math.max(1, e.dailyPlan)) * 100));
          return (
            <button
              key={e.id}
              onClick={() => navigatePanel('audit')}
              className="w-full p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-[var(--surface-hover)] text-left"
            >
              <div>
                <div className="font-semibold text-sm">{e.name}</div>
                <div className="text-xs text-[var(--muted)]">
                  {ROLE_LABELS[e.role]} · {e.inShift ? 'Smenada' : 'Smenada emas'}
                </div>
              </div>
              <div className="w-48 space-y-1">
                <div className="flex justify-between text-xs font-mono-num">
                  <span>{e.todayDone} / {e.dailyPlan}</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface-sub)] overflow-hidden">
                  <div className="h-full bg-[var(--brand)] rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ======================== 15. KIM NIMA QILDI (AUDIT) ======================== */
export function AuditView() {
  const { audit, navigatePanel } = useAppState();
  const [tab, setTab] = useState<'important' | 'all'>('important');
  const list = tab === 'important' ? audit.filter((a) => a.important) : audit;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Kim nima qildi</h1>
          <p className="text-xs text-[var(--muted)]">O‘chirilmaydigan jurnal (panel_audit) · muhimlari alohida tepada</p>
        </div>
        <div className="flex gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--line)]">
          <button
            onClick={() => setTab('important')}
            className={`px-3 py-1 text-xs font-semibold rounded-md ${tab === 'important' ? 'bg-[var(--brand)] text-white' : 'text-[var(--muted)]'}`}
          >
            Muhimlar ({audit.filter((a) => a.important).length})
          </button>
          <button
            onClick={() => setTab('all')}
            className={`px-3 py-1 text-xs font-semibold rounded-md ${tab === 'all' ? 'bg-[var(--ink)] text-[var(--surface)]' : 'text-[var(--muted)]'}`}
          >
            Hammasi ({audit.length})
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] divide-y divide-[var(--line)] text-xs">
        {list.map((a) => (
          <div key={a.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono-num text-[var(--muted)] mr-2">{a.time}</span>
              <strong className="text-[var(--ink)]">{a.actor}:</strong>{' '}
              <span>{a.text}</span>
              {a.suspicious && (
                <span className="ml-2 text-red-600 dark:text-red-400 font-semibold">· Shubhali (3+ bekor)</span>
              )}
            </div>
            {a.linkedOrderId && (
              <button
                onClick={() => navigatePanel('order_detail', a.linkedOrderId)}
                className="font-semibold text-[var(--brand)] hover:underline"
              >
                № {a.linkedOrderId} →
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ======================== 16. PROFIL VA TIZIM ======================== */
export function ProfileView() {
  const { role, setMode, navigatePanel, pushToast, resetDemoState } = useAppState();
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold">Profil va Tizim</h1>
        <p className="text-xs text-[var(--muted)]">Shaxsiy sozlamalar va Admin «Tizim» bo‘limi alohida ajratilgan</p>
      </div>

      <div className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3 text-sm">
        <div className="font-semibold">Shaxsiy sozlamalar ({ROLE_LABELS[role]})</div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => pushToast('Parol yangilash oynasi (demo)', 'info')} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Parolni yangilash</button>
          <button onClick={() => pushToast('Bildirishnoma ovozi tekshirildi', 'ok')} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Ovozni eshitish</button>
          <button onClick={() => navigatePanel('login_preview')} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">Kirish sahifasi ko‘rinishi</button>
        </div>
      </div>

      {role === 'admin' && (
        <div className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3 text-sm">
          <div className="font-semibold">Tizim (faqat Admin)</div>
          <p className="text-xs text-[var(--muted)]">
            Yaxshilangan tuzilma: zaxira nusxa va eski panel shaxsiy profildan ajratilib, shu blokga ko‘chirildi.
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => pushToast('Shifrlangan .backup fayli tayyorlanmoqda (demo)', 'ok')} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Shifrlangan zaxira
            </button>
            <button onClick={() => setMode('original')} className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)]">
              Asl HTML nusxani ko‘rish
            </button>
            <button onClick={resetDemoState} className="px-3 py-2 text-xs font-semibold rounded-lg text-red-600 dark:text-red-400 border border-red-500/30">
              Namoyish bazasini tiklash
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== 17. KIRISH SAHIFASI PREVIEW ======================== */
export function LoginPreviewView() {
  const { setRole, navigatePanel } = useAppState();
  const [pinMode, setPinMode] = useState(false);

  return (
    <div className="max-w-3xl mx-auto my-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
      <div className="p-6 rounded-xl bg-[#141417] text-white flex flex-col justify-between space-y-6">
        <div>
          <div className="text-lg font-display font-bold">Lal Anaar</div>
          <p className="text-xs text-zinc-400 mt-0.5">Surxondaryo · Ulgurji ish paneli</p>
          <h2 className="text-2xl font-semibold mt-6">Har rol kirganda o‘z sahifasiga tushadi</h2>
          <ul className="mt-4 space-y-2 text-xs text-zinc-300 list-disc pl-4">
            <li>Admin / Rahbar → Shaharcha 3D yoki Bugun</li>
            <li>Operator → Kunlik qo‘ng‘iroqlar</li>
            <li>Diler → Haydovchi tayinlash navbati</li>
            <li>Haydovchi → 4 xonali PIN va «Mening yo‘lim»</li>
          </ul>
        </div>
        <button onClick={() => navigatePanel('home')} className="text-xs text-zinc-400 hover:text-white text-left">
          ← Panelga qaytish
        </button>
      </div>

      <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Tizimga kirish</h3>
          <button onClick={() => setPinMode((v) => !v)} className="text-xs text-[var(--brand)] font-medium hover:underline">
            {pinMode ? 'Login / parol' : 'Haydovchi PIN'}
          </button>
        </div>
        {pinMode ? (
          <div className="space-y-3">
            <p className="text-xs text-[var(--muted)]">Telefonda tez kirish uchun 4 xonali PIN (g‘oya #3)</p>
            <input type="password" maxLength={4} defaultValue="1234" className="w-full text-center tracking-[0.8em] font-mono-num text-xl py-3 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            <button
              onClick={() => {
                setRole('haydovchi');
                navigatePanel('home');
              }}
              className="w-full py-2.5 rounded-lg bg-[var(--brand)] text-white text-sm font-semibold"
            >
              Haydovchi sifatida kirish
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <input defaultValue="sardor" className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            <input type="password" defaultValue="••••••••" className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]" />
            <button
              onClick={() => navigatePanel('home')}
              className="w-full py-2.5 rounded-lg bg-[var(--brand)] text-white text-sm font-semibold"
            >
              Kirish
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
