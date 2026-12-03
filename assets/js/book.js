/* Ọ̀NÀ — page-flip engine, cinematic loader and HUD. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Generated artwork: endpaper and back cover ---------- */
  function concentric(cx, cy, rings, gap, stroke, color) {
    let s = "";
    for (let i = rings; i > 0; i--) s += `<circle cx="${cx}" cy="${cy}" r="${i * gap}" fill="none" stroke="${color}" stroke-width="${stroke}"/>`;
    // a four-pointed star seal at the centre, like a pressed coin
    const r = gap * .9;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke * .25}"/>`;
    s += `<path d="M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z" fill="none" stroke="${color}" stroke-width="${stroke * .25}"/>`;
    s += `<path d="M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}" stroke="${color}" stroke-width="${stroke * .2}"/>`;
    return s;
  }
  function endpaperSVG() {
    const c = "#c8794a";
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      ${concentric(78, 22, 5, 5.2, 2.6, c)}
      ${concentric(18, 62, 3, 4.2, 2.1, c)}
      ${concentric(80, 92, 7, 6.4, 3.2, c)}
      ${concentric(14, 4, 2, 3.6, 1.8, c)}
      <path d="M42 33 54 45 42 57 30 45Z" fill="none" stroke="#f0d68c" stroke-width=".25"/>
    </svg>`;
  }
  function backSVG() {
    return `<svg viewBox="0 0 100 100">${concentric(50, 50, 9, 5.4, 2.4, "#c9a24a")}</svg>`;
  }
  const markSVG = (id) => `<svg class="mark" viewBox="0 0 290 180" aria-hidden="true"><defs><mask id="${id}"><rect width="290" height="180" fill="#fff"/><circle cx="197" cy="90" r="92" fill="none" stroke="#000" stroke-width="11"/></mask></defs><g class="mark__disc" mask="url(#${id})"><circle cx="90" cy="90" r="88"/></g><circle class="mark__ring" cx="197" cy="90" r="80" fill="none" stroke-width="13"/></svg>`;

  /* ---------- Build leaves from the flat page list ---------- */
  const pages = $$("#pages > .page");
  const book = $("#book");
  const wrap = $("#wrap");
  const leaves = [];
  for (let i = 0; i < pages.length; i += 2) {
    const leaf = document.createElement("div");
    leaf.className = "leaf";
    const front = document.createElement("div");
    const back = document.createElement("div");
    front.className = "face face--front";
    back.className = "face face--back";
    [[front, pages[i]], [back, pages[i + 1]]].forEach(([face, pg]) => {
      if (!pg) return;
      pg.classList.add("pg");
      if (pg.classList.contains("is-cover")) face.classList.add("is-cover");
      if (pg.dataset.endpaper !== undefined) pg.innerHTML = endpaperSVG();
      if (pg.dataset.rings !== undefined) pg.insertAdjacentHTML("afterbegin", `<svg class="rings" viewBox="0 0 100 100">${concentric(50, 50, 12, 4.6, .35, "#f3d9b0")}</svg>`);
      if (pg.dataset.backcover !== undefined) {
        pg.insertAdjacentHTML("afterbegin", backSVG());
        const bc = $("[data-barcode]", pg);
        bc.innerHTML = Array.from({ length: 38 }, (_, k) => `<i style="width:${[1, 2, 1, 3, 1, 1, 2][k % 7] * .22}cqw"></i>`).join("");
      }
      face.appendChild(pg);
    });
    if (pages[i].dataset.diecut !== undefined) leaf.classList.add("diecut");
    leaf.append(front, back);
    leaf.style.zIndex = pages.length - i;
    book.appendChild(leaf);
    leaves.push({ el: leaf, front, back });
  }
  $("#pages").remove();
  const N = leaves.length; // 15

  /* ---------- Sizing ---------- */
  function size() {
    const vw = innerWidth, vh = innerHeight;
    const pw = Math.floor(Math.max(140, Math.min((vw - 120) / 2, vh - 190, 900)));
    html.style.setProperty("--pw", pw + "px");
  }
  size();
  addEventListener("resize", size);

  /* ---------- State ---------- */
  let cur = 0;         // number of turned leaves (0 = closed on the cover, N = closed on back)
  let busy = false;
  const spreadLabel = (c) => {
    if (c === 0) return "<b>Cover</b> / 30";
    if (c === N) return "<b>Back cover</b> / 30";
    const l = String(c * 2).padStart(2, "0"), r = String(c * 2 + 1).padStart(2, "0");
    return `<b>${l}–${r}</b> / 30`;
  };
  const visibleFaces = (c) => [c > 0 ? leaves[c - 1].back : null, c < N ? leaves[c].front : null].filter(Boolean);

  function render(instant) {
    leaves.forEach((lf, i) => {
      const turned = i < cur;
      lf.el.classList.toggle("is-turned", turned);
    });
    // face liveness: only the open spread takes pointer input
    leaves.forEach((lf) => { lf.front.classList.remove("is-live"); lf.back.classList.remove("is-live"); });
    const vis = visibleFaces(cur);
    vis.forEach((f) => f.classList.add("is-live"));
    // closed states slide the book so the single page sits centred
    wrap.classList.toggle("is-closed-front", cur === 0);
    wrap.classList.toggle("is-closed-back", cur === N);
    html.classList.toggle("at-cover", cur === 0);
    // page-edge thickness
    const unit = Math.max(1, parseFloat(getComputedStyle(html).getPropertyValue("--pw")) * .0045);
    $(".edge--right").style.setProperty("--stack", cur < N ? `${(N - cur - 1) * unit}px` : "0px");
    $(".edge--left").style.setProperty("--stack", cur > 0 ? `${(cur - 1) * unit}px` : "0px");
    $(".curl--prev").style.display = cur === 0 ? "none" : "";
    $(".curl--next").style.display = cur === N ? "none" : "";
    $(".curl--prev").style.left = cur === N ? "49%" : "-1%";
    $("#count").innerHTML = spreadLabel(cur);
    const ch = vis.map((f) => f.firstElementChild?.dataset.chapter).filter(Boolean);
    $("#chapter").textContent = ch[ch.length - 1] || "";
    $("#prev").disabled = cur === 0;
    $("#next").disabled = cur === N;
    $$("#scrub button").forEach((b, i) => b.classList.toggle("is-on", i === cur));
    if (location.hash !== `#${cur}`) history.replaceState(null, "", cur ? `#${cur}` : location.pathname);
    // wake interactive pages in view, sleep the rest
    window.BookInteractions?.update(vis.map((f) => f.firstElementChild));
  }

  function go(target) {
    target = Math.max(0, Math.min(N, target));
    if (target === cur || busy) return;
    const dir = target > cur ? 1 : -1;
    const steps = Math.abs(target - cur);
    busy = true;
    let k = 0;
    const stepOnce = () => {
      const idx = dir > 0 ? cur : cur - 1;
      const lf = leaves[idx].el;
      lf.style.zIndex = 500 + k;
      lf.classList.add("is-moving");
      cur += dir;
      render();
      const gap = steps > 1 ? 140 : 0;
      setTimeout(() => {
        k++;
        if (k < steps) stepOnce();
      }, gap);
      setTimeout(() => {
        lf.classList.remove("is-moving");
        // settle z-order: turned leaves stack left with the latest on top
        leaves.forEach((l, i) => { l.el.style.zIndex = i < cur ? i + 1 : N * 2 - i; });
        if (k >= steps) busy = false;
      }, 1150 + (steps > 1 ? 0 : 0));
    };
    stepOnce();
  }
  window.Book = { go, get cur() { return cur; } };

  /* ---------- Controls ---------- */
  $("#prev").addEventListener("click", () => go(cur - 1));
  $("#next").addEventListener("click", () => go(cur + 1));
  $(".curl--next").addEventListener("click", () => go(cur + 1));
  $(".curl--prev").addEventListener("click", () => go(cur - 1));
  // clicking the closed cover opens it
  leaves[0].front.addEventListener("click", () => { if (cur === 0) go(1); });
  leaves[N - 1].back.addEventListener("click", () => { if (cur === N) go(N - 1); });
  addEventListener("keydown", (e) => {
    if (!html.classList.contains("is-ready")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") go(cur + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") go(cur - 1);
    if (e.key === "Home") go(0);
    if (e.key === "End") go(N);
  });
  // swipe, but never when the gesture starts on an interactive page
  let sx = null, sy = 0;
  book.addEventListener("touchstart", (e) => {
    if (e.target.closest("[data-int]")) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  book.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });
  $("#fs").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  });
  // scrubber: one tick per spread, gold dot on spreads with an interactive page
  const scrub = $("#scrub");
  for (let i = 0; i <= N; i++) {
    const b = document.createElement("button");
    b.innerHTML = "<i></i>";
    b.setAttribute("aria-label", i === 0 ? "Cover" : i === N ? "Back cover" : `Pages ${i * 2}–${i * 2 + 1}`);
    const faces = visibleFaces(i).map((f) => f.firstElementChild);
    if (faces.some((p) => p?.dataset.int)) b.classList.add("is-int");
    b.addEventListener("click", () => go(i));
    scrub.appendChild(b);
  }

  // credits overlay
  const credits = $("#credits");
  $("#credits-btn").addEventListener("click", async () => {
    credits.hidden = false;
    if ($("#credits-list").children.length) return;
    try {
      const list = await (await fetch("assets/img/credits.json")).json();
      $("#credits-list").innerHTML = list.map((c) => `<li>${c.title} — ${c.artist}, ${c.license}. <a href="${c.page}" target="_blank" rel="noopener">Source</a></li>`).join("");
    } catch { $("#credits-list").innerHTML = "<li>Credits unavailable offline.</li>"; }
  });
  $("#credits-close").addEventListener("click", () => (credits.hidden = true));
  credits.addEventListener("click", (e) => { if (e.target === credits) credits.hidden = true; });
  const startAt = Math.max(0, Math.min(N, parseInt(location.hash.slice(1), 10) || 0));

  /* ---------- Cinematic loader ---------- */
  const loader = $(".loader");
  const count = $("[data-count]");

  function enterBook() {
    html.classList.add("is-ready");
    if (startAt) {
      cur = startAt;
      leaves.forEach((l, i) => { l.el.style.zIndex = i < cur ? i + 1 : N * 2 - i; });
    }
    render();
  }

  function runLoader() {
    const { gsap } = window;
    if (!gsap || reduced) {
      loader.remove();
      html.classList.remove("is-loading");
      html.classList.add("is-entered");
      enterBook();
      return;
    }
    const st = { n: 0 };
    const upd = () => (count.textContent = String(Math.round(st.n)).padStart(3, "0"));
    const ring = $(".loader .mark__ring"), gap = $(".loader .mark__gap");
    // line the corona and the diamond-ring flash up with the disc of the logo
    const mw = $(".loader__mark").offsetWidth;
    gsap.set(".loader__corona", { x: -mw * .19, width: mw * .92, height: mw * .92 });
    gsap.set(".loader__diamond", { x: -mw * .40, y: -mw * .21 });
    gsap.set(".loader__flare", { x: -mw * .19 });
    gsap.set(wrap, { opacity: 0, scale: .72, rotateX: 28, y: 60, transformPerspective: 1600 });

    const loaded = new Promise((res) => (document.readyState === "complete" ? res() : addEventListener("load", res, { once: true })));
    const capped = Promise.race([loaded, new Promise((r) => setTimeout(r, 6000))]);

    const tl = gsap.timeline({ paused: true });
    tl.from(".loader__mark", { opacity: 0, scale: .85, duration: 1.4, ease: "expo.out" })
      .from(".loader__credit span", { yPercent: 120, duration: .9, ease: "expo.out", stagger: .08 }, "<.2")
      .from(".loader__count", { opacity: 0, duration: .8 }, "<")
      .to(st, { n: 64, duration: 2.6, ease: "power2.out", onUpdate: upd }, "<")
      // the ring slides slowly across the disc: a total eclipse
      .to([ring, gap], { x: -107, duration: 2.3, ease: "power2.inOut" }, "<.2")
      .to(".loader__mark", { color: "#050403", duration: .9, ease: "power2.in" }, "-=.9")
      // totality: the diamond-ring flash on the limb, then the corona blooms
      .to(".loader__diamond", { opacity: 1, scale: 1.6, duration: .35, ease: "expo.out" }, "-=.15")
      .to(".loader__corona", { opacity: 1, scale: 1, duration: 1.1, ease: "expo.out" }, "<.1")
      .to(".loader__flare", { opacity: 1, scaleX: 1.25, duration: .35, ease: "power2.out" }, "<")
      .to(".loader__diamond", { opacity: 0, scale: .4, duration: .8, ease: "power2.in" }, ">-.1")
      .to(".loader__flare", { opacity: 0, duration: 1.1, ease: "power2.in" }, "<")
      .to(".loader__corona", { rotate: 25, duration: 1.6, ease: "none" }, "<-.6")
      .to(".loader__corona", { scale: 1.9, opacity: 0, duration: 1.1, ease: "power2.in" }, "-=.7")
      .to(".loader__mark", { scale: .4, opacity: 0, duration: .9, ease: "expo.in" }, "<")
      .to(st, { n: 100, duration: 1.2, ease: "none", onUpdate: upd }, "<-.4")
      // title card
      .to(".loader__word span", { opacity: 1, filter: "blur(0px)", y: 0, scale: 1, duration: 1.4, ease: "expo.out", stagger: .14 }, "-=.3")
      .to(".loader__sub", { opacity: 1, duration: 1 }, "-=.9")
      .to({}, { duration: .8 })
      .to(".loader__word span", { opacity: 0, filter: "blur(14px)", y: "-12%", duration: .8, ease: "expo.in", stagger: .06 })
      .to(".loader__sub, .loader__credit, .loader__count", { opacity: 0, duration: .5 }, "<")
      // letterbox opens; the book rises out of the dark
      .to(".loader__bar--top", { yPercent: -100, duration: 1.6, ease: "expo.inOut" }, "-=.1")
      .to(".loader__bar--bot", { yPercent: 100, duration: 1.6, ease: "expo.inOut" }, "<")
      .to(wrap, { opacity: 1, scale: 1, rotateX: 0, y: 0, duration: 2.2, ease: "expo.out", clearProps: "transform,opacity" }, "<.35")
      .add(() => { html.classList.remove("is-loading"); enterBook(); }, "<.6")
      .add(() => { html.classList.add("is-entered"); });

    // play the intro; hold before the title card if assets are still loading
    tl.addPause(4.2, () => capped.then(() => tl.resume()));
    tl.play();
  }

  if (document.fonts?.ready) document.fonts.ready.then(runLoader); else runLoader();
})();
