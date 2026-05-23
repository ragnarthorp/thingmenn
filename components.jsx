/* global window, React */
// UI komponentar fyrir tímalínu þingmanna

const { useState, useMemo, useEffect, useRef } = React;

// -------- Constants --------
const AGE_MIN = 14;
const AGE_MAX = 50;
const ROW_H = 44;
const NAME_COL_W = 240;
const PLOT_PAD_L = 24;
const PLOT_PAD_R = 24;

function ageToX(age, plotW) {
  return PLOT_PAD_L + ((age - AGE_MIN) / (AGE_MAX - AGE_MIN)) * (plotW - PLOT_PAD_L - PLOT_PAD_R);
}

// Color for delay magnitude
function delayColor(delay) {
  if (delay == null) return null;
  if (delay <= 1) return null;        // on track
  if (delay <= 4) return "#E8A23B";   // amber
  if (delay <= 9) return "#D7541C";   // orange
  return "#A02824";                    // deep red
}

// -------- Stats --------
function Stats({ mps }) {
  const total = mps.length;
  const withMaster = mps.filter(m => m.top === "ma").length;
  const withDegree = mps.filter(m => m.top === "ba" || m.top === "ma").length;
  const noEducation = mps.filter(m => m.top === "none" || m.top === "stud").length;
  const delays = mps.flatMap(m => [m.studDelay, m.baDelay, m.maDelay].filter(d => d != null && d > 0));
  const avgDelay = delays.length ? (delays.reduce((a,b) => a+b, 0) / delays.length) : 0;
  const bigDelays = mps.filter(m => m.maxDelay >= 5).length;

  const stats = [
    { big: total,                     label: "þingmenn í úrtaki" },
    { big: avgDelay.toFixed(1) + "ár", label: "meðaltöf frá viðmiði", sub: "(þeirra sem dragast)" },
    { big: bigDelays,                 label: "með ≥5 ára töf" },
    { big: withMaster,                label: "með framhaldsgráðu" },
    { big: noEducation,               label: "án háskólagráðu" },
  ];

  return (
    <div className="stats">
      {stats.map((s, i) => (
        <div className="stat" key={i}>
          <div className="stat-big">{s.big}</div>
          <div className="stat-label">{s.label}{s.sub ? <span className="stat-sub"> {s.sub}</span> : null}</div>
        </div>
      ))}
    </div>
  );
}

