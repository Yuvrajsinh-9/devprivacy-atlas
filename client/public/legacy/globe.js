/*
 * Interactive 3D globe for the Global explorer.
 * Orthographic projection (d3-geo) over Natural Earth 110m countries + US states.
 *   drag  → rotate        wheel / +− → zoom        click → select country
 * Every country on Earth is clickable; covered jurisdictions are coloured by status,
 * EU/EEA members resolve to the EU record, and the five covered US states sit on top.
 * Falls back gracefully (returns null) if d3/topojson or the map data can't load.
 */
(function () {
  const A = window.ATLAS;
  const WORLD_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json";
  const US_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json";

  // ISO 3166-1 numeric → jurisdiction id
  const NUM = { "826": "UK", "356": "IN", "840": "US", "124": "CA", "076": "BR", "392": "JP", "410": "KR", "702": "SG",
    "036": "AU", "784": "AE", "682": "SA", "566": "NG", "404": "KE", "710": "ZA", "156": "CN", "276": "DE",
    "756": "CH", "554": "NZ", "032": "AR", "360": "ID", "484": "MX", "152": "CL", "376": "IL", "792": "TR", "704": "VN", "608": "PH" };
  const EU_MEMBERS = ["040", "056", "100", "191", "196", "203", "208", "233", "246", "250", "300", "348", "372", "380",
    "428", "440", "442", "470", "528", "616", "620", "642", "703", "705", "724", "752"];
  const EEA = ["578", "352", "438"]; // Norway, Iceland, Liechtenstein — GDPR via the EEA Agreement
  // US state FIPS → jurisdiction id
  const STATE = { "06": "US-CA", "08": "US-CO", "09": "US-CT", "48": "US-TX", "51": "US-VA" };
  // Small jurisdictions not drawn at 110m resolution
  const MARKERS = [{ id: "SG", name: "Singapore", coords: [103.82, 1.35] }];
  const REGION_CENTER = { "Europe": [12, 50], "Americas": [-85, 22], "Asia-Pacific": [112, 18], "Middle East & Africa": [32, 8] };

  let cache = null;
  function load() {
    if (!window.d3 || !window.topojson) return Promise.reject(new Error("Map libraries unavailable"));
    if (!cache) {
      cache = Promise.all([fetch(WORLD_URL).then(r => r.json()), fetch(US_URL).then(r => r.json())]).then(([w, u]) => ({
        countries: topojson.feature(w, w.objects.countries).features.filter(f => f.properties.name !== "Antarctica"),
        borders: topojson.mesh(w, w.objects.countries, (a, b) => a !== b),
        states: topojson.feature(u, u.objects.states).features,
        stateBorders: topojson.mesh(u, u.objects.states, (a, b) => a !== b)
      }));
      cache.catch(() => { cache = null; });
    }
    return cache;
  }

  /** Resolve a map feature to {jid, via, name}. */
  function resolve(f, kind) {
    const name = f.properties && f.properties.name || "Unknown";
    if (kind === "state") {
      const jid = STATE[f.id];
      return jid ? { jid, via: null, name } : { jid: "US", via: "us-state", name };
    }
    const id = f.id;
    if (NUM[id]) return { jid: NUM[id], via: null, name };
    if (EU_MEMBERS.includes(id)) return { jid: "EU", via: "eu-member", name };
    if (EEA.includes(id)) return { jid: "EU", via: "eea", name };
    return { jid: null, via: null, name };
  }

  function mount(host, opts) {
    const d3 = window.d3;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    host.innerHTML = `
      <div class="globe-wrap">
        <svg class="globe" role="img" aria-label="Interactive globe. Drag to rotate, scroll to zoom, click a country to see its data protection law."></svg>
        <div class="globe-tip" hidden></div>
        <div class="globe-loading">Loading globe…</div>
        <div class="globe-ctrls no-print">
          <button class="gbtn" data-a="in" title="Zoom in" aria-label="Zoom in">+</button>
          <button class="gbtn" data-a="out" title="Zoom out" aria-label="Zoom out">−</button>
          <button class="gbtn" data-a="spin" title="Pause / resume rotation" aria-label="Toggle rotation">${reduced ? "▶" : "❚❚"}</button>
          <button class="gbtn" data-a="reset" title="Reset view" aria-label="Reset view">⟲</button>
        </div>
        <div class="globe-hint">Drag to rotate · scroll to zoom · click a country</div>
      </div>`;
    const wrap = host.querySelector(".globe-wrap");
    const svg = d3.select(host).select("svg");
    const tip = host.querySelector(".globe-tip");

    const START = [-25, -22, 0];
    const projection = d3.geoOrthographic().clipAngle(90).precision(0.4).rotate(START);
    const path = d3.geoPath(projection);
    let baseR = 200, zoom = 1, spinning = !reduced, hovering = false, selected = null, destroyed = false;
    let filter = { region: "All", status: "All" };

    const defs = svg.append("defs");
    const grad = defs.append("radialGradient").attr("id", "gOcean").attr("cx", "38%").attr("cy", "32%").attr("r", "75%");
    grad.append("stop").attr("offset", "0%").attr("class", "g-ocean-1");
    grad.append("stop").attr("offset", "100%").attr("class", "g-ocean-2");

    const sphere = svg.append("path").datum({ type: "Sphere" }).attr("class", "g-sphere").attr("fill", "url(#gOcean)");
    const grat = svg.append("path").datum(d3.geoGraticule10()).attr("class", "g-grat");
    const gC = svg.append("g");
    const gB = svg.append("path").attr("class", "g-border");
    const gS = svg.append("g");
    const gSB = svg.append("path").attr("class", "g-border g-state-border");
    const gM = svg.append("g");
    const gSel = svg.append("path").attr("class", "g-selring");
    let data = null, cPaths, sPaths, mDots;

    function classes(info, base) {
      const j = info.jid && A.byId[info.jid];
      let c = base + (j ? ` cov s-${j.status}` : " unc");
      const regionOk = filter.region === "All" || (j && j.region === filter.region);
      const statusOk = filter.status === "All" || (j && j.status === filter.status);
      if (!regionOk || !statusOk) c += " dim";
      if (selected && selected.feature && info === selected.info) c += " sel";
      return c;
    }
    function paint() {
      if (!data) return;
      cPaths.attr("class", d => classes(d.__info, "g-c"));
      sPaths.attr("class", d => classes(d.__info, "g-st") + (STATE[d.id] ? "" : " plain"));
      mDots.attr("class", d => classes(d.__info, "g-mk"));
    }
    function render() {
      sphere.attr("d", path); grat.attr("d", path);
      if (!data) return;
      cPaths.attr("d", path); gB.attr("d", path(data.borders));
      sPaths.attr("d", path); gSB.attr("d", path(data.stateBorders));
      const center = projection.invert([projection.translate()[0], projection.translate()[1]]);
      mDots.each(function (d) {
        const vis = d3.geoDistance(d.coords, center) < Math.PI / 2 - 0.05;
        const p = projection(d.coords);
        d3.select(this).attr("display", vis ? null : "none").attr("cx", p[0]).attr("cy", p[1]).attr("r", Math.max(4, 3 * Math.sqrt(zoom)));
      });
      gSel.attr("d", selected && selected.feature ? path(selected.feature) : null);
    }
    function size() {
      const w = host.clientWidth || 600;
      const h = Math.min(w, 600);
      baseR = Math.min(w, h) / 2 - 10;
      svg.attr("viewBox", `0 0 ${w} ${h}`).attr("width", w).attr("height", h);
      projection.translate([w / 2, h / 2]).scale(baseR * zoom);
      render();
    }

    function setZoom(z) { zoom = Math.max(0.85, Math.min(9, z)); projection.scale(baseR * zoom); render(); }
    function stopSpin() { spinning = false; host.querySelector('[data-a="spin"]').textContent = "▶"; }

    function flyTo(lonlat, z) {
      stopSpin();
      const cur = projection.rotate();
      let tl = -lonlat[0];
      while (tl - cur[0] > 180) tl -= 360;
      while (tl - cur[0] < -180) tl += 360;
      const target = [tl, Math.max(-70, Math.min(70, -lonlat[1])), 0];
      const z0 = zoom, z1 = z || zoom;
      d3.select(wrap).transition().duration(reduced ? 0 : 950).ease(d3.easeCubicInOut).tween("fly", () => {
        const ir = d3.interpolate(cur, target);
        return t => { projection.rotate(ir(t)); zoom = z0 + (z1 - z0) * t; projection.scale(baseR * zoom); render(); };
      });
    }

    function zoomFor(feature) {
      const b = d3.geoBounds(feature);
      let dLon = b[1][0] - b[0][0]; if (dLon < 0) dLon += 360;
      const span = Math.max(dLon, (b[1][1] - b[0][1]) * 1.4);
      return Math.max(1, Math.min(5, 60 / Math.max(span, 6)));
    }

    function select(feature, info, silent) {
      selected = { feature, info };
      paint(); render();
      if (feature) flyTo(d3.geoCentroid(feature), zoomFor(feature));
      else if (info.coords) flyTo(info.coords, 4);
      if (!silent && opts.onSelect) opts.onSelect(info);
    }

    function showTip(e, info) {
      const j = info.jid && A.byId[info.jid];
      let html;
      if (!j) html = `<strong>${esc(info.name)}</strong><span>Not yet covered</span>`;
      else if (info.via === "eu-member" || info.via === "eea") html = `<strong>${esc(info.name)}</strong><span>${info.via === "eea" ? "EEA" : "EU member"} · EU GDPR applies</span>`;
      else if (info.via === "us-state") html = `<strong>${esc(info.name)}</strong><span>No state law mapped · US federal layer</span>`;
      else html = `<strong>${j.flag} ${esc(info.name === j.name ? j.name : j.name)}</strong><span>${esc((A.STATUS[j.status] || {}).label)} · incident clock ${esc(j.q.breach)}</span>`;
      tip.innerHTML = html; tip.hidden = false;
      const [x, y] = d3.pointer(e, wrap);
      const tw = tip.offsetWidth, ww = wrap.clientWidth;
      tip.style.left = Math.min(ww - tw - 6, Math.max(6, x + 14)) + "px";
      tip.style.top = Math.max(6, y - 10) + "px";
    }
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    function bindHover(sel) {
      sel.on("mouseenter", () => { hovering = true; })
        .on("mousemove", (e, d) => showTip(e, d.__info))
        .on("mouseleave", () => { hovering = false; tip.hidden = true; })
        .on("click", (e, d) => { tip.hidden = true; select(d.type === "Feature" ? d : null, d.__info); });
    }

    // Interaction: drag to rotate, wheel to zoom
    svg.call(d3.drag().clickDistance(5)
      .on("start", () => { stopSpin(); wrap.classList.add("dragging"); tip.hidden = true; })
      .on("drag", (e) => {
        const k = 85 / projection.scale();
        const r = projection.rotate();
        projection.rotate([r[0] + e.dx * k, Math.max(-85, Math.min(85, r[1] - e.dy * k)), r[2]]);
        render();
      })
      .on("end", () => wrap.classList.remove("dragging")));
    const onWheel = (e) => { e.preventDefault(); stopSpin(); setZoom(zoom * Math.exp(-e.deltaY * 0.0016)); };
    svg.node().addEventListener("wheel", onWheel, { passive: false });
    host.querySelector(".globe-ctrls").addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      const act = a.dataset.a;
      if (act === "in") setZoom(zoom * 1.4);
      if (act === "out") setZoom(zoom / 1.4);
      if (act === "spin") { spinning = !spinning; a.textContent = spinning ? "❚❚" : "▶"; }
      if (act === "reset") { selected = null; paint(); zoom = 1; flyTo([-START[0], -START[1]], 1); if (opts.onSelect) opts.onSelect(null); }
    });

    const timer = d3.timer(() => {
      if (spinning && !hovering && !destroyed) { const r = projection.rotate(); projection.rotate([r[0] + 0.12, r[1], r[2]]); render(); }
    });
    const ro = new ResizeObserver(() => size());
    ro.observe(host);
    size();

    const ready = load().then((geo) => {
      if (destroyed) return;
      data = geo;
      data.countries.forEach(f => { f.__info = resolve(f, "country"); });
      data.states.forEach(f => { f.__info = resolve(f, "state"); });
      const markers = MARKERS.map(m => Object.assign({}, m, { __info: { jid: m.id, via: null, name: m.name, coords: m.coords } }));
      cPaths = gC.selectAll("path").data(data.countries).join("path");
      sPaths = gS.selectAll("path").data(data.states).join("path");
      mDots = gM.selectAll("circle").data(markers).join("circle");
      bindHover(cPaths); bindHover(sPaths.filter(d => STATE[d.id])); bindHover(mDots);
      paint(); render();
      host.querySelector(".globe-loading").remove();
    });

    const api = {
      ready,
      /** Fly to and select a covered jurisdiction or any country by name. */
      focus(query) {
        if (!data) return false;
        const q = String(query).trim().toLowerCase();
        const j = A.J.find(x => x.id.toLowerCase() === q || x.name.toLowerCase() === q || x.name.toLowerCase().replace(/\s*\(.*\)$/, "") === q);
        if (j) {
          const m = MARKERS.find(x => x.id === j.id);
          if (m) { select(null, { jid: m.id, via: null, name: m.name, coords: m.coords }); return true; }
          const sf = data.states.find(f => STATE[f.id] === j.id);
          if (sf) { select(sf, sf.__info); return true; }
          if (j.id === "EU") { const de = data.countries.find(f => f.id === "276"); flyTo([10, 50], 2.2); selected = null; paint(); opts.onSelect && opts.onSelect({ jid: "EU", via: null, name: "European Union" }); return !!de; }
          const cf = data.countries.find(f => f.__info.jid === j.id && !f.__info.via);
          if (cf) { select(cf, cf.__info); return true; }
        }
        const f = data.countries.find(x => x.properties.name.toLowerCase() === q) || data.countries.find(x => x.properties.name.toLowerCase().startsWith(q));
        if (f) { select(f, f.__info); return true; }
        return false;
      },
      setFilter(fl, fly) {
        filter = Object.assign(filter, fl); paint();
        if (fly && fl.region && REGION_CENTER[fl.region]) flyTo(REGION_CENTER[fl.region], 1.6);
        if (fly && fl.region === "All") flyTo([-START[0], -START[1]], 1);
      },
      names() { return data ? data.countries.map(f => f.properties.name).sort() : []; },
      destroy() { destroyed = true; timer.stop(); ro.disconnect(); svg.node().removeEventListener("wheel", onWheel); }
    };
    return api;
  }

  A.Globe = { mount, available: () => !!(window.d3 && window.topojson) };
})();
