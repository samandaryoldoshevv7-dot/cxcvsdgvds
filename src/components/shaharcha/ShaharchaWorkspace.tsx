import { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  Eye,
  FileBarChart2,
  Layers,
  Lock,
  Map as MapIcon,
  MoreHorizontal,
  OctagonX,
  Play,
  RefreshCw,
  Server,
  ShieldAlert,
  Sliders,
  Truck,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { AUTONOMY_META, BUILDINGS } from '../../data/seedData';
import type { AutonomyLevel, BuildingId, DismissReason, HealthColor } from '../../types/lalanaar';
import { ShaharchaMap2D } from './ShaharchaMap2D';
import { ShaharchaScene3D, type CameraMode } from './ShaharchaScene3D';

type DrawerTab = 'report' | 'building' | 'tech' | 'autonomy' | 'demo_loop' | null;

const HEALTH_TEXT: Record<HealthColor, { label: string; cls: string; dot: string }> = {
  green: { label: 'Ishlayapti', cls: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-600' },
  yellow: { label: "E'tibor kerak", cls: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
  red: { label: 'Muammo', cls: 'text-red-700 dark:text-red-400', dot: 'bg-red-600' },
  gray: { label: "O'lchov yo'q / to'xtagan", cls: 'text-slate-500 dark:text-slate-400', dot: 'bg-slate-400' },
};

export function ShaharchaWorkspace() {
  const {
    dark,
    role,
    agents,
    proposals,
    groupedProposals,
    tasks,
    agentMessages,
    agentsStopped,
    buildingHealth,
    truckEvents,
    orders,
    openInPanel,
    runAgentCheck,
    dismissProposal,
    toggleAgentsStop,
    setAgentAutonomy,
    triggerDemoTruck,
    setTaskStatus,
    advanceOrderStatus,
    pushToast,
  } = useAppState();

  const [drawer, setDrawer] = useState<DrawerTab>('report');
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingId | null>('minora');
  const [flyTarget, setFlyTarget] = useState<BuildingId | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('xarita');
  const [use2D, setUse2D] = useState(false);
  const [xray, setXray] = useState(false);
  const [showFlow, setShowFlow] = useState(false);
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [camMenuOpen, setCamMenuOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [dismissTarget, setDismissTarget] = useState<{ id: string; title: string } | null>(null);
  const [dismissReason, setDismissReason] = useState<DismissReason>('notogri_signal');
  const [stopModalOpen, setStopModalOpen] = useState(false);
  const [stopReason, setStopReason] = useState('');
  const [demoStep, setDemoStep] = useState<0 | 1 | 2 | 3>(0);

  const walkMoveRef = useRef({ f: 0, r: 0 });

  const openCounts = useMemo(() => {
    const map = {} as Record<BuildingId, number>;
    for (const b of BUILDINGS) {
      map[b.id] = proposals.filter((p) => p.buildingId === b.id && p.status === 'ochiq').length;
    }
    map.minora = proposals.filter((p) => p.status === 'ochiq').length;
    return map;
  }, [proposals]);

  const currentBuilding = useMemo(
    () => BUILDINGS.find((b) => b.id === selectedBuilding) || BUILDINGS[0],
    [selectedBuilding]
  );

  const currentAgent = useMemo(
    () => agents.find((a) => a.id === currentBuilding.agentId),
    [agents, currentBuilding]
  );

  const buildingGroups = useMemo(
    () => groupedProposals.filter((g) => g.buildingId === currentBuilding.id),
    [groupedProposals, currentBuilding]
  );

  const top3Priorities = useMemo(() => groupedProposals.slice(0, 3), [groupedProposals]);

  const totalOpenProposals = proposals.filter((p) => p.status === 'ochiq').length;
  const totalSaved = agents.reduce((acc, a) => acc + a.savedCount, 0);
  const dismissedTotal = proposals.filter((p) => p.status === 'rad').length;
  const falseSignals = proposals.filter((p) => p.dismissReason === 'notogri_signal').length;
  const fpRate = dismissedTotal > 0 ? Math.round((falseSignals / (totalOpenProposals + dismissedTotal)) * 100) : 7;

  const canAccessShaharcha = role === 'admin' || role === 'rahbar';

  const handleSelectBuilding = (id: BuildingId) => {
    setSelectedBuilding(id);
    setDrawer(id === 'minora' ? 'report' : 'building');
    if (cameraMode === 'uchish') {
      setFlyTarget(id);
    }
  };

  const flyTo = (id: BuildingId) => {
    setCameraMode('uchish');
    setSelectedBuilding(id);
    setFlyTarget(id);
    setDrawer(id === 'minora' ? 'report' : 'building');
    setCamMenuOpen(false);
  };

  // Live 10.12 Demo scenario handlers
  const order1212 = orders.find((o) => o.id === 1212);
  const task1212 = tasks.find((t) => t.id === 't1');

  const runFakeDoneDemo = () => {
    if (!order1212 || order1212.status !== 'yangi') {
      pushToast('Buyurtma № 1212 allaqachon tasdiqlangan. Tepadan «Tiklash» bosing.', 'info');
      return;
    }
    setTaskStatus('t1', 'tekshiruvda', 'Qo‘ng‘iroq qildim (sinov: buyurtma hali tasdiqlanmagan)');
    setDemoStep(1);
    flyTo('bot');
    setDrawer('demo_loop');
  };

  const runRecheckDemo = () => {
    const res = runAgentCheck();
    if (res.reopened > 0) setDemoStep(2);
    else if (res.closed > 0) setDemoStep(3);
  };

  const runRealFixDemo = () => {
    advanceOrderStatus(1212, 'dilerda');
    setDemoStep(3);
    flyTo('bot');
    setDrawer('demo_loop');
  };

  if (!canAccessShaharcha) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-[var(--surface)] border border-[var(--line)] rounded-xl text-center">
        <Lock className="w-8 h-8 mx-auto mb-3 text-[var(--muted)]" />
        <h2 className="text-lg font-semibold mb-1">Kirish cheklangan (403)</h2>
        <p className="text-sm text-[var(--muted)] mb-5">
          Shaharcha 3D faqat <strong>Admin</strong> va <strong>Rahbar</strong> uchun ochiq. Xavfsizlik qoidasiga ko‘ra operator, diler va haydovchi faqat Ish panelida ishlaydi.
        </p>
        <button
          onClick={() => openInPanel('home')}
          className="px-4 py-2 text-sm font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-colors"
        >
          Ish paneliga o‘tish
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-56px)] flex flex-col lg:flex-row overflow-hidden bg-[var(--bg)]">
      {/* Main 3D / 2D Stage */}
      <div className="relative flex-1 min-h-[380px] h-full overflow-hidden">
        {use2D ? (
          <ShaharchaMap2D
            selectedBuilding={selectedBuilding}
            onlyProblems={onlyProblems}
            showFlow={showFlow}
            buildingHealth={buildingHealth}
            agentMessages={agentMessages}
            truckEvents={truckEvents}
            openCounts={openCounts}
            onSelectBuilding={handleSelectBuilding}
          />
        ) : (
          <ShaharchaScene3D
            dark={dark}
            cameraMode={cameraMode}
            selectedBuilding={selectedBuilding}
            flyTarget={flyTarget}
            xray={xray}
            showFlow={showFlow}
            onlyProblems={onlyProblems}
            buildingHealth={buildingHealth}
            agentMessages={agentMessages}
            truckEvents={truckEvents}
            walkMoveRef={walkMoveRef}
            onSelectBuilding={handleSelectBuilding}
            onWebGLError={() => {
              setUse2D(true);
              pushToast('Qurilmada WebGL o‘chiq — Yengil 2D xarita ochildi', 'info');
            }}
          />
        )}

        {/* v13 Minimal Top HUD: ONLY 3 Primary Buttons + Yana menu */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5 bg-[var(--surface)]/95 backdrop-blur border border-[var(--line)] rounded-lg p-1 pointer-events-auto">
            {/* Button 1: Hisobot */}
            <button
              onClick={() => setDrawer(drawer === 'report' ? null : 'report')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                drawer === 'report'
                  ? 'bg-[var(--brand)] text-white'
                  : 'text-[var(--ink)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <FileBarChart2 className="w-3.5 h-3.5" />
              Hisobot
              {totalOpenProposals > 0 && (
                <span className="font-mono-num opacity-90">({groupedProposals.length})</span>
              )}
            </button>

            {/* Button 2: Kamera / Xarita / Uchish / Piyoda */}
            <div className="relative">
              <button
                onClick={() => {
                  setCamMenuOpen((v) => !v);
                  setMoreOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-3.5 h-3.5" />
                {use2D ? '2D Xarita' : cameraMode === 'xarita' ? 'Xarita' : cameraMode === 'uchish' ? 'Uchish' : 'Piyoda'}
                <ChevronDown className="w-3 h-3 text-[var(--muted)]" />
              </button>
              {camMenuOpen && (
                <div className="absolute left-0 top-full mt-1.5 w-52 bg-[var(--surface)] border border-[var(--line)] rounded-lg p-1.5 shadow-lg z-30">
                  <button
                    onClick={() => {
                      setUse2D(false);
                      setCameraMode('xarita');
                      setFlyTarget(null);
                      setCamMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md flex items-center justify-between ${
                      !use2D && cameraMode === 'xarita' ? 'bg-[var(--surface-hover)] font-semibold' : 'hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <span>Xarita (tepadan 3D)</span>
                  </button>
                  <button
                    onClick={() => {
                      setUse2D(false);
                      setCameraMode('uchish');
                      setCamMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md flex items-center justify-between ${
                      !use2D && cameraMode === 'uchish' ? 'bg-[var(--surface-hover)] font-semibold' : 'hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <span>Uchish (binoga borish)</span>
                  </button>
                  <button
                    onClick={() => {
                      setUse2D(false);
                      setCameraMode('piyoda');
                      setFlyTarget(null);
                      setCamMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md flex items-center justify-between ${
                      !use2D && cameraMode === 'piyoda' ? 'bg-[var(--surface-hover)] font-semibold' : 'hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <span>Piyoda (WASD)</span>
                  </button>
                  <div className="my-1 border-t border-[var(--line)]" />
                  <button
                    onClick={() => {
                      setUse2D((v) => !v);
                      setCamMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md flex items-center gap-2 ${
                      use2D ? 'bg-[var(--surface-hover)] font-semibold' : 'hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" />
                    <span>{use2D ? '3D ko‘rinishga qaytish' : 'Yengil 2D xarita (tez)'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Button 3: Texnik */}
            <button
              onClick={() => setDrawer(drawer === 'tech' ? null : 'tech')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                drawer === 'tech'
                  ? 'bg-[var(--ink)] text-[var(--surface)]'
                  : 'text-[var(--ink)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              Texnik
            </button>

            <div className="w-px h-4 bg-[var(--line)] mx-0.5" />

            {/* Overflow: Yana */}
            <div className="relative">
              <button
                onClick={() => {
                  setMoreOpen((v) => !v);
                  setCamMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
                Yana
              </button>
              {moreOpen && (
                <div className="absolute left-0 top-full mt-1.5 w-60 bg-[var(--surface)] border border-[var(--line)] rounded-lg p-1.5 shadow-lg z-30 text-xs">
                  <button
                    onClick={() => {
                      setXray((v) => !v);
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[var(--surface-hover)] flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2"><Layers className="w-3.5 h-3.5" /> Rentgen (4 qavat)</span>
                    <span className="text-[var(--muted)]">{xray ? 'Yoqiq' : "O'chiq"}</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowFlow((v) => !v);
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[var(--surface-hover)] flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2"><Activity className="w-3.5 h-3.5" /> Buyurtma oqimi</span>
                    <span className="text-[var(--muted)]">{showFlow ? 'Yoqiq' : "O'chiq"}</span>
                  </button>
                  <button
                    onClick={() => {
                      setOnlyProblems((v) => !v);
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[var(--surface-hover)] flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2"><Eye className="w-3.5 h-3.5" /> Faqat muammolar</span>
                    <span className="text-[var(--muted)]">{onlyProblems ? 'Yoqiq' : "O'chiq"}</span>
                  </button>
                  <div className="my-1 border-t border-[var(--line)]" />
                  <button
                    onClick={() => {
                      setDrawer('autonomy');
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[var(--surface-hover)] flex items-center gap-2"
                  >
                    <Sliders className="w-3.5 h-3.5" /> Avtonomiya darajalari (0–3)
                  </button>
                  <button
                    onClick={() => {
                      setDrawer('demo_loop');
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[var(--surface-hover)] flex items-center gap-2"
                  >
                    <Play className="w-3.5 h-3.5" /> 10.12 Jonli halqa sinovi
                  </button>
                  <button
                    onClick={() => {
                      triggerDemoTruck(1206);
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[var(--surface-hover)] flex items-center gap-2"
                  >
                    <Truck className="w-3.5 h-3.5" /> Yuk mashinasi yuborish (sinov)
                  </button>
                  <button
                    onClick={() => {
                      runAgentCheck();
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[var(--surface-hover)] flex items-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> 8 agentni hozir tekshirish
                  </button>
                  {role === 'admin' && (
                    <>
                      <div className="my-1 border-t border-[var(--line)]" />
                      <button
                        onClick={() => {
                          setStopModalOpen(true);
                          setMoreOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-md text-red-700 dark:text-red-400 hover:bg-red-500/10 font-semibold flex items-center gap-2"
                      >
                        <OctagonX className="w-3.5 h-3.5" />
                        {agentsStopped ? 'Agentlarni qayta yoqish' : 'STOP — barcha agentlarni to‘xtatish'}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {agentsStopped && (
            <div className="pointer-events-auto bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-2">
              <OctagonX className="w-3.5 h-3.5" />
              AGENTLAR TO‘XTATILGAN (STOP)
            </div>
          )}
        </div>

        {/* Piyoda on-screen controls */}
        {!use2D && cameraMode === 'piyoda' && (
          <div className="absolute bottom-14 right-4 bg-[var(--surface)]/95 border border-[var(--line)] rounded-lg p-2 grid grid-cols-3 gap-1 w-28 z-20">
            <div />
            <button
              onPointerDown={() => (walkMoveRef.current.f = 1)}
              onPointerUp={() => (walkMoveRef.current.f = 0)}
              onPointerLeave={() => (walkMoveRef.current.f = 0)}
              className="h-8 rounded bg-[var(--surface-sub)] hover:bg-[var(--surface-hover)] flex items-center justify-center"
              aria-label="Oldinga"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              onPointerDown={() => (walkMoveRef.current.r = -1)}
              onPointerUp={() => (walkMoveRef.current.r = 0)}
              onPointerLeave={() => (walkMoveRef.current.r = 0)}
              className="h-8 rounded bg-[var(--surface-sub)] hover:bg-[var(--surface-hover)] flex items-center justify-center"
              aria-label="Chapga"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onPointerDown={() => (walkMoveRef.current.f = -1)}
              onPointerUp={() => (walkMoveRef.current.f = 0)}
              onPointerLeave={() => (walkMoveRef.current.f = 0)}
              className="h-8 rounded bg-[var(--surface-sub)] hover:bg-[var(--surface-hover)] flex items-center justify-center"
              aria-label="Orqaga"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              onPointerDown={() => (walkMoveRef.current.r = 1)}
              onPointerUp={() => (walkMoveRef.current.r = 0)}
              onPointerLeave={() => (walkMoveRef.current.r = 0)}
              className="h-8 rounded bg-[var(--surface-sub)] hover:bg-[var(--surface-hover)] flex items-center justify-center"
              aria-label="O'ngga"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bottom quick fly-to bar + Legend */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-3 bg-[var(--surface)]/92 backdrop-blur border border-[var(--line)] rounded-lg px-3 py-1.5 text-[11.5px] text-[var(--muted)] pointer-events-auto">
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-600" /> Ishlayapti</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> E’tibor</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-600" /> Muammo</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400" /> O‘lchov yo‘q</span>
          </div>

          <div className="hidden md:flex items-center gap-1 bg-[var(--surface)]/92 backdrop-blur border border-[var(--line)] rounded-lg p-1 pointer-events-auto overflow-x-auto max-w-[65%]">
            {BUILDINGS.map((b) => {
              const h = buildingHealth[b.id];
              return (
                <button
                  key={b.id}
                  onClick={() => flyTo(b.id)}
                  className={`px-2 py-1 text-[11.5px] rounded transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    selectedBuilding === b.id
                      ? 'bg-[var(--ink)] text-[var(--surface)] font-semibold'
                      : 'text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${HEALTH_TEXT[h].dot}`} />
                  {b.shortName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right-side 2D Control Drawer */}
      {drawer && (
        <aside className="w-full lg:w-[410px] shrink-0 h-[48vh] lg:h-full bg-[var(--surface)] border-t lg:border-t-0 lg:border-l border-[var(--line)] flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--line)]">
            <div className="min-w-0">
              <p className="text-xs text-[var(--muted)]">
                {drawer === 'report' && 'Bosh agent · kunlik xulosa'}
                {drawer === 'building' && `${currentBuilding.zone} mahallasi · 2D bino kartasi`}
                {drawer === 'tech' && 'Server, SQLite baza va zaxira'}
                {drawer === 'autonomy' && '9 agent · ruxsat va chegara'}
                {drawer === 'demo_loop' && '10.12 namoyish ssenariysi'}
              </p>
              <h2 className="text-base font-semibold truncate">
                {drawer === 'report' && 'Bugungi nazorat hisoboti'}
                {drawer === 'building' && currentBuilding.name}
                {drawer === 'tech' && 'Texnik holat'}
                {drawer === 'autonomy' && 'Avtonomiya darajalari (0–3)'}
                {drawer === 'demo_loop' && 'Jonli vazifa halqasi sinovi'}
              </h2>
            </div>
            <button
              onClick={() => setDrawer(null)}
              className="p-1.5 rounded-md text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
              aria-label="Yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* REPORT DRAWER */}
            {drawer === 'report' && (
              <>
                <div className="grid grid-cols-3 gap-2 text-center py-2.5 border-y border-[var(--line)]">
                  <div>
                    <div className="font-mono-num text-lg font-semibold">{groupedProposals.length}</div>
                    <div className="text-[11.5px] text-[var(--muted)]">Guruh ({totalOpenProposals} signal)</div>
                  </div>
                  <div>
                    <div className="font-mono-num text-lg font-semibold text-emerald-700 dark:text-emerald-400">{totalSaved}</div>
                    <div className="text-[11.5px] text-[var(--muted)]">Qutqarilgan ish</div>
                  </div>
                  <div>
                    <div className="font-mono-num text-lg font-semibold">{fpRate}%</div>
                    <div className="text-[11.5px] text-[var(--muted)]">Noto‘g‘ri signal</div>
                  </div>
                </div>

                {/* Top 3 priorities */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold">Bugun eng muhim 3 ta ish</h3>
                    <button
                      onClick={() => setDrawer('demo_loop')}
                      className="text-xs font-medium text-[var(--brand)] hover:underline"
                    >
                      10.12 sinovi →
                    </button>
                  </div>
                  {top3Priorities.length === 0 ? (
                    <div className="p-4 rounded-lg border border-[var(--line)] text-center text-sm text-[var(--muted)]">
                      <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-emerald-600" />
                      Barcha jiddiy muammolar hal qilingan!
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-lg">
                      {top3Priorities.map((g, i) => {
                        const isOpen = !!expandedGroups[g.key];
                        const b = BUILDINGS.find((x) => x.id === g.buildingId);
                        return (
                          <div key={g.key} className="p-3">
                            <button
                              onClick={() => setExpandedGroups((prev) => ({ ...prev, [g.key]: !prev[g.key] }))}
                              className="w-full text-left flex items-start justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs text-[var(--muted)] flex items-center gap-1.5">
                                  <span className="font-mono-num font-semibold text-[var(--ink)]">0{i + 1}.</span>
                                  <span>{b?.shortName}</span>
                                  <span>·</span>
                                  <span className={g.overdueCount > 0 ? 'text-red-600 dark:text-red-400 font-medium' : 'text-amber-700 dark:text-amber-400'}>
                                    {g.items.length} ta ({g.overdueCount > 0 ? `${g.overdueCount} kechikdi` : 'faol'})
                                  </span>
                                </div>
                                <div className="text-sm font-medium mt-0.5">{g.groupTitle}</div>
                              </div>
                              <ChevronDown className={`w-4 h-4 shrink-0 text-[var(--muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isOpen && (
                              <div className="mt-2.5 pt-2.5 border-t border-[var(--line)] space-y-2">
                                {g.items.map((item) => (
                                  <div key={item.id} className="text-xs space-y-1">
                                    <div className="font-medium text-[var(--ink)]">{item.title}</div>
                                    <div className="text-[var(--muted)]">{item.detail}</div>
                                    <div className="flex items-center gap-3 pt-0.5">
                                      <button
                                        onClick={() => {
                                          if (item.linkedOrderId) openInPanel('order_detail', item.linkedOrderId);
                                          else if (item.linkedProductId) openInPanel('stock');
                                          else if (item.linkedShopId) openInPanel('shop_detail', item.linkedShopId);
                                        }}
                                        className="font-semibold text-[var(--brand)] hover:underline inline-flex items-center gap-1"
                                      >
                                        Hal qilish <ExternalLink className="w-3 h-3" />
                                      </button>
                                      <button
                                        onClick={() => flyTo(item.buildingId)}
                                        className="text-[var(--muted)] hover:text-[var(--ink)]"
                                      >
                                        Binoga uchish
                                      </button>
                                      <button
                                        onClick={() => setDismissTarget({ id: item.id, title: item.title })}
                                        className="text-[var(--muted)] hover:text-red-600"
                                      >
                                        Kerak emas
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 8 Worker Agents Table */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold">8 ta navbatchi agent</h3>
                    <button
                      onClick={() => setDrawer('autonomy')}
                      className="text-xs text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      Avtonomiya →
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-lg text-xs">
                    {agents.filter((a) => a.id !== 'bosh').map((ag) => {
                      const h = buildingHealth[ag.buildingId];
                      const open = proposals.filter((p) => p.agentId === ag.id && p.status === 'ochiq');
                      const overdue = open.filter((p) => p.overdue).length;
                      return (
                        <button
                          key={ag.id}
                          onClick={() => flyTo(ag.buildingId)}
                          className="w-full px-3 py-2 flex items-center justify-between gap-2 hover:bg-[var(--surface-hover)] text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[var(--ink)] truncate">{ag.name}</div>
                            <div className="text-[11px] text-[var(--muted)]">
                              {ag.stage === 'prod' ? 'prod' : ag.stage === 'staging' ? 'staging' : 'faqat signal'} · daraja {ag.autonomy}
                            </div>
                          </div>
                          <div className="text-right font-mono-num shrink-0">
                            <div className={`font-semibold ${HEALTH_TEXT[h].cls}`}>
                              {open.length > 0 ? `${open.length} ochiq` : 'OK'}
                            </div>
                            {overdue > 0 && (
                              <div className="text-[10.5px] text-red-600 dark:text-red-400">{overdue} kechikdi</div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick action buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => runAgentCheck()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Agent tekshiruvi
                  </button>
                  <button
                    onClick={() => openInPanel('tasks')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    Vazifalar
                  </button>
                </div>
              </>
            )}

            {/* BUILDING 2D CARD DRAWER */}
            {drawer === 'building' && (
              <>
                <p className="text-sm text-[var(--muted)]">{currentBuilding.description}</p>

                {/* 4 Metric Lights (v10/v13 inside 2D card) */}
                <div>
                  <h3 className="text-xs font-semibold text-[var(--muted)] mb-2">4 ta nazorat chirog‘i</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {currentBuilding.lights.map((l) => (
                      <div key={l.key} className="p-2.5 rounded-lg border border-[var(--line)]">
                        <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                          <span>{l.label}</span>
                          <span className={`w-2 h-2 rounded-full ${HEALTH_TEXT[l.status].dot}`} />
                        </div>
                        <div className="font-mono-num text-sm font-semibold mt-1">{l.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grouped proposals in this building */}
                <div>
                  <h3 className="text-xs font-semibold text-[var(--muted)] mb-2">
                    Guruhlangan muammolar ({buildingGroups.length})
                  </h3>
                  {buildingGroups.length === 0 ? (
                    <div className="p-3 rounded-lg border border-[var(--line)] text-xs text-[var(--muted)]">
                      Bu binoda ochiq muammo yo‘q.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {buildingGroups.map((g) => (
                        <div key={g.key} className="p-3 rounded-lg border border-[var(--line)] space-y-2">
                          <div className="text-xs font-semibold">
                            {g.groupTitle} <span className="font-mono-num text-[var(--muted)]">({g.items.length})</span>
                          </div>
                          {g.items.map((it) => (
                            <div key={it.id} className="pt-2 border-t border-[var(--line)] text-xs space-y-1">
                              <div className="font-medium">{it.title}</div>
                              <div className="text-[var(--muted)]">{it.detail}</div>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => {
                                    if (it.linkedOrderId) openInPanel('order_detail', it.linkedOrderId);
                                    else if (it.linkedProductId) openInPanel('stock');
                                    else if (it.linkedShopId) openInPanel('shop_detail', it.linkedShopId);
                                    else openInPanel(currentBuilding.panelRoute);
                                  }}
                                  className="text-[var(--brand)] font-semibold hover:underline"
                                >
                                  Panelda hal qilish
                                </button>
                                <button
                                  onClick={() => setDismissTarget({ id: it.id, title: it.title })}
                                  className="text-[var(--muted)] hover:text-red-600"
                                >
                                  Kerak emas
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assigned agent */}
                {currentAgent && (
                  <div className="p-3 rounded-lg border border-[var(--line)] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-sm">Agent: {currentAgent.name}</span>
                      <span className="text-[var(--muted)]">Daraja {currentAgent.autonomy}</span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">{currentAgent.roleSummary}</p>
                    <ul className="text-xs text-[var(--ink-2)] list-disc pl-4 space-y-0.5 pt-1">
                      {currentAgent.rules.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 4 Building Layers (Rentgen match) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-[var(--muted)]">Binoning 4 qavati</h3>
                    <button
                      onClick={() => setXray((v) => !v)}
                      className="text-xs text-[var(--brand)] hover:underline"
                    >
                      {xray ? 'Rentgenni yopish' : '3D da ochish'}
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-lg text-xs">
                    {currentBuilding.layers.map((ly) => (
                      <div key={ly.floor} className="p-2.5">
                        <div className="font-semibold">
                          {ly.floor}-qavat · {ly.title}
                        </div>
                        <div className="text-[var(--muted)] mt-0.5">{ly.summary}</div>
                        <div className="text-[11px] font-mono-num text-[var(--faint)] mt-1">
                          {ly.items.join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => openInPanel(currentBuilding.panelRoute)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-colors"
                >
                  Ish panelida ochish <ExternalLink className="w-4 h-4" />
                </button>
              </>
            )}

            {/* TECHNICAL DRAWER */}
            {drawer === 'tech' && (
              <>
                <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-lg text-xs">
                  <div className="p-3 flex justify-between"><span className="text-[var(--muted)]">Server</span><span className="font-mono-num font-semibold">Ubuntu · 4 panel nusxa</span></div>
                  <div className="p-3 flex justify-between"><span className="text-[var(--muted)]">CPU / RAM / Disk</span><span className="font-mono-num font-semibold">22% · 54% · 41%</span></div>
                  <div className="p-3 flex justify-between"><span className="text-[var(--muted)]">Baza</span><span className="font-mono-num font-semibold">SQLite WAL · 148 MB</span></div>
                  <div className="p-3 flex justify-between">
                    <span className="text-[var(--muted)]">Baza band (locked)</span>
                    <span className="font-mono-num text-slate-500">Hali ulanmagan (kulrang)</span>
                  </div>
                  <div className="p-3 flex justify-between"><span className="text-[var(--muted)]">Kunlik zaxira</span><span className="font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">03:00 OK (14 kun)</span></div>
                  <div className="p-3 flex justify-between"><span className="text-[var(--muted)]">Tiklash sinovi</span><span className="font-mono-num font-semibold">01.12.2026 · 11 daq</span></div>
                  <div className="p-3 flex justify-between"><span className="text-[var(--muted)]">RPO / RTO maqsad</span><span className="font-mono-num font-semibold">≤ 24 soat / ≤ 1 soat</span></div>
                  <div className="p-3 flex justify-between">
                    <span className="text-[var(--muted)]">Tashqi monitoring</span>
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">Tavsiya: UptimeRobot ulang</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[var(--muted)] mb-2">
                    Agentlar orasidagi xabarlar (oxirgi 24 soat · {agentMessages.length})
                  </h3>
                  <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-lg text-xs">
                    {agentMessages.map((m) => (
                      <div key={m.id} className="p-2.5 space-y-0.5">
                        <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                          <span className="font-semibold text-[var(--ink-2)]">{m.from} → {m.to}</span>
                          <span className="font-mono-num">{m.time}</span>
                        </div>
                        <div>{m.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* AUTONOMY DRAWER */}
            {drawer === 'autonomy' && (
              <>
                <p className="text-xs text-[var(--muted)]">
                  Har bir agentning vakolatini shu yerdan belgilang. <strong>Pul, bekor qilish va haydovchini almashtirish</strong> har doim faqat odam qo‘lida qoladi.
                </p>
                <div className="space-y-3">
                  {agents.filter((a) => a.id !== 'bosh').map((ag) => (
                    <div key={ag.id} className="p-3 rounded-lg border border-[var(--line)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{ag.name}</span>
                        <span className="text-[11px] text-[var(--muted)] font-mono-num">
                          Xato: {ag.falsePositiveRate}%
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 bg-[var(--surface-sub)] p-1 rounded-md">
                        {([0, 1, 2, 3] as AutonomyLevel[]).map((lvl) => {
                          const locked = ag.id === 'kassir' && lvl > 1;
                          return (
                            <button
                              key={lvl}
                              disabled={locked || role !== 'admin'}
                              onClick={() => setAgentAutonomy(ag.id, lvl)}
                              className={`py-1.5 text-xs font-mono-num font-semibold rounded transition-colors ${
                                ag.autonomy === lvl
                                  ? 'bg-[var(--brand)] text-white'
                                  : locked
                                  ? 'text-[var(--faint)] cursor-not-allowed'
                                  : 'text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
                              }`}
                            >
                              {locked ? `${lvl} 🔒` : lvl}
                            </button>
                          );
                        })}
                      </div>
                      <div className="text-[11.5px] text-[var(--muted)]">
                        {AUTONOMY_META[ag.autonomy].title} — {AUTONOMY_META[ag.autonomy].desc}
                      </div>
                      {ag.lockedReason && (
                        <div className="text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          {ag.lockedReason}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* 10.12 LIVE LOOP DEMO DRAWER */}
            {drawer === 'demo_loop' && (
              <div className="space-y-4 text-xs">
                <p className="text-[var(--muted)] text-sm">
                  10.12.2026 rahbarga namoyish uchun 3 daqiqalik jonli sinov: agent <strong>yolg‘on «Bajarildi»</strong>ni o‘zi ushlaydi!
                </p>

                <div className="p-3 rounded-lg border border-[var(--line)] space-y-1">
                  <div className="text-[var(--muted)]">Joriy holat (Buyurtma № 1212 · Baraka Market)</div>
                  <div className="font-semibold text-sm">
                    Buyurtma: {order1212?.status || '—'} · Vazifa: {task1212?.status || '—'}
                  </div>
                  {task1212?.agentFeedback && (
                    <div className={`pt-1 font-medium ${task1212.status === 'yopildi' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {task1212.agentFeedback}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-lg border border-[var(--line)] space-y-2">
                    <div className="font-semibold">1-qadam · Operator ishni qilmay «Bajarildi» bosadi</div>
                    <p className="text-[var(--muted)]">№ 1212 hali tasdiqlanmagan, lekin xodim vazifani yopmoqchi bo‘ladi.</p>
                    <button
                      onClick={runFakeDoneDemo}
                      className="w-full py-2 px-3 rounded-md border border-[var(--line-strong)] font-semibold hover:bg-[var(--surface-hover)]"
                    >
                      Yolg‘on «Bajarildi» bosish
                    </button>
                  </div>

                  <div className="p-3 rounded-lg border border-[var(--line)] space-y-2">
                    <div className="font-semibold">2-qadam · Qabulchi agent 5 daqiqada qayta tekshiradi</div>
                    <p className="text-[var(--muted)]">Agent bazaga qaraydi — buyurtma hali «Yangi». Vazifa qayta ochiladi!</p>
                    <button
                      onClick={runRecheckDemo}
                      className="w-full py-2 px-3 rounded-md bg-[var(--ink)] text-[var(--surface)] font-semibold hover:opacity-90"
                    >
                      Agent tekshiruvini ishga tushirish
                    </button>
                  </div>

                  <div className="p-3 rounded-lg border border-[var(--line)] space-y-2">
                    <div className="font-semibold">3-qadam · Operator buyurtmani haqiqatan tasdiqlaydi</div>
                    <p className="text-[var(--muted)]">№ 1212 «Dilerda» ga o‘tadi, agent vazifani o‘zi yopadi va Bot binosi tinchlanadi.</p>
                    <button
                      onClick={runRealFixDemo}
                      className="w-full py-2 px-3 rounded-md bg-[var(--brand)] text-white font-semibold hover:bg-[var(--brand-hover)]"
                    >
                      № 1212 ni tasdiqlash (haqiqiy yechim)
                    </button>
                  </div>
                </div>

                {demoStep === 3 && (
                  <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Sinov yakunlandi! Jurnal («Kim nima qildi») da barcha izlar yozildi.
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Mandatory 3-Reason "Kerak emas" Modal */}
      {dismissTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold">«Kerak emas» — sabab majburiy</h3>
              <p className="text-xs text-[var(--muted)] mt-1">{dismissTarget.title}</p>
            </div>
            <div className="space-y-2 text-sm">
              {(
                [
                  ['notogri_signal', "Noto'g'ri signal", 'Qoida chegarasini keyinchalik yaxshilash uchun hisoblanadi.'],
                  ['ataylab', 'Ataylab qilingan', 'Rahbar ruxsati bilan istisno qilingan holat.'],
                  ['keyinroq', 'Keyinroq (24 soat)', 'Taklif 24 soatdan keyin avtomatik qayta ochiladi.'],
                ] as [DismissReason, string, string][]
              ).map(([val, lbl, hint]) => (
                <label
                  key={val}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer ${
                    dismissReason === val ? 'border-[var(--brand)] bg-[var(--brand-soft)]' : 'border-[var(--line)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="dismiss_reason"
                    checked={dismissReason === val}
                    onChange={() => setDismissReason(val)}
                    className="mt-1"
                  />
                  <div>
                    <div className="font-medium text-sm">{lbl}</div>
                    <div className="text-xs text-[var(--muted)]">{hint}</div>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setDismissTarget(null)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]"
              >
                Bekor
              </button>
              <button
                onClick={() => {
                  dismissProposal(dismissTarget.id, dismissReason);
                  setDismissTarget(null);
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]"
              >
                Tasdiqlash va yopish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin STOP Confirmation Modal */}
      {stopModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold">
                  {agentsStopped ? 'Barcha agentlarni qayta yoqish' : 'STOP — barcha agentlarni to‘xtatish'}
                </h3>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Bu harakat o‘chirilmaydigan audit jurnaliga yoziladi. Buyurtmalar va baza ishlashda davom etadi.
                </p>
              </div>
            </div>
            {!agentsStopped && (
              <div>
                <label className="block text-xs font-semibold mb-1">Sabab (majburiy)</label>
                <input
                  value={stopReason}
                  onChange={(e) => setStopReason(e.target.value)}
                  placeholder="Masalan: noto'g'ri signal tekshirilmoqda"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
                />
              </div>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setStopModalOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] hover:bg-[var(--surface-hover)]"
              >
                Bekor
              </button>
              <button
                disabled={!agentsStopped && !stopReason.trim()}
                onClick={() => {
                  toggleAgentsStop(stopReason.trim());
                  setStopReason('');
                  setStopModalOpen(false);
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {agentsStopped ? 'Qayta yoqish' : 'Ha, to‘xtatish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
