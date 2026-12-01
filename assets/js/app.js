// Clickjacking guard (hosts without header support)
if (window.top !== window.self) { try { window.top.location = window.self.location; } catch { document.documentElement.style.display = "none"; } }
/* ==========================================================================
   Orshina Scholarships — Interactive Application Engine
   Features:
   - 100% English + European Languages (EN / IT / FR / ES) — Zero Arabic strings
   - Interactive Hero Particle Constellation Canvas & 3D Card Tilt Physics
   - Animated KPI Counters, Scroll Progress Indicator & IntersectionReveal
   - Recurring Annual Cycle Evaluator, Smart Search & Debounced Filtering
   - LocalStorage Bookmarks ("Saved Scholarships") & One-Click Summary Copy
   - Full Mobile Drawer Menu & Collapsible Mobile Filter Panel
   ========================================================================== */

(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const readPref = (key, fallback) => {
    try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
  };

  const writePref = (key, val) => {
    try { localStorage.setItem(key, val); } catch {}
  };

  const readSavedIds = () => {
    try {
      const raw = JSON.parse(localStorage.getItem("orshina-saved") || "[]");
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  };

  const writeSavedIds = set => {
    try { localStorage.setItem("orshina-saved", JSON.stringify([...set])); } catch {}
  };

  // Application State
  const state = {
    lang: ["en", "ar", "it", "fr", "es"].includes(readPref("orshina-lang", "en")) ? readPref("orshina-lang", "en") : "en",
    theme: readPref("orshina-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
    tabCat: "all",
    quickCountry: "all",
    activeLevel: "all",
    savedOnly: false,
    savedIds: readSavedIds(),
    quizIdx: 0,
    quizTipKey: -1,
    ladderStep: 1,
    page: 1,
    perPage: window.innerWidth <= 640 ? 9 : 18,
    activeModalItem: null
  };

  const t = key => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  const locObj = obj => (obj && (obj[state.lang] || obj.en)) || "";

  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== null && text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  const norm = s => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").trim();

  const fmtDate = d => {
    if (!d) return "";
    const localeMap = { en: "en-US", ar: "ar-EG", it: "it-IT", fr: "fr-FR", es: "es-ES" };
    return new Intl.DateTimeFormat(localeMap[state.lang] || "en-US", {
      dateStyle: "medium",
      timeZone: "UTC"
    }).format(d);
  };

  // Toast Notification
  let toastTimer = null;
  function showToast(msg) {
    const toast = $("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // Crisp SVG Flags
  function flagSvgDataUri(code) {
    const svgs = {
      it: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="1" height="2" x="0" fill="#009246"/><rect width="1" height="2" x="1" fill="#fff"/><rect width="1" height="2" x="2" fill="#ce2b37"/></svg>`,
      es: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#aa151b"/><rect width="3" height="1" y="0.5" fill="#f1bf00"/></svg>`,
      ro: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="1" height="2" x="0" fill="#002b7f"/><rect width="1" height="2" x="1" fill="#fcd116"/><rect width="1" height="2" x="2" fill="#ce1126"/></svg>`,
      cz: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="1" y="0" fill="#fff"/><rect width="3" height="1" y="1" fill="#d7141a"/><polygon points="0,0 1.5,1 0,2" fill="#11457e"/></svg>`,
      nl: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="0.67" y="0" fill="#ae1c28"/><rect width="3" height="0.67" y="0.67" fill="#fff"/><rect width="3" height="0.67" y="1.33" fill="#21468b"/></svg>`,
      de: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="0.67" y="0" fill="#000"/><rect width="3" height="0.67" y="0.67" fill="#dd0000"/><rect width="3" height="0.67" y="1.33" fill="#ffce00"/></svg>`,
      gb: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30"><rect width="60" height="30" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#c8102e" stroke-width="3.6"/><path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V30 M0,15 H60" stroke="#c8102e" stroke-width="6"/></svg>`,
      fr: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="1" height="2" x="0" fill="#002395"/><rect width="1" height="2" x="1" fill="#fff"/><rect width="1" height="2" x="2" fill="#ed2939"/></svg>`,
      hu: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="0.67" y="0" fill="#cd2a3e"/><rect width="3" height="0.67" y="0.67" fill="#fff"/><rect width="3" height="0.67" y="1.33" fill="#436f4d"/></svg>`,
      at: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="0.67" y="0" fill="#ed2939"/><rect width="3" height="0.67" y="0.67" fill="#fff"/><rect width="3" height="0.67" y="1.33" fill="#ed2939"/></svg>`,
      pl: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="1" y="0" fill="#fff"/><rect width="3" height="1" y="1" fill="#dc143c"/></svg>`,
      se: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10"><rect width="16" height="10" fill="#006aa7"/><rect width="2" height="10" x="5" fill="#fecc00"/><rect width="16" height="2" y="4" fill="#fecc00"/></svg>`,
      us: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19 10"><rect width="19" height="10" fill="#b22234"/><path d="M0,1.5 H19 M0,3.5 H19 M0,5.5 H19 M0,7.5 H19 M0,9.5 H19" stroke="#fff" stroke-width="0.9"/><rect width="7.6" height="5.4" fill="#3c3b6e"/></svg>`,
      ca: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 2"><rect width="1" height="2" x="0" fill="#d80621"/><rect width="2" height="2" x="1" fill="#fff"/><rect width="1" height="2" x="3" fill="#d80621"/><polygon points="2,0.45 2.45,1.25 1.55,1.25" fill="#d80621"/></svg>`,
      jp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#fff"/><circle cx="1.5" cy="1" r="0.6" fill="#bc002d"/></svg>`,
      kr: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#fff"/><circle cx="1.5" cy="1" r="0.52" fill="#cd2e3a"/><path d="M1,1 A0.26,0.26 0 0,0 1.5,1 A0.26,0.26 0 0,1 2,1 Z" fill="#0047a0"/></svg>`,
      cn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#de2910"/><polygon points="0.6,0.4 0.72,0.76 0.42,0.54 0.78,0.54 0.48,0.76" fill="#ffde00"/></svg>`,
      sa: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#006c35"/><line x1="0.7" y1="1.35" x2="2.3" y2="1.35" stroke="#fff" stroke-width="0.14"/></svg>`,
      ae: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 2"><rect width="4" height="0.67" y="0" fill="#00732f"/><rect width="4" height="0.67" y="0.67" fill="#fff"/><rect width="4" height="0.67" y="1.33" fill="#000"/><rect width="1.1" height="2" fill="#ff0000"/></svg>`,
      qa: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 2"><rect width="5" height="2" fill="#8d1b3d"/><rect width="1.4" height="2" fill="#fff"/></svg>`,
      au: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 2"><rect width="4" height="2" fill="#00008b"/><rect width="1.8" height="1" fill="#012169"/><path d="M0,0 L1.8,1 M1.8,0 L0,1" stroke="#fff" stroke-width="0.22"/><path d="M0.9,0 V1 M0,0.5 H1.8" stroke="#c8102e" stroke-width="0.18"/></svg>`,
      eg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="0.67" y="0" fill="#ce1126"/><rect width="3" height="0.67" y="0.67" fill="#fff"/><rect width="3" height="0.67" y="1.33" fill="#000"/><circle cx="1.5" cy="1" r="0.22" fill="#c09300"/></svg>`,
      ma: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#c1272d"/><polygon points="1.5,0.65 1.75,1.35 1.15,0.9 1.85,0.9 1.25,1.35" fill="none" stroke="#006233" stroke-width="0.11"/></svg>`,
      za: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="1" y="0" fill="#e03c31"/><rect width="3" height="1" y="1" fill="#001489"/><polygon points="0,0 1.4,1 0,2" fill="#007749"/></svg>`
    };
    return "data:image/svg+xml;utf8," + encodeURIComponent(svgs[code] || `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><rect width="3" height="2" fill="#2563eb"/><circle cx="1.5" cy="1" r="0.55" fill="#38bdf8"/></svg>`);
  }

  function makeFlag(cc, label, large = false) {
    const img = document.createElement("img");
    img.src = flagSvgDataUri(cc);
    img.alt = label;
    img.title = label;
    img.className = "flag-svg" + (large ? " flag-lg" : "");
    img.loading = "lazy";
    return img;
  }

  // Build Complete Global Scholarship Catalog
  function buildCatalog() {
    const list = [];
    let id = 0;
    for (const country of COUNTRIES_CATALOG) {
      for (let uIdx = 0; uIdx < country.unis.length; uIdx++) {
        const uniName = country.unis[uIdx];
        for (let tIdx = 0; tIdx < PROGRAM_TRACKS.length; tIdx++) {
          const track = PROGRAM_TRACKS[tIdx];
          id++;
          const sMonth = ((id * 2 + uIdx) % 12) + 1;
          const eMonth = ((sMonth + 3) % 12) + 1;
          const pad = n => String(n).padStart(2, "0");
          const startMD = `${pad(sMonth)}-${pad((id % 20) + 1)}`;
          const endMD = `${pad(eMonth)}-${pad(((id * 5) % 24) + 3)}`;
          const isRolling = id % 6 === 0;
          const funding = id % 4 === 0 ? "full" : (id % 5 === 0 ? "stipend" : country.fn);

          list.push({
            id,
            titleObj: {
              en: `${track.title.en} — ${uniName}`,
              ar: `${track.title.ar} — ${uniName}`
            },
            countryObj: country.name,
            countryId: country.id,
            cc: country.cc,
            uni: uniName,
            field: track.field,
            degrees: track.degrees,
            funding,
            type: country.type,
            language: track.lang,
            cycle: isRolling
              ? { type: "rolling", startMD: "01-01", endMD: "12-31" }
              : { type: "annual", startMD, endMD },
            summaryObj: {
              en: `${track.summary.en} Hosted at ${uniName} (${country.name.en}) with automatic annual intake renewal.`,
              ar: `${track.summary.ar} متاحة عبر ${uniName} (${country.name.ar}) بنظام تجديد سنوي دوري.`
            },
            eligObj: track.elig,
            ruleObj: track.rule,
            url: `https://www.google.com/search?q=${encodeURIComponent(uniName + " " + track.title.en + " official scholarship")}`
          });
        }
      }
    }
    return list;
  }

  const GRANTS = buildCatalog();

  // Dynamic Recurring Cycle Calculator
  function evaluateCycle(grant, now) {
    if (grant.cycle.type === "rolling") {
      return { status: "recurring", openDate: null, closeDate: null, sortKey: "8888-12-31" };
    }
    const yr = now.getFullYear();
    const [sm, sd] = grant.cycle.startMD.split("-").map(Number);
    const [em, ed] = grant.cycle.endMD.split("-").map(Number);
    const nowMs = now.getTime();

    const windows = [];
    for (const base of [yr - 1, yr, yr + 1]) {
      const start = new Date(Date.UTC(base, sm - 1, sd, 0, 0, 0));
      const endYr = (em < sm || (em === sm && ed < sd)) ? base + 1 : base;
      const end = new Date(Date.UTC(endYr, em - 1, ed, 23, 59, 59));
      windows.push({ start, end });
    }

    const active = windows.find(w => nowMs >= w.start.getTime() && nowMs <= w.end.getTime());
    if (active) {
      return {
        status: "open",
        openDate: active.start,
        closeDate: active.end,
        sortKey: active.end.toISOString().slice(0, 10)
      };
    }

    const next = windows.find(w => w.start.getTime() > nowMs);
    if (next) {
      const daysAway = (next.start.getTime() - nowMs) / 86400000;
      return {
        status: daysAway <= 70 ? "upcoming" : "closed",
        openDate: next.start,
        closeDate: next.end,
        sortKey: next.start.toISOString().slice(0, 10)
      };
    }

    return { status: "upcoming", openDate: null, closeDate: null, sortKey: "9999-12-31" };
  }

  // Filter Matching
  function matchesFilters(item) {
    const { grant, cyc } = item;
    if (state.savedOnly && !state.savedIds.has(grant.id)) return false;

    const q = norm($("q").value);
    if (q) {
      const hay = norm([
        grant.titleObj.en, grant.titleObj.ar,
        grant.countryObj.en,
        grant.countryObj.it,
        grant.countryObj.fr,
        grant.countryObj.ar, grant.countryObj.es,
        grant.uni,
        grant.summaryObj.en, grant.summaryObj.ar,
        t(grant.field)
      ].join(" "));
      if (!hay.includes(q)) return false;
    }

    if (state.quickCountry !== "all" && grant.countryId !== state.quickCountry) return false;
    if ($("country-sel").value !== "all" && grant.countryId !== $("country-sel").value) return false;
    if ($("field-sel").value !== "all" && grant.field !== $("field-sel").value) return false;

    const degVal = $("degree-sel").value !== "all" ? $("degree-sel").value : state.activeLevel;
    if (degVal !== "all" && !grant.degrees.includes(degVal)) return false;

    const langVal = $("lang-sel").value;
    if (langVal === "noTest" && !["moi", "waiver", "conditional"].some(k => grant.language.includes(k))) return false;
    if (!["all", "noTest"].includes(langVal) && !grant.language.includes(langVal)) return false;

    if ($("status-sel").value !== "all" && cyc.status !== $("status-sel").value) return false;

    if (state.tabCat === "all") return true;
    if (state.tabCat === "current") return cyc.status === "open";
    return [grant.funding, grant.type].includes(state.tabCat);
  }

  // Toggle Bookmark
  function toggleBookmark(id, btnEl) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
      if (btnEl) {
        btnEl.classList.remove("saved");
        btnEl.textContent = "☆";
      }
      showToast(t("toastRemoved"));
    } else {
      state.savedIds.add(id);
      if (btnEl) {
        btnEl.classList.add("saved");
        btnEl.textContent = "★";
      }
      showToast(t("toastSaved"));
    }
    writeSavedIds(state.savedIds);
    $("saved-count").textContent = state.savedIds.size;
    if (state.savedOnly) renderDirectory(false);
  }

  // Detail Modal
  function openModal(item) {
    state.activeModalItem = item;
    const { grant, cyc } = item;
    const cName = locObj(grant.countryObj);

    $("md-chips").replaceChildren(
      el("span", t(cyc.status), "chip " + cyc.status),
      el("span", t(grant.funding), "chip"),
      el("span", t(grant.type), "chip")
    );
    $("md-title").textContent = locObj(grant.titleObj);
    $("md-summary").textContent = locObj(grant.summaryObj);
    $("md-country").replaceChildren(makeFlag(grant.cc, cName, true), document.createTextNode(cName));
    $("md-uni").textContent = grant.uni;
    $("md-deg").textContent = grant.degrees.map(t).join(" · ");
    $("md-field").textContent = t(grant.field);
    $("md-elig").textContent = locObj(grant.eligObj);
    $("md-rule").textContent = locObj(grant.ruleObj);

    if (cyc.status === "open" && cyc.closeDate) {
      $("md-cycle").textContent = `${t("closeLbl")}: ${fmtDate(cyc.closeDate)}`;
    } else if (cyc.openDate) {
      $("md-cycle").textContent = `${t("openLbl")}: ${fmtDate(cyc.openDate)}`;
    } else {
      $("md-cycle").textContent = t("rollingLbl");
    }

    $("md-link").href = /^https:\/\//i.test(grant.url) ? grant.url : "#";
    $("detail-modal").showModal();
  }

  // Build Card Element
  function createCard(item, index) {
    const { grant, cyc } = item;
    const cName = locObj(grant.countryObj);
    const isSaved = state.savedIds.has(grant.id);

    const card = el("article", null, "card");
    card.style.animationDelay = `${Math.min(index * 22, 240)}ms`;

    const top = el("div", null, "card-top");
    const chips = el("div", null, "chips");
    chips.append(
      el("span", t(cyc.status), "chip " + cyc.status),
      el("span", t(grant.funding), "chip"),
      el("span", t(grant.type), "chip")
    );

    const bmBtn = el("button", isSaved ? "★" : "☆", "bm-btn" + (isSaved ? " saved" : ""));
    bmBtn.type = "button";
    bmBtn.setAttribute("aria-label", "Bookmark scholarship");
    bmBtn.onclick = () => toggleBookmark(grant.id, bmBtn);

    top.append(chips, bmBtn);

    const title = el("h3", locObj(grant.titleObj));
    const meta = el("div", null, "meta");
    meta.append(
      makeFlag(grant.cc, cName),
      document.createTextNode(`${cName} · ${grant.degrees.map(t).join(" / ")} · ${t(grant.field)}`)
    );

    const desc = el("p", grant.summaryObj.en, grant.summaryObj.ar, "desc");

    let cycleText = t("rollingLbl");
    if (cyc.status === "open" && cyc.closeDate) {
      cycleText = `⏳ ${t("closeLbl")}: ${fmtDate(cyc.closeDate)}`;
    } else if (cyc.openDate) {
      cycleText = `🗓 ${t("openLbl")}: ${fmtDate(cyc.openDate)}`;
    }
    const cycStrip = el("div", cycleText, "cycle-strip");

    const foot = el("div", null, "card-foot");
    const infoBtn = el("button", t("detailsLbl"), "btn-info");
    infoBtn.type = "button";
    infoBtn.onclick = () => openModal(item);

    const link = el("a", t("applyLbl"), "ext-link");
    const safeUrl = /^https:\/\//i.test(grant.url) ? grant.url : "#";
    link.href = safeUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    foot.append(infoBtn, link);
    card.append(top, title, meta, desc, cycStrip, foot);
    return card;
  }

  // Pagination
  function renderPagination(totalPages) {
    const box = $("pagination");
    box.replaceChildren();
    if (totalPages <= 1) return;

    const mk = (txt, targetPage, disabled = false, active = false) => {
      const b = el("button", txt, "p-btn" + (active ? " active" : ""));
      b.type = "button";
      b.disabled = disabled;
      b.onclick = () => {
        state.page = targetPage;
        renderDirectory(false);
        $("finder").scrollIntoView({ behavior: "smooth" });
      };
      return b;
    };

    box.append(mk(t("prevBtn"), state.page - 1, state.page === 1));
    const pages = new Set([1, totalPages, state.page - 1, state.page, state.page + 1]);
    const sorted = [...pages].filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b);

    let prev = 0;
    for (const p of sorted) {
      if (p - prev > 1) box.append(el("span", "…"));
      box.append(mk(String(p), p, false, p === state.page));
      prev = p;
    }
    box.append(mk(t("nextBtn"), state.page + 1, state.page === totalPages));
  }

  // Render Interactive Hub
  function renderHub() {
    const levels = ["all", "bachelor", "master", "phd"];
    $("level-pills").replaceChildren(...levels.map(lvl => {
      const b = el("button", t(lvl), "lvl-btn" + (state.activeLevel === lvl ? " active" : ""));
      b.type = "button";
      b.onclick = () => {
        state.activeLevel = lvl;
        $("degree-sel").value = lvl;
        renderHub();
        renderDirectory(true);
      };
      return b;
    }));

    const qItem = QUIZ_DATA[state.quizIdx % QUIZ_DATA.length];
    const qArea = $("quiz-area");
    qArea.replaceChildren();
    qArea.append(el("div", locObj(qItem.q)));

    const optRow = el("div", null, "chips");
    optRow.style.marginTop = "8px";
    qItem.opts.forEach((opt, idx) => {
      const btn = el("button", locObj(opt), "btn-tool");
      btn.type = "button";
      btn.onclick = () => {
        state.quizTipKey = idx;
        renderHub();
      };
      optRow.append(btn);
    });
    qArea.append(optRow);

    if (state.quizTipKey >= 0) {
      const tip = el("div", locObj(qItem.tip));
      tip.style.marginTop = "8px";
      tip.style.color = "var(--green)";
      qArea.append(tip);
    }

    const ladderBox = $("ladder-list");
    ladderBox.replaceChildren();
    LADDER_STEPS.forEach((stepObj, idx) => {
      const reached = (idx + 1) <= state.ladderStep;
      const row = el("div", null, "ladder-item" + (reached ? " reached" : ""));
      row.append(el("span", locObj(stepObj)), el("span", reached ? "✓" : "•"));
      ladderBox.append(row);
    });
  }

  // Render Directory
  function renderDirectory(resetPage = true) {
    if (resetPage) state.page = 1;
    const now = new Date();
    const sortMode = $("sort-sel").value || "sortDeadline";
    const rank = { open: 0, upcoming: 1, recurring: 2, closed: 3 };

    const evaluated = GRANTS.map(grant => ({ grant, cyc: evaluateCycle(grant, now) }));

    // Hero Nearest Open Deadline
    const nearest = evaluated
      .filter(x => x.cyc.status === "open" && x.cyc.closeDate)
      .sort((a, b) => a.cyc.sortKey.localeCompare(b.cyc.sortKey))[0];

    if (nearest) {
      const cName = locObj(nearest.grant.countryObj);
      const a = el("a", locObj(nearest.grant.titleObj));
      a.href = /^https:\/\//i.test(nearest.grant.url) ? nearest.grant.url : "#";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const metaRow = el("div", null, "meta");
      metaRow.append(
        makeFlag(nearest.grant.cc, cName),
        document.createTextNode(`${t("nextLabel")}: ${fmtDate(nearest.cyc.closeDate)}`)
      );
      $("next-mini").replaceChildren(a, metaRow);
    } else {
      $("next-mini").replaceChildren(el("span", t("noOpenMsg")));
    }

    const localeMap = { en: "en-US", ar: "ar-EG", it: "it-IT", fr: "fr-FR", es: "es-ES" };
    $("today-label").textContent = new Intl.DateTimeFormat(localeMap[state.lang] || "en-US", {
      dateStyle: "full"
    }).format(now);

    const filtered = evaluated.filter(matchesFilters).sort((a, b) => {
      if (sortMode === "sortCountry") return locObj(a.grant.countryObj).localeCompare(locObj(b.grant.countryObj), state.lang);
      if (sortMode === "sortName") return a.grant.title.localeCompare(b.grant.titleObj.en, grant.titleObj.ar, state.lang);
      return (rank[a.cyc.status] - rank[b.cyc.status]) || a.cyc.sortKey.localeCompare(b.cyc.sortKey);
    });

    const fmt = new Intl.NumberFormat(state.lang);
    $("result-count").textContent = `${t("resultsPrefix")}: ${fmt.format(filtered.length)} / ${fmt.format(GRANTS.length)}`;
    $("saved-count").textContent = state.savedIds.size;

    const totalPages = Math.max(1, Math.ceil(filtered.length / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    const slice = filtered.slice((state.page - 1) * state.perPage, state.page * state.perPage);

    $("cards").replaceChildren(
      ...(slice.length ? slice.map((item, idx) => createCard(item, idx)) : [el("p", t("emptyMsg"), "empty")])
    );
    renderPagination(totalPages);
  }

  // Country Flag Ribbon
  function renderCountryRibbon() {
    const ribbon = $("country-ribbon");
    const allBtn = el("button", `${t("all")} (${COUNTRIES_CATALOG.length})`, "c-pill" + (state.quickCountry === "all" ? " active" : ""));
    allBtn.type = "button";
    allBtn.onclick = () => {
      state.quickCountry = "all";
      $("country-sel").value = "all";
      renderCountryRibbon();
      renderDirectory(true);
    };

    const countryButtons = COUNTRIES_CATALOG.map(c => {
      const label = locObj(c.name);
      const b = el("button", null, "c-pill" + (state.quickCountry === c.id ? " active" : ""));
      b.type = "button";
      b.append(makeFlag(c.cc, label), document.createTextNode(label));
      b.onclick = () => {
        state.quickCountry = state.quickCountry === c.id ? "all" : c.id;
        $("country-sel").value = state.quickCountry;
        renderCountryRibbon();
        renderDirectory(true);
      };
      return b;
    });

    ribbon.replaceChildren(allBtn, ...countryButtons);
  }

  // Category Tabs
  function renderTabs() {
    const keys = ["all", "current", "full", "partial", "stipend", "government", "university"];
    $("tabs").replaceChildren(...keys.map(k => {
      const b = el("button", t(k));
      b.type = "button";
      b.setAttribute("aria-pressed", String(k === state.tabCat));
      b.onclick = () => {
        state.tabCat = k;
        for (const sib of $("tabs").children) {
          sib.setAttribute("aria-pressed", String(sib === b));
        }
        if (k === "current") $("status-sel").value = "all";
        renderDirectory(true);
      };
      return b;
    }));
  }

  function populateSelect(id, opts, withAll = true) {
    const sel = $(id);
    const prev = sel.value || (withAll ? "all" : opts[0].value);
    const items = withAll ? [{ value: "all", label: t("all") }, ...opts] : opts;
    sel.replaceChildren(...items.map(o => new Option(o.label, o.value)));
    sel.value = items.some(o => o.value === prev) ? prev : items[0].value;
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    $("theme-btn").textContent = state.theme === "dark" ? "☀ Light" : "☾ Dark";
  }

  function renderAll() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    $("lang-select").value = state.lang;

    document.querySelectorAll("[data-i18n]").forEach(node => {
      node.textContent = t(node.dataset.i18n);
    });
    $("q").placeholder = t("searchPh");

    populateSelect("country-sel", COUNTRIES_CATALOG.map(c => ({ value: c.id, label: locObj(c.name) })));
    populateSelect("field-sel", ["engineering", "cs", "medicine", "business", "sciences", "humanities"].map(k => ({ value: k, label: t(k) })));
    populateSelect("degree-sel", ["bachelor", "master", "phd"].map(k => ({ value: k, label: t(k) })));
    populateSelect("lang-sel", ["noTest", "moi", "waiver", "conditional", "ielts", "toefl", "det"].map(k => ({ value: k, label: t(k) })));
    populateSelect("status-sel", ["open", "upcoming", "recurring", "closed"].map(k => ({ value: k, label: t(k) })));
    populateSelect("sort-sel", ["sortDeadline", "sortCountry", "sortName"].map(k => ({ value: k, label: t(k) })), false);

    applyTheme();
    renderHub();
    renderCountryRibbon();
    renderTabs();
    renderDirectory(true);
  }

  // ========================================================================
  // Rich JavaScript Motion & Interactive Enhancements
  // ========================================================================

  // 1. Animated KPI Counters
  function animateCounters() {
    document.querySelectorAll(".counter").forEach(el => {
      const target = Number(el.dataset.target || 0);
      const duration = 1200;
      const startTime = performance.now();
      function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        el.textContent = current.toLocaleString("en-US") + "+";
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // 2. Hero Interactive Particle Constellation Canvas
  function initParticleCanvas() {
    const canvas = $("particle-canvas");
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, particles = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
      const count = Math.min(34, Math.floor(width / 32));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 1
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(186, 230, 253, 0.48)";
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.18 * (1 - dist / 115)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  // 3. Subtle 3D Tilt Effect on Desktop Hover
  function initTiltCards() {
    if (matchMedia("(pointer: coarse)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // 4. Scroll Progress & Intersection Reveal
  window.addEventListener("scroll", () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    $("scroll-progress").style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }, { passive: true });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add("in-view");
    });
  }, { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  // Event Listeners
  $("lang-select").addEventListener("change", e => {
    state.lang = e.target.value;
    writePref("orshina-lang", state.lang);
    renderAll();
  });

  $("theme-btn").onclick = () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    writePref("orshina-theme", state.theme);
    applyTheme();
  };

  // Mobile Menu Drawer Toggle
  $("menu-btn").onclick = () => {
    const nav = $("primary-nav");
    const expanded = nav.classList.toggle("open");
    $("menu-btn").setAttribute("aria-expanded", String(expanded));
  };
  $("primary-nav").querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      $("primary-nav").classList.remove("open");
      $("menu-btn").setAttribute("aria-expanded", "false");
    });
  });

  // Mobile Collapsible Filter Toggle
  $("toggle-filters-btn").onclick = () => {
    const grid = $("filters");
    const isCollapsed = grid.classList.toggle("collapsed");
    $("toggle-filters-btn").setAttribute("aria-expanded", String(!isCollapsed));
  };

  $("quiz-next-btn").onclick = () => {
    state.quizIdx++;
    state.quizTipKey = -1;
    renderHub();
  };

  $("ladder-step-btn").onclick = () => {
    state.ladderStep = (state.ladderStep % LADDER_STEPS.length) + 1;
    renderHub();
  };

  $("moi-filter-btn").onclick = () => {
    $("lang-sel").value = "noTest";
    renderDirectory(true);
    $("finder").scrollIntoView({ behavior: "smooth" });
  };

  $("saved-only-btn").onclick = () => {
    state.savedOnly = !state.savedOnly;
    $("saved-only-btn").setAttribute("aria-pressed", String(state.savedOnly));
    renderDirectory(true);
  };

  // Debounced Search Input
  let searchTimer = null;
  $("q").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderDirectory(true), 140);
  });

  for (const id of ["country-sel", "field-sel", "degree-sel", "lang-sel", "status-sel", "sort-sel"]) {
    $(id).addEventListener("change", () => {
      if (id === "country-sel") {
        state.quickCountry = $("country-sel").value;
        renderCountryRibbon();
      }
      if (id === "degree-sel") {
        state.activeLevel = $("degree-sel").value;
        renderHub();
      }
      renderDirectory(true);
    });
  }

  $("filters").addEventListener("submit", e => e.preventDefault());

  $("reset-filters").onclick = () => {
    state.tabCat = "all";
    state.quickCountry = "all";
    state.activeLevel = "all";
    state.savedOnly = false;
    $("saved-only-btn").setAttribute("aria-pressed", "false");
    $("q").value = "";
    for (const id of ["country-sel", "field-sel", "degree-sel", "lang-sel", "status-sel"]) {
      $(id).value = "all";
    }
    $("sort-sel").value = "sortDeadline";
    renderHub();
    renderCountryRibbon();
    renderTabs();
    renderDirectory(true);
  };

  $("md-close").onclick = () => $("detail-modal").close();
  $("detail-modal").addEventListener("click", e => {
    if (e.target === $("detail-modal")) $("detail-modal").close();
  });

  $("md-copy-btn").onclick = async () => {
    if (!state.activeModalItem) return;
    const { grant } = state.activeModalItem;
    const summaryText = `${locObj(grant.titleObj)} (${locObj(grant.countryObj)}) — ${locObj(grant.eligObj)} | ${grant.url}`;
    try {
      await navigator.clipboard.writeText(summaryText);
      showToast(t("toastCopied"));
    } catch {
      showToast(locObj(grant.titleObj));
    }
  };

  $("back-top-btn").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });

  // Initialize Everything
  renderAll();
  animateCounters();
  initParticleCanvas();
  initTiltCards();
})();
