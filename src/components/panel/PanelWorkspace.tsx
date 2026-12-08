import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Box,
  Building2,
  CheckSquare,
  ClipboardList,
  Clock,
  Globe2,
  Home,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  PhoneCall,
  Search,
  ShoppingBag,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { ROLE_LABELS } from '../../data/seedData';
import type { PanelRoute, UserRole } from '../../types/lalanaar';
import {
  CallsView,
  ChatView,
  HomeView,
  LiveMapView,
  OrderDetailView,
  OrdersView,
  TasksView,
} from './PanelCoreViews';
import {
  AuditView,
  KassaView,
  LoginPreviewView,
  ProductDetailView,
  ProductsView,
  ProfileView,
  ShopDetailView,
  ShopsView,
  StatsView,
  StockView,
  TeamActivityView,
  UsersView,
} from './PanelSecondaryViews';

interface NavItem {
  id: PanelRoute | 'shaharcha_link';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  badge?: number;
}

export function PanelWorkspace() {
  const {
    role,
    setRole,
    panelRoute,
    navigatePanel,
    setMode,
    orders,
    chats,
    tasks,
    shops,
    products,
    inShift,
    toggleShift,
    groupedProposals,
  } = useAppState();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  // Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const newOrderCount = orders.filter((o) => o.status === 'yangi').length;
  const unreadChatCount = chats.reduce((a, c) => a + c.unread, 0);
  const openTaskCount = tasks.filter((t) => t.status !== 'yopildi' && t.status !== 'bekor').length;

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: 'Asosiy',
      items: [
        { id: 'home', label: 'Bugun', icon: Home, roles: ['admin', 'rahbar', 'operator', 'diler', 'haydovchi'] },
        { id: 'orders', label: 'Buyurtmalar', icon: ShoppingBag, roles: ['admin', 'rahbar', 'operator', 'diler', 'haydovchi'], badge: newOrderCount },
        { id: 'calls', label: "Kunlik qo'ng'iroqlar", icon: PhoneCall, roles: ['admin', 'rahbar', 'operator'], badge: newOrderCount },
        { id: 'map', label: 'Jonli xarita', icon: MapPin, roles: ['admin', 'rahbar', 'operator', 'diler'] },
        { id: 'chat', label: 'OsonChat', icon: MessageSquare, roles: ['admin', 'rahbar', 'operator', 'diler', 'haydovchi'], badge: unreadChatCount },
        { id: 'tasks', label: 'Vazifalar', icon: CheckSquare, roles: ['admin', 'rahbar', 'operator', 'diler', 'haydovchi'], badge: openTaskCount },
      ],
    },
    {
      title: 'Ombor va pul',
      items: [
        { id: 'stock', label: 'Ombor', icon: Package, roles: ['admin', 'rahbar', 'diler', 'operator'] },
        { id: 'kassa', label: 'Kassa', icon: Wallet, roles: ['admin', 'rahbar', 'diler', 'haydovchi'] },
        { id: 'stats', label: 'Hisobot', icon: BarChart3, roles: ['admin', 'rahbar'] },
      ],
    },
    {
      title: "Ma'lumotnomalar",
      items: [
        { id: 'shops', label: "Do'konlar", icon: Building2, roles: ['admin', 'rahbar', 'operator', 'diler'] },
        { id: 'products', label: 'Mahsulotlar', icon: Box, roles: ['admin', 'rahbar', 'operator', 'diler'] },
        { id: 'users', label: 'Xodimlar', icon: Users, roles: ['admin', 'rahbar'] },
      ],
    },
    {
      title: 'Boshqaruv',
      items: [
        { id: 'jamoa', label: 'Jamoa faoliyati', icon: Activity, roles: ['admin', 'rahbar'] },
        { id: 'audit', label: 'Kim nima qildi', icon: ClipboardList, roles: ['admin', 'rahbar'] },
        { id: 'profile', label: 'Profil va Tizim', icon: User, roles: ['admin', 'rahbar', 'operator', 'diler', 'haydovchi'] },
        { id: 'shaharcha_link', label: 'Shaharcha 3D', icon: Globe2, roles: ['admin', 'rahbar'], badge: groupedProposals.length },
      ],
    },
  ];

  const searchResults = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return [];
    const hits: { label: string; sub: string; go: () => void }[] = [];
    orders.forEach((o) => {
      if (String(o.id).includes(q) || o.shopName.toLowerCase().includes(q)) {
        hits.push({ label: `Buyurtma № ${o.id}`, sub: `${o.shopName} · ${o.district}`, go: () => navigatePanel('order_detail', o.id) });
      }
    });
    shops.forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.district.toLowerCase().includes(q)) {
        hits.push({ label: s.name, sub: `Do‘kon · ${s.district}`, go: () => navigatePanel('shop_detail', s.id) });
      }
    });
    products.forEach((p) => {
      if (p.name.toLowerCase().includes(q)) {
        hits.push({ label: p.name, sub: `Mahsulot · ${p.stockBlocks} blok`, go: () => navigatePanel('product_detail', p.id) });
      }
    });
    return hits.slice(0, 8);
  }, [orders, shops, products, searchQ, navigatePanel]);

  const isRouteActive = (id: NavItem['id']) => {
    if (id === 'orders' && panelRoute === 'order_detail') return true;
    if (id === 'shops' && panelRoute === 'shop_detail') return true;
    if (id === 'products' && panelRoute === 'product_detail') return true;
    return panelRoute === id;
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-[var(--line)]">
        <label className="block text-[11px] text-[var(--muted)] mb-1">Rol ko‘rinishini sinash</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[var(--line-strong)] bg-[var(--surface)]"
        >
          {(['admin', 'rahbar', 'operator', 'diler', 'haydovchi'] as UserRole[]).map((r) => (
            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
          ))}
        </select>
      </div>

      <nav className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {groups.map((grp) => {
          const allowed = grp.items.filter((it) => it.roles.includes(role));
          if (allowed.length === 0) return null;
          return (
            <div key={grp.title}>
              <div className="px-2.5 mb-1 text-[11px] font-medium text-[var(--faint)]">{grp.title}</div>
              <div className="space-y-0.5">
                {allowed.map((it) => {
                  const Icon = it.icon;
                  const active = isRouteActive(it.id);
                  return (
                    <button
                      key={it.id}
                      onClick={() => {
                        if (it.id === 'shaharcha_link') setMode('shaharcha');
                        else navigatePanel(it.id);
                        setMobileMenu(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-[13px] rounded-lg transition-colors text-left ${
                        active
                          ? 'bg-[var(--surface)] text-[var(--brand)] font-semibold border border-[var(--line)]'
                          : 'text-[var(--ink-2)] hover:bg-[var(--surface-hover)] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{it.label}</span>
                      </span>
                      {it.badge !== undefined && it.badge > 0 && (
                        <span className="font-mono-num text-[11px] text-[var(--muted)]">{it.badge}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-56px)] bg-[var(--bg)]">
      {/* Desktop Full 4-Group Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 bg-[var(--rail)] border-r border-[var(--line)] sticky top-[56px] h-[calc(100vh-56px)]">
        {renderSidebarContent()}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-16 lg:pb-6">
        {/* Contextual Workspace Sub-bar */}
        <div className="h-12 px-4 lg:px-6 border-b border-[var(--line)] bg-[var(--surface)] flex items-center justify-between gap-3">
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-[var(--muted)] rounded-lg border border-[var(--line)] bg-[var(--surface-sub)] hover:border-[var(--line-strong)] max-w-xs w-full text-left"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate flex-1">Qidirish: №, do‘kon, mahsulot...</span>
            <span className="hidden sm:inline font-mono-num text-[10px]">Ctrl K</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleShift}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                inShift
                  ? 'border-emerald-600/30 text-emerald-700 dark:text-emerald-400 bg-emerald-500/5'
                  : 'border-[var(--line)] text-[var(--muted)]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {inShift ? 'Smenada' : 'Smena yopiq'}
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="p-2 rounded-lg text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] relative"
                aria-label="Bildirishnomalar"
              >
                <Bell className="w-4 h-4" />
                {groupedProposals.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--brand)]" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-72 bg-[var(--surface)] border border-[var(--line)] rounded-xl p-2 shadow-lg z-30 text-xs space-y-1">
                  <div className="px-2 py-1 font-semibold text-[var(--muted)]">Agent signallari ({groupedProposals.length} guruh)</div>
                  {groupedProposals.slice(0, 4).map((g) => (
                    <button
                      key={g.key}
                      onClick={() => {
                        setNotifOpen(false);
                        navigatePanel('tasks');
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-[var(--surface-hover)]"
                    >
                      <div className="font-medium">{g.groupTitle}</div>
                      <div className="text-[var(--muted)]">{g.items.length} ta · {g.overdueCount > 0 ? 'kechikkan bor' : 'faol'}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Active Page */}
        <main className="p-4 lg:p-6 max-w-[1200px] w-full mx-auto">
          {panelRoute === 'home' && <HomeView />}
          {panelRoute === 'orders' && <OrdersView />}
          {panelRoute === 'order_detail' && <OrderDetailView />}
          {panelRoute === 'calls' && <CallsView />}
          {panelRoute === 'map' && <LiveMapView />}
          {panelRoute === 'chat' && <ChatView />}
          {panelRoute === 'tasks' && <TasksView />}
          {panelRoute === 'stock' && <StockView />}
          {panelRoute === 'kassa' && <KassaView />}
          {panelRoute === 'stats' && <StatsView />}
          {panelRoute === 'shops' && <ShopsView />}
          {panelRoute === 'shop_detail' && <ShopDetailView />}
          {panelRoute === 'products' && <ProductsView />}
          {panelRoute === 'product_detail' && <ProductDetailView />}
          {panelRoute === 'users' && <UsersView />}
          {panelRoute === 'jamoa' && <TeamActivityView />}
          {panelRoute === 'audit' && <AuditView />}
          {panelRoute === 'profile' && <ProfileView />}
          {panelRoute === 'login_preview' && <LoginPreviewView />}
        </main>
      </div>

      {/* Mobile Bottom 5-Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-14 bg-[var(--surface)] border-t border-[var(--line)] grid grid-cols-5 z-30">
        {[
          { id: 'home', label: 'Bugun', icon: Home },
          { id: 'orders', label: 'Buyurtma', icon: ShoppingBag },
          { id: 'calls', label: "Qo'ng'iroq", icon: PhoneCall },
          { id: 'chat', label: 'Chat', icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          const active = panelRoute === t.id;
          return (
            <button
              key={t.id}
              onClick={() => navigatePanel(t.id as PanelRoute)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] ${
                active ? 'text-[var(--brand)] font-semibold' : 'text-[var(--muted)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setMobileMenu(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10.5px] text-[var(--muted)]"
        >
          <Menu className="w-4 h-4" />
          <span>Yana</span>
        </button>
      </nav>

      {/* Mobile Full Drawer */}
      {mobileMenu && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 flex">
          <div className="w-72 max-w-[85vw] bg-[var(--rail)] h-full flex flex-col">
            <div className="p-3 border-b border-[var(--line)] flex items-center justify-between">
              <span className="font-display font-semibold text-sm">Barcha bo‘limlar</span>
              <button onClick={() => setMobileMenu(false)} className="p-1"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-hidden">{renderSidebarContent()}</div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenu(false)} />
        </div>
      )}

      {/* Ctrl+K Search Palette */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20 p-4" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-lg bg-[var(--surface)] border border-[var(--line)] rounded-xl overflow-hidden shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--line)]">
              <Search className="w-4 h-4 text-[var(--muted)]" />
              <input
                autoFocus
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Buyurtma raqami, do‘kon yoki mahsulot yozing..."
                className="flex-1 text-sm bg-transparent outline-none"
              />
              <button onClick={() => setSearchOpen(false)} className="text-xs text-[var(--muted)]">Esc</button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[var(--line)]">
              {searchResults.map((r, i) => (
                <button
                  key={i}
                  onClick={() => {
                    r.go();
                    setSearchOpen(false);
                    setSearchQ('');
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-[var(--surface-hover)] flex items-center justify-between text-sm"
                >
                  <span className="font-medium">{r.label}</span>
                  <span className="text-xs text-[var(--muted)]">{r.sub}</span>
                </button>
              ))}
              {searchQ.trim() && searchResults.length === 0 && (
                <div className="p-6 text-center text-xs text-[var(--muted)]">Hech narsa topilmadi.</div>
              )}
              {!searchQ.trim() && (
                <div className="p-4 text-xs text-[var(--muted)]">
                  Masalan: <span className="font-mono-num">1212</span>, <span>Baraka</span>, <span>Aloe</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
