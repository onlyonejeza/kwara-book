/* Ọ̀NÀ — interactive pages.
   Each module gets its page once (init) and is told when the page is on
   screen (start) or not (stop), so nothing runs off-screen. */
(() => {
  const $ = (s, r) => r.querySelector(s);
  const $$ = (s, r) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  const ease = (k) => 1 - Math.pow(1 - k, 3);
  // pointer position as a fraction of the element's box
  function local(e, el) {
    const r = el.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }
  function tween(ms, fn, done) {
    const t0 = performance.now();
    let raf;
    const step = (t) => { const k = clamp((t - t0) / ms, 0, 1); fn(k); if (k < 1) raf = requestAnimationFrame(step); else done?.(); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }
  const M = {};

  /* ============ 1. THROUGH HER EYES — hold the portrait, enter her view ============ */
  M.pov = {
    init(pg) {
      const btn = $(".pov__frame", pg), view = $(".pov__view", pg);
      let p = 0, holding = false, open = false, raf = 0, cancel = null, r = 0;
      // the view grows out of the photograph's own rectangle until it fills the page
      const clip = (k) => {
        if (k <= 0) { view.style.clipPath = "inset(50%)"; return; }
        const W = pg.offsetWidth, H = pg.offsetHeight, l = btn.offsetLeft, tp = btn.offsetTop, w = btn.offsetWidth, hh = btn.offsetHeight, f = 1 - k;
        view.style.clipPath = `inset(${tp * f}px ${(W - l - w) * f}px ${(H - tp - hh) * f}px ${l * f}px)`;
      };
      const openView = () => {
        open = true; pg.classList.add("is-open"); cancel?.();
        cancel = tween(1100, (k) => { r = ease(k); clip(r); });
        document.dispatchEvent(new CustomEvent("pov:open"));
      };
      const closeView = () => {
        open = false; pg.classList.remove("is-open");
        const from = r || 1; cancel?.();
        cancel = tween(700, (k) => { r = from * (1 - ease(k)); clip(r); });
      };
      const loop = () => {
        p = clamp(p + (holding ? .022 : -.05), 0, 1);
        btn.style.setProperty("--p", p.toFixed(3));
        if (holding && p >= 1 && !open) openView();
        if ((holding && p < 1) || (!holding && p > 0)) raf = requestAnimationFrame(loop); else raf = 0;
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
      const down = (e) => { e.preventDefault(); holding = true; kick(); };
      const up = () => { if (!holding) return; holding = false; if (open) closeView(); kick(); };
      btn.addEventListener("pointerdown", down);
      addEventListener("pointerup", up);
      btn.addEventListener("pointerleave", () => { if (!open) up(); });
      btn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
      btn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") up(); });
      this.start = () => {};
      this.stop = () => { holding = false; if (open) closeView(); p = 0; btn.style.setProperty("--p", 0); };
    },
  };

  /* ============ 2. HER WORDS — light up once you have seen through her eyes; read aloud ============ */
  M.words = {
    init(pg) {
      const q = $("[data-quote]", pg), btn = $("[data-listen]", pg);
      const text = q.textContent.trim();
      let offs = 0;
      q.innerHTML = text.split(/(\s+)/).map((w) => {
        const o = offs; offs += w.length;
        return /^\s+$/.test(w) ? w : `<span class="w is-dim" data-o="${o}">${w}</span>`;
      }).join("");
      const spans = $$(".w", q);
      let lit = false;
      const reveal = () => {
        if (lit) return; lit = true;
        spans.forEach((s, i) => setTimeout(() => s.classList.remove("is-dim"), 500 + i * 70));
      };
      document.addEventListener("pov:open", reveal);
      const hl = (ci) => { let on = null; spans.forEach((s) => { if (+s.dataset.o <= ci) on = s; }); spans.forEach((s) => s.classList.toggle("is-on", s === on)); };
      let timer = 0;
      const stop = () => { clearInterval(timer); if ("speechSynthesis" in window) speechSynthesis.cancel(); btn.classList.remove("is-on"); spans.forEach((s) => s.classList.remove("is-on")); };
      btn.addEventListener("click", () => {
        lit = true; spans.forEach((s) => s.classList.remove("is-dim"));
        if (btn.classList.contains("is-on")) return stop();
        btn.classList.add("is-on");
        if (!("speechSynthesis" in window)) { let i = 0; timer = setInterval(() => { if (i < spans.length) hl(+spans[i++].dataset.o); else stop(); }, 330); return; }
        const u = new SpeechSynthesisUtterance(text);
        const vs = speechSynthesis.getVoices();
        u.voice = vs.find((v) => /en-NG/i.test(v.lang)) || vs.find((v) => /en-(GB|ZA)/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
        u.rate = .9;
        u.onstart = () => { let i = 0; timer = setInterval(() => { if (i < spans.length) hl(+spans[i++].dataset.o); }, 340); };
        u.onboundary = (e) => { if (e.name === "word") { clearInterval(timer); hl(e.charIndex); } };
        u.onend = stop;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      });
      this.start = () => {};
      this.stop = stop;
    },
  };

  /* ============ 3. THEN AND NOW — drag between 2019 and 2026 ============ */
  M.ba = {
    init(pg) {
      const frame = $(".ba__frame", pg);
      let dragging = false;
      const set = (v) => frame.style.setProperty("--x", `${clamp(v, 0, 1) * 100}%`);
      frame.addEventListener("pointerdown", (e) => { dragging = true; frame.setPointerCapture(e.pointerId); set(local(e, frame).x); });
      frame.addEventListener("pointermove", (e) => dragging && set(local(e, frame).x));
      frame.addEventListener("pointerup", () => (dragging = false));
      this.start = () => {
        // one slow sweep so the reader sees what it does
        if (this.demoed) return; this.demoed = true;
        setTimeout(() => tween(2600, (k) => { if (!dragging) set(.5 + Math.sin(k * Math.PI * 2) * .3 * (1 - k)); }), 700);
      };
      this.stop = () => {};
      set(.5);
    },
  };

  /* ============ 4. EIGHT YEARS — drag along the line ============ */
  const YEARS = [
    { y: 2019, img: "aerial", h: "Sworn in", t: "29 May 2019. A new administration takes office in Ilorin, with a promise to every one of the sixteen local governments." },
    { y: 2020, img: "hospital", h: "Clinics first", t: "The primary health care programme begins: wards, water and power for rural health centres.†" },
    { y: 2021, img: "roadwork", h: "The road programme", t: "Contracts signed for roads in every senatorial district, built by local firms.†" },
    { y: 2022, img: "owu3", h: "Owu Falls opened up", t: "An access road and a visitor trail bring the falls within a day trip of Ilorin.†" },
    { y: 2023, img: "governor", h: "A second term", t: "29 May 2023. Sworn in for a second term of four years." },
    { y: 2024, img: "hub", h: "The innovation hub", t: "Young founders move into the Ilorin Innovation Hub: desks, power and a fast connection.†" },
    { y: 2025, img: "weaving-c", h: "The craft fund", t: "Potters and weavers get bulk materials, and new buyers in Lagos and Abuja.†" },
    { y: 2026, img: "stadium", h: "The stadium reborn", t: "The state stadium reopens to the public, rebuilt for athletes and fans.†" },
    { y: 2027, img: "sobi", h: "Handing over", t: "The term ends in May 2027. This book is the record of the way, for whoever walks it next." },
  ];
  M.timeline = {
    init(pg) {
      const line = $("[data-line]", pg), imgs = $$("[data-ti]", pg);
      const Y = $("[data-y]", pg), H = $("[data-h]", pg), T = $("[data-t]", pg), TT = $("[data-tt]", pg);
      const n = YEARS.length - 1;
      YEARS.forEach((d, i) => {
        const t = document.createElement("span");
        t.className = "timeline__tick"; t.style.left = `${(i / n) * 100}%`; t.textContent = d.y;
        line.appendChild(t);
      });
      const ticks = $$(".timeline__tick", line);
      YEARS.forEach((d) => { const i = new Image(); i.src = `assets/img/${d.img}.jpg`; });
      let cur = -1, front = 0, dragging = false;
      const show = (i) => {
        if (i === cur) return; cur = i;
        const d = YEARS[i];
        Y.textContent = d.y; H.textContent = d.h;
        T.innerHTML = d.t.replace("†", '<span class="dag">†</span>');
        if (TT) { TT.classList.remove("is-in"); void TT.offsetWidth; TT.classList.add("is-in"); }
        front = 1 - front;
        imgs[front].src = `assets/img/${d.img}.jpg`;
        imgs[front].style.objectPosition = d.img === "governor" ? "50% 22%" : "50% 55%";
        imgs[front].classList.add("is-on"); imgs[1 - front].classList.remove("is-on");
        ticks.forEach((t, k) => t.classList.toggle("is-on", k <= i));
      };
      const setT = (f) => line.style.setProperty("--t", `${clamp(f, 0, 1) * 100}%`);
      const at = (e) => clamp(local(e, line).x, 0, 1);
      line.addEventListener("pointerdown", (e) => { dragging = true; line.classList.add("is-drag"); line.setPointerCapture(e.pointerId); const f = at(e); setT(f); show(Math.round(f * n)); });
      line.addEventListener("pointermove", (e) => { if (!dragging) return; const f = at(e); setT(f); show(Math.round(f * n)); });
      line.addEventListener("pointerup", () => { dragging = false; line.classList.remove("is-drag"); setT(cur / n); });
      show(0); setT(0);
      this.start = () => {};
      this.stop = () => {};
    },
  };

  /* ============ 5. LEAVE YOUR MARK — gold ink, wax seal ============ */
  M.sign = {
    init(pg) {
      const cv = $("canvas", pg), ctx = cv.getContext("2d"), seal = $("[data-sealmark]", pg);
      $("[data-date]", pg).textContent = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
      const fit = () => {
        const w = Math.round(cv.offsetWidth * dpr()), h = Math.round(cv.offsetHeight * dpr());
        if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; }
      };
      let down = false, last = null;
      const pos = (e) => { const l = local(e, cv); return { x: l.x * cv.width, y: l.y * cv.height, t: performance.now() }; };
      cv.addEventListener("pointerdown", (e) => { fit(); down = true; cv.parentElement.classList.add("is-signed"); cv.setPointerCapture(e.pointerId); last = pos(e); });
      cv.addEventListener("pointermove", (e) => {
        if (!down) return;
        const p = pos(e);
        const v = Math.hypot(p.x - last.x, p.y - last.y) / Math.max(1, p.t - last.t);
        const g = ctx.createLinearGradient(0, 0, cv.width, 0);
        g.addColorStop(0, "#c9a86a"); g.addColorStop(.5, "#ecd9a8"); g.addColorStop(1, "#b38f55");
        ctx.strokeStyle = g; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.lineWidth = clamp(3.4 - v * 1.2, 1, 3.4) * dpr();
        ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        last = p;
      });
      cv.addEventListener("pointerup", () => (down = false));
      $("[data-clear]", pg).addEventListener("click", () => { ctx.clearRect(0, 0, cv.width, cv.height); seal.classList.remove("is-on"); cv.parentElement.classList.remove("is-signed"); });
      $("[data-stamp]", pg).addEventListener("click", () => { seal.classList.remove("is-on"); void seal.offsetWidth; seal.classList.add("is-on"); });
      this.start = fit;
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
        if (!inst.has(pg)) { const m = Object.create(M[key]); inst.set(pg, m); m.init(pg); }
        // wait for the flip to settle so elements measure their real size
        setTimeout(() => inst.get(pg).start?.(), 400);
      });
    },
  };
})();
