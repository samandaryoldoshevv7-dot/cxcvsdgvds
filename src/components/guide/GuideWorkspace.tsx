import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import {
  CONSULTATION_QUESTIONS,
  DANGEROUS_BUTTONS,
  FOUR_TO_ONE_MODEL,
  PAGE_STRUCTURE_OPTIONS,
  PLAYBOOK_STEPS,
  TWO_WEEK_ROADMAP,
} from '../../data/guideData';

type GuideTab = 'playbook' | 'q25' | 'roadmap' | 'pages' | 'safety';

export function GuideWorkspace() {
  const {
    readQuestions,
    doneRoadmap,
    pageChoices,
    toggleReadQuestion,
    toggleDoneRoadmap,
    setPageChoice,
    setMode,
    pushToast,
  } = useAppState();

  const [tab, setTab] = useState<GuideTab>('q25');
  const [section, setSection] = useState<'ALL' | 'A' | 'B' | 'C' | 'D' | 'E'>('ALL');
  const [onlyTop, setOnlyTop] = useState(false);
  const [query, setQuery] = useState('');
  const [openQ, setOpenQ] = useState<Record<number, boolean>>({ 1: true, 2: true, 3: true, 4: true, 7: true });

  const filteredQuestions = useMemo(() => {
    return CONSULTATION_QUESTIONS.filter((q) => {
      if (section !== 'ALL' && q.section !== section) return false;
      if (onlyTop && !q.topImpact) return false;
      if (query.trim()) {
        const s = query.toLowerCase();
        if (
          !q.question.toLowerCase().includes(s) &&
          !q.taklif.toLowerCase().includes(s) &&
          !q.nega.toLowerCase().includes(s)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [section, onlyTop, query]);

  const buildMarkdownExport = () => {
    const lines: string[] = [
      '# Lal Anaar — Rahbar qarorlari, 25 savol javobi va 2 haftalik reja',
      '',
      '## 1. 25 ta savolga javoblar (Aniq taklif · Nega · Bosqich · Xavfi)',
      '',
    ];
    for (const q of CONSULTATION_QUESTIONS) {
      const mark = readQuestions.includes(q.id) ? '[x]' : '[ ]';
      lines.push(`### ${mark} ${q.id}. [${q.section}] ${q.question}`);
      lines.push(`- **Aniq taklif:** ${q.taklif}`);
      lines.push(`- **Nega shunday:** ${q.nega}`);
      lines.push(`- **Qaysi bosqich:** ${q.bosqich}`);
      lines.push(`- **Xavfi:** ${q.xavf}`);
      lines.push('');
    }
    lines.push('## 2. 2 haftalik aniq reja (08.12 – 22.12.2026)', '');
    for (const r of TWO_WEEK_ROADMAP) {
      const mark = doneRoadmap.includes(r.id) ? '[x]' : '[ ]';
      lines.push(`- ${mark} **${r.dayRange} — ${r.title}** (${r.impact === 'yuqori' ? 'eng katta foyda' : 'o‘rta'})`);
      lines.push(`  - Nima qilinadi: ${r.action}`);
      lines.push(`  - Tekshirish: ${r.verify}`);
    }
    lines.push('', '## 3. Ish paneli sahifalari bo‘yicha tanlangan tuzilma', '');
    for (const p of PAGE_STRUCTURE_OPTIONS) {
      const sel = pageChoices[p.id] || { choice: p.recommended, note: '' };
      lines.push(`- **${p.name}** (${p.group}) → Variant ${sel.choice}: ${p.ideas[sel.choice - 1]}${sel.note ? ` — Izoh: ${sel.note}` : ''}`);
    }
    return lines.join('\n');
  };

  const downloadMd = () => {
    const md = buildMarkdownExport();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lal-anaar-qarorlar-va-25-javob.md';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Markdown hujjat yuklab olindi', 'ok');
  };

  const copyMd = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownExport());
      pushToast('Barcha javoblar va qarorlar nusxalandi', 'ok');
    } catch {
      pushToast('Nusxalab bo‘lmadi — «Yuklab olish»dan foydalaning', 'warn');
    }
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 lg:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <p className="text-xs text-[var(--muted)]">
            Dasturchi bo‘lmagan rahbar uchun amaliy qo‘llanma · 08.12.2026
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">
            Tuzilma tahlili, 25 savolga javob va 2 haftalik reja
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={copyMd}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
          >
            <Copy className="w-3.5 h-3.5" /> Nusxalash
          </button>
          <button
            onClick={downloadMd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]"
          >
            <Download className="w-3.5 h-3.5" /> Markdown yuklab olish
          </button>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['playbook', 'Rahbar maktabi (5 daq)'],
            ['q25', `25 savolga javob (${readQuestions.length}/25)`],
            ['roadmap', `2 haftalik reja (${doneRoadmap.length}/${TWO_WEEK_ROADMAP.length})`],
            ['pages', `Ish paneli: ${PAGE_STRUCTURE_OPTIONS.length} sahifa`],
            ['safety', 'Xavfli tugmalar himoyasi'],
          ] as [GuideTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              tab === id
                ? 'bg-[var(--ink)] text-[var(--surface)]'
                : 'bg-[var(--surface)] border border-[var(--line)] text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: 5-MINUTE MANAGER PLAYBOOK */}
      {tab === 'playbook' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-2">
            <h2 className="text-lg font-semibold">«AI agentlarni bilmasam ham qanday boshqaraman?»</h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Sizga kod yoki murakkab AI sozlamalari kerak emas. Hozirgi 9 ta agent — <strong>har 5 daqiqada bazani tekshirib turadigan halol nazoratchilar</strong>. Ular hech narsani o‘zi o‘zgartirmaydi, faqat muammoni topib mas’ul xodimga yuboradi va bajarilganini qayta tekshiradi.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setMode('shaharcha')}
                className="text-xs font-semibold text-[var(--brand)] hover:underline"
              >
                Shaharcha 3D da jonli ko‘rish →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PLAYBOOK_STEPS.map((s) => (
              <div key={s.step} className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-2">
                <div className="text-xs text-[var(--muted)] font-mono-num">
                  {s.step}. · {s.time}
                </div>
                <h3 className="text-base font-semibold">{s.title}</h3>
                <p className="text-sm text-[var(--muted)]">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-[var(--line)] font-semibold text-sm">
              4 ta chalkash atama o‘rniga 1 ta sodda model
            </div>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
                  <th className="py-2.5 px-5 text-left font-medium">Bazadagi eski atama</th>
                  <th className="py-2.5 px-5 text-left font-medium">Rahbar uchun oddiy nom</th>
                  <th className="py-2.5 px-5 text-left font-medium">Ma’nosi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {FOUR_TO_ONE_MODEL.map((row) => (
                  <tr key={row.old}>
                    <td className="py-3 px-5 font-mono-num text-xs text-[var(--muted)]">{row.old}</td>
                    <td className="py-3 px-5 font-semibold">{row.now}</td>
                    <td className="py-3 px-5 text-xs text-[var(--ink-2)]">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ALL 25 QUESTIONS (A-E, 4-PART FORMAT) */}
      {tab === 'q25' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Savol yoki kalit so‘z bo‘yicha qidirish (masalan: SQLite, Telegram, STOP)..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--line-strong)] bg-[var(--surface)]"
              />
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  ['ALL', 'Hammasi (25)'],
                  ['A', 'A · Boshqaruv'],
                  ['B', 'B · AI agentlar'],
                  ['C', 'C · Shaharcha 3D'],
                  ['D', 'D · Texnik'],
                  ['E', 'E · Biznes'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  onClick={() => setSection(k)}
                  className={`px-2.5 py-2 text-xs font-semibold rounded-lg ${
                    section === k ? 'bg-[var(--brand)] text-white' : 'bg-[var(--surface)] border border-[var(--line)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs px-2.5 py-2 cursor-pointer select-none">
              <input type="checkbox" checked={onlyTop} onChange={(e) => setOnlyTop(e.target.checked)} />
              <span>Faqat eng muhimlari</span>
            </label>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span>Ko‘rsatilmoqda: {filteredQuestions.length} ta savol (har biri 4 bandda: taklif · nega · bosqich · xavfi)</span>
            <div className="space-x-3">
              <button
                onClick={() => {
                  const next: Record<number, boolean> = {};
                  filteredQuestions.forEach((q) => (next[q.id] = true));
                  setOpenQ(next);
                }}
                className="hover:text-[var(--ink)]"
              >
                Hammasini ochish
              </button>
              <button onClick={() => setOpenQ({})} className="hover:text-[var(--ink)]">
                Hammasini yig‘ish
              </button>
            </div>
          </div>

          <div className="divide-y divide-[var(--line)] rounded-xl bg-[var(--surface)] border border-[var(--line)]">
            {filteredQuestions.map((q) => {
              const isOpen = !!openQ[q.id];
              const isRead = readQuestions.includes(q.id);
              return (
                <div key={q.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      onClick={() => setOpenQ((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className="flex-1 text-left"
                    >
                      <div className="text-xs text-[var(--muted)] flex flex-wrap items-center gap-1.5">
                        <span className="font-mono-num font-semibold text-[var(--ink)]">{String(q.id).padStart(2, '0')}.</span>
                        <span>{q.section} · {q.sectionTitle}</span>
                        {q.topImpact && <span className="text-[var(--brand)] font-semibold">· Eng katta foyda</span>}
                        {isRead && <span className="text-emerald-700 dark:text-emerald-400 font-medium">· Qabul qilindi</span>}
                      </div>
                      <div className="text-sm sm:text-base font-semibold mt-1">{q.question}</div>
                    </button>
                    <button
                      onClick={() => setOpenQ((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className="p-1 text-[var(--muted)]"
                      aria-label="Ochish"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="mt-3 pt-3 border-t border-[var(--line)] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                      <div>
                        <div className="text-xs font-semibold text-[var(--brand)] mb-0.5">Aniq taklif</div>
                        <p className="text-[var(--ink)]">{q.taklif}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--muted)] mb-0.5">Nega shunday</div>
                        <p className="text-[var(--ink-2)]">{q.nega}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-0.5">Qaysi bosqichda</div>
                        <p className="text-[var(--ink-2)]">{q.bosqich}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-0.5">Xavfi</div>
                        <p className="text-[var(--ink-2)]">{q.xavf}</p>
                      </div>
                      <div className="md:col-span-2 pt-1 flex justify-end">
                        <button
                          onClick={() => toggleReadQuestion(q.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                            isRead
                              ? 'border-emerald-600/40 text-emerald-700 dark:text-emerald-400 bg-emerald-500/5'
                              : 'border-[var(--line-strong)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {isRead ? 'Qabul qilindi' : 'Tushundim / Qabul qildim'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: 2-WEEK ROADMAP (08.12 - 22.12) */}
      {tab === 'roadmap' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">2 haftalik aniq reja (08.12 – 22.12.2026)</div>
              <div className="text-xs text-[var(--muted)]">
                10.12 Rahbarga namoyish · 15.12 Pilot (10–20 do‘kon) · 22.12 Natija tahlili
              </div>
            </div>
            <div className="font-mono-num text-sm font-semibold">
              {doneRoadmap.length} / {TWO_WEEK_ROADMAP.length} bajarildi
            </div>
          </div>

          <div className="divide-y divide-[var(--line)] rounded-xl bg-[var(--surface)] border border-[var(--line)]">
            {TWO_WEEK_ROADMAP.map((r) => {
              const done = doneRoadmap.includes(r.id);
              return (
                <div key={r.id} className="p-4 flex items-start gap-3">
                  <button
                    onClick={() => toggleDoneRoadmap(r.id)}
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      done ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-[var(--line-strong)]'
                    }`}
                    aria-label={r.title}
                  >
                    {done && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-xs text-[var(--muted)] flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-num font-semibold text-[var(--ink)]">{r.dayRange}</span>
                      <span>·</span>
                      <span>{r.phase}</span>
                      {r.impact === 'yuqori' && (
                        <>
                          <span>·</span>
                          <span className="text-[var(--brand)] font-semibold">Eng katta foyda</span>
                        </>
                      )}
                    </div>
                    <div className={`text-sm font-semibold ${done ? 'line-through text-[var(--muted)]' : ''}`}>{r.title}</div>
                    <div className="text-xs text-[var(--ink-2)]"><strong>Nima qilinadi:</strong> {r.action}</div>
                    <div className="text-xs text-[var(--muted)]"><strong>Tekshirish:</strong> {r.verify}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: 19+ PAGES 3-IDEA STRUCTURE CHOOSER */}
      {tab === 'pages' && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted)]">
            Har bir sahifa uchun 3 ta g‘oyadan o‘zingizga qulayini tanlang (tavsiya etilgani oldindan belgilangan). Tanlovlar saqlanadi va Markdown eksportga tushadi.
          </p>
          <div className="space-y-3">
            {PAGE_STRUCTURE_OPTIONS.map((p) => {
              const cur = pageChoices[p.id] || { choice: p.recommended, note: '' };
              return (
                <div key={p.id} className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-xs text-[var(--muted)]">{p.group} · {p.roles}</span>
                      <h3 className="text-base font-semibold">{p.name}</h3>
                    </div>
                    <span className="text-xs text-[var(--muted)]">{p.purpose}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {p.ideas.map((idea, idx) => {
                      const num = (idx + 1) as 1 | 2 | 3;
                      const active = cur.choice === num;
                      return (
                        <button
                          key={num}
                          onClick={() => setPageChoice(p.id, num)}
                          className={`text-left p-3 rounded-lg border text-xs transition-colors ${
                            active
                              ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                              : 'border-[var(--line)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <div className="flex items-center justify-between font-semibold mb-1">
                            <span>Variant {num}</span>
                            {p.recommended === num && (
                              <span className="text-[11px] text-[var(--brand)]">Tavsiya</span>
                            )}
                          </div>
                          <div className="text-[var(--ink-2)]">{idea}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--muted)]">
                      <CheckCircle2 className="w-3.5 h-3.5 inline mr-1 text-emerald-600" />
                      Nega tavsiya {p.recommended}: {p.why}
                    </span>
                    <input
                      value={cur.note}
                      onChange={(e) => setPageChoice(p.id, cur.choice, e.target.value)}
                      placeholder="Shaxsiy izoh..."
                      className="px-2.5 py-1 rounded border border-[var(--line)] bg-[var(--surface)] text-xs w-full sm:w-56"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: DANGEROUS BUTTONS AUDIT */}
      {tab === 'safety' && (
        <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-[var(--line)] font-semibold text-sm flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            Xavfli tugmalar va majburiy himoya (prototipda barchasi ishlayapti)
          </div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
                <th className="py-2.5 px-5 text-left font-medium">Tugma / amal</th>
                <th className="py-2.5 px-5 text-left font-medium">Qayerda</th>
                <th className="py-2.5 px-5 text-left font-medium">Xavfi</th>
                <th className="py-2.5 px-5 text-left font-medium">Kerakli himoya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)] text-xs">
              {DANGEROUS_BUTTONS.map((b) => (
                <tr key={b.action}>
                  <td className="py-3 px-5 font-semibold text-[var(--ink)]">{b.action}</td>
                  <td className="py-3 px-5 text-[var(--muted)]">{b.where}</td>
                  <td className="py-3 px-5 text-red-700 dark:text-red-400">{b.risk}</td>
                  <td className="py-3 px-5 text-[var(--ink-2)]">{b.protection}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
