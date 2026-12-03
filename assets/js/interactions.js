/* Ọ̀NÀ — interactive pages.
   Each module gets its page element once (init) and is told when its page is
   on screen (wake) or not (sleep), so nothing animates off-screen. */
(() => {
  const $ = (s, r) => r.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  function fitCanvas(cv, scale = 1) {
    const r = cv.getBoundingClientRect();
    // the page may be mid-flip: measure the unrotated size from the element box
    const w = Math.max(10, Math.round(cv.offsetWidth * dpr() * scale));
    const h = Math.max(10, Math.round(cv.offsetHeight * dpr() * scale));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; return true; }
    return false;
  }
  // pointer position in the element's own (unscaled) coordinates
  function local(e, el) {
    const r = el.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }
  function countUp(el, to, ms = 1400, fmt = (v) => Math.round(v).toLocaleString()) {
    const t0 = performance.now(), from = parseFloat(el.dataset.cur || 0);
    const step = (t) => {
      const k = clamp((t - t0) / ms, 0, 1), e = 1 - Math.pow(1 - k, 3);
      const v = from + (to - from) * e; el.textContent = fmt(v); el.dataset.cur = v;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

  const M = {};

  /* ===================== 1. EYE SCAN → POV ===================== */
  M.eye = {
    init(pg) {
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 400 260");
      svg.classList.add("eye__svg");
      // iris fibres
      let fibres = "";
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * Math.PI * 2 + Math.random() * .03;
        const r1 = 30 + Math.random() * 6, r2 = 62 + Math.random() * 16;
        const c = ["#6b3d17", "#8a5222", "#b07a35", "#d7a457", "#4a2a12"][i % 5];
        fibres += `<line x1="${200 + Math.cos(a) * r1}" y1="${130 + Math.sin(a) * r1}" x2="${200 + Math.cos(a + .05) * r2}" y2="${130 + Math.sin(a + .05) * r2}" stroke="${c}" stroke-width="${.6 + Math.random() * 1.4}" opacity="${.5 + Math.random() * .5}"/>`;
      }
      // a ring of tiny aso-oke diamonds in the iris: the state woven into her gaze
      let weave = "";
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2, x = 200 + Math.cos(a) * 48, y = 130 + Math.sin(a) * 48;
        weave += `<path d="M${x} ${y - 2.6}L${x + 2.6} ${y}L${x} ${y + 2.6}L${x - 2.6} ${y}Z" fill="#f0d68c" opacity=".55" transform="rotate(${a * 57.3} ${x} ${y})"/>`;
      }
      let lashes = "";
      for (let i = 0; i <= 26; i++) {
        const t = i / 26, x = 30 + t * 340, y = 130 - Math.sin(t * Math.PI) * 118;
        const ang = -90 + (t - .5) * 110, len = 10 + Math.sin(t * Math.PI) * 18;
        const ex = x + Math.cos(ang * Math.PI / 180) * len, ey = y + Math.sin(ang * Math.PI / 180) * len;
        lashes += `<path d="M${x} ${y} Q${(x + ex) / 2 + 3} ${(y + ey) / 2} ${ex} ${ey}" stroke="#e9dfcf" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
      }
      svg.innerHTML = `
        <defs>
          <clipPath id="eyeclip"><path d="M30 130 Q200 12 370 130 Q200 248 30 130Z"/></clipPath>
          <radialGradient id="irisg" cx="50%" cy="50%" r="50%">
            <stop offset="0" stop-color="#2a1608"/><stop offset=".42" stop-color="#7a4518"/>
            <stop offset=".75" stop-color="#a36a2c"/><stop offset=".93" stop-color="#3a200c"/><stop offset="1" stop-color="#140a04"/>
          </radialGradient>
          <radialGradient id="scler" cx="50%" cy="50%" r="60%"><stop offset=".55" stop-color="#efe6d8"/><stop offset="1" stop-color="#9c8e7b"/></radialGradient>
        </defs>
        <g class="eye__lashes">${lashes}</g>
        <g class="eye__ball" clip-path="url(#eyeclip)">
          <rect x="0" y="0" width="400" height="260" fill="url(#scler)"/>
          <g class="eye__iris">
            <circle cx="200" cy="130" r="78" fill="url(#irisg)"/>
            ${fibres}${weave}
            <circle cx="200" cy="130" r="78" fill="none" stroke="#120904" stroke-width="5"/>
            <circle class="eye__pupil" cx="200" cy="130" r="27" fill="#050302"/>
            <ellipse cx="226" cy="104" rx="11" ry="7" fill="#fff" opacity=".85" transform="rotate(-25 226 104)"/>
            <circle cx="180" cy="152" r="3" fill="#fff" opacity=".4"/>
          </g>
          <rect class="eye__scanline" x="0" y="20" width="400" height="2" fill="#f0d68c" opacity="0"/>
          <path d="M30 130 Q200 12 370 130" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="16"/>
        </g>
        <path d="M30 130 Q200 12 370 130 Q200 248 30 130Z" fill="none" stroke="#e9dfcf" stroke-width="1.4" opacity=".7"/>
        <circle class="eye__prog" cx="200" cy="130" r="96" fill="none" stroke="#f0d68c" stroke-width="1.5" stroke-dasharray="603" stroke-dashoffset="603" transform="rotate(-90 200 130)"/>
        <g class="eye__ticks" opacity=".4">${Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2; const r1 = 104, r2 = i % 5 ? 108 : 114; return `<line x1="${200 + Math.cos(a) * r1}" y1="${130 + Math.sin(a) * r1}" x2="${200 + Math.cos(a) * r2}" y2="${130 + Math.sin(a) * r2}" stroke="#e9dfcf" stroke-width=".8"/>`; }).join("")}</g>`;
      pg.insertBefore(svg, $(".eye__pov", pg));
      const iris = $(".eye__iris", svg), pupil = $(".eye__pupil", svg), prog = $(".eye__prog", svg), scan = $(".eye__scanline", svg), ball = $(".eye__ball", svg);
      const hud = $("[data-hud]", pg), narr = $("[data-narr]", pg);
      const zoom = document.createElement("div");
      Object.assign(zoom.style, { position: "absolute", left: "50%", top: "45%", width: "14cqw", height: "14cqw", marginLeft: "-7cqw", marginTop: "-7cqw", borderRadius: "50%", background: "#000", transform: "scale(0)", zIndex: 2, pointerEvents: "none", transition: "transform 1.1s cubic-bezier(.7,0,.2,1)" });
      pg.appendChild(zoom);

      let tx = 0, ty = 0, px = 0, py = 0, holding = false, p = 0, pov = false, raf = 0, last = 0, blinkT = 2;
      const text = "My name is Aminat. Every morning I leave home before the call to prayer. For years the road to Ìpàtà swallowed our tyres when the rains came. This season the tarmac reached our street, and the light reached the market. I arrive dry, I arrive early, and I stay until the stalls close.";
      let typing = 0;
      const move = (e) => {
        const l = local(e, svg);
        tx = clamp((l.x - .5) * 2, -1, 1); ty = clamp((l.y - .5) * 2, -1, 1);
      };
      pg.addEventListener("pointermove", move);
      svg.addEventListener("pointerdown", (e) => { if (pov) return; holding = true; svg.setPointerCapture(e.pointerId); hud.textContent = "Scanning… hold still"; });
      const up = () => { if (!holding) return; holding = false; if (!pov) hud.textContent = "Press and hold on the eye"; };
      svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);

      const enterPOV = () => {
        pov = true; holding = false;
        hud.textContent = "";
        zoom.style.transform = "scale(14)";
        setTimeout(() => { pg.classList.add("is-pov"); }, 700);
        setTimeout(() => { zoom.style.transition = "opacity .8s"; zoom.style.opacity = 0; }, 1300);
        setTimeout(() => {
          narr.textContent = ""; let i = 0; clearInterval(typing);
          typing = setInterval(() => { narr.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(typing); }, 28);
        }, 1500);
      };
      $(".eye__close", pg).addEventListener("click", (e) => {
        e.stopPropagation(); clearInterval(typing);
        pg.classList.remove("is-pov"); pov = false; p = 0;
        zoom.style.transition = "none"; zoom.style.transform = "scale(0)"; zoom.style.opacity = 1;
        requestAnimationFrame(() => (zoom.style.transition = "transform 1.1s cubic-bezier(.7,0,.2,1)"));
        hud.textContent = "Press and hold on the eye";
      });

      const tick = (t) => {
        const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
        px += (tx * 34 - px) * .12; py += (ty * 20 - py) * .12;
        iris.setAttribute("transform", `translate(${px} ${py})`);
        // pupil: constricts while scanning (a light is shone), then dilates at the end
        if (holding && !pov) { p = Math.min(1, p + dt / 2.2); } else if (!pov) { p = Math.max(0, p - dt * 1.5); }
        pupil.setAttribute("r", pov ? 27 : 27 - p * 11 + Math.sin(t / 700) * .8);
        prog.setAttribute("stroke-dashoffset", 603 * (1 - p));
        scan.setAttribute("opacity", holding ? .9 : 0);
        scan.setAttribute("y", 20 + (Math.sin(t / 260) * .5 + .5) * 220);
        // blinking, now and then
        blinkT -= dt;
        if (blinkT < 0) { blinkT = 3 + Math.random() * 4; }
        const b = blinkT < .16 ? Math.abs(Math.sin((blinkT / .16) * Math.PI)) : 0;
        ball.style.transformOrigin = "200px 130px"; ball.style.transformBox = "view-box";
        ball.style.transform = `scaleY(${1 - b * .92})`;
        if (p >= 1 && !pov) enterPOV();
        raf = requestAnimationFrame(tick);
      };
      this.start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
      this.stop = () => cancelAnimationFrame(raf);
    },
  };

  /* ===================== 2. LOOM: 16 LGAs ===================== */
  M.loom = {
    init(pg) {
      const cv = $("canvas", pg), ctx = cv.getContext("2d");
      const LGAS = ["Asa", "Baruten", "Edu", "Ekiti", "Ifelodun", "Ilorin East", "Ilorin South", "Ilorin West", "Irepodun", "Isin", "Kaiama", "Moro", "Offa", "Oke Ero", "Oyun", "Pategi"];
      const warp = ["#c9a24a", "#18203a", "#b4532a", "#efe8dc", "#18203a", "#c9a24a", "#7a1f16", "#efe8dc", "#c9a24a", "#18203a", "#b4532a", "#efe8dc", "#18203a", "#c9a24a", "#7a1f16", "#efe8dc"];
      const wefts = ["#18203a", "#b4532a", "#c9a24a", "#12100e", "#efe8dc", "#7a1f16"];
      const ROWS = 22, label = $("[data-lga]", pg), done = $(".loom__done", pg);
      let rows = 0, shuttle = -1, hover = -1, raf = 0, dragX = null, dragDist = 0;
      const pattern = (r) => wefts[[0, 1, 0, 2, 3, 2, 0, 1, 4, 1, 0, 5, 0, 2, 3, 2, 0, 1, 4, 1, 0, 5][r % 22]];
      function draw(t = 0) {
        fitCanvas(cv);
        const W = cv.width, H = cv.height, cw = W / 16, rh = H / ROWS;
        ctx.clearRect(0, 0, W, H);
        // warp threads
        for (let c = 0; c < 16; c++) {
          const x = c * cw;
          const g = ctx.createLinearGradient(x, 0, x + cw, 0);
          g.addColorStop(0, shade(warp[c], -.35)); g.addColorStop(.5, warp[c]); g.addColorStop(1, shade(warp[c], -.35));
          ctx.fillStyle = g;
          ctx.globalAlpha = hover === c ? 1 : .92;
          ctx.fillRect(x + cw * .12, 0, cw * .76, H);
          ctx.globalAlpha = 1;
        }
        // woven rows: weft over, under, over...
        for (let r = 0; r < rows; r++) {
          const y = H - (r + 1) * rh, col = pattern(r);
          for (let c = 0; c < 16; c++) {
            if ((r + c) % 2 === 0) continue; // warp shows on top
            const x = c * cw;
            const g = ctx.createLinearGradient(0, y, 0, y + rh);
            g.addColorStop(0, shade(col, .18)); g.addColorStop(.5, col); g.addColorStop(1, shade(col, -.4));
            ctx.fillStyle = g;
            ctx.fillRect(x - 1, y + rh * .08, cw + 2, rh * .84);
          }
        }
        // the shuttle travelling across the next row
        if (shuttle >= 0) {
          const y = H - (rows + 1) * rh + rh / 2, x = shuttle * W;
          ctx.fillStyle = "#e7c27a";
          ctx.beginPath(); ctx.ellipse(x, y, cw * .9, rh * .32, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = pattern(rows); ctx.lineWidth = rh * .25;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(x, y); ctx.stroke();
        }
        if (hover >= 0) {
          ctx.strokeStyle = "#f0d68c"; ctx.lineWidth = 2 * dpr();
          ctx.strokeRect(hover * cw + cw * .08, 1, cw * .84, H - 2);
        }
      }
      function shade(hex, k) {
        const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
        const f = (v) => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255);
        return `rgb(${f(r)},${f(g)},${f(b)})`;
      }
      function pass() {
        if (shuttle >= 0 || rows >= ROWS) return;
        const t0 = performance.now();
        const anim = (t) => {
          shuttle = clamp((t - t0) / 650, 0, 1); draw();
          if (shuttle < 1) requestAnimationFrame(anim);
          else { shuttle = -1; rows++; draw(); if (rows >= ROWS) done.classList.add("is-on"); }
        };
        requestAnimationFrame(anim);
      }
      $("[data-shuttle]", pg).addEventListener("click", () => { if (rows >= ROWS) { rows = 0; done.classList.remove("is-on"); draw(); } else pass(); });
      done.addEventListener("click", () => { rows = 0; done.classList.remove("is-on"); draw(); });
      done.style.pointerEvents = "auto";
      cv.addEventListener("pointermove", (e) => {
        const l = local(e, cv);
        const c = clamp(Math.floor(l.x * 16), 0, 15);
        if (c !== hover) { hover = c; label.textContent = `Thread ${String(c + 1).padStart(2, "0")} · ${LGAS[c]} LGA`; draw(); }
        if (dragX !== null) { dragDist += Math.abs(e.clientX - dragX); dragX = e.clientX; if (dragDist > cv.getBoundingClientRect().width * .45) { dragDist = 0; pass(); } }
      });
      cv.addEventListener("pointerdown", (e) => { dragX = e.clientX; dragDist = 0; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener("pointerup", () => (dragX = null));
      cv.addEventListener("pointerleave", () => { hover = -1; draw(); });
      this.start = () => { draw(); if (rows === 0) { let k = 0; const auto = setInterval(() => { pass(); if (++k >= 4) clearInterval(auto); }, 720); } };
      this.stop = () => {};
      addEventListener("resize", () => draw());
    },
  };

  /* ===================== 3. PULSE ===================== */
  M.pulse = {
    init(pg) {
      const cv = $("canvas", pg), ctx = cv.getContext("2d"), btn = $("[data-hold]", pg), bpm = $("[data-bpm]", pg);
      const nums = [...pg.querySelectorAll("[data-to]")];
      let holding = false, raf = 0, x = 0, last = 0, phase = 0, rate = 60, energy = 0;
      const pts = [];
      // ECG waveform for one beat, t in 0..1
      const ecg = (t) => {
        if (t < .1) return Math.sin(t / .1 * Math.PI) * .12;
        if (t < .16) return 0;
        if (t < .19) return -.18;
        if (t < .23) return 1;
        if (t < .27) return -.35;
        if (t < .4) return 0;
        if (t < .55) return Math.sin((t - .4) / .15 * Math.PI) * .25;
        return 0;
      };
      const tick = (t) => {
        const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
        fitCanvas(cv);
        const W = cv.width, H = cv.height;
        energy += ((holding ? 1 : 0) - energy) * (holding ? .03 : .02);
        rate = 58 + energy * 34;
        phase += dt * rate / 60;
        const amp = .1 + energy * .9;
        x += dt * W * .32;
        if (x > W) { x = 0; pts.length = 0; }
        pts.push([x, H * .55 - ecg(phase % 1) * H * .42 * amp]);
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 2.2 * dpr(); ctx.lineJoin = "round";
        ctx.strokeStyle = "#c23b22"; ctx.shadowColor = "rgba(194,59,34,.6)"; ctx.shadowBlur = 10 * energy * dpr();
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.stroke();
        const [hx, hy] = pts[pts.length - 1];
        ctx.fillStyle = "#c23b22"; ctx.beginPath(); ctx.arc(hx, hy, 4 * dpr(), 0, 7); ctx.fill();
        bpm.textContent = `${Math.round(rate)} bpm`;
        raf = requestAnimationFrame(tick);
      };
      const down = (e) => { e.preventDefault(); holding = true; btn.setPointerCapture?.(e.pointerId); nums.forEach((n) => countUp(n, +n.dataset.to, 2200)); };
      const up = () => (holding = false);
      btn.addEventListener("pointerdown", down);
      btn.addEventListener("pointerup", up); btn.addEventListener("pointercancel", up); btn.addEventListener("pointerleave", up);
      this.start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
      this.stop = () => { cancelAnimationFrame(raf); holding = false; };
    },
  };

  /* ===================== 4. LISTEN (speech) ===================== */
  M.listen = {
    init(pg) {
      const q = $("[data-quote]", pg), btn = $("[data-listen]", pg);
      const words = q.textContent.split(/(\s+)/);
      let offs = 0;
      q.innerHTML = words.map((w) => { if (/^\s+$/.test(w)) { offs += w.length; return w; } const s = `<span class="w" data-o="${offs}">${w}</span>`; offs += w.length; return s; }).join("");
      const spans = [...q.querySelectorAll(".w")];
      const hl = (ci) => { let on = null; spans.forEach((s) => { if (+s.dataset.o <= ci) on = s; }); spans.forEach((s) => s.classList.toggle("is-on", s === on)); };
      const stop = () => { speechSynthesis.cancel(); pg.classList.remove("is-speaking"); spans.forEach((s) => s.classList.remove("is-on")); };
      btn.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) { btn.querySelector("span:last-child").textContent = "Audio not supported here"; return; }
        if (pg.classList.contains("is-speaking")) return stop();
        const u = new SpeechSynthesisUtterance(q.textContent.replace(/[“”]/g, ""));
        const vs = speechSynthesis.getVoices();
        u.voice = vs.find((v) => /en-NG/i.test(v.lang)) || vs.find((v) => /en-(ZA|GB)/i.test(v.lang) && /female|samantha|serena|kate|moira/i.test(v.name)) || vs.find((v) => /^en/i.test(v.lang)) || null;
        u.rate = .92; u.pitch = 1;
        let fallback = 0;
        u.onstart = () => {
          pg.classList.add("is-speaking");
          // some voices don't report word boundaries; walk the words on a timer instead
          let i = 0; fallback = setInterval(() => { if (i < spans.length) hl(+spans[i++].dataset.o); }, 330);
        };
        u.onboundary = (e) => { if (e.name === "word") { clearInterval(fallback); hl(e.charIndex); } };
        u.onend = () => { clearInterval(fallback); stop(); };
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      });
      this.start = () => {};
      this.stop = stop;
    },
  };

  /* ===================== 5. BEFORE / AFTER ===================== */
  M.ba = {
    init(pg) {
      const year = $("[data-year]", pg);
      let x = .5, dragging = false;
      const set = (v) => {
        x = clamp(v, 0, 1); pg.style.setProperty("--x", `${x * 100}%`);
        year.textContent = Math.round(2027 - x * 8);
      };
      pg.addEventListener("pointerdown", (e) => { if (e.target.closest(".itag")) return; dragging = true; pg.setPointerCapture(e.pointerId); set(local(e, pg).x); });
      pg.addEventListener("pointermove", (e) => dragging && set(local(e, pg).x));
      pg.addEventListener("pointerup", () => (dragging = false));
      this.start = () => {
        // a short demo sweep so the reader sees what it does
        if (this.demoed) return; this.demoed = true;
        const t0 = performance.now();
        const a = (t) => { const k = clamp((t - t0) / 2200, 0, 1); set(.5 + Math.sin(k * Math.PI * 2) * .32 * (1 - k)); if (k < 1 && !dragging) requestAnimationFrame(a); };
        setTimeout(() => requestAnimationFrame(a), 900);
      };
      this.stop = () => {};
      set(.5);
    },
  };

  /* ===================== 6. RIPPLE (water) ===================== */
  M.ripple = {
    async init(pg) {
      const cv = $("canvas", pg), ctx = cv.getContext("2d"), cnt = $("[data-drops]", pg);
      const img = await loadImg("assets/img/asadam.jpg");
      let W = 0, H = 0, b1, b2, src, out, raf = 0, drops = 0, last = 0, idle = 0;
      function setup() {
        const S = 0.5; // simulate at half resolution, CSS scales it up
        W = Math.max(60, Math.round(cv.offsetWidth * S)); H = Math.max(60, Math.round(cv.offsetHeight * S));
        cv.width = W; cv.height = H;
        const off = document.createElement("canvas"); off.width = W; off.height = H;
        const o = off.getContext("2d");
        if (img) {
          const s = Math.max(W / img.width, H / img.height);
          o.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
        } else { o.fillStyle = "#1d3b40"; o.fillRect(0, 0, W, H); }
        src = o.getImageData(0, 0, W, H).data;
        out = ctx.createImageData(W, H);
        b1 = new Float32Array(W * H); b2 = new Float32Array(W * H);
      }
      const drop = (x, y, r = 3, s = 600) => {
        const cx = Math.round(x * W), cy = Math.round(y * H);
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          const xx = cx + i, yy = cy + j;
          if (xx > 0 && yy > 0 && xx < W - 1 && yy < H - 1 && i * i + j * j <= r * r) b1[yy * W + xx] += s;
        }
      };
      pg.addEventListener("pointerdown", (e) => {
        const l = local(e, pg); drop(l.x, l.y, 4, 900);
        drops++; cnt.textContent = drops.toLocaleString(); idle = 0;
      });
      let lastMove = 0;
      pg.addEventListener("pointermove", (e) => {
        const t = performance.now(); if (t - lastMove < 40) return; lastMove = t;
        const l = local(e, pg); drop(l.x, l.y, 2, 120);
      });
      const tick = (t) => {
        if (!W) setup();
        const d = out.data;
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          b2[i] = ((b1[i - 1] + b1[i + 1] + b1[i - W] + b1[i + W]) / 2 - b2[i]) * .965;
        }
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          const dx = b2[i - 1] - b2[i + 1], dy = b2[i - W] - b2[i + W];
          const sx = clamp(x + (dx >> 3), 0, W - 1), sy = clamp(y + (dy >> 3), 0, H - 1);
          const si = (sy * W + sx) * 4, o = i * 4, light = dx * .25;
          d[o] = src[si] + light; d[o + 1] = src[si + 1] + light; d[o + 2] = src[si + 2] + light; d[o + 3] = 255;
        }
        ctx.putImageData(out, 0, 0);
        const tmp = b1; b1 = b2; b2 = tmp;
        // the occasional raindrop when nobody is touching
        idle += 1; if (idle > 90 && Math.random() < .03) drop(Math.random(), Math.random() * .6 + .2, 2, 400);
        raf = requestAnimationFrame(tick);
      };
      this.start = () => { setup(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
      this.stop = () => cancelAnimationFrame(raf);
      addEventListener("resize", () => { W = 0; });
      if (this.pending) this.start();
    },
  };

  /* ===================== 7. TORCH (light) ===================== */
  M.torch = {
    async init(pg) {
      const cv = $("canvas", pg), ctx = cv.getContext("2d"), btn = $("[data-switch]", pg);
      const img = await loadImg("assets/img/nightmarket.jpg");
      let mx = .62, my = .55, tx = .62, ty = .55, on = 0, target = 0, raf = 0, t0 = 0;
      pg.addEventListener("pointermove", (e) => { const l = local(e, pg); tx = l.x; ty = l.y; });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        target = target ? 0 : 1;
        btn.querySelector("span").textContent = target ? "Switch it off" : "Switch on the light";
        t0 = performance.now();
      });
      const tick = (t) => {
        fitCanvas(cv);
        const W = cv.width, H = cv.height;
        mx += (tx - mx) * .14; my += (ty - my) * .14;
        // switching on flickers like a real fluorescent tube
        const k = clamp((t - t0) / 900, 0, 1);
        const flick = target && k < 1 ? (Math.random() < .5 ? 0 : 1) * k : target;
        on += ((target ? flick : 0) - on) * (target ? .5 : .08);
        ctx.globalCompositeOperation = "source-over";
        if (img) {
          const s = Math.max(W / img.width, H / img.height);
          ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
        }
        // darkness, with a warm hole where the light falls
        ctx.globalCompositeOperation = "source-over";
        const g = ctx.createRadialGradient(mx * W, my * H, 0, mx * W, my * H, W * .26);
        g.addColorStop(0, `rgba(0,0,0,${.0 * (1 - on)})`);
        g.addColorStop(.55, `rgba(5,4,3,${.55 * (1 - on)})`);
        g.addColorStop(1, `rgba(5,4,3,${.97 * (1 - on)})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // warm glow
        ctx.globalCompositeOperation = "soft-light";
        const g2 = ctx.createRadialGradient(mx * W, my * H, 0, mx * W, my * H, W * .2);
        g2.addColorStop(0, `rgba(255,200,120,${.5 * (1 - on)})`); g2.addColorStop(1, "rgba(255,200,120,0)");
        ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "source-over";
        raf = requestAnimationFrame(tick);
      };
      this.start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
      this.stop = () => cancelAnimationFrame(raf);
      if (this.pending) this.start();
    },
  };

  /* ===================== 8. CHALKBOARD ===================== */
  M.chalk = {
    init(pg) {
      const cv = $("canvas", pg), ctx = cv.getContext("2d");
      let ready = false, down = false, lx = 0, ly = 0, checks = 0;
      function paint() {
        fitCanvas(cv);
        const W = cv.width, H = cv.height;
        ctx.globalCompositeOperation = "source-over";
        const g = ctx.createRadialGradient(W * .45, H * .4, 0, W * .5, H * .5, W * .8);
        g.addColorStop(0, "#2f4a3b"); g.addColorStop(1, "#16251d");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // chalk smudges
        for (let i = 0; i < 70; i++) {
          ctx.fillStyle = `rgba(230,235,225,${Math.random() * .04})`;
          ctx.beginPath(); ctx.ellipse(Math.random() * W, Math.random() * H, Math.random() * W * .2, Math.random() * H * .05, Math.random() * 3, 0, 7); ctx.fill();
        }
        ctx.fillStyle = "rgba(240,240,232,.88)";
        ctx.font = `${W * .07}px "Instrument Serif", serif`;
        ctx.fillText("Today's lesson:", W * .08, H * .2);
        ctx.font = `italic ${W * .1}px "Instrument Serif", serif`;
        ctx.fillText("Ìmọ̀ ni agbára.", W * .08, H * .34);
        ctx.font = `${W * .038}px "JetBrains Mono", monospace`;
        ctx.fillText("(Knowledge is power.)", W * .08, H * .42);
        ctx.font = `${W * .06}px "Instrument Serif", serif`;
        ctx.fillText("16 LGAs × ___ schools = ?", W * .08, H * .6);
        ctx.fillText("a² + b² = c²", W * .55, H * .78);
        ctx.strokeStyle = "rgba(240,240,232,.7)"; ctx.lineWidth = W * .004;
        ctx.beginPath(); ctx.moveTo(W * .08, H * .66); ctx.lineTo(W * .5, H * .66); ctx.stroke();
        ctx.font = `${W * .03}px "JetBrains Mono", monospace`;
        ctx.fillStyle = "rgba(240,215,140,.85)";
        ctx.fillText("→ wipe the board to see the classroom", W * .08, H * .9);
        ready = true;
      }
      const erase = (x, y) => {
        ctx.globalCompositeOperation = "destination-out";
        const r = cv.width * .055;
        ctx.lineCap = "round"; ctx.lineWidth = r * 2;
        ctx.strokeStyle = "rgba(0,0,0,.9)";
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
        // dusty edge
        for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(x + (Math.random() - .5) * r * 2.6, y + (Math.random() - .5) * r * 2.6, r * .3, 0, 7); ctx.fill(); }
        lx = x; ly = y;
        if (++checks % 25 === 0) check();
      };
      function check() {
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, n = 0;
        for (let i = 3; i < d.length; i += 4 * 40) { n++; if (d[i] < 60) clear++; }
        if (clear / n > .5) {
          pg.classList.add("is-clear");
          cv.style.transition = "opacity 1.2s"; cv.style.opacity = 0;
        }
      }
      const pos = (e) => { const l = local(e, cv); return [l.x * cv.width, l.y * cv.height]; };
      cv.addEventListener("pointerdown", (e) => { down = true; cv.setPointerCapture(e.pointerId); [lx, ly] = pos(e); erase(lx, ly); });
      cv.addEventListener("pointermove", (e) => { if (down) erase(...pos(e)); });
      cv.addEventListener("pointerup", () => (down = false));
      cv.addEventListener("dblclick", () => { pg.classList.remove("is-clear"); cv.style.opacity = 1; paint(); });
      this.start = () => { if (!ready) (document.fonts?.ready || Promise.resolve()).then(paint); };
      this.stop = () => {};
    },
  };

  /* ===================== 9. DIAL: 2019 → 2027 ===================== */
  M.dial = {
    init(pg) {
      const svg = $("svg", pg), Y = $("[data-y]", pg), T = $("[data-t]", pg), X = $("[data-x]", pg), bg = $(".dial__bg", pg);
      const years = [
        ["2019", "Sworn in · 29 May", "The first term begins. Placeholder: the opening promises, in the Governor’s words."],
        ["2020", "Health", "Placeholder milestone: the year the clinics were put to the test."],
        ["2021", "Roads", "Placeholder milestone: rural roads that reconnect farms and markets."],
        ["2022", "Water", "Placeholder milestone: boreholes and treatment works across the LGAs."],
        ["2023", "A second term · 29 May", "Re-elected. Placeholder: what the people asked for next."],
        ["2024", "Learning", "Placeholder milestone: classrooms, teachers, the innovation hub."],
        ["2025", "Light", "Placeholder milestone: power, street lights, longer market hours."],
        ["2026", "Culture", "Placeholder milestone: heritage, the arts and the durbar."],
        ["2027", "Legacy", "The term ends. Placeholder: the state handed on."],
      ];
      const n = years.length, span = 300, start = -150; // degrees
      let s = `<circle r="150" fill="none" stroke="rgba(239,232,220,.18)" stroke-width="1"/>
               <circle r="182" fill="none" stroke="rgba(201,162,74,.25)" stroke-width="1" stroke-dasharray="2 6"/>`;
      for (let i = 0; i <= 120; i++) {
        const a = (start + (i / 120) * span - 90) * Math.PI / 180, r1 = 150, r2 = i % 15 ? 156 : 166;
        s += `<line x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * r2}" y2="${Math.sin(a) * r2}" stroke="rgba(239,232,220,${i % 15 ? .25 : .7})" stroke-width="${i % 15 ? .8 : 1.4}"/>`;
      }
      years.forEach(([y], i) => {
        const a = (start + (i / (n - 1)) * span - 90) * Math.PI / 180;
        s += `<text x="${Math.cos(a) * 192}" y="${Math.sin(a) * 192 + 4}" text-anchor="middle" font-family="JetBrains Mono" font-size="11" fill="rgba(239,232,220,.7)" data-yl="${i}">${y}</text>`;
      });
      s += `<path class="dial__arc" fill="none" stroke="#c9a24a" stroke-width="3" stroke-linecap="round"/>
            <g class="dial__knob"><circle r="14" fill="#f0d68c"/><circle r="5" fill="#15120f"/></g>`;
      svg.innerHTML = s;
      const knob = $(".dial__knob", svg), arc = $(".dial__arc", svg);
      let cur = -1;
      const arcPath = (deg) => {
        const a0 = (start - 90) * Math.PI / 180, a1 = (deg - 90) * Math.PI / 180, r = 150;
        const large = deg - start > 180 ? 1 : 0;
        return `M${Math.cos(a0) * r} ${Math.sin(a0) * r} A${r} ${r} 0 ${large} 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r}`;
      };
      const setDeg = (deg) => {
        deg = clamp(deg, start, start + span);
        const a = (deg - 90) * Math.PI / 180;
        knob.setAttribute("transform", `translate(${Math.cos(a) * 150} ${Math.sin(a) * 150})`);
        arc.setAttribute("d", arcPath(deg + .01));
        const i = Math.round(((deg - start) / span) * (n - 1));
        if (i !== cur) {
          cur = i; const [y, t, x] = years[i];
          Y.textContent = y; T.textContent = t; X.textContent = x;
          svg.querySelectorAll("[data-yl]").forEach((el) => el.setAttribute("fill", +el.dataset.yl === i ? "#f0d68c" : "rgba(239,232,220,.55)"));
          bg.style.opacity = .16 + (i / (n - 1)) * .34;
          bg.animate([{ transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 600, easing: "ease-out" });
        }
      };
      let drag = false;
      const fromEvent = (e) => {
        const r = svg.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        let deg = Math.atan2(dy, dx) * 180 / Math.PI + 90; if (deg > 180) deg -= 360;
        setDeg(deg);
      };
      svg.addEventListener("pointerdown", (e) => { drag = true; svg.setPointerCapture(e.pointerId); fromEvent(e); });
      svg.addEventListener("pointermove", (e) => drag && fromEvent(e));
      svg.addEventListener("pointerup", () => {
        drag = false;
        // snap to the nearest year
        setDeg(start + (cur / (n - 1)) * span);
      });
      setDeg(start);
      this.start = () => {}; this.stop = () => {};
    },
  };

  /* ===================== 10. LEAVE YOUR MARK ===================== */
  M.sign = {
    init(pg) {
      const cv = $("canvas", pg), ctx = cv.getContext("2d"), seal = $("[data-sealmark]", pg);
      $("[data-date]", pg).textContent = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
      let down = false, pts = [];
      const pos = (e) => { const l = local(e, cv); return { x: l.x * cv.width, y: l.y * cv.height, t: performance.now() }; };
      cv.addEventListener("pointerdown", (e) => { fitCanvas(cv); down = true; cv.setPointerCapture(e.pointerId); pts = [pos(e)]; });
      cv.addEventListener("pointermove", (e) => {
        if (!down) return;
        const p = pos(e), q = pts[pts.length - 1];
        const v = Math.hypot(p.x - q.x, p.y - q.y) / Math.max(1, p.t - q.t);
        const w = clamp(4.2 - v * 1.4, 1.2, 4.2) * dpr();
        ctx.strokeStyle = "#14203f"; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo(q.x, q.y, p.x, p.y); ctx.stroke();
        pts.push(p);
      });
      cv.addEventListener("pointerup", () => (down = false));
      $("[data-clear]", pg).addEventListener("click", () => { ctx.clearRect(0, 0, cv.width, cv.height); seal.classList.remove("is-on"); });
      $("[data-seal]", pg).addEventListener("click", () => { seal.classList.remove("is-on"); void seal.offsetWidth; seal.classList.add("is-on"); });
      this.start = () => { if (!cv.width || cv.width === 300) fitCanvas(cv); };
      this.stop = () => {};
    },
  };

  /* ---------- registry ---------- */
  const inst = new Map();
  window.BookInteractions = {
    update(visiblePages) {
      const vis = new Set(visiblePages);
      inst.forEach((m, pg) => { if (!vis.has(pg)) m.stop?.(); });
      visiblePages.forEach((pg) => {
        const key = pg?.dataset.int;
        if (!key || !M[key]) return;
        if (!inst.has(pg)) {
          const m = Object.create(M[key]);
          inst.set(pg, m);
          const r = m.init(pg);
          // async modules start themselves when ready
          if (r && r.then) { m.pending = true; r.then(() => {}); return; }
        }
        // wait for the flip to finish so canvases measure their real size
        setTimeout(() => inst.get(pg).start?.(), 350);
      });
    },
  };
})();
