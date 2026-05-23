/* global window, React, ReactDOM */
const { useState, useMemo, useRef, useEffect } = React;

function App() {
  const [filter, setFilter] = useState("Allir");
  const [sort, setSort] = useState("party");
  const [hovered, setHovered] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [plotW, setPlotW] = useState(1100);
  const plotRef = useRef(null);

  useEffect(() => {
    function measure() {
      if (plotRef.current) {
        setPlotW(plotRef.current.clientWidth);
      }
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    function onMove(e) {
      setTooltipPos({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const counts = useMemo(() => {
    const c = { Allir: window.MPS.length };
    for (const mp of window.MPS) {
      c[mp.party] = (c[mp.party] || 0) + 1;
    }
    return c;
  }, []);

  const filtered = useMemo(() => {
    let list = window.MPS;
    if (filter !== "Allir") list = list.filter(m => m.party === filter);
    return list;
  }, [filter]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    const partyOrder = { "Miðflokkurinn": 0, "Sjálfstæðisflokkur": 1, "Framsóknarflokkur": 2 };
    if (sort === "party") {
      list.sort((a, b) => (partyOrder[a.party] - partyOrder[b.party]) || a.name.localeCompare(b.name, "is"));
    } else if (sort === "age") {
      list.sort((a, b) => a.born - b.born);
    } else if (sort === "delay") {
      list.sort((a, b) => b.maxDelay - a.maxDelay || a.name.localeCompare(b.name, "is"));
    } else if (sort === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name, "is"));
    }
    return list;
  }, [filtered, sort]);

  const hoveredMP = hovered ? window.MPS.find(m => m.name === hovered) : null;

  // Group by party only when sorting by party
  const groupedRows = useMemo(() => {
    if (sort !== "party" || filter !== "Allir") {
      return [{ party: null, mps: sorted }];
    }
    const groups = [];
    let current = null;
    for (const mp of sorted) {
      if (!current || current.party !== mp.party) {
        current = { party: mp.party, mps: [] };
        groups.push(current);
      }
      current.mps.push(mp);
    }
    return groups;
  }, [sorted, sort, filter]);

  let rowIndex = 0;

  return (
    <div className="app">
      <header className="hero">
        <div className="kicker">Gagnasjónun · Alþingi · Stjórnarandstaða</div>
        <h1 className="title">Menntunarslóðir <em>stjórnarandstöðunnar</em></h1>
        <p className="lede">
          Hvenær luku 27 þingmenn í stjórnarandstöðu stúdentsprófi, grunngráðu og framhaldsgráðu?
          Viðmiðin eru að ljúka stúdentsprófi 20 ára, grunngráðu 23 ára og framhaldsgráðu 25 ára.
          Þeir sem dragast aftur úr fá <span className="hot">litaðan tafabarra</span> sem teygir sig frá viðmiðunaraldri að raunaldri.
        </p>
      </header>

      <window.Stats mps={window.MPS} />

      <window.FilterBar
        filter={filter} setFilter={setFilter}
        sort={sort} setSort={setSort}
        counts={counts}
      />

      <div className="timeline-card">
        <div className="timeline-grid">
          <div className="timeline-corner">
            <div className="corner-label">þingmaður / fæðingarár</div>
          </div>
          <div className="timeline-axis-wrap" ref={plotRef}>
            <window.AxisHeader plotW={plotW} />
          </div>
        </div>

        <div className="timeline-body">
          {groupedRows.map((group, gi) => (
            <React.Fragment key={gi}>
              {group.party && <window.PartyDivider party={group.party} count={group.mps.length} />}
              {group.mps.map((mp) => {
                const r = rowIndex++;
                return (
                  <window.MPRow
                    key={mp.name}
                    mp={mp}
                    plotW={plotW}
                    onHover={setHovered}
                    hovered={hovered}
                    index={r}
                    sort={sort}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>

        <Legend />
      </div>

      {hoveredMP && (
        <window.Tooltip mp={hoveredMP} x={tooltipPos.x + 18} y={tooltipPos.y + 12} />
      )}

      <footer className="footer">
        <div>
          <strong>Aðferð.</strong> Aldur við hvern áfanga reiknast sem (ár áfangans) − (fæðingarár).
          Töf reiknast sem fráviksaldur frá viðmiði: 20 ára fyrir stúdentspróf, 23 fyrir grunngráðu, 25 fyrir framhaldsgráðu.
          Embættispróf í lögfræði, lyfjafræði og dýralækningum eru talin sem framhaldsgráða (meistaraígildi).
          „Töf 0–1 ár“ telst eðlilegt frávik og er ekki lituð.
        </div>
      </footer>
    </div>
  );
}

function Legend() {
  return (
    <div className="legend">
      <div className="legend-section">
        <div className="legend-title">Áfangar</div>
        <div className="legend-row">
          <svg width="22" height="14"><circle cx="11" cy="7" r="4.5" fill="#fff" stroke="#333" strokeWidth="1.8"/></svg>
          <span>Stúdentspróf</span>
        </div>
        <div className="legend-row">
          <svg width="22" height="14"><circle cx="11" cy="7" r="6" fill="#333" stroke="#333" strokeWidth="1.8"/></svg>
          <span>Grunngráða</span>
        </div>
        <div className="legend-row">
          <svg width="22" height="14"><circle cx="11" cy="7" r="7.5" fill="#333" stroke="#333" strokeWidth="1.8"/><circle cx="11" cy="7" r="3.5" fill="#fff"/></svg>
          <span>Framhaldsgráða</span>
        </div>
      </div>
      <div className="legend-section">
        <div className="legend-title">Tafir frá viðmiði</div>
        <div className="legend-row">
          <span className="swatch" style={{ background: "#E8A23B" }}/>
          <span>2–4 ár</span>
        </div>
        <div className="legend-row">
          <span className="swatch" style={{ background: "#D7541C" }}/>
          <span>5–9 ár</span>
        </div>
        <div className="legend-row">
          <span className="swatch" style={{ background: "#A02824" }}/>
          <span>10+ ár</span>
        </div>
      </div>
      <div className="legend-section">
        <div className="legend-title">Flokkar</div>
        <div className="legend-row"><span className="swatch" style={{ background: "#7B4B94" }}/><span>Miðflokkurinn</span></div>
        <div className="legend-row"><span className="swatch" style={{ background: "#0F4FA8" }}/><span>Sjálfstæðisflokkur</span></div>
        <div className="legend-row"><span className="swatch" style={{ background: "#2D7A3F" }}/><span>Framsóknarflokkur</span></div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
