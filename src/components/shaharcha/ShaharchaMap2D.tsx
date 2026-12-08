import { BUILDINGS } from '../../data/seedData';
import type { AgentMessage, BuildingId, HealthColor, TruckEvent } from '../../types/lalanaar';

interface ShaharchaMap2DProps {
  selectedBuilding: BuildingId | null;
  onlyProblems: boolean;
  showFlow: boolean;
  buildingHealth: Record<BuildingId, HealthColor>;
  agentMessages: AgentMessage[];
  truckEvents: TruckEvent[];
  openCounts: Record<BuildingId, number>;
  onSelectBuilding: (id: BuildingId) => void;
}

const COLOR_MAP: Record<HealthColor, { fill: string; ring: string; label: string }> = {
  green: { fill: '#16A34A', ring: '#BBF7D0', label: 'OK' },
  yellow: { fill: '#D97706', ring: '#FDE68A', label: 'E’tibor' },
  red: { fill: '#DC2626', ring: '#FECACA', label: 'Muammo' },
  gray: { fill: '#64748B', ring: '#CBD5E1', label: 'O‘chiq' },
};

// Project 3D world coords (x: -12..12, z: -9..9) to 1000x600 SVG
function toXY(pos: [number, number]): [number, number] {
  const x = 500 + pos[0] * 35;
  const y = 300 + pos[1] * 28;
  return [x, y];
}

export function ShaharchaMap2D({
  selectedBuilding,
  onlyProblems,
  showFlow,
  buildingHealth,
  agentMessages,
  truckEvents,
  openCounts,
  onSelectBuilding,
}: ShaharchaMap2DProps) {
  const byId = new Map(BUILDINGS.map((b) => [b.id, b]));
  const flowOrder: BuildingId[] = ['bot', 'operator', 'ombor', 'garaj', 'dokonlar', 'kassa'];
  const flowPath = flowOrder
    .map((id, i) => {
      const [x, y] = toXY(byId.get(id)!.pos);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  return (
    <div className="w-full h-full flex items-center justify-center bg-[var(--bg)] p-3 overflow-auto">
      <svg viewBox="0 0 1000 600" className="w-full h-full max-h-[680px] select-none" role="img" aria-label="Shaharcha 2D xaritasi">
        {/* 5 Neighborhood plates */}
        <g>
          <rect x="38" y="32" width="388" height="316" rx="14" className="fill-blue-500/5 stroke-blue-500/30" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x="56" y="58" className="fill-blue-700 dark:fill-blue-400 text-[12px] font-semibold tracking-wide">SAVDO MAHALLASI</text>

          <rect x="444" y="180" width="248" height="175" rx="14" className="fill-[#9B111E]/5 stroke-[#9B111E]/35" strokeWidth="1.5" />
          <text x="462" y="206" className="fill-[#9B111E] dark:fill-[#F87171] text-[12px] font-semibold tracking-wide">MARKAZ</text>

          <rect x="712" y="52" width="250" height="328" rx="14" className="fill-amber-500/5 stroke-amber-500/35" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x="730" y="78" className="fill-amber-700 dark:fill-amber-400 text-[12px] font-semibold tracking-wide">SANOAT</text>

          <rect x="232" y="405" width="218" height="156" rx="14" className="fill-emerald-500/5 stroke-emerald-500/35" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x="250" y="431" className="fill-emerald-700 dark:fill-emerald-400 text-[12px] font-semibold tracking-wide">MOLIYA</text>

          <rect x="530" y="405" width="424" height="156" rx="14" className="fill-slate-500/5 stroke-slate-500/35" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x="548" y="431" className="fill-slate-600 dark:fill-slate-400 text-[12px] font-semibold tracking-wide">TEXNIK MAHALLA</text>
        </g>

        {/* Inter-agent message pipes */}
        <g>
          {agentMessages.map((m) => {
            const a = byId.get(m.fromBuilding);
            const c = byId.get(m.toBuilding);
            if (!a || !c) return null;
            const [x1, y1] = toXY(a.pos);
            const [x2, y2] = toXY(c.pos);
            return (
              <line
                key={m.id}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={m.active ? '#D97706' : '#94A3B8'}
                strokeWidth={m.active ? 2 : 1}
                strokeOpacity={m.active ? 0.65 : 0.25}
                strokeDasharray={m.active ? '5 4' : undefined}
              />
            );
          })}
        </g>

        {/* Order workflow path */}
        {showFlow && (
          <path d={flowPath} fill="none" stroke="#9B111E" strokeWidth="3.5" strokeOpacity="0.65" strokeLinecap="round" strokeLinejoin="round" />
        )}

        {/* Active truck marker */}
        {truckEvents.slice(-2).map((ev, idx) => (
          <g key={ev.id} transform={`translate(${640 - idx * 90}, ${295 + idx * 45})`}>
            <rect x="-36" y="-12" width="72" height="24" rx="6" fill="#9B111E" />
            <text x="0" y="4" textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">
              Yuk №{ev.orderId}
            </text>
          </g>
        ))}

        {/* Buildings */}
        {BUILDINGS.map((b) => {
          const [x, y] = toXY(b.pos);
          const health = buildingHealth[b.id] || 'green';
          const col = COLOR_MAP[health];
          const isSel = selectedBuilding === b.id;
          const isProb = health === 'red' || health === 'yellow';
          const dim = onlyProblems && !isProb && b.id !== 'minora';
          const count = openCounts[b.id] || 0;
          const bw = b.id === 'minora' ? 124 : 108;
          const bh = b.id === 'minora' ? 76 : 64;

          return (
            <g
              key={b.id}
              transform={`translate(${x}, ${y})`}
              className="cursor-pointer transition-opacity"
              style={{ opacity: dim ? 0.28 : 1 }}
              onClick={() => onSelectBuilding(b.id)}
            >
              <rect
                x={-bw / 2}
                y={-bh / 2}
                width={bw}
                height={bh}
                rx="10"
                className="fill-[var(--surface)]"
                stroke={isSel ? '#9B111E' : col.fill}
                strokeWidth={isSel ? 3 : 1.5}
              />
              {/* Single worst-case roof light */}
              <circle cx={bw / 2 - 14} cy={-bh / 2 + 14} r="6" fill={col.fill} />
              <text x="0" y="-2" textAnchor="middle" className="fill-[var(--ink)] text-[12.5px] font-semibold">
                {b.shortName}
              </text>
              <text x="0" y="16" textAnchor="middle" className="fill-[var(--muted)] text-[10.5px]">
                {count > 0 ? `${count} muammo` : b.agentId ? 'Navbatchi OK' : 'Faol'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