// -------- Filter bar --------
function FilterBar({ filter, setFilter, sort, setSort, counts }) {
  const parties = ["Allir", "Miðflokkurinn", "Sjálfstæðisflokkur", "Framsóknarflokkur"];
  const sorts = [
    { id: "party",  label: "Flokkur" },
    { id: "age",    label: "Aldur (elstu efst)" },
    { id: "delay",  label: "Mestar tafir efst" },
    { id: "name",   label: "Nafn (stafrófsröð)" },
  ];
  return (
    <div className="filter-bar">
      <div className="filter-group">
        <span className="filter-label">Sía</span>
        <div className="chips">
          {parties.map(p => {
            const color = window.PARTY[p] ? window.PARTY[p].color : "#111";
            const active = filter === p;
            return (
              <button
                key={p}
                className={"chip" + (active ? " active" : "")}
                onClick={() => setFilter(p)}
                style={active ? { background: color, borderColor: color, color: "#fff" } : { borderColor: color, color: color }}
              >
                {p === "Allir" ? "Allir" : (window.PARTY[p].short || p)}
                <span className="chip-count">{counts[p] ?? 0}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="filter-group">
        <span className="filter-label">Raða</span>
        <select className="select" value={sort} onChange={e => setSort(e.target.value)}>
          {sorts.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>
    </div>
  );
}

// -------- Axis header --------
function AxisHeader({ plotW }) {
  const ticks = [14, 18, 20, 23, 25, 30, 35, 40, 45, 50];
  return (
    <div className="axis-header" style={{ width: plotW, height: 56 }}>
      <svg width={plotW} height={56}>
        {/* Reference labels for 20/23/25 */}
        <text x={ageToX(20, plotW)} y={14} textAnchor="middle" className="ref-tag">STÚDENT</text>
        <text x={ageToX(23, plotW)} y={14} textAnchor="middle" className="ref-tag">GRUNN</text>
        <text x={ageToX(25, plotW)} y={14} textAnchor="middle" className="ref-tag">FRAMH.</text>

        {ticks.map(t => {
          const ref = (t === 20 || t === 23 || t === 25);
          const x = ageToX(t, plotW);
          return (
            <g key={t}>
              <line x1={x} y1={28} x2={x} y2={36} stroke={ref ? "#111" : "#999"} strokeWidth={ref ? 1.4 : 0.8} />
              <text x={x} y={50} textAnchor="middle" className={ref ? "axis-tick-ref" : "axis-tick"}>{t}</text>
            </g>
          );
        })}
        <line x1={PLOT_PAD_L} y1={36} x2={plotW - PLOT_PAD_R} y2={36} stroke="#222" strokeWidth={1} />
      </svg>
    </div>
  );
}

// -------- One MP row --------
function MPRow({ mp, plotW, onHover, hovered, index, sort }) {
  const party = window.PARTY[mp.party];
  const partyColor = party ? party.color : "#222";

  const yMid = ROW_H / 2;
  const milestones = [];
  if (mp.studAge != null) milestones.push({ kind: "stud", age: mp.studAge, expected: 20, delay: mp.studDelay, label: mp.studLabel || "Stúdentspróf", year: mp.stud });
  if (mp.baAge   != null) milestones.push({ kind: "ba",   age: mp.baAge,   expected: 23, delay: mp.baDelay,   label: mp.ba.label,                    year: mp.ba.year });
  if (mp.maAge   != null) milestones.push({ kind: "ma",   age: mp.maAge,   expected: 25, delay: mp.maDelay,   label: mp.ma.label,                    year: mp.ma.year, embaetti: mp.ma.embaetti });
  // Special: unknown year master's
  const unknownMa = mp.ma && mp.ma.year == null;

  const isHover = hovered === mp.name;

  // Animation delay
  const animDelay = 80 + index * 25;

  return (
    <div
      className={"mp-row" + (isHover ? " hover" : "") + (mp.noData ? " no-data" : "")}
      style={{ height: ROW_H, "--anim-delay": animDelay + "ms" }}
      onMouseEnter={() => onHover(mp.name)}
      onMouseLeave={() => onHover(null)}
    >
      <div className="mp-name" style={{ width: NAME_COL_W }}>
        <span className="party-dot" style={{ background: partyColor }} />
        <span className="name-text">{mp.name}</span>
        <span className="born-text">'{String(mp.born).slice(2)}</span>
      </div>
      <div className="mp-plot" style={{ width: plotW, height: ROW_H }}>
        <svg width={plotW} height={ROW_H} className="mp-svg">
          {/* Reference vertical lines */}
          {[20, 23, 25].map(t => (
            <line key={t} x1={ageToX(t, plotW)} y1={4} x2={ageToX(t, plotW)} y2={ROW_H - 4}
                  stroke="#000" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 3"/>
          ))}

          {/* Baseline life track */}
          <line x1={PLOT_PAD_L} y1={yMid} x2={plotW - PLOT_PAD_R} y2={yMid}
                stroke="#000" strokeOpacity="0.06" strokeWidth="1"/>

          {/* Education path: connect expected positions via subtle line */}
          {milestones.length > 1 && (() => {
            // Connect actual ages of milestones with a subtle line
            const xs = milestones.map(m => ageToX(m.age, plotW));
            return (
              <line x1={xs[0]} y1={yMid} x2={xs[xs.length - 1]} y2={yMid}
                    stroke={partyColor} strokeOpacity="0.25" strokeWidth="2"
                    className="path-line"/>
            );
          })()}

          {/* Delay bars: from expected position to actual position */}
          {milestones.map((m, i) => {
            const color = delayColor(m.delay);
            if (!color) return null;
            const xExp = ageToX(m.expected, plotW);
            const xAct = ageToX(m.age, plotW);
            const x = Math.min(xExp, xAct);
            const w = Math.abs(xAct - xExp);
            const yT = m.kind === "stud" ? yMid - 9 : (m.kind === "ba" ? yMid - 9 : yMid - 9);
            return (
              <g key={"d" + i} className="delay-bar">
                <rect x={x} y={yMid - 4} width={w} height={8} rx={2} fill={color} fillOpacity="0.85"/>
                <text x={xAct - 3} y={yMid - 8} textAnchor="end" className="delay-num" fill={color}>
                  +{m.delay}
                </text>
              </g>
            );
          })}

          {/* Expected-position ticks (small under-tick) for each milestone path */}
          {milestones.map((m, i) => {
            if (m.delay == null || m.delay <= 1) return null;
            const xExp = ageToX(m.expected, plotW);
            return (
              <line key={"e" + i} x1={xExp} y1={yMid + 6} x2={xExp} y2={yMid + 11}
                    stroke="#000" strokeOpacity="0.25" strokeWidth="1"/>
            );
          })}

          {/* Actual milestone dots */}
          {milestones.map((m, i) => {
            const x = ageToX(m.age, plotW);
            const size = m.kind === "stud" ? 4.5 : (m.kind === "ba" ? 6 : 7.5);
            const fill = m.kind === "stud" ? "#fff" : partyColor;
            const stroke = partyColor;
            return (
              <g key={"m" + i} className="milestone" style={{ "--m-delay": (animDelay + 200 + i * 80) + "ms" }}>
                <circle cx={x} cy={yMid} r={size} fill={fill} stroke={stroke} strokeWidth={1.8}/>
                {m.kind === "ma" && (
                  <circle cx={x} cy={yMid} r={size - 3} fill={partyColor}/>
                )}
                {m.embaetti && (
                  <text x={x} y={yMid + size + 11} textAnchor="middle" className="emb-tag">embætti</text>
                )}
              </g>
            );
          })}

          {/* Unknown-year master's shown as ghosted marker at right edge */}
          {unknownMa && (
            <g className="milestone-unknown">
              <text x={plotW - PLOT_PAD_R - 4} y={yMid - 8} textAnchor="end" className="unknown-tag">
                {mp.ma.label}
              </text>
              <line x1={plotW - PLOT_PAD_R - 20} y1={yMid} x2={plotW - PLOT_PAD_R} y2={yMid}
                    stroke={partyColor} strokeWidth="1" strokeDasharray="2 2"/>
              <circle cx={plotW - PLOT_PAD_R - 4} cy={yMid} r={5} fill="none" stroke={partyColor} strokeWidth="1" strokeDasharray="2 2"/>
            </g>
          )}

          {/* No data label */}
          {mp.noData && (
            <text x={PLOT_PAD_L + 8} y={yMid + 4} className="nodata-text">— engar upplýsingar um menntun —</text>
          )}
        </svg>
      </div>
    </div>
  );
}

// -------- Tooltip --------
function Tooltip({ mp, x, y }) {
  if (!mp) return null;
  const party = window.PARTY[mp.party];
  const rows = [];
  if (mp.studAge != null) {
    rows.push({ label: mp.studLabel || "Stúdentspróf", year: mp.stud, age: mp.studAge, expected: 20, delay: mp.studDelay });
  } else if (!mp.noData) {
    rows.push({ label: "Stúdentspróf", year: null, missing: true });
  }
  if (mp.baAge != null) {
    rows.push({ label: mp.ba.label, year: mp.ba.year, age: mp.baAge, expected: 23, delay: mp.baDelay });
  }
  if (mp.maAge != null) {
    rows.push({ label: mp.ma.label, year: mp.ma.year, age: mp.maAge, expected: 25, delay: mp.maDelay, embaetti: mp.ma.embaetti, extra: mp.ma.extra });
  } else if (mp.ma && mp.ma.year == null) {
    rows.push({ label: mp.ma.label, year: null, missing: true });
  }

  return (
    <div className="tooltip" style={{ left: x, top: y }}>
      <div className="tt-head">
        <div className="tt-name">{mp.name}</div>
        <div className="tt-party" style={{ color: party.color }}>{mp.party}</div>
      </div>
      <div className="tt-meta">Fædd{mp.name.endsWith("ur") || mp.name.endsWith("son") || mp.name.endsWith("ór") || mp.name.endsWith("vík") ? "ur" : ""} {mp.born}</div>
      {mp.noData ? (
        <div className="tt-row tt-missing">Engar upplýsingar um menntun.</div>
      ) : (
        <table className="tt-table">
          <thead>
            <tr><th>Áfangi</th><th>Ár</th><th>Aldur</th><th>Töf</th></tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={r.missing ? "tt-missing" : ""}>
                <td>{r.label}{r.embaetti ? " (embættispróf)" : ""}{r.extra ? <span className="tt-extra"> · {r.extra}</span> : null}</td>
                <td>{r.year ?? "—"}</td>
                <td>{r.age != null ? r.age + " ára" : "—"}</td>
                <td>{r.delay != null ? (r.delay > 0 ? <span style={{ color: delayColor(r.delay) || "#888" }}>+{r.delay}</span> : (r.delay === 0 ? "á tíma" : r.delay)) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// -------- Party divider --------
function PartyDivider({ party, count }) {
  const p = window.PARTY[party];
  return (
    <div className="party-divider" style={{ "--party": p.color, "--party-bg": p.bg }}>
      <div className="party-divider-bar" />
      <div className="party-divider-label">
        <span className="party-divider-name">{party}</span>
        <span className="party-divider-count">{count} þingmenn</span>
      </div>
    </div>
  );
}

window.Stats = Stats;
window.FilterBar = FilterBar;
window.AxisHeader = AxisHeader;
window.MPRow = MPRow;
window.Tooltip = Tooltip;
window.PartyDivider = PartyDivider;
window.TIMELINE_CONSTS = { AGE_MIN, AGE_MAX, ROW_H, NAME_COL_W, PLOT_PAD_L, PLOT_PAD_R, ageToX, delayColor };
