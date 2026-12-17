(() => {
  "use strict";

  const IS_PREVIEW = /[?&]preview=1\b/.test(location.search);
  if (IS_PREVIEW) document.body.classList.add("is-preview");

  const DEV_META = {
    eeg:   { name: "EEG",   color: "#5aa2ff", cls: "eeg",   batchShare: 29 },
    meg:   { name: "MEG",   color: "#2fd3bb", cls: "meg",   batchShare: 15 },
    ieeg:  { name: "iEEG",  color: "#a283f2", cls: "ieeg",  batchShare: 30 },
    fmri:  { name: "fMRI",  color: "#f472b6", cls: "fmri",  batchShare: 17 },
    fnirs: { name: "fNIRS", color: "#fb9a50", cls: "fnirs", batchShare: 9  },
  };
  const DEV_ORDER = ["eeg", "meg", "ieeg", "fmri", "fnirs"];

  /* Exact Top-8 Leaderboards from Figure 3a of Universal Brain Model (Banville et al., 2026) */
  const LEADERBOARDS = {
    eeg: [
      ["Universal Brain Model", 46.9, true],
      ["NeuroRVQ", 44.2],
      ["REVE", 42.0],
      ["LaBraM", 40.5],
      ["DIVER-1", 40.4],
      ["ST-EEGFormer", 40.0],
      ["CBraMod", 39.8],
      ["SimpleConv (task-specific)", 37.8],
    ],
    meg: [
      ["Universal Brain Model", 38.5, true],
      ["REVE", 36.7],
      ["Brain-OF", 30.6],
      ["BBL", 30.2],
      ["CTNet (task-specific)", 28.1],
      ["EEGConformer", 27.7],
      ["Handcrafted features", 25.8],
      ["ShallowNet", 25.6],
    ],
    ieeg: [
      ["Universal Brain Model", 43.5, true],
      ["PopT", 32.3],
      ["DIVER-1", 30.0],
      ["BrainBERT", 29.6],
      ["EEGConformer (task-specific)", 25.0],
      ["BaRISTA", 24.9],
      ["ATCNet", 24.6],
      ["CTNet", 23.7],
    ],
    fmri: [
      ["Universal Brain Model", 52.9, true],
      ["CortexMAE-F", 50.5],
      ["CortexMAE-P", 49.0],
      ["CortexMAE-V", 49.0],
      ["CortexMAE-ReadyNeuro", 46.1],
      ["MS-SiT (task-specific)", 45.2],
      ["FmriMlp", 44.6],
      ["BrainHarmonix-F", 44.5],
    ],
    fnirs: [
      ["Universal Brain Model", 36.1, true],
      ["GeoNIRS", 30.3],
      ["MtReNIRS", 30.2],
      ["Jung-MAE", 26.8],
      ["fNIRS-T (task-specific)", 25.6],
      ["fNIRS-CNN1D", 25.5],
      ["Handcrafted features", 25.1],
      ["EEGNet", 23.9],
    ],
  };

  /* Exact Ablation paired deltas from Figure 4c–e (Base model, full finetuning) */
  const ABLATIONS = {
    pretrain: [
      ["EEG",   9.0,  true,  "#5aa2ff"],
      ["MEG",   14.3, true,  "#2fd3bb"],
      ["iEEG",  8.9,  true,  "#a283f2"],
      ["fMRI",  8.7,  true,  "#f472b6"],
      ["fNIRS", 11.2, true,  "#fb9a50"],
    ],
    stim: [
      ["EEG",   0.7,  false, "#5aa2ff"],
      ["MEG",   2.4,  true,  "#2fd3bb"],
      ["iEEG",  0.3,  false, "#a283f2"],
      ["fMRI",  1.9,  true,  "#f472b6"],
      ["fNIRS", 2.6,  false, "#fb9a50"],
    ],
    multi: [
      ["EEG",   0.5,  false, "#5aa2ff"],
      ["MEG",   2.9,  true,  "#2fd3bb"],
      ["iEEG",  1.4,  true,  "#a283f2"],
      ["fMRI",  -0.3, false, "#f472b6"],
      ["fNIRS", 0.7,  false, "#fb9a50"],
    ],
  };

  /* Verified Brain Perception Decoder Scenes (Figure 4 & Figure S7) */
  const BPD_SCENES = {
    friends39: {
      origSrc: "assets/video/friends_00039_orig.mp4",
      decSrc:  "assets/video/friends_00039_decoded.mp4",
      origPoster: "assets/video/friends_00039_orig.jpg",
      decPoster:  "assets/video/friends_00039_decoded.jpg",
      origHtml: `<strong>True (Friends S2E19a · In-Distribution):</strong> “…<span class="hl-a">It’s my visa, Bill.</span> Envelope one of two. <span class="hl-b">That can’t be good.</span> Open it. <span class="hl-c">Oh, my God. Whoa, look at this. How did I spend so much money?</span> <span class="hl-d">Joey, that’s just the minimum amount due.</span>”`,
      decHtml:  `<strong>Decoded from fMRI:</strong> “…<span class="hl-a">Here it is. The electric bill. $127.50.</span> You go first. <span class="hl-c">Oh, wow.</span> <span class="hl-b">That can’t be right.</span> <span class="hl-d">Yeah, well, that’s because you’re only paying for half of December.</span>”`,
      concepts: ["A bill arrives", "Disbelief at the bill", "Exclamation of shock", "Amount owed", "Covers only part of total", "Two men reading paper"],
    },
    lights: {
      origSrc: "assets/video/friends_lights_orig.mp4",
      decSrc:  "assets/video/friends_lights_decoded.mp4",
      origPoster: "assets/video/friends_lights_orig.jpg",
      decPoster:  "assets/video/friends_lights_decoded.jpg",
      origHtml: `<strong>True (Friends S6E15c · Turning Out the Light · ID):</strong> “<span class="hl-a">Do you have any moves?</span> <span class="hl-b">I have some moves.</span> <span class="hl-c">I have no moves.</span> Okay. What you doing there? … <span class="hl-d">What if I turn out the light?</span> Okay. Oh, yeah.”`,
      decHtml:  `<strong>Decoded from fMRI (watch room go dark at ~20 s!):</strong> “<span class="hl-a">Why don’t you show me some of your party tricks?</span> <span class="hl-c">Well, I don’t really have any party tricks.</span> <span class="hl-b">Kind of.</span> Wait a minute. There you go again. … <span class="hl-d">I’m going to turn off the lights.</span> Here,”`,
      concepts: ["Asking about moves / tricks", "Claiming to have some", "Admitting having none", "Remarking on action", "Turning out the light (room darkens!)"],
    },
    wolf37: {
      origSrc: "assets/video/wolf_00037_orig.mp4",
      decSrc:  "assets/video/wolf_00037_decoded.mp4",
      origPoster: "assets/video/wolf_00037_orig.jpg",
      decPoster:  "assets/video/wolf_00037_decoded.jpg",
      origHtml: `<strong>True (The Wolf of Wall Street · HELD-OUT FILM):</strong> “…Jordan, what do you get on a blue chip stock? <span class="hl-a">I make 1%. Pink sheets, it’s 50%.</span> <span class="hl-b">50% commission.</span> So, <span class="hl-c">if I sell a stock at $10,000, my commission is $5,000?</span>”`,
      decHtml:  `<strong>Decoded from fMRI (never saw this movie!):</strong> “…Mister Harrison’s <span class="hl-a">salary is 1.5 times that. And yours is 0.5.</span> <span class="hl-b">Huh. Incredible.</span> We all <span class="hl-d">get paid by the same formula.</span> <span class="hl-c">For every dollar you make, I make 1,000.</span>”`,
      concepts: ["Pay rate stated as ratio", "Surprise at pay figure", "Pay formula", "Earnings per dollar brought in", "Two men talking indoors"],
    },
    friends55: {
      origSrc: "assets/video/friends_00055_orig.mp4",
      decSrc:  "assets/video/friends_00055_decoded.mp4",
      origPoster: "assets/video/friends_00055_orig.jpg",
      decPoster:  "assets/video/friends_00055_decoded.jpg",
      origHtml: `<strong>True (Friends S3E12b · Top Curated Video · ID):</strong> Continuous 29.8-second scene from Courtois NeuroMod held-out test run — watch shot framing, character count, motion, and soundtrack dynamics.`,
      decHtml:  `<strong>Decoded from fMRI:</strong> Generated solely from 20 TRs of whole-cortex BOLD activity (360 Glasser parcels) conditioned through LTX-Video &amp; AudioLDM — preserving scene layout, faces, motion &amp; room audio.`,
      concepts: ["Shot framing", "Number of people on screen", "Conversational tone", "Scene continuity (29.8 s)", "Indoor setting"],
    },
  };

  /* ========================================================================
     1. SLIDE ENGINE, KEYBOARD, TOUCH, HASH, TIMER, NOTES, GRID & PRESENTER
     ======================================================================== */
  const slides = [...document.querySelectorAll(".slide")];
  const total = slides.length;
  const mainCount = slides.filter((s) => s.dataset.backup !== "true").length;
  let current = 0;

  const progressFill = document.getElementById("progress-fill");
  const counterEl = document.getElementById("slide-counter");
  const notesDrawer = document.getElementById("notes-drawer");
  const notesTitle = document.getElementById("notes-title");
  const notesBody = document.getElementById("notes-body");
  const btnNotes = document.getElementById("btn-notes");
  const btnPresenter = document.getElementById("btn-presenter");
  const overviewModal = document.getElementById("overview-modal");
  const overviewGrid = document.getElementById("overview-grid");
  const btnGrid = document.getElementById("btn-grid");

  // Slide metadata table for Presenter Console
  const slidesMeta = slides.map((sl, idx) => {
    const isBackup = sl.dataset.backup === "true";
    const backupNum = isBackup ? idx - mainCount + 1 : 0;
    return {
      idx,
      label: isBackup ? `A${backupNum}` : String(idx + 1).padStart(2, "0"),
      title: sl.dataset.title || `Slide ${idx + 1}`,
      act: sl.dataset.act || "",
      isBackup,
    };
  });

  // Build Overview Grid
  slides.forEach((sl, idx) => {
    const meta = slidesMeta[idx];
    const card = document.createElement("button");
    card.className = "ov-card" + (meta.isBackup ? " is-backup" : "");
    card.innerHTML = `
      <div class="ov-num">${meta.isBackup ? `BACKUP ${meta.label}` : `SLIDE ${meta.label}`}</div>
      <div class="ov-title">${meta.title}</div>
      <div class="ov-act">${meta.act}</div>
    `;
    card.addEventListener("click", () => {
      goTo(idx);
      toggleGrid(false);
    });
    overviewGrid.appendChild(card);
  });

  // Dual-screen presenter sync (postMessage works over file://; BroadcastChannel as bonus)
  let presenterWin = null;
  let bc = null;
  try {
    if (typeof BroadcastChannel !== "undefined" && !IS_PREVIEW) {
      bc = new BroadcastChannel("ubm_deck_sync_v2");
      bc.onmessage = (ev) => handleRemoteMsg(ev.data);
    }
  } catch (_) {}

  let timerStart = Date.now();

  function buildStatePayload() {
    const sl = slides[current];
    const meta = slidesMeta[current];
    const nextSl = slides[current + 1] || null;
    const nextMeta = slidesMeta[current + 1] || null;
    return {
      type: "state",
      index: current,
      total,
      mainCount,
      label: meta.label,
      isBackup: meta.isBackup,
      title: meta.title,
      act: meta.act,
      notes: sl.dataset.notes || "",
      nextIndex: nextSl ? current + 1 : null,
      nextLabel: nextMeta ? nextMeta.label : null,
      nextTitle: nextMeta ? nextMeta.title : "End of Deck",
      nextAct: nextMeta ? nextMeta.act : "",
      nextNotes: nextSl ? (nextSl.dataset.notes || "") : "",
      timerStart,
      slidesMeta,
    };
  }

  function broadcastState() {
    if (IS_PREVIEW) return;
    const payload = buildStatePayload();
    if (presenterWin && !presenterWin.closed) {
      try { presenterWin.postMessage(payload, "*"); } catch (_) {}
    }
    if (bc) {
      try { bc.postMessage(payload); } catch (_) {}
    }
  }

  function openPresenterWindow() {
    if (IS_PREVIEW) return;
    if (presenterWin && !presenterWin.closed) {
      presenterWin.focus();
      broadcastState();
      return;
    }
    presenterWin = window.open(
      "presenter.html",
      "ubm_presenter_console",
      "width=1200,height=760,menubar=no,toolbar=no,location=no,status=no"
    );
    if (presenterWin) {
      btnPresenter?.classList.add("is-on");
      setTimeout(broadcastState, 250);
      setTimeout(broadcastState, 900);
    }
  }

  function handleRemoteMsg(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "previewGoto" && IS_PREVIEW && typeof msg.index === "number") {
      goTo(msg.index);
      return;
    }
    if (IS_PREVIEW) return;
    if (msg.type === "hello") {
      broadcastState();
    } else if (msg.type === "nav" && typeof msg.index === "number") {
      goTo(msg.index);
    } else if (msg.type === "delta" && typeof msg.delta === "number") {
      goTo(current + msg.delta);
    } else if (msg.type === "resetTimer") {
      resetTimer();
    }
  }

  window.addEventListener("message", (ev) => {
    if (ev.source && ev.data && ev.data.type === "hello" && !IS_PREVIEW) {
      presenterWin = ev.source;
      btnPresenter?.classList.add("is-on");
    }
    handleRemoteMsg(ev.data);
  });

  // Slide lifecycle hook placeholders (populated below)
  let startTypingReplay = () => {};
  let stopSeizureSweep = () => {};
  let pauseBpdVideos = () => {};

  function updateUI() {
    slides.forEach((sl, i) => {
      sl.classList.toggle("is-active", i === current);
      sl.classList.toggle("is-prev", i < current);
      sl.setAttribute("aria-hidden", i === current ? "false" : "true");
    });

    const meta = slidesMeta[current];
    const pct = meta.isBackup ? 100 : ((current + 1) / mainCount) * 100;
    progressFill.style.width = `${Math.min(100, pct)}%`;
    counterEl.textContent = meta.isBackup
      ? `Backup ${meta.label} (${current + 1}/${total})`
      : `${current + 1} / ${mainCount}`;

    // Update inline speaker notes
    const sl = slides[current];
    const tag = meta.isBackup ? `Backup ${meta.label}` : `Slide ${current + 1}`;
    notesTitle.textContent = `Speaker Notes · ${tag} (${meta.title})`;
    notesBody.textContent = sl.dataset.notes || "";

    // Update overview selection
    [...overviewGrid.children].forEach((c, i) => c.classList.toggle("is-current", i === current));

    // Hash sync (skip in preview iframe to keep parent history clean)
    if (!IS_PREVIEW) {
      try { history.replaceState(null, "", `#${current + 1}`); } catch (_) {}
    }

    // Slide-specific lifecycle hooks (exact 0-based v2 indices!)
    // 1 = Slide 2 (Hero Constellation), 2 = Slide 3 (5 WebGL Devices)
    if (current === 1 || current === 2) {
      setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
    }
    // 16 = Slide 17 (Keystroke Typing Replay + NOD Retrieval)
    if (current === 16 && !IS_PREVIEW) {
      startTypingReplay();
    }
    // 17 = Slide 18 (Clinical Epilepsy + Seizure Sweep)
    if (current !== 17) {
      stopSeizureSweep();
    }
    // 21 = Slide 22 (Act III BPD Divider + Ribbon Video)
    const ribbonVid = document.getElementById("bpd-ribbon-vid");
    if (ribbonVid) {
      if (current === 21 && !IS_PREVIEW) ribbonVid.play().catch(() => {});
      else ribbonVid.pause();
    }
    // 24 = Slide 25 (BPD Live 4-Scene Player)
    if (current !== 24) {
      pauseBpdVideos();
    }

    broadcastState();
  }

  function goTo(idx) {
    const clamped = Math.max(0, Math.min(total - 1, idx));
    if (clamped === current && slides[current].classList.contains("is-active")) return;
    current = clamped;
    updateUI();
  }

  function toggleNotes(force) {
    const open = typeof force === "boolean" ? force : !notesDrawer.classList.contains("is-open");
    notesDrawer.classList.toggle("is-open", open);
    btnNotes.classList.toggle("is-on", open);
  }

  function toggleGrid(force) {
    const open = typeof force === "boolean" ? force : !overviewModal.classList.contains("is-open");
    overviewModal.classList.toggle("is-open", open);
    btnGrid.classList.toggle("is-on", open);
  }

  document.getElementById("btn-prev")?.addEventListener("click", () => goTo(current - 1));
  document.getElementById("btn-next")?.addEventListener("click", () => goTo(current + 1));
  btnNotes?.addEventListener("click", () => toggleNotes());
  btnPresenter?.addEventListener("click", () => openPresenterWindow());
  btnGrid?.addEventListener("click", () => toggleGrid());
  document.getElementById("btn-close-grid")?.addEventListener("click", () => toggleGrid(false));
  document.getElementById("btn-fs")?.addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  // Keyboard navigation (disabled inside preview iframe)
  if (!IS_PREVIEW) {
    window.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "Escape") {
        if (overviewModal.classList.contains("is-open")) toggleGrid(false);
        else if (notesDrawer.classList.contains("is-open")) toggleNotes(false);
        return;
      }
      if (e.key === "g" || e.key === "G") { e.preventDefault(); toggleGrid(); return; }
      if (e.key === "s" || e.key === "S") { e.preventDefault(); toggleNotes(); return; }
      if (e.key === "p" || e.key === "P") { e.preventDefault(); openPresenterWindow(); return; }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
        return;
      }
      if (overviewModal.classList.contains("is-open")) return;

      if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && tag !== "BUTTON")) {
        e.preventDefault();
        goTo(current + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goTo(current - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goTo(total - 1);
      }
    });

    // Swipe support for touch/trackpad tablets
    let touchStartX = null;
    window.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    window.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 55) goTo(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  // Presentation Timer
  const timerEl = document.getElementById("hud-timer");
  function updateTimerDisplay() {
    if (!timerEl) return;
    const sec = Math.max(0, Math.floor((Date.now() - timerStart) / 1000));
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
  }
  function resetTimer() {
    timerStart = Date.now();
    updateTimerDisplay();
    broadcastState();
  }
  setInterval(() => {
    updateTimerDisplay();
    if (presenterWin && presenterWin.closed) {
      presenterWin = null;
      btnPresenter?.classList.remove("is-on");
    }
  }, 1000);
  timerEl?.addEventListener("click", resetTimer);

  /* ========================================================================
     2. SLIDE 2 — CLICKABLE ACT JUMP CARDS & CONSTELLATION PHASE PILL
     ======================================================================== */
  document.querySelectorAll(".act-jump-card[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = parseInt(btn.dataset.jump, 10);
      if (!Number.isNaN(target)) goTo(target);
    });
  });

  // Sync #constellation-pill with hero.js exact HOLD + MORPHS timings
  const pillEl = document.getElementById("constellation-pill");
  if (pillEl) {
    const H_HOLD = [1.5, 1.4, 1.4, 1.4, 1.6, 1.8, 1.9];
    const H_MORPH = [0.9, 0.75, 0.75, 0.75, 0.75, 0.75, 0.8];
    const H_LABELS = [
      { txt: "Human Brain · 3D Cortex", cls: "" },
      { txt: "EEG · Scalp Fields (42.3k h)", cls: "eeg" },
      { txt: "MEG · Magnetic Fields (1.6k h)", cls: "meg" },
      { txt: "iEEG · Intracranial (61.1k h)", cls: "ieeg" },
      { txt: "fMRI · Whole-Brain BOLD (6.5k h)", cls: "fmri" },
      { txt: "fNIRS · Cortical Light (1.5k h)", cls: "fnirs" },
      { txt: "Universal Brain Model · 5 → 1", cls: "meg" },
    ];
    let acc = 0;
    const H_END = H_HOLD.map((h, i) => { acc += h + H_MORPH[i]; return acc; });
    const H_DUR = acc;
    let cClock = 0, cLast = performance.now(), lastIdx = -1;

    setInterval(() => {
      const now = performance.now();
      if (!document.hidden) {
        cClock = (cClock + Math.min(0.25, (now - cLast) / 1000)) % H_DUR;
      }
      cLast = now;
      let k = H_LABELS.length - 1;
      for (let i = 0; i < H_END.length; i++) {
        if (cClock < H_END[i]) { k = i; break; }
      }
      if (k !== lastIdx) {
        lastIdx = k;
        const item = H_LABELS[k];
        pillEl.className = `badge ${item.cls}`.trim();
        pillEl.textContent = item.txt;
      }
    }, 140);
  }

  /* ========================================================================
     3. SLIDE 3 — 5 LIVE 3D MODALITIES ↔ SPACE × TIME LOG-LOG RESOLUTION PLOT
     ======================================================================== */
  function renderSpaceTimeSvg() {
    const svgEl = document.getElementById("spacetime-svg");
    if (!svgEl) return;

    const W = 920, H = 276;
    const pad = { l: 78, r: 34, t: 32, b: 48 };
    // X = log10(ms): 0 (1 ms) -> 4 (10,000 ms = 10 s)
    // Y = log10(mm): -0.5 (0.3 mm, top) -> 1.85 (70 mm, bottom)
    const minLX = -0.25, maxLX = 4.1;
    const minLY = -0.58, maxLY = 1.92;

    const sx = (ms) => pad.l + ((Math.log10(ms) - minLX) / (maxLX - minLX)) * (W - pad.l - pad.r);
    const sy = (mm) => pad.t + ((Math.log10(mm) - minLY) / (maxLY - minLY)) * (H - pad.t - pad.b);

    let svg = "";

    // Subtle background zones: Electrophysiology vs Hemodynamics (labels placed cleanly above plot)
    const xSplit = sx(150);
    svg += `<rect x="${pad.l}" y="${pad.t}" width="${(xSplit - pad.l).toFixed(1)}" height="${H - pad.t - pad.b}" fill="rgba(90,162,255,0.05)" rx="6" />`;
    svg += `<rect x="${xSplit.toFixed(1)}" y="${pad.t}" width="${(W - pad.r - xSplit).toFixed(1)}" height="${H - pad.t - pad.b}" fill="rgba(244,114,182,0.05)" rx="6" />`;
    svg += `<text x="${((pad.l + xSplit) / 2).toFixed(1)}" y="${pad.t - 10}" fill="rgba(160,196,255,0.78)" font-size="11" font-weight="700" text-anchor="middle" letter-spacing="1">DIRECT NEURAL (MILLISECOND SCALE)</text>`;
    svg += `<text x="${((xSplit + W - pad.r) / 2).toFixed(1)}" y="${pad.t - 10}" fill="rgba(249,168,212,0.78)" font-size="11" font-weight="700" text-anchor="middle" letter-spacing="1">HEMODYNAMIC / VASCULAR (~SECOND SCALE)</text>`;

    // Grid lines X (ms)
    const xTicks = [
      [1, "1 ms"],
      [10, "10 ms"],
      [100, "100 ms"],
      [1000, "1 s"],
      [10000, "10 s"],
    ];
    xTicks.forEach(([ms, label]) => {
      const x = sx(ms);
      svg += `<line x1="${x.toFixed(1)}" y1="${pad.t}" x2="${x.toFixed(1)}" y2="${H - pad.b}" stroke="rgba(255,255,255,0.08)" />`;
      svg += `<text x="${x.toFixed(1)}" y="${H - pad.b + 18}" fill="#939eb6" font-size="11.5" text-anchor="middle">${label}</text>`;
    });
    svg += `<text x="${(pad.l + W - pad.r) / 2}" y="${H - 8}" fill="#cbd5e1" font-size="12" font-weight="600" text-anchor="middle">Temporal Resolution (log scale · faster left ←)</text>`;

    // Grid lines Y (mm)
    const yTicks = [
      [0.5, "0.5 mm"],
      [2, "2 mm"],
      [10, "1 cm"],
      [50, "5 cm"],
    ];
    yTicks.forEach(([mm, label]) => {
      const y = sy(mm);
      svg += `<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${W - pad.r}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.08)" />`;
      svg += `<text x="${pad.l - 10}" y="${(y + 4).toFixed(1)}" fill="#939eb6" font-size="11.5" text-anchor="end">${label}</text>`;
    });
    svg += `<text x="18" y="${(pad.t + H - pad.b) / 2}" fill="#cbd5e1" font-size="12" font-weight="600" text-anchor="middle" transform="rotate(-90 18 ${(pad.t + H - pad.b) / 2})">Spatial Resolution (finer ↑)</text>`;

    // 5 Modality bubbles (area proportional to sqrt(pretraining hours))
    const mods = [
      { id: "ieeg",  name: "iEEG",  ms: 2.2,  mm: 0.75, hours: 61.1, sub: "Invasive · 500 Hz · 61.1k h",  color: "#a283f2", dx: 42,  dy: -4,  anchor: "start" },
      { id: "meg",   name: "MEG",   ms: 3.8,  mm: 5.5,  hours: 1.6,  sub: "Non-invasive · 200 Hz · 1.6k h", color: "#2fd3bb", dx: 24,  dy: -2,  anchor: "start" },
      { id: "eeg",   name: "EEG",   ms: 2.6,  mm: 24,   hours: 42.3, sub: "Scalp cap · 200 Hz · 42.3k h", color: "#5aa2ff", dx: 38,  dy: 2,   anchor: "start" },
      { id: "fmri",  name: "fMRI",  ms: 1500, mm: 2.0,  hours: 6.5,  sub: "Whole-brain BOLD · ~1.5 s · 6.5k h", color: "#f472b6", dx: 28,  dy: -2,  anchor: "start" },
      { id: "fnirs", name: "fNIRS", ms: 900,  mm: 20,   hours: 1.5,  sub: "Cortical light · ~1 s · 1.5k h", color: "#fb9a50", dx: 22,  dy: 2,   anchor: "start" },
    ];

    mods.forEach((m) => {
      const cx = sx(m.ms);
      const cy = sy(m.mm);
      const r = Math.max(18, Math.min(34, 13 + Math.sqrt(m.hours) * 2.65));
      const innerFs = r < 21 ? 10.5 : 12.5;
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 6).toFixed(1)}" fill="${m.color}" fill-opacity="0.13" />`;
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${m.color}" fill-opacity="0.32" stroke="${m.color}" stroke-width="2.2" />`;
      svg += `<text x="${cx.toFixed(1)}" y="${(cy + 3.8).toFixed(1)}" fill="#fff" font-size="${innerFs}" font-weight="800" text-anchor="middle">${m.name}</text>`;
      svg += `<text x="${(cx + Math.max(m.dx, r + 12)).toFixed(1)}" y="${(cy + m.dy).toFixed(1)}" fill="${m.color}" font-size="12.5" font-weight="700" text-anchor="${m.anchor}">${m.name} · ${m.hours}k h</text>`;
      svg += `<text x="${(cx + Math.max(m.dx, r + 12)).toFixed(1)}" y="${(cy + m.dy + 15).toFixed(1)}" fill="#939eb6" font-size="11" text-anchor="${m.anchor}">${m.sub}</text>`;
    });

    svgEl.innerHTML = svg;
  }

  renderSpaceTimeSvg();
  const modViewTabs = document.getElementById("mod-view-tabs");
  if (modViewTabs) {
    modViewTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mview]");
      if (!btn) return;
      const mode = btn.dataset.mview;
      modViewTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      const headsEl = document.getElementById("mod-view-heads");
      const stEl = document.getElementById("mod-view-spacetime");
      if (headsEl) headsEl.style.display = mode === "heads" ? "" : "none";
      if (stEl) stEl.style.display = mode === "spacetime" ? "block" : "none";
      if (mode === "heads") setTimeout(() => window.dispatchEvent(new Event("resize")), 40);
    });
  }

  /* ========================================================================
     4. SLIDE 4 — INTERACTIVE MASKED AUTOENCODER GRID
     ======================================================================== */
  const maeGrid = document.getElementById("mae-grid");
  const maeCaption = document.getElementById("mae-caption");
  const MAE_ROWS = 8, MAE_COLS = 16, MAE_N = MAE_ROWS * MAE_COLS;
  const MAE_COLORS = ["#5aa2ff", "#38bdf8", "#2fd3bb", "#a283f2", "#c084fc", "#f472b6", "#fb7185", "#fb9a50"];
  let maeMask = new Set();
  let maeMode = "mask";

  function buildMaeMask() {
    const idxs = Array.from({ length: MAE_N }, (_, i) => i);
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
    }
    maeMask = new Set(idxs.slice(0, Math.round(MAE_N * 0.75)));
  }

  function renderMae() {
    if (!maeGrid || !maeCaption) return;
    maeGrid.innerHTML = "";
    for (let r = 0; r < MAE_ROWS; r++) {
      for (let c = 0; c < MAE_COLS; c++) {
        const idx = r * MAE_COLS + c;
        const cell = document.createElement("div");
        cell.className = "mae-cell";
        const wave = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(c * 0.55 + r * 0.85));
        cell.style.background = MAE_COLORS[r];
        cell.style.opacity = wave.toFixed(2);
        if (maeMode === "mask" && maeMask.has(idx)) {
          cell.classList.add("is-masked");
          cell.style.opacity = "1";
        } else if (maeMode === "pred" && maeMask.has(idx)) {
          cell.classList.add("is-pred");
          cell.style.opacity = (wave * 0.92).toFixed(2);
        }
        maeGrid.appendChild(cell);
      }
    }
    if (maeMode === "raw") {
      maeCaption.innerHTML = `<strong>Raw brain recording:</strong> 8 channels/regions × 16 time patches (0.5 s or 2 s each) — rich spatiotemporal waves across the cortex.`;
    } else if (maeMode === "mask") {
      maeCaption.innerHTML = `<strong>75% hidden at random (96 of 128 patches):</strong> The shared encoder sees only 25% of patches — forcing deep contextual reasoning.`;
    } else {
      maeCaption.innerHTML = `<strong>Reconstructed by UBM decoder:</strong> Predicts every missing brain patch <em>plus</em> what image, sound, or text the person experienced.`;
    }
  }

  buildMaeMask();
  renderMae();
  document.getElementById("mae-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mae]");
    if (!btn) return;
    maeMode = btn.dataset.mae;
    document.querySelectorAll("#mae-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
    renderMae();
  });
  document.getElementById("mae-shuffle")?.addEventListener("click", () => {
    buildMaeMask();
    renderMae();
  });

  /* ========================================================================
     5. SLIDE 6 — NEURALBENCH MATRIX + FIG 2b TOGGLE
     ======================================================================== */
  const nbViewTabs = document.getElementById("nb-view-tabs");
  if (nbViewTabs) {
    nbViewTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-nbview]");
      if (!btn) return;
      const mode = btn.dataset.nbview;
      nbViewTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      const inter = document.getElementById("nb-pane-interactive");
      const fig = document.getElementById("nb-pane-fig2b");
      if (inter) inter.style.display = mode === "interactive" ? "" : "none";
      if (fig) fig.style.display = mode === "fig2b" ? "flex" : "none";
    });
  }

  if (typeof DATA !== "undefined") {
    const nbTable = document.getElementById("nb-matrix");
    const domains = DATA.domains;
    const shortDom = ["Vision", "Audition &<br>language", "Motor", "Executive<br>function", "States", "Clinical", "Traits"];
    let selDev = "eeg", selDom = "Clinical";

    function renderNbMatrix() {
      if (!nbTable) return;
      let html = `<thead><tr><th></th>${shortDom.map((d) => `<th>${d}</th>`).join("")}<th>Total</th></tr></thead><tbody>`;
      DEV_ORDER.forEach((dev) => {
        const meta = DEV_META[dev];
        const counts = DATA.tasks[dev].domains;
        html += `<tr><th class="row-h" style="color:${meta.color};">${meta.name}</th>`;
        counts.forEach((n, di) => {
          const dom = domains[di];
          const sz = Math.round(24 + Math.sqrt(n) * 10.5);
          const isSel = dev === selDev && dom === selDom;
          html += `<td class="nb-bubble-cell">
            <button class="nb-bubble ${isSel ? "is-selected" : ""}" data-ndev="${dev}" data-ndom="${dom}"
              style="width:${sz}px;height:${sz}px;background:${meta.color};" title="${meta.name} · ${dom}: ${n} tasks">${n}</button>
          </td>`;
        });
        html += `<td style="text-align:center;font-weight:700;color:var(--ink-2);font-size:13px;">${DATA.tasks[dev].n}</td></tr>`;
      });
      html += `</tbody>`;
      nbTable.innerHTML = html;
    }

    function renderNbInspector() {
      const meta = DEV_META[selDev];
      const tasks = DATA.task_list.filter((t) => t[0] === selDev && t[1] === selDom);
      document.getElementById("nb-inspector-title").innerHTML = `<span style="color:${meta.color};">${meta.name}</span> · ${selDom}`;
      document.getElementById("nb-inspector-desc").textContent = DATA.domain_text[selDom] || "";
      const badge = document.getElementById("nb-inspector-count");
      badge.className = `badge ${meta.cls}`;
      badge.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

      document.getElementById("nb-task-list").innerHTML = tasks.map((t) => `
        <div class="task-pill-item">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <b>${t[2]}</b>
            <span class="cite">${t[4]} ${t[4] === 1 ? "dataset" : "datasets"}</span>
          </div>
          <p>${t[3]}</p>
        </div>
      `).join("");
    }

    nbTable?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ndev]");
      if (!b) return;
      selDev = b.dataset.ndev;
      selDom = b.dataset.ndom;
      renderNbMatrix();
      renderNbInspector();
    });
    renderNbMatrix();
    renderNbInspector();

    /* ======================================================================
       6. SLIDE 10 — PRETRAINING CORPUS BARS (HOURS / BATCH SHARE / FIG 1)
       ====================================================================== */
    const corpusWrap = document.getElementById("corpus-bars");
    const corpusBarsPane = document.getElementById("corpus-bars-pane");
    const corpusFig1Pane = document.getElementById("corpus-fig1-pane");
    const CORPUS_ORDER = ["ieeg", "eeg", "fmri", "meg", "fnirs"];
    let corpusMode = "hours";

    function renderCorpus() {
      if (!corpusWrap) return;
      const maxVal = corpusMode === "hours" ? 61101 : 32;
      corpusWrap.innerHTML = CORPUS_ORDER.map((dev) => {
        const meta = DEV_META[dev];
        const info = DATA.pretrain[dev];
        const pct = corpusMode === "hours"
          ? Math.max(4, (info.hours / maxVal) * 100)
          : Math.max(12, (meta.batchShare / maxVal) * 100);
        const top = info.top.slice(0, 6);
        const topSum = top.reduce((a, b) => a + b, 0);
        const rest = Math.max(0, info.hours - topSum);
        const segs = [...top, ...(rest > 0 ? [rest] : [])];
        const segHtml = segs.map((v, i) => {
          const w = (v / info.hours) * 100;
          const op = (1 - i * 0.1).toFixed(2);
          return `<div class="corpus-seg" style="width:${w}%;background:${meta.color};opacity:${op};"></div>`;
        }).join("");

        const rightText = corpusMode === "hours"
          ? `<strong style="color:${meta.color};font-size:15px;">${(info.hours / 1000).toFixed(1)}k h</strong><div class="cite">${info.n} studies · ${(info.subjects / 1000).toFixed(1)}k subj · ${info.tb} TB</div>`
          : `<strong style="color:${meta.color};font-size:15px;">${meta.batchShare}% of batches</strong><div class="cite">was ${(info.hours / 1130.67).toFixed(1)}% of raw hours</div>`;

        return `
          <div class="corpus-row">
            <div style="font-weight:700;font-size:15px;color:${meta.color};">${meta.name}</div>
            <div class="corpus-bar-wrap">
              <div style="width:${pct.toFixed(1)}%;display:flex;gap:2px;height:100%;transition:width 520ms cubic-bezier(0.23,1,0.32,1);">${segHtml}</div>
            </div>
            <div style="text-align:right;line-height:1.25;">${rightText}</div>
          </div>
        `;
      }).join("");
    }
    renderCorpus();
    document.getElementById("corpus-tabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-corpus]");
      if (!btn) return;
      const mode = btn.dataset.corpus;
      document.querySelectorAll("#corpus-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      if (mode === "fig1") {
        if (corpusBarsPane) corpusBarsPane.style.display = "none";
        if (corpusFig1Pane) corpusFig1Pane.style.display = "flex";
      } else {
        corpusMode = mode;
        if (corpusBarsPane) corpusBarsPane.style.display = "flex";
        if (corpusFig1Pane) corpusFig1Pane.style.display = "none";
        renderCorpus();
      }
    });

    /* ======================================================================
       7. SLIDE 13 — SCALING LAWS (FIG 4a INTERACTIVE + FIG 4b TOGGLE)
       ====================================================================== */
    const scaleSvg = document.getElementById("scaling-svg");
    const scaleSummaryList = document.getElementById("scale-summary-list");
    const scaleDeviceTabs = document.getElementById("scale-device-tabs");
    let activeScaleDev = "eeg";

    function renderScaleSummary() {
      if (!scaleSummaryList) return;
      scaleSummaryList.innerHTML = DEV_ORDER.map((dev) => {
        const meta = DEV_META[dev];
        const r2 = DATA.val_loss.law[dev][1];
        const endArr = DATA.val_loss.end[dev];
        const drop = ((1 - endArr[4] / endArr[0]) * 100).toFixed(1);
        const active = dev === activeScaleDev;
        return `
          <button data-sdev="${dev}" style="appearance:none;border:1px solid ${active ? meta.color : "var(--border)"};background:${active ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)"};border-radius:10px;padding:9px 12px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;color:var(--ink);font-family:inherit;transition:all 160ms ease;">
            <span style="font-weight:700;color:${meta.color};font-size:14px;">${meta.name}</span>
            <span style="font-size:12.5px;color:var(--ink-2);">Loss −<strong>${drop}%</strong> · <strong style="color:#fff;">R² = ${r2.toFixed(3)}</strong></span>
          </button>
        `;
      }).join("");
    }

    function renderScalingChart() {
      if (!scaleSvg) return;
      const meta = DEV_META[activeScaleDev];
      const vl = DATA.val_loss;
      const sizes = vl.sizes;
      const endVals = vl.end[activeScaleDev];
      const r2 = vl.law[activeScaleDev][1];
      const paramLabels = ["1.6M", "5.3M", "21M", "85M", "308M"];

      document.getElementById("scale-chart-title").innerHTML = `<span style="color:${meta.color};">${meta.name}</span> · Validation Loss vs. Training Compute (FLOPs)`;
      const r2Badge = document.getElementById("scale-r2-badge");
      r2Badge.className = `badge ${meta.cls}`;
      r2Badge.textContent = `Power-law R² = ${r2.toFixed(3)}`;

      const startIdx = 3;
      const allX = [], allY = [];
      sizes.forEach((sz) => {
        const fl = vl.flops[sz].slice(startIdx);
        const cv = vl.curves[activeScaleDev][sz].slice(startIdx);
        fl.forEach((v) => allX.push(Math.log10(v)));
        cv.forEach((v) => allY.push(v));
      });
      const minX = Math.min(...allX) - 0.12, maxX = Math.max(...allX) + 0.16;
      const minY = Math.min(...endVals) - (Math.max(...endVals) - Math.min(...endVals)) * 0.25;
      const maxY = Math.max(...endVals) + (Math.max(...endVals) - Math.min(...endVals)) * 0.95;

      const W = 680, H = 330, pad = { l: 58, r: 30, t: 24, b: 44 };
      const sx = (lx) => pad.l + ((lx - minX) / (maxX - minX)) * (W - pad.l - pad.r);
      const sy = (y) => H - pad.b - ((y - minY) / (maxY - minY)) * (H - pad.t - pad.b);

      let svg = "";
      [17, 18, 19].forEach((exp) => {
        const x = sx(exp);
        if (x > pad.l && x < W - pad.r) {
          svg += `<line x1="${x}" y1="${pad.t}" x2="${x}" y2="${H - pad.b}" stroke="rgba(255,255,255,0.07)" />`;
          svg += `<text x="${x}" y="${H - pad.b + 20}" fill="#7985a0" font-size="11.5" text-anchor="middle">10^${exp} FLOPs</text>`;
        }
      });
      for (let i = 0; i <= 4; i++) {
        const val = minY + (i / 4) * (maxY - minY);
        const y = sy(val);
        svg += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="rgba(255,255,255,0.07)" />`;
        svg += `<text x="${pad.l - 10}" y="${y + 4}" fill="#7985a0" font-size="11" text-anchor="end">${val.toFixed(2)}</text>`;
      }
      svg += `<text x="16" y="${H / 2}" fill="#7985a0" font-size="11.5" text-anchor="middle" transform="rotate(-90 16 ${H / 2})">Held-out Validation Loss</text>`;

      sizes.forEach((sz, si) => {
        const fl = vl.flops[sz].slice(startIdx);
        const cv = vl.curves[activeScaleDev][sz].slice(startIdx);
        const pts = fl.map((f, i) => {
          const yClamped = Math.min(maxY, cv[i]);
          return `${sx(Math.log10(f)).toFixed(1)},${sy(yClamped).toFixed(1)}`;
        }).join(" ");
        svg += `<polyline points="${pts}" fill="none" stroke="${meta.color}" stroke-width="${1.4 + si * 0.25}" stroke-opacity="${(0.28 + si * 0.14).toFixed(2)}" />`;
      });

      const endLogX = sizes.map((sz) => Math.log10(vl.flops[sz][vl.flops[sz].length - 1]));
      const endLogY = endVals.map((v) => Math.log10(v));
      const mx = endLogX.reduce((a, b) => a + b, 0) / 5;
      const my = endLogY.reduce((a, b) => a + b, 0) / 5;
      const slope = endLogX.reduce((a, x, i) => a + (x - mx) * (endLogY[i] - my), 0) /
                    endLogX.reduce((a, x) => a + (x - mx) ** 2, 0);
      const intercept = my - slope * mx;
      const fitPts = [];
      for (let t = 0; t <= 24; t++) {
        const lx = endLogX[0] - 0.08 + (t / 24) * (endLogX[4] - endLogX[0] + 0.16);
        const y = Math.pow(10, intercept + slope * lx);
        fitPts.push(`${sx(lx).toFixed(1)},${sy(y).toFixed(1)}`);
      }
      svg += `<polyline points="${fitPts.join(" ")}" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-dasharray="6 5" />`;

      sizes.forEach((sz, si) => {
        const x = sx(endLogX[si]);
        const y = sy(endVals[si]);
        svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${5.5 + si * 0.7}" fill="${meta.color}" stroke="#05070d" stroke-width="2.2" />`;
        svg += `<text x="${x.toFixed(1)}" y="${(y + 20).toFixed(1)}" fill="#f5f7fc" font-size="11.5" font-weight="700" text-anchor="middle">${sz}</text>`;
        svg += `<text x="${x.toFixed(1)}" y="${(y + 33).toFixed(1)}" fill="#7985a0" font-size="10" text-anchor="middle">${paramLabels[si]}</text>`;
      });

      scaleSvg.innerHTML = svg;
      renderScaleSummary();
    }

    renderScalingChart();
    scaleDeviceTabs?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sdev]");
      if (!btn) return;
      activeScaleDev = btn.dataset.sdev;
      scaleDeviceTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      renderScalingChart();
    });
    scaleSummaryList?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sdev]");
      if (!btn) return;
      activeScaleDev = btn.dataset.sdev;
      scaleDeviceTabs?.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-on", b.dataset.sdev === activeScaleDev));
      renderScalingChart();
    });

    document.getElementById("scale-mode-tabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-smode]");
      if (!btn) return;
      const mode = btn.dataset.smode;
      document.querySelectorAll("#scale-mode-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      const pComp = document.getElementById("scale-pane-compute");
      const pDown = document.getElementById("scale-pane-downstream");
      if (pComp) pComp.style.display = mode === "compute" ? "" : "none";
      if (pDown) pDown.style.display = mode === "downstream" ? "flex" : "none";
      if (scaleDeviceTabs) scaleDeviceTabs.style.display = mode === "compute" ? "" : "none";
    });

    /* ======================================================================
       8. SLIDE 14 — ABLATION SCORECARD BARS
       ====================================================================== */
    function renderAblation(elId, rows, maxAbs) {
      const el = document.getElementById(elId);
      if (!el) return;
      el.innerHTML = rows.map(([name, val, sig, color]) => {
        const w = Math.max(4, (Math.abs(val) / maxAbs) * 100);
        const sign = val >= 0 ? "+" : "";
        const isNeg = val < 0;
        return `
          <div style="display:grid; grid-template-columns:48px 1fr 58px; align-items:center; gap:8px; font-size:13px;">
            <span style="font-weight:700;color:${color};">${name}</span>
            <div style="height:18px;background:rgba(255,255,255,0.05);border-radius:6px;overflow:hidden;">
              <div style="height:100%;width:${w.toFixed(1)}%;background:${isNeg ? "#64748b" : color};opacity:${sig ? 0.95 : 0.45};border-radius:6px;"></div>
            </div>
            <span style="text-align:right;font-weight:700;font-variant-numeric:tabular-nums;color:${sig ? "#fff" : "var(--ink-3)"};">${sign}${val.toFixed(1)}${sig ? "*" : ""}</span>
          </div>
        `;
      }).join("");
    }
    renderAblation("abl-pretrain", ABLATIONS.pretrain, 15);
    renderAblation("abl-stim", ABLATIONS.stim, 3.2);
    renderAblation("abl-multi", ABLATIONS.multi, 3.2);

    /* ======================================================================
       9. SLIDE 15 — INTERACTIVE LEADERBOARD & CLICKABLE 35-CELL HEATMAP
       ====================================================================== */
    let activeLbDev = "eeg";
    let pickedHeatDev = "ieeg", pickedHeatIdx = 1; // Default: iEEG · Audition & language

    function renderLeaderboard() {
      const meta = DEV_META[activeLbDev];
      const rows = LEADERBOARDS[activeLbDev];
      const topScore = rows[0][1];
      const gap = (rows[0][1] - rows[1][1]).toFixed(1);

      document.getElementById("lb-title").innerHTML = `<span style="color:${meta.color};">NeuralBench-${meta.name}</span> · Top 8 Models`;
      const gapEl = document.getElementById("lb-gap");
      gapEl.className = `badge ${meta.cls}`;
      gapEl.textContent = `#1 · ${topScore.toFixed(1)} (+${gap} over #2)`;

      document.getElementById("lb-bars").innerHTML = rows.map(([name, score, isOurs], idx) => {
        const w = (score / (topScore * 1.06)) * 100;
        return `
          <div class="lb-row">
            <span style="color:${isOurs ? "#fff" : "var(--ink-3)"};font-weight:700;">#${idx + 1}</span>
            <span style="font-weight:${isOurs ? "700" : "500"};color:${isOurs ? "#fff" : "var(--ink-2)"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${name}">${name}</span>
            <div class="lb-bar-bg">
              <div class="lb-bar-fill" style="width:${w.toFixed(1)}%;background:${isOurs ? "var(--ubm-grad)" : meta.color};opacity:${isOurs ? 1 : 0.38};"></div>
            </div>
            <span style="text-align:right;font-weight:700;font-variant-numeric:tabular-nums;color:${isOurs ? "#fff" : "var(--ink-2)"};">${score.toFixed(1)}</span>
          </div>
        `;
      }).join("");
    }

    function renderDomDetail() {
      const box = document.getElementById("dom-detail-box");
      if (!box) return;
      const meta = DEV_META[pickedHeatDev];
      const cell = DATA.cells[pickedHeatDev][pickedHeatIdx];
      if (!cell) return;
      const rivalName = cell.models[0][0];
      const rivalScore = cell.models[0][1];
      const diff = cell.ours - rivalScore;
      const diffStr = `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`;
      const diffColor = diff >= 0 ? "#7ff4e3" : "#f9a8d4";
      const rivalRole = cell.rank === 1 ? "Best rival (#2)" : "Category #1";

      box.innerHTML = `
        <div style="white-space:nowrap;">
          <strong style="color:${meta.color};">${meta.name}</strong> · <strong style="color:#fff;">${cell.domain}</strong>
          <span class="cite" style="margin-left:5px;">(#${cell.rank})</span>
        </div>
        <div style="text-align:right; white-space:nowrap; font-variant-numeric:tabular-nums;">
          UBM <strong style="color:#fff;">${cell.ours.toFixed(1)}</strong> vs. ${rivalRole} <strong>${rivalName}</strong> (${rivalScore.toFixed(1)})
          <strong style="color:${diffColor}; margin-left:5px;">${diffStr}</strong>
        </div>
      `;
    }

    function renderDomHeatmap() {
      const container = document.getElementById("dom-heatmap");
      if (!container) return;
      const shortHeaders = ["Vis", "Aud/L", "Mot", "Exec", "State", "Clin", "Trait"];
      let html = `<div class="dom-grid"><div></div>${shortHeaders.map((h) => `<div style="text-align:center;font-size:11px;font-weight:700;color:var(--ink-3);">${h}</div>`).join("")}`;
      DEV_ORDER.forEach((dev) => {
        const meta = DEV_META[dev];
        html += `<div style="font-weight:700;font-size:13px;color:${meta.color};">${meta.name}</div>`;
        DATA.cells[dev].forEach((c, ci) => {
          const cls = c.rank === 1 ? "r1" : c.rank <= 3 ? "r23" : "r4p";
          const picked = dev === pickedHeatDev && ci === pickedHeatIdx ? " is-picked" : "";
          html += `<button type="button" class="dom-cell ${cls}${picked}" data-hdev="${dev}" data-hidx="${ci}" title="${meta.name} · ${c.domain}: Rank #${c.rank}">#${c.rank}</button>`;
        });
      });
      html += `</div>`;
      container.innerHTML = html;
      renderDomDetail();
    }

    document.getElementById("dom-heatmap")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hdev]");
      if (!btn) return;
      pickedHeatDev = btn.dataset.hdev;
      pickedHeatIdx = Number(btn.dataset.hidx);
      renderDomHeatmap();
    });

    renderLeaderboard();
    renderDomHeatmap();
    document.getElementById("lb-device-tabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ldev]");
      if (!btn) return;
      activeLbDev = btn.dataset.ldev;
      document.querySelectorAll("#lb-device-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      renderLeaderboard();
    });

    /* ======================================================================
       10. SLIDE 17 — KEYSTROKE TYPING REPLAY & NOD IMAGE RETRIEVAL (4 PAIRS)
       ====================================================================== */
    let activeTypingIdx = 0;
    let typingTimer = null;

    function renderTypingFrame(nChars) {
      const item = DATA.typing.items[activeTypingIdx];
      document.getElementById("type-truth").textContent = item.typed.slice(0, nChars) + (nChars < item.typed.length ? "▌" : "");

      let ubmHtml = "", baseHtml = "";
      for (let i = 0; i < Math.min(nChars, item.model.length); i++) {
        ubmHtml += `<span class="${item.model_ok[i] ? "ch-ok" : "ch-bad"}">${item.model[i]}</span>`;
      }
      for (let i = 0; i < Math.min(nChars, item.baseline.length); i++) {
        baseHtml += `<span class="${item.baseline_ok[i] ? "ch-base-ok" : "ch-bad"}">${item.baseline[i]}</span>`;
      }
      document.getElementById("type-ubm").innerHTML = ubmHtml;
      document.getElementById("type-base").innerHTML = baseHtml;
    }

    startTypingReplay = function () {
      if (typingTimer) clearInterval(typingTimer);
      const item = DATA.typing.items[activeTypingIdx];
      const maxLen = Math.max(item.typed.length, item.model.length, item.baseline.length);
      let k = 0;
      renderTypingFrame(0);
      typingTimer = setInterval(() => {
        k++;
        renderTypingFrame(k);
        if (k >= maxLen) { clearInterval(typingTimer); typingTimer = null; }
      }, 55);
    };

    document.getElementById("typing-sent-tabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tsent]");
      if (!btn) return;
      activeTypingIdx = Number(btn.dataset.tsent);
      document.querySelectorAll("#typing-sent-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      startTypingReplay();
    });
    document.getElementById("typing-replay")?.addEventListener("click", () => startTypingReplay());
    renderTypingFrame(99);

    // NOD Image Retrieval (all 4 offline-saved examples, 2 per page!)
    let activeRetDev = "fmri";
    let retPage = 0; // 0 => items [0, 1]; 1 => items [2, 3]
    const RET_BASE_NAME = { eeg: "NeuroRVQ", meg: "Brain-OF", fmri: "CortexMAE-F" };
    const retNextBtn = document.getElementById("ret-next-btn");

    function renderRetrieval() {
      const meta = DEV_META[activeRetDev];
      const r = DATA.retrieval[activeRetDev];
      document.getElementById("ret-stat-strip").innerHTML =
        `<span><strong style="color:${meta.color};">${meta.name} Top-1 among 100:</strong> <strong>${(r.top1 * 100).toFixed(1)}%</strong> vs. ${(r.baseline.top1 * 100).toFixed(1)}% (${RET_BASE_NAME[activeRetDev]})</span><span class="cite">Chance = 1.0%</span>`;

      const start = retPage * 2;
      const rows = r.items.slice(start, start + 2);
      if (retNextBtn) retNextBtn.textContent = `Pair ${retPage + 1}/2 ↻`;

      document.getElementById("ret-rows").innerHTML = rows.map((it) => `
        <div>
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span class="cite">Seen: <strong style="color:#fff;">${it.concept}</strong></span>
            <span class="cite">Top-3 decoded candidates (teal = exact hit)</span>
          </div>
          <div class="ret-row">
            <div class="ret-img-box" style="border-color:rgba(255,255,255,0.45);">
              <img src="assets/retrieval/${it.seen}" alt="Seen: ${it.concept}" />
              <span class="ret-tag">SEEN</span>
            </div>
            <div style="text-align:center;color:var(--ink-3);font-weight:700;">→</div>
            ${it.top.map(([fn, isHit], idx) => `
              <div class="ret-img-box ${isHit ? "is-hit" : ""}">
                <img src="assets/retrieval/${fn}" alt="Rank ${idx + 1}" />
                <span class="ret-tag" style="${isHit ? "background:#2fd3bb;color:#05070d;" : ""}">#${idx + 1}${isHit ? " ✓" : ""}</span>
              </div>
            `).join("")}
          </div>
        </div>
      `).join("");
    }
    renderRetrieval();
    document.getElementById("ret-dev-tabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rdev]");
      if (!btn) return;
      activeRetDev = btn.dataset.rdev;
      document.querySelectorAll("#ret-dev-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
      renderRetrieval();
    });
    retNextBtn?.addEventListener("click", () => {
      retPage = (retPage + 1) % 2;
      renderRetrieval();
    });

    /* ======================================================================
       11. SLIDE 18 — CLINICAL SEIZURE EEG (+ LIVE SWEEP!) & SLEEP HYPNOGRAM
       ====================================================================== */
    let seizureSweepRaf = 0;
    let seizureGeom = null;

    function renderSeizureSvg() {
      const sz = DATA.seizure;
      const svgEl = document.getElementById("seizure-svg");
      if (!svgEl) return;
      const W = 560, H = 215, padL = 42, padR = 12, padT = 26, padB = 28;
      const [t0, t1] = sz.window;
      const sx = (t) => padL + ((t - t0) / (t1 - t0)) * (W - padL - padR);
      const [ev0, ev1] = sz.events;
      const det = sz.detected && sz.detected.length ? sz.detected[0] : [ev0, ev1];
      seizureGeom = { t0, t1, sx, padT, padB, H, det };

      let svg = "";
      svg += `<rect x="${sx(ev0).toFixed(1)}" y="${padT}" width="${(sx(ev1) - sx(ev0)).toFixed(1)}" height="${H - padT - padB}" fill="rgba(255,255,255,0.10)" />`;
      svg += `<line x1="${sx(ev0).toFixed(1)}" y1="${padT}" x2="${sx(ev0).toFixed(1)}" y2="${H - padB}" stroke="#fff" stroke-dasharray="4 3" stroke-width="1.3" />`;
      svg += `<text x="${((sx(ev0) + sx(ev1)) / 2).toFixed(1)}" y="${padT - 8}" fill="#fff" font-size="10.5" font-weight="700" text-anchor="middle">True Seizure (0–${Math.round(ev1)} s)</text>`;

      if (det) {
        const [d0, d1] = det;
        svg += `<rect x="${sx(d0).toFixed(1)}" y="${H - padB - 14}" width="${(sx(d1) - sx(d0)).toFixed(1)}" height="10" rx="5" fill="#5aa2ff" />`;
        svg += `<text x="${sx(d1).toFixed(1)}" y="${H - padB - 18}" fill="#5aa2ff" font-size="10" font-weight="700" text-anchor="end">UBM Alarm Window ✓</text>`;
      }

      const chNames = ["F3-C3", "C3-P3", "P3-O1"];
      const bandH = (H - padT - padB - 22) / 3;
      sz.lo.forEach((loArr, ci) => {
        const hiArr = sz.hi[ci];
        const cy = padT + bandH * (ci + 0.5);
        const scaleY = bandH * 0.24;
        let topPts = [], botPts = [];
        for (let i = 0; i < loArr.length; i += 2) {
          const x = sx(t0 + i * sz.dt).toFixed(1);
          topPts.push(`${x},${(cy - hiArr[i] * scaleY).toFixed(1)}`);
          botPts.push(`${x},${(cy - loArr[i] * scaleY).toFixed(1)}`);
        }
        const poly = topPts.concat(botPts.reverse()).join(" ");
        svg += `<polygon points="${poly}" fill="rgba(90,162,255,0.52)" stroke="rgba(180,210,255,0.55)" stroke-width="0.6" />`;
        svg += `<text x="${padL - 6}" y="${(cy + 4).toFixed(1)}" fill="#7985a0" font-size="10" text-anchor="end">${chNames[ci]}</text>`;
      });

      [-60, -30, 0, 30, 60, 90, 120].forEach((t) => {
        if (t >= t0 && t <= t1) {
          svg += `<text x="${sx(t).toFixed(1)}" y="${H - 8}" fill="#7985a0" font-size="10.5" text-anchor="middle">${t === 0 ? "0 s (onset)" : `${t} s`}</text>`;
        }
      });

      // Live sweep playhead (hidden until Play Sweep is clicked)
      svg += `<g id="seizure-cursor-group" opacity="0">
        <line id="seizure-cursor-line" x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#2fd3bb" stroke-width="2" />
        <circle id="seizure-cursor-dot" cx="${padL}" cy="${padT}" r="4" fill="#2fd3bb" />
        <text id="seizure-cursor-txt" x="${padL + 5}" y="${padT + 12}" fill="#7ff4e3" font-size="10" font-weight="700"></text>
      </g>`;

      svgEl.innerHTML = svg;
    }

    const sweepBtn = document.getElementById("seizure-sweep-btn");
    const alarmPill = document.getElementById("seizure-alarm-pill");

    stopSeizureSweep = function () {
      if (seizureSweepRaf) {
        cancelAnimationFrame(seizureSweepRaf);
        seizureSweepRaf = 0;
      }
      const grp = document.getElementById("seizure-cursor-group");
      if (grp) grp.setAttribute("opacity", "0");
      if (alarmPill) alarmPill.style.opacity = "0";
      if (sweepBtn) sweepBtn.textContent = "▶ Play Sweep";
    };

    function startSeizureSweep() {
      if (!seizureGeom) return;
      if (seizureSweepRaf) {
        stopSeizureSweep();
        return;
      }
      const grp = document.getElementById("seizure-cursor-group");
      const line = document.getElementById("seizure-cursor-line");
      const dot = document.getElementById("seizure-cursor-dot");
      const txt = document.getElementById("seizure-cursor-txt");
      if (!grp || !line) return;

      const { t0, t1, sx, det } = seizureGeom;
      const durMs = 6800;
      const startTs = performance.now();
      grp.setAttribute("opacity", "1");
      if (sweepBtn) sweepBtn.textContent = "⏹ Stop Sweep";

      const tick = (now) => {
        const p = Math.min(1, (now - startTs) / durMs);
        const t = t0 + p * (t1 - t0);
        const x = sx(t);
        line.setAttribute("x1", x.toFixed(1));
        line.setAttribute("x2", x.toFixed(1));
        dot.setAttribute("cx", x.toFixed(1));
        txt.setAttribute("x", (x > 495 ? x - 42 : x + 6).toFixed(1));
        txt.textContent = `${t >= 0 ? "+" : ""}${Math.round(t)} s`;

        const inAlarm = t >= det[0] && t <= det[1];
        line.setAttribute("stroke", inAlarm ? "#5aa2ff" : "#2fd3bb");
        dot.setAttribute("fill", inAlarm ? "#5aa2ff" : "#2fd3bb");
        if (alarmPill) alarmPill.style.opacity = inAlarm ? "1" : "0";

        if (p < 1) {
          seizureSweepRaf = requestAnimationFrame(tick);
        } else {
          seizureSweepRaf = 0;
          if (alarmPill) alarmPill.style.opacity = "0";
          if (sweepBtn) sweepBtn.textContent = "▶ Replay Sweep";
        }
      };
      seizureSweepRaf = requestAnimationFrame(tick);
    }

    sweepBtn?.addEventListener("click", startSeizureSweep);

    function renderSleepSvg() {
      const sl = DATA.sleep;
      const svgEl = document.getElementById("sleep-svg");
      if (!svgEl) return;
      const W = 560, H = 215, padL = 46, padR = 14, padT = 18, padB = 28;
      const stages = ["W", "R", "1", "2", "3"];
      const labels = ["Wake", "REM", "N1", "N2", "N3"];
      const n = sl.true.length;
      const sx = (i) => padL + (i / (n - 1)) * (W - padL - padR);
      const sy = (ch) => padT + (stages.indexOf(ch) / 4) * (H - padT - padB);

      let svg = "";
      stages.forEach((st, idx) => {
        const y = padT + (idx / 4) * (H - padT - padB);
        svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.07)" />`;
        svg += `<text x="${padL - 8}" y="${y + 4}" fill="#7985a0" font-size="10.5" text-anchor="end">${labels[idx]}</text>`;
      });

      const makePath = (str) => {
        let d = "";
        for (let i = 0; i < str.length; i += 2) {
          const x = sx(i).toFixed(1);
          const y = sy(str[i]).toFixed(1);
          d += i === 0 ? `M${x},${y}` : `H${x}V${y}`;
        }
        return d;
      };
      svg += `<path d="${makePath(sl.true)}" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="2.2" />`;
      svg += `<path d="${makePath(sl.pred)}" fill="none" stroke="#2fd3bb" stroke-width="1.8" stroke-opacity="0.88" />`;

      for (let h = 0; h <= 8; h += 2) {
        const x = padL + (h / sl.hours) * (W - padL - padR);
        svg += `<text x="${x.toFixed(1)}" y="${H - 8}" fill="#7985a0" font-size="10.5" text-anchor="middle">${h} h</text>`;
      }
      svg += `<line x1="${W - 190}" y1="10" x2="${W - 172}" y2="10" stroke="#fff" stroke-width="2.2" />`;
      svg += `<text x="${W - 166}" y="13" fill="#fff" font-size="10.5">Expert</text>`;
      svg += `<line x1="${W - 110}" y1="10" x2="${W - 92}" y2="10" stroke="#2fd3bb" stroke-width="2.2" />`;
      svg += `<text x="${W - 86}" y="13" fill="#2fd3bb" font-size="10.5">UBM (frozen)</text>`;

      svgEl.innerHTML = svg;
    }
    renderSeizureSvg();
    renderSleepSvg();
  }

  /* ========================================================================
     12. SLIDES 23, 24 & 34 — FIGURE TOGGLE TABS
     ======================================================================== */
  document.getElementById("bpd-arch-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-barch]");
    if (!btn) return;
    document.querySelectorAll("#bpd-arch-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
    const img = document.getElementById("bpd-arch-img");
    if (!img) return;
    if (btn.dataset.barch === "fig1") {
      img.src = "assets/figs/bpd_pipeline.png";
      img.alt = "Brain Perception Decoder approach pipeline (Figure 1)";
    } else {
      img.src = "assets/figs/bpd_ext1_arch.png";
      img.alt = "Brain Perception Decoder detailed architecture (Extended Data Figure 1)";
    }
  });

  document.getElementById("bpd-bench-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-bbench]");
    if (!btn) return;
    document.querySelectorAll("#bpd-bench-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
    const img = document.getElementById("bpd-bench-img");
    if (!img) return;
    if (btn.dataset.bbench === "radar") {
      img.src = "assets/figs/bpd_fig3_radar.png";
      img.alt = "17-metric long-form reconstruction benchmark radars (BPD Figure 3)";
    } else {
      img.src = "assets/figs/bpd_fig3_full.png";
      img.alt = "Full 17-metric bar breakdown with oracle ceiling (BPD Figure 3)";
    }
  });

  document.getElementById("comp-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cview]");
    if (!btn) return;
    document.querySelectorAll("#comp-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
    const img = document.getElementById("comp-fig-img");
    const cap = document.getElementById("comp-caption");
    if (!img || !cap) return;
    if (btn.dataset.cview === "lite") {
      img.src = "assets/figs/ubm_figS12_lite.png";
      img.alt = "NeuralBench Lite suites correlation with NeuralBench-Extended (Figure S12)";
      cap.innerHTML = `<span><strong>NeuralBench-Lite (7 datasets/device, Fig. S12):</strong> Uses just <strong>2–3%</strong> of the compute on EEG/MEG/iEEG (23% on fMRI) while tracking full NeuralBench-Extended rankings at Spearman <strong>ρ = 0.94 (EEG), 0.97 (MEG), 0.98 (fMRI)</strong> — plus all 5 Colab tutorials run on a <strong>CPU in minutes</strong>!</span>`;
    } else {
      img.src = "assets/figs/ubm_figS2_compute.png";
      img.alt = "Full NeuralBench storage footprint and GPU-hour compute budgets (Figure S2)";
      cap.innerHTML = `<span><strong>Full NeuralBench footprint (Fig. S2):</strong> Raw fMRI dominates disk (~141 TB across 63 studies), and benchmarking all 60 baselines takes 3.7k–11.3k GPU-h — whereas pretraining <strong>UBM Large (308M)</strong> itself took just <strong>590 H100 GPU-h (73 h on 8 GPUs)</strong>!</span>`;
    }
  });

  /* ========================================================================
     13. SLIDE 25 — SYNCHRONIZED 4-SCENE BPD DEMO PLAYER + SCRUBBER
     ======================================================================== */
  const vidOrig = document.getElementById("bpd-vid-orig");
  const vidDec  = document.getElementById("bpd-vid-dec");
  const playBtn = document.getElementById("bpd-play-btn");
  const scrubber = document.getElementById("bpd-scrubber");
  const timeEl  = document.getElementById("bpd-time");
  const trOrig  = document.getElementById("bpd-tr-orig");
  const trDec   = document.getElementById("bpd-tr-dec");
  const conceptBar = document.getElementById("bpd-concept-bar");
  let bpdAudioMode = "decoded";
  let bpdPlaying = false;
  let scrubberDragging = false;

  function applyBpdAudio() {
    if (!vidOrig || !vidDec) return;
    vidOrig.muted = IS_PREVIEW || bpdAudioMode !== "orig";
    vidDec.muted  = IS_PREVIEW || bpdAudioMode !== "decoded";
  }

  pauseBpdVideos = function () {
    bpdPlaying = false;
    vidOrig?.pause();
    vidDec?.pause();
    if (playBtn) playBtn.textContent = "▶ Play Synced";
  };

  function loadBpdScene(key) {
    pauseBpdVideos();
    const sc = BPD_SCENES[key];
    if (!sc || !vidOrig || !vidDec) return;
    vidOrig.poster = sc.origPoster;
    vidDec.poster  = sc.decPoster;
    vidOrig.src = sc.origSrc;
    vidDec.src  = sc.decSrc;
    vidOrig.load();
    vidDec.load();
    if (trOrig) trOrig.innerHTML = sc.origHtml;
    if (trDec)  trDec.innerHTML  = sc.decHtml;
    if (conceptBar) {
      conceptBar.innerHTML = `<span class="cite" style="margin-right:4px;">Verified shared gist:</span>` +
        sc.concepts.map((c) => `<span class="concept-chip">${c}</span>`).join("");
    }
    if (scrubber) { scrubber.value = "0"; scrubber.max = "29.8"; }
    if (timeEl) timeEl.textContent = "00.0 / 29.8 s";
    applyBpdAudio();
  }

  function toggleBpdPlay() {
    if (!vidOrig || !vidDec) return;
    if (bpdPlaying) {
      pauseBpdVideos();
    } else {
      applyBpdAudio();
      vidDec.currentTime = vidOrig.currentTime;
      Promise.all([vidOrig.play(), vidDec.play()]).then(() => {
        bpdPlaying = true;
        if (playBtn) playBtn.textContent = "⏸ Pause";
      }).catch(() => {});
    }
  }

  playBtn?.addEventListener("click", toggleBpdPlay);
  document.getElementById("bpd-restart-btn")?.addEventListener("click", () => {
    if (!vidOrig || !vidDec) return;
    vidOrig.currentTime = 0;
    vidDec.currentTime = 0;
    if (scrubber) scrubber.value = "0";
    if (!bpdPlaying) toggleBpdPlay();
  });

  if (scrubber && vidOrig && vidDec) {
    scrubber.addEventListener("pointerdown", () => { scrubberDragging = true; });
    window.addEventListener("pointerup", () => { scrubberDragging = false; });
    scrubber.addEventListener("input", () => {
      const t = parseFloat(scrubber.value) || 0;
      const d = vidOrig.duration || 29.8;
      vidOrig.currentTime = t;
      vidDec.currentTime = t;
      if (timeEl) timeEl.textContent = `${t.toFixed(1).padStart(4, "0")} / ${d.toFixed(1)} s`;
    });
  }

  vidOrig?.addEventListener("loadedmetadata", () => {
    const d = vidOrig.duration || 29.8;
    if (scrubber) scrubber.max = d.toFixed(2);
    if (timeEl) timeEl.textContent = `00.0 / ${d.toFixed(1)} s`;
  });

  vidOrig?.addEventListener("timeupdate", () => {
    const t = vidOrig.currentTime || 0;
    const d = vidOrig.duration || 29.8;
    if (timeEl) timeEl.textContent = `${t.toFixed(1).padStart(4, "0")} / ${d.toFixed(1)} s`;
    if (scrubber && !scrubberDragging) scrubber.value = t.toFixed(2);
    if (bpdPlaying && Math.abs(vidDec.currentTime - t) > 0.18) {
      vidDec.currentTime = t;
    }
  });

  vidOrig?.addEventListener("ended", () => {
    vidOrig.currentTime = 0;
    vidDec.currentTime = 0;
    if (scrubber) scrubber.value = "0";
    pauseBpdVideos();
  });

  document.getElementById("bpd-scene-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-scene]");
    if (!btn) return;
    document.querySelectorAll("#bpd-scene-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
    loadBpdScene(btn.dataset.scene);
  });

  document.getElementById("bpd-audio-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-audio]");
    if (!btn) return;
    bpdAudioMode = btn.dataset.audio;
    document.querySelectorAll("#bpd-audio-tabs .tab-btn").forEach((b) => b.classList.toggle("is-on", b === btn));
    applyBpdAudio();
  });

  loadBpdScene("friends39");

  /* ========================================================================
     14. BOOTSTRAP FROM URL HASH (Instant jump without initial crossfade)
     ======================================================================== */
  document.body.classList.add("no-anim");
  const hashNum = parseInt((location.hash || "").replace("#", ""), 10);
  if (hashNum >= 1 && hashNum <= total) current = hashNum - 1;
  updateUI();
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("no-anim")));
})();
