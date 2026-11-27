(() => {
  const DATA = window.CITS_DATA;
  const app = document.getElementById("app");
  if (!DATA || !app) {
    if (app) {
      app.innerHTML = "<p style='padding:20px;font-family:sans-serif'>Data or #app container missing. Check data.js and index.html.</p>";
    }
    return;
  }

  const state = {
    currency: "GBP",
    country: "All",
    spainRegion: "All Regions",
    homeType: "All",
    maxPriceGbp: 200000,
    license: "All",
    teamFilter: "All",
    selectedParkId: DATA.parks[0]?.id || "saydo-manhattan",
    selectedHomeId: DATA.homes[0]?.id || "willerby-malton-2024",
    selectedPlotIndex: 1,
    shortlist: DATA.homes[0] ? [DATA.homes[0].id] : [],
    selectionBannerVisible: true,
    openFaqIndex: 0,
    termsOpen: false,
    lightbox: { open: false, items: [], index: 0 },
    lastFocusEl: null
  };

  function brandLogoSvg(sizeClass = "w-11 h-11") {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="${sizeClass} shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="citsSunGrad" x1="12" y1="8" x2="52" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FBBF24" />
            <stop offset="100%" stop-color="#D97706" />
          </linearGradient>
          <linearGradient id="citsWaveGrad" x1="8" y1="42" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0C4A6E" />
            <stop offset="100%" stop-color="#0369A1" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#0F172A" />
        <circle cx="32" cy="28" r="11" fill="url(#citsSunGrad)" />
        <path d="M32 9V13M32 43V47M13 28H17M47 28H51M18.6 14.6L21.4 17.4M42.6 38.6L45.4 41.4M45.4 14.6L42.6 17.4M21.4 38.6L18.6 41.4" stroke="#FBBF24" stroke-width="2.4" stroke-linecap="round" />
        <path d="M10 45C16.5 41.5 23.5 41.5 32 45C40.5 48.5 47.5 48.5 54 45V53H10V45Z" fill="url(#citsWaveGrad)" />
        <path d="M12 45C18 42.2 24 42.2 32 45C40 47.8 46 47.8 52 45" stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round" />
      </svg>
    `;
  }

  function getInitials(name) {
    return String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join("");
  }

  function fmtPriceFromGbp(gbp) {
    if (state.currency === "GBP") {
      return `£${Number(gbp).toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
    }
    const eur = Number(gbp) * DATA.settings.eurPerGbp;
    return `€${eur.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  }

  function fmtEur(eur) {
    const eurStr = `€${Number(eur).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (state.currency === "EUR") return eurStr;
    const gbp = Number(eur) * DATA.settings.gbpPerEur;
    return `${eurStr} (~£${gbp.toLocaleString("en-GB", { maximumFractionDigits: 0 })})`;
  }

  function imgTag(photo, extraClass = "w-full h-full object-cover object-center") {
    const fallback = photo.fallbackSrc || "./benidorm-4-scaled.jpg";
    return `
      <img
        src="${photo.src}"
        alt="${photo.alt}"
        loading="lazy"
        class="${extraClass}"
        onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallback}';}else{this.style.opacity='0.25';}"
      />
    `;
  }

  function openLightbox(items, index = 0, triggerEl = null) {
    if (!items || !items.length) return;
    state.lastFocusEl = triggerEl || document.activeElement;
    state.lightbox = { open: true, items, index };
    renderLightbox();
  }

  function closeLightbox() {
    state.lightbox.open = false;
    renderLightbox();
    if (state.lastFocusEl && typeof state.lastFocusEl.focus === "function") {
      state.lastFocusEl.focus();
    }
  }

  function stepLightbox(delta) {
    const len = state.lightbox.items.length;
    if (!len) return;
    state.lightbox.index = (state.lightbox.index + delta + len) % len;
    renderLightbox();
  }

  function renderLightbox() {
    const el = document.getElementById("lightbox");
    if (!el) return;
    if (!state.lightbox.open) {
      el.className = "hidden";
      el.style.cssText = "";
      el.innerHTML = "";
      return;
    }

    const { items, index } = state.lightbox;
    const current = items[index];
    el.className = "fixed inset-0 z-50 bg-slate-950/95 flex flex-col justify-between p-4 sm:p-6 text-white";
    el.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.96);color:#ffffff;padding:18px;display:flex;flex-direction:column;justify-content:space-between;overflow:auto;backdrop-filter:blur(6px);";

    el.innerHTML = `
      <div class="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold mr-2">${index + 1} of ${items.length}</span>
          <span class="text-sm text-stone-200 font-medium">${current.caption || current.alt || ""}</span>
        </div>
        <button id="lb-close" type="button" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition">Close (Esc)</button>
      </div>

      <div class="relative flex-1 my-4 mx-auto w-full max-w-5xl flex items-center justify-center">
        <div class="w-full max-h-[66vh] overflow-hidden rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center shadow-2xl">
          ${imgTag(current, "w-full max-h-[66vh] object-contain")}
        </div>
        <button id="lb-prev" type="button" aria-label="Previous photo" class="absolute left-3 w-11 h-11 rounded-full bg-slate-900/85 hover:bg-amber-500 hover:text-slate-950 text-white border border-white/15 font-bold transition flex items-center justify-center">←</button>
        <button id="lb-next" type="button" aria-label="Next photo" class="absolute right-3 w-11 h-11 rounded-full bg-slate-900/85 hover:bg-amber-500 hover:text-slate-950 text-white border border-white/15 font-bold transition flex items-center justify-center">→</button>
      </div>

      <div class="flex gap-2.5 overflow-x-auto pb-1 max-w-5xl w-full mx-auto justify-center">
        ${items.map((p, i) => `
          <button data-lb-thumb="${i}" type="button" class="flex-none w-24 h-16 p-0.5 rounded-xl overflow-hidden bg-slate-800 border-2 transition ${i === index ? "border-amber-400 opacity-100 scale-105" : "border-transparent opacity-60 hover:opacity-90"}">
            ${imgTag(p, "w-full h-full object-cover rounded-lg")}
          </button>
        `).join("")}
      </div>
    `;

    const closeBtn = document.getElementById("lb-close");
    const prevBtn = document.getElementById("lb-prev");
    const nextBtn = document.getElementById("lb-next");

    if (closeBtn) closeBtn.onclick = closeLightbox;
    if (prevBtn) prevBtn.onclick = () => stepLightbox(-1);
    if (nextBtn) nextBtn.onclick = () => stepLightbox(1);

    el.querySelectorAll("[data-lb-thumb]").forEach(btn => {
      btn.onclick = () => {
        state.lightbox.index = Number(btn.dataset.lbThumb);
        renderLightbox();
      };
    });

    if (closeBtn) closeBtn.focus();
  }

  function renderTermsModal() {
    if (!state.termsOpen) return "";
    return `
      <div id="terms-modal" class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white text-slate-800 rounded-3xl max-w-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col">
          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div>
              <div class="font-editorial text-xl font-bold">Terms & Conditions</div>
              <div class="text-xs text-stone-300">${DATA.settings.legalName} trading as ${DATA.settings.brandName}</div>
            </div>
            <button id="btn-close-terms" type="button" class="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition">
              Close
            </button>
          </div>
          <div class="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm leading-relaxed">
            <div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950">
              <strong>Company Details:</strong> ${DATA.settings.legalName} (Reg. No. ${DATA.settings.companyNumber}, VAT ${DATA.settings.vatNumber}). Registered Office: ${DATA.settings.registeredOffice}. Trading Address: ${DATA.settings.tradingAddress}.
            </div>
            ${(DATA.termsSections || []).map(sec => `
              <div class="border-b border-stone-100 pb-3.5 space-y-1">
                <h3 class="font-bold text-slate-900 text-sm">${sec.title}</h3>
                <p class="text-slate-600 text-xs sm:text-sm">${sec.body}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (state.lightbox.open) closeLightbox();
      if (state.termsOpen) {
        state.termsOpen = false;
        render();
      }
    }
    if (!state.lightbox.open) return;
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  function getSelectedPlotObj() {
    return DATA.groundRents[state.selectedPlotIndex] || DATA.groundRents[1] || DATA.groundRents[0];
  }

  function getSelectedPlotLabel() {
    const r = getSelectedPlotObj();
    return `${r.plotSize} (${fmtEur(r.monthlyEur)}/mo)`;
  }

  function renderSelectionBar() {
    if (!state.selectionBannerVisible) return "";
    const park = DATA.parks.find(p => p.id === state.selectedParkId) || DATA.parks[0];
    const home = DATA.homes.find(h => h.id === state.selectedHomeId) || DATA.homes[0];
    return `
      <div class="bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 border-b border-amber-200/80">
        <div class="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-700">
            <span class="inline-flex items-center gap-1.5 font-bold text-amber-900">
              <span class="w-2 h-2 rounded-full bg-amber-500"></span> Your Custom Package:
            </span>
            <span>Park: <strong class="text-slate-900">${park ? park.name : "None"}</strong></span>
            <span class="text-stone-300">|</span>
            <span>Home: <strong class="text-slate-900">${home ? home.name : "None"}</strong></span>
            <span class="text-stone-300">|</span>
            <span>Plot: <strong class="text-slate-900">${getSelectedPlotLabel()}</strong></span>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-jump-enquiry" type="button" class="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition">
              Request Quote
            </button>
            <button id="btn-dismiss-selection" type="button" class="px-2.5 py-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-600 border border-stone-200 text-xs font-medium transition">
              Hide
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderTeamCard(member) {
    const initials = getInitials(member.name);
    const isUk = member.group === "UK Team";
    return `
      <article class="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-sm card-lift flex flex-col justify-between space-y-4">
        <div class="space-y-3.5">
          <div class="flex items-center gap-3.5">
            <div class="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 ${isUk ? "bg-gradient-to-br from-sky-900 to-slate-900 text-amber-300" : "bg-gradient-to-br from-amber-600 to-amber-700 text-white"} flex items-center justify-center font-editorial font-bold text-lg shadow-sm border border-stone-200">
              <span aria-hidden="true">${initials}</span>
              ${member.photo ? `
                <img
                  src="${member.photo}"
                  alt="${member.name} — ${member.role}"
                  loading="lazy"
                  class="absolute inset-0 w-full h-full object-cover object-center"
                  onerror="this.remove();"
                />
              ` : ""}
            </div>
            <div class="min-w-0">
              <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${isUk ? "bg-sky-50 text-sky-900 border border-sky-200/80" : "bg-amber-50 text-amber-900 border border-amber-200/80"}">
                ${member.group}
              </span>
              <h3 class="font-editorial text-lg font-bold text-slate-900 mt-1 truncate">${member.name}</h3>
              <div class="text-xs font-semibold text-sky-800">${member.role}</div>
            </div>
          </div>

          <div class="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
            <span>📍</span>
            <span>${member.region}</span>
          </div>

          <p class="text-xs text-slate-600 leading-relaxed border-t border-stone-100 pt-3">
            ${member.bio}
          </p>
        </div>
      </article>
    `;
  }

  function render() {
    const activeRegionObj = (DATA.spainRegions || []).find(r => r.name === state.spainRegion) || DATA.spainRegions?.[0];

    const filteredHomes = DATA.homes.filter(h => {
      const park = DATA.parks.find(p => p.id === h.parkId);
      const matchCountry = state.country === "All" || (park && park.country === state.country);
      const matchRegion = state.spainRegion === "All Regions" || (park && park.spainRegion === state.spainRegion);
      const matchType = state.homeType === "All" || h.type === state.homeType;
      const matchPrice = Number(h.priceGbp) <= Number(state.maxPriceGbp);
      const matchLicense = state.license === "All" || h.license === state.license;
      return matchCountry && matchRegion && matchType && matchPrice && matchLicense;
    });

    const filteredParks = DATA.parks.filter(p => {
      const matchCountry = state.country === "All" || p.country === state.country;
      const matchRegion = state.spainRegion === "All Regions" || p.spainRegion === state.spainRegion;
      const matchLicense = state.license === "All" || p.license === state.license;
      return matchCountry && matchRegion && matchLicense;
    });

    const allTeam = DATA.team || [];
    const ukTeam = allTeam.filter(m => m.group === "UK Team");
    const euTeam = allTeam.filter(m => m.group === "European Team");

    const comparedHomes = DATA.homes.filter(h => state.shortlist.includes(h.id)).slice(0, 3);
    const activePark = DATA.parks.find(p => p.id === state.selectedParkId) || DATA.parks[0];
    const activeHome = DATA.homes.find(h => h.id === state.selectedHomeId) || DATA.homes[0];
    const activePlot = getSelectedPlotObj();
    const heroPhoto = DATA.settings.heroPhoto || DATA.parks[0]?.photos[0];
    const quoteOne = DATA.quotes?.[0];
    const quoteTwo = DATA.quotes?.[1];
    const rentInfo = DATA.groundRentDetails || {};
    const travelInfo = DATA.travelHandHolding || {};

    app.innerHTML = `
      <div id="top-anchor"></div>

      <!-- Top Utility Bar -->
      <div class="bg-slate-900 text-stone-300 text-xs border-b border-slate-800">
        <div class="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Freephone: <strong class="text-white">${DATA.settings.freephone}</strong></span>
            <span class="text-slate-600">•</span>
            <span>Intl: <strong class="text-white">${DATA.settings.internationalPhone}</strong></span>
            <span class="hidden md:inline text-slate-600">•</span>
            <span class="hidden md:inline">Mobile: <strong class="text-white">${DATA.settings.mobilePhone}</strong></span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span>${DATA.settings.openingHours}</span>
            <span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-400/30 font-semibold">
              ${DATA.settings.closureNotice}
            </span>
          </div>
        </div>
      </div>

      <!-- End of Season Sale Strip -->
      <div class="bg-gradient-to-r from-amber-500 via-amber-400 to-orange-400 text-slate-950 text-xs font-bold">
        <div class="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <span>${DATA.settings.saleBanner}</span>
          <button id="btn-sale-enquiry" type="button" class="underline hover:no-underline font-extrabold">
            Find Out More →
          </button>
        </div>
      </div>

      <!-- Sticky Header with Logo & Navigation -->
      <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-sm">
        <div class="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <a href="#top-anchor" class="flex items-center gap-3 group">
            ${brandLogoSvg("w-11 h-11 shadow-sm")}
            <div>
              <div class="font-editorial font-bold text-xl text-slate-900 tracking-tight leading-none">${DATA.settings.brandName}</div>
              <div class="text-xs text-amber-700 font-semibold mt-1">${DATA.settings.tagline}</div>
            </div>
          </a>

          <nav class="hidden xl:flex items-center gap-5 text-xs font-semibold text-slate-600">
            ${(DATA.navLinks || []).map(link => `<a href="${link.href}" class="hover:text-sky-900 transition">${link.label}</a>`).join("")}
            <button id="btn-open-terms-nav" type="button" class="hover:text-sky-900 transition font-semibold">Terms & Conditions</button>
          </nav>

          <div class="flex items-center gap-2.5">
            <button id="btn-currency" type="button" class="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 border border-stone-300/80 text-xs font-bold transition">
              ${state.currency === "GBP" ? "£ GBP ⇄ € EUR" : "€ EUR ⇄ £ GBP"}
            </button>
            <button id="btn-book-top" type="button" class="px-4 py-2 rounded-xl bg-sky-900 hover:bg-sky-800 text-white text-xs font-semibold shadow-sm transition">
              Book a Viewing
            </button>
          </div>
        </div>
        ${renderSelectionBar()}
      </header>

      <main class="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-14">

        <!-- Editorial Hero with Strong Hook, Logo & Feature Photo -->
        <section class="relative rounded-3xl overflow-hidden bg-slate-950 text-white shadow-xl border border-slate-800">
          ${heroPhoto ? imgTag(heroPhoto, "absolute inset-0 w-full h-full object-cover opacity-40") : ""}
          <div class="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-sky-950/55"></div>

          <div class="relative z-10 p-7 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-8 space-y-5">
              <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm">
                ${brandLogoSvg("w-6 h-6")}
                <span class="text-xs font-semibold text-amber-200">12-Month Residential Parks • ${DATA.settings.under30kBanner}</span>
              </div>

              <h1 class="font-editorial text-3xl sm:text-5xl font-bold text-white leading-[1.12]">
                Wake Up to Sun, Freedom & a Turnkey Home in Europe—Without the Stress.
              </h1>

              <p class="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                From palm-lined plots at <strong class="text-white">Saydo Manhattan</strong> and coastal <strong class="text-white">Fuengirola</strong> to 0% payment plans on many properties, no property taxes or solicitor fees on the home itself, and Julie's free travel hand-holding—we make owning in the sun straightforward from day one.
              </p>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <a href="#parks-section" class="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-md transition">
                  Explore Parks & Regions
                </a>
                <a href="#homes-section" class="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold backdrop-blur-sm transition">
                  Browse Homes & Lodges
                </a>
              </div>

              <p class="text-xs text-slate-300/90 pt-2 border-t border-white/10">
                ${DATA.settings.rateNote}
              </p>
            </div>

            <div class="lg:col-span-4">
              <div class="rounded-2xl overflow-hidden bg-slate-900/90 border border-white/15 shadow-2xl">
                <div class="aspect-[4/3] overflow-hidden">
                  ${heroPhoto ? imgTag(heroPhoto, "w-full h-full object-cover") : ""}
                </div>
                <div class="p-4 space-y-1.5 text-xs">
                  <div class="text-amber-300 font-bold uppercase tracking-wider text-[10px]">Featured Highlight</div>
                  <div class="font-editorial text-base font-bold text-white">Saydo Manhattan & Costa del Sol</div>
                  <p class="text-slate-300 leading-relaxed">Open 12 months • 256m² plots • ~50–55 mins to Málaga Airport</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Inspiring Lifestyle Quote Banner -->
        ${quoteOne ? `
          <blockquote class="rounded-3xl bg-gradient-to-r from-amber-50 via-white to-sky-50/70 border border-amber-200/80 p-6 sm:p-8 text-center shadow-sm space-y-2">
            <p class="font-editorial italic text-lg sm:text-2xl text-slate-900 max-w-3xl mx-auto leading-relaxed">
              “${quoteOne.text}”
            </p>
            <footer class="text-xs font-bold uppercase tracking-wider text-amber-800">
              — ${quoteOne.attribution}
            </footer>
          </blockquote>
        ` : ""}

        <!-- Search & Filter Bar -->
        <section class="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-editorial text-xl font-bold text-slate-900">Tailor Your Search</h2>
              <p class="text-xs text-slate-500">Filter by Spanish region, home style, budget, or license type</p>
            </div>
            <div class="flex items-center gap-3">
              <span class="px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold">
                ${filteredHomes.length} Homes • ${filteredParks.length} Parks
              </span>
              <button id="btn-reset-filters" type="button" class="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold transition">
                Reset
              </button>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-sm">
            <label class="space-y-1.5">
              <span class="text-xs font-semibold text-slate-600 block">Spanish Region</span>
              <select id="filter-spain-region" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 bg-stone-50/70 focus:bg-white focus:border-sky-800 outline-none">
                ${(DATA.spainRegions || []).map(r => `<option value="${r.name}" ${state.spainRegion === r.name ? "selected" : ""}>${r.countLabel}</option>`).join("")}
              </select>
            </label>
            <label class="space-y-1.5">
              <span class="text-xs font-semibold text-slate-600 block">Home Style</span>
              <select id="filter-type" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 bg-stone-50/70 focus:bg-white focus:border-sky-800 outline-none">
                ${["All", "Mobile Home", "Lodge"].map(t => `<option value="${t}" ${state.homeType === t ? "selected" : ""}>${t === "All" ? "All Styles" : t}</option>`).join("")}
              </select>
            </label>
            <label class="space-y-1.5">
              <span class="text-xs font-semibold text-slate-600 block">Maximum Budget</span>
              <select id="filter-price" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 bg-stone-50/70 focus:bg-white focus:border-sky-800 outline-none">
                <option value="200000" ${state.maxPriceGbp === 200000 ? "selected" : ""}>Any budget</option>
                <option value="60000" ${state.maxPriceGbp === 60000 ? "selected" : ""}>Up to ${fmtPriceFromGbp(60000)}</option>
                <option value="110000" ${state.maxPriceGbp === 110000 ? "selected" : ""}>Up to ${fmtPriceFromGbp(110000)}</option>
              </select>
            </label>
            <label class="space-y-1.5">
              <span class="text-xs font-semibold text-slate-600 block">Park License</span>
              <select id="filter-license" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 bg-stone-50/70 focus:bg-white focus:border-sky-800 outline-none">
                ${["All", "12-Month Residential"].map(l => `<option value="${l}" ${state.license === l ? "selected" : ""}>${l === "All" ? "All Licenses" : l}</option>`).join("")}
              </select>
            </label>
          </div>

          ${activeRegionObj ? `
            <div class="rounded-xl bg-sky-50/80 border border-sky-200/80 p-3.5 text-xs text-slate-700 leading-relaxed">
              <strong class="text-sky-950">${activeRegionObj.name}:</strong> ${activeRegionObj.note}
            </div>
          ` : ""}
        </section>

        <!-- Featured Parks -->
        <section id="parks-section" class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Destinations & Spanish Regions</span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Featured Parks Across Spain</h2>
            </div>
            <p class="text-xs text-slate-500">Tap any park photo to open the full gallery</p>
          </div>

          <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            ${filteredParks.map(p => {
              const isSelected = p.id === state.selectedParkId;
              return `
                <article class="group bg-white rounded-2xl border-2 ${isSelected ? "border-amber-500 ring-4 ring-amber-500/10" : "border-stone-200/90"} overflow-hidden shadow-sm card-lift flex flex-col justify-between">
                  <div>
                    <div class="relative aspect-[16/10] bg-stone-100 overflow-hidden cursor-pointer" data-open-park="${p.id}">
                      ${imgTag(p.photos[0], "w-full h-full object-cover object-center img-zoom")}
                      <div class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-semibold">
                        ${p.setting}
                      </div>
                      <div class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/90 text-slate-900 text-[11px] font-bold shadow-sm">
                        📷 ${p.photos.length}
                      </div>
                    </div>

                    <div class="p-4 space-y-2.5">
                      <div class="text-[11px] font-semibold text-sky-800">${p.region}</div>
                      <h3 class="font-editorial text-lg font-bold text-slate-900">${p.name}</h3>
                      <p class="text-xs text-slate-600 leading-relaxed">${p.summary}</p>
                      <div class="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/70 rounded-lg px-2.5 py-1.5">
                        ${p.subletting}
                      </div>

                      <ul class="space-y-1 pt-2 border-t border-stone-100 text-[11px] text-slate-600">
                        ${(p.essentials || []).map(item => `
                          <li class="flex items-start gap-1.5">
                            <span class="text-amber-600 font-bold">•</span>
                            <span>${item}</span>
                          </li>
                        `).join("")}
                      </ul>
                    </div>
                  </div>

                  <div class="px-4 pb-4 pt-3 border-t border-stone-100 bg-stone-50/60 space-y-2.5">
                    <div class="flex items-baseline justify-between">
                      <span class="text-xs text-slate-500">Ground rent from</span>
                      <span class="text-sm font-bold text-slate-900">${fmtEur(p.startingMonthlyEur)}<span class="text-xs font-normal text-slate-500">/mo</span></span>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <button data-pick-park="${p.id}" type="button" class="py-2 px-2.5 rounded-xl text-xs font-bold transition ${isSelected ? "bg-amber-600 text-white shadow-sm" : "bg-white hover:bg-stone-100 text-slate-800 border border-stone-300"}">
                        ${isSelected ? "Selected ✓" : "Select Park"}
                      </button>
                      <button data-open-park="${p.id}" type="button" class="py-2 px-2.5 rounded-xl bg-sky-900 hover:bg-sky-800 text-white text-xs font-semibold transition">
                        Gallery
                      </button>
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>

        <!-- Mobile Homes & Lodges -->
        <section id="homes-section" class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Turnkey Models & 0% Finance</span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Mobile Homes & Residential Lodges</h2>
            </div>
            <p class="text-xs text-slate-500">Includes export transport, siting & utility connection</p>
          </div>

          <div class="grid md:grid-cols-2 gap-6">
            ${filteredHomes.map(h => {
              const isPicked = h.id === state.selectedHomeId;
              const isSaved = state.shortlist.includes(h.id);
              return `
                <article class="group bg-white rounded-2xl border-2 ${isPicked ? "border-amber-500 ring-4 ring-amber-500/10" : "border-stone-200/90"} overflow-hidden shadow-sm card-lift flex flex-col justify-between">
                  <div>
                    <div class="relative aspect-[16/10] bg-stone-100 overflow-hidden cursor-pointer" data-open-home="${h.id}">
                      ${imgTag(h.photos[0], "w-full h-full object-cover object-center img-zoom")}
                      <div class="absolute top-3 left-3 px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold shadow-sm">
                        ${h.badge || h.type}
                      </div>
                      <div class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-semibold">
                        📷 ${h.photos.length} Photos
                      </div>
                    </div>

                    <div class="p-5 sm:p-6 space-y-4">
                      <div class="flex items-start justify-between gap-3">
                        <div>
                          <h3 class="font-editorial text-xl font-bold text-slate-900">${h.name}</h3>
                          <p class="text-xs text-slate-500 mt-0.5">${h.type} • ${h.dimensions} • ${h.bedrooms} Bed • ${h.bathrooms || 2} Bath</p>
                        </div>
                        <div class="text-right">
                          <div class="text-xs text-slate-400">Turnkey Guide</div>
                          <div class="text-xl font-bold text-sky-900">${fmtPriceFromGbp(h.priceGbp)}</div>
                        </div>
                      </div>

                      <div class="grid sm:grid-cols-2 gap-3 pt-3 border-t border-stone-100 text-xs">
                        <div class="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3 space-y-1">
                          <div class="font-bold text-emerald-950">Included in Price</div>
                          ${(h.included || []).map(inc => `<div class="text-emerald-900">✓ ${inc}</div>`).join("")}
                        </div>
                        <div class="rounded-xl bg-stone-50 border border-stone-200/80 p-3 space-y-1">
                          <div class="font-bold text-slate-800">Optional Extras & Options</div>
                          ${(h.optionalExtras || []).map(ext => `<div class="text-slate-600">+ ${ext}</div>`).join("")}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="px-5 sm:px-6 pb-5 pt-3 border-t border-stone-100 bg-stone-50/60 flex flex-wrap gap-2">
                    <button data-pick-home="${h.id}" type="button" class="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition ${isPicked ? "bg-amber-600 text-white shadow-sm" : "bg-sky-900 hover:bg-sky-800 text-white"}">
                      ${isPicked ? "Selected Home ✓" : "Select This Home"}
                    </button>
                    <button data-save-home="${h.id}" type="button" class="py-2.5 px-3.5 rounded-xl bg-white hover:bg-stone-100 text-slate-800 border border-stone-300 text-xs font-semibold transition">
                      ${isSaved ? "Shortlisted ★" : "Shortlist ☆"}
                    </button>
                    <button data-open-home="${h.id}" type="button" class="py-2.5 px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold transition">
                      Photos (${h.photos.length})
                    </button>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>

        <!-- Personal Travel Hand-Holding Service -->
        <section id="travel-service-section" class="bg-gradient-to-br from-sky-950 via-slate-900 to-sky-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="max-w-2xl space-y-2">
              <span class="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-xs font-bold">
                ${travelInfo.freeBadge || "FREE Service"} • Personal Travel Agent: ${travelInfo.agentName || "Julie"}
              </span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-white">${travelInfo.title || "Personal Travel Hand-Holding Service"}</h2>
              <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${travelInfo.description || ""}</p>
            </div>
            <button id="btn-travel-enquiry" type="button" class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow transition">
              Speak With Our Team
            </button>
          </div>

          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            ${(travelInfo.checklist || []).map(item => `
              <div class="rounded-2xl bg-white/10 border border-white/15 p-3.5 font-medium text-stone-100">
                ✓ ${item}
              </div>
            `).join("")}
          </div>

          <div class="rounded-2xl bg-slate-950/60 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-300">
            <div><strong class="text-amber-300">Direct Contact:</strong> ${travelInfo.contactLine || ""}</div>
            <div class="text-stone-400">${travelInfo.travelAdvisory || ""}</div>
          </div>
        </section>

        <!-- How Buying & Siting Works -->
        <section id="how-it-works-section" class="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Simple Route to Ownership</span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">How Buying & Siting Works</h2>
            </div>
            <p class="text-xs text-slate-500">UK showground viewings • English-speaking teams • No property tax or solicitor fees on the home</p>
          </div>

          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${(DATA.buyingSteps || []).map(item => `
              <div class="rounded-2xl bg-stone-50/90 border border-stone-200/80 p-5 space-y-2.5">
                <div class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-sky-900 text-amber-300 font-bold text-xs shadow-sm">
                  ${item.step}
                </div>
                <h3 class="font-editorial text-lg font-bold text-slate-900">${item.title}</h3>
                <p class="text-xs text-slate-600 leading-relaxed">${item.detail}</p>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- Meet the UK & European Team -->
        <section id="team-section" class="space-y-6">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">People Behind Caravans in the Sun™</span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Meet Our UK & European Team</h2>
              <p class="text-xs text-slate-500 mt-1">Dedicated specialists supporting you across the UK, Spain, Portugal, France, Italy, and Greece.</p>
            </div>

            <div class="flex flex-wrap gap-2">
              ${[
                { key: "All", label: `All Team (${allTeam.length})` },
                { key: "UK Team", label: `UK Team (${ukTeam.length})` },
                { key: "European Team", label: `European Team (${euTeam.length})` }
              ].map(tab => `
                <button data-team-tab="${tab.key}" type="button" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${state.teamFilter === tab.key ? "bg-sky-900 text-white shadow-sm" : "bg-white hover:bg-stone-100 text-slate-700 border border-stone-300"}">
                  ${tab.label}
                </button>
              `).join("")}
            </div>
          </div>

          ${(state.teamFilter === "All" || state.teamFilter === "UK Team") ? `
            <div class="space-y-3">
              <div class="flex items-center gap-2">
                <h3 class="font-editorial text-xl font-bold text-slate-900">Meet the UK Team</h3>
                <span class="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 text-xs font-bold">${ukTeam.length}</span>
              </div>
              <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                ${ukTeam.map(renderTeamCard).join("")}
              </div>
            </div>
          ` : ""}

          ${(state.teamFilter === "All" || state.teamFilter === "European Team") ? `
            <div class="space-y-3 pt-2">
              <div class="flex items-center gap-2">
                <h3 class="font-editorial text-xl font-bold text-slate-900">Meet the European Team</h3>
                <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">${euTeam.length}</span>
              </div>
              <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                ${euTeam.map(renderTeamCard).join("")}
              </div>
            </div>
          ` : ""}
        </section>

        <!-- Seasonal Buying & European Christmas Guides -->
        <section id="guides-section" class="space-y-5">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Lifestyle & Timing Insights</span>
            <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Seasonal Buying & Holiday Traditions</h2>
          </div>

          <div class="grid md:grid-cols-2 gap-6">
            ${(DATA.editorialGuides || []).map(guide => `
              <article class="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-7 shadow-sm space-y-4">
                <span class="inline-block px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
                  ${guide.badge}
                </span>
                <h3 class="font-editorial text-xl font-bold text-slate-900">${guide.title}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${guide.summary}</p>
                <ul class="space-y-1.5 pt-2 border-t border-stone-100 text-xs text-slate-700">
                  ${(guide.points || []).map(pt => `
                    <li class="flex items-start gap-2">
                      <span class="text-amber-600 font-bold">•</span>
                      <span>${pt}</span>
                    </li>
                  `).join("")}
                </ul>
              </article>
            `).join("")}
          </div>
        </section>

        <!-- Real Customer Stories -->
        <section id="stories-section" class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Resident Perspectives</span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Customer Stories & Life in the Sun</h2>
            </div>
            <p class="text-xs text-slate-500">What buyers value across Andalusia and the Costa Blanca</p>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            ${(DATA.customerStories || []).map(story => `
              <article class="bg-white rounded-2xl border border-stone-200/90 p-6 shadow-sm card-lift flex flex-col justify-between space-y-4">
                <div class="space-y-3">
                  <div class="inline-block px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200/80 text-[11px] font-bold">
                    ★ ${story.highlight}
                  </div>
                  <p class="font-editorial italic text-sm sm:text-base text-slate-800 leading-relaxed">
                    “${story.quote}”
                  </p>
                </div>
                <div class="pt-3 border-t border-stone-100">
                  <div class="font-bold text-slate-900 text-sm">${story.name}</div>
                  <div class="text-xs text-sky-800 font-medium">${story.location}</div>
                  <div class="text-[11px] text-slate-500 mt-0.5">${story.home}</div>
                </div>
              </article>
            `).join("")}
          </div>

          ${quoteTwo ? `
            <div class="rounded-2xl bg-sky-950 text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <p class="font-editorial italic text-base sm:text-lg text-amber-100">
                “${quoteTwo.text}”
              </p>
              <span class="text-xs uppercase tracking-wider font-bold text-amber-300">— ${quoteTwo.attribution}</span>
            </div>
          ` : ""}
        </section>

        <!-- Ground Rents, What It Covers & Interest-Free Plans -->
        <section id="costs-section" class="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="max-w-2xl space-y-1.5">
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">What Your Annual Ground Rent Covers</span>
              <h2 class="font-editorial text-2xl font-bold text-slate-900">Indicative Ground Rents, Services & Payment Plans</h2>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${rentInfo.summary || ""}</p>
            </div>
            <div class="rounded-2xl bg-sky-50 border border-sky-200/80 px-4 py-3 text-xs">
              <div class="text-sky-900 font-semibold">One-off Handover Water Meter Fee</div>
              <div class="text-base font-bold text-sky-950 mt-0.5">${fmtEur(DATA.oneOffWaterMeterEur)}</div>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs bg-stone-50/80 border border-stone-200/80 rounded-2xl p-4">
            ${(rentInfo.facilities || []).map(item => `
              <div class="flex items-start gap-2 text-slate-700">
                <span class="text-amber-600 font-bold">✓</span>
                <span>${item}</span>
              </div>
            `).join("")}
          </div>

          <div class="rounded-2xl bg-amber-50 border border-amber-200/90 p-4 text-xs sm:text-sm text-amber-950 font-medium">
            <strong>Finance, Plot Deposits & Part Exchange:</strong> ${rentInfo.financeNote || ""}
          </div>

          <div class="overflow-x-auto rounded-2xl border border-stone-200">
            <table class="w-full text-left text-xs sm:text-sm border-collapse">
              <thead class="bg-stone-50 text-slate-600 border-b border-stone-200">
                <tr>
                  <th class="py-3 px-4 font-semibold">Plot Size & Category</th>
                  <th class="py-3 px-4 font-semibold">Monthly Rent</th>
                  <th class="py-3 px-4 font-semibold">Annual Rent</th>
                  <th class="py-3 px-4 font-semibold hidden md:table-cell">Notes</th>
                  <th class="py-3 px-4 font-semibold text-right">Select</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                ${DATA.groundRents.map((r, idx) => {
                  const chosen = idx === state.selectedPlotIndex;
                  return `
                    <tr class="${chosen ? "bg-amber-50/70" : "hover:bg-stone-50/70"} transition">
                      <td class="py-3.5 px-4 font-bold text-slate-900">${r.plotSize}</td>
                      <td class="py-3.5 px-4 font-semibold text-sky-900">${fmtEur(r.monthlyEur)}</td>
                      <td class="py-3.5 px-4 text-slate-700">${fmtEur(r.annualEur)}</td>
                      <td class="py-3.5 px-4 text-xs text-slate-500 hidden md:table-cell">${r.billingNote || ""}</td>
                      <td class="py-3.5 px-4 text-right">
                        <button data-pick-plot-idx="${idx}" type="button" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${chosen ? "bg-amber-600 text-white shadow-sm" : "bg-stone-100 hover:bg-stone-200 text-slate-800"}">
                          ${chosen ? "Selected ✓" : "Choose Plot"}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>

          <div class="rounded-2xl bg-stone-900 text-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div class="space-y-1">
              <div class="text-xs text-amber-300 font-semibold">Selected Plot Estimate (${activePlot.plotSize})</div>
              <div class="text-sm text-stone-300">
                First-year ground rent (${fmtEur(activePlot.annualEur)}) + one-off water meter (${fmtEur(DATA.oneOffWaterMeterEur)})
              </div>
            </div>
            <div class="text-right">
              <div class="text-xs text-stone-400">Combined Park Setup + Year 1 Rent</div>
              <div class="text-lg sm:text-xl font-bold text-amber-400">${fmtEur(Number(activePlot.annualEur) + Number(DATA.oneOffWaterMeterEur))}</div>
            </div>
          </div>
        </section>

        <!-- Shortlist & Enquiry Split Section -->
        <div class="grid lg:grid-cols-5 gap-6 items-start">
          <section class="lg:col-span-2 bg-white rounded-3xl border border-stone-200/90 p-6 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="font-editorial text-xl font-bold text-slate-900">Your Shortlist (${comparedHomes.length})</h2>
              <span class="text-xs text-slate-400">Up to 3 homes</span>
            </div>
            ${comparedHomes.length === 0 ? `
              <p class="text-xs text-slate-500 py-4">Tap <strong>Shortlist ☆</strong> on any mobile home or lodge above to compare specifications side-by-side.</p>
            ` : `
              <div class="space-y-3">
                ${comparedHomes.map(ch => `
                  <div class="rounded-2xl bg-stone-50 p-4 border border-stone-200/80 space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                      <div class="font-bold text-slate-900 text-sm">${ch.name}</div>
                      <span class="text-xs font-bold text-sky-900">${fmtPriceFromGbp(ch.priceGbp)}</span>
                    </div>
                    <div class="text-xs text-slate-600">${ch.type} • ${ch.dimensions} • ${ch.bedrooms} Bed</div>
                    <div class="text-[11px] text-emerald-800 font-medium">${ch.license}</div>
                  </div>
                `).join("")}
              </div>
            `}
          </section>

          <section id="enquiry-section" class="lg:col-span-3 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-5">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Personal Consultation</span>
              <h2 class="font-editorial text-2xl font-bold text-slate-900 mt-0.5">Book a Viewing Trip or Request a Callback</h2>
              <p class="text-xs text-slate-500 mt-1">Speak directly with our team on <strong>${DATA.settings.freephone}</strong> or email <strong>${DATA.settings.email}</strong>.</p>
            </div>

            <form id="enquiry-form" class="grid sm:grid-cols-2 gap-4 text-sm">
              <label class="space-y-1">
                <span class="text-xs font-semibold text-slate-700">Full Name</span>
                <input required name="name" placeholder="e.g. Sarah Jenkins" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 focus:border-sky-800 outline-none" />
              </label>
              <label class="space-y-1">
                <span class="text-xs font-semibold text-slate-700">Email Address</span>
                <input required type="email" name="email" placeholder="you@example.com" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 focus:border-sky-800 outline-none" />
              </label>
              <label class="space-y-1">
                <span class="text-xs font-semibold text-slate-700">Phone Number (Optional)</span>
                <input name="phone" placeholder="+44 7..." class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 focus:border-sky-800 outline-none" />
              </label>
              <label class="space-y-1">
                <span class="text-xs font-semibold text-slate-700">Preferred Appointment</span>
                <select name="visitType" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 bg-stone-50 focus:bg-white focus:border-sky-800 outline-none">
                  <option>In-Person Park Viewing Trip (Spain)</option>
                  <option>UK Showground Visit (Brookside Business Park)</option>
                  <option>Video / Phone Consultation</option>
                </select>
              </label>
              <label class="sm:col-span-2 space-y-1">
                <span class="text-xs font-semibold text-slate-700">Selected Park, Home & Plot</span>
                <input name="selectionSummary" readonly value="${activePark ? activePark.name : ""} • ${activeHome ? activeHome.name : ""} • ${getSelectedPlotLabel()}" class="w-full rounded-xl border border-amber-300 px-3.5 py-2.5 bg-amber-50/80 text-amber-950 font-medium text-xs" />
              </label>
              <button type="submit" class="sm:col-span-2 py-3 px-5 rounded-xl bg-sky-900 hover:bg-sky-800 text-white font-bold shadow-md transition">
                Prepare Email & Viewing Summary
              </button>
            </form>
            <div id="enquiry-confirmation" class="hidden rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-950 leading-relaxed"></div>
          </section>
        </div>

        <!-- Expanded FAQ Accordion -->
        <section id="faq-section" class="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Buyer Guide</span>
              <h2 class="font-editorial text-2xl font-bold text-slate-900 mt-0.5">Frequently Asked Questions</h2>
            </div>
            <button id="btn-open-terms-faq" type="button" class="text-xs font-bold text-sky-900 underline hover:no-underline">
              Read Full Terms & Conditions →
            </button>
          </div>
          <div class="divide-y divide-stone-200 border-t border-b border-stone-200">
            ${(DATA.faqs || []).map((faq, idx) => {
              const isOpen = state.openFaqIndex === idx;
              return `
                <div class="py-4">
                  <button data-faq-idx="${idx}" type="button" class="w-full flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-slate-900 hover:text-sky-900">
                    <span>${faq.q}</span>
                    <span class="text-amber-600 text-lg font-bold">${isOpen ? "−" : "+"}</span>
                  </button>
                  ${isOpen ? `<p class="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">${faq.a}</p>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </section>
      </main>

      <!-- Comprehensive Brand Footer -->
      <footer class="bg-slate-950 text-stone-300 mt-14 border-t border-slate-800">
        <div class="max-w-6xl mx-auto px-4 py-12 grid sm:grid-cols-2 lg:grid-cols-5 gap-8 text-xs">
          <div class="lg:col-span-2 space-y-3.5">
            <div class="flex items-center gap-3">
              ${brandLogoSvg("w-11 h-11")}
              <div>
                <div class="font-editorial text-xl font-bold text-white leading-none">${DATA.settings.brandName}</div>
                <div class="text-[11px] text-amber-300 mt-1">${DATA.settings.tagline}</div>
              </div>
            </div>
            <p class="text-stone-400 leading-relaxed">
              Trading name of <strong class="text-stone-200">${DATA.settings.legalName}</strong> (Company No. ${DATA.settings.companyNumber}, VAT No. ${DATA.settings.vatNumber}).
            </p>
            <div class="text-[11px] text-stone-400 space-y-1">
              <div><strong class="text-stone-300">UK Showground:</strong> ${DATA.settings.showgroundAddress}</div>
              <div><strong class="text-stone-300">Trading Office:</strong> ${DATA.settings.tradingAddress}</div>
              <div><strong class="text-stone-300">Registered Office:</strong> ${DATA.settings.registeredOffice}</div>
            </div>
            <div class="pt-1">
              <div class="font-bold text-white mb-1.5">Sign up to our Newsletter!</div>
              <form id="newsletter-form" class="flex gap-2 max-w-sm">
                <input required type="email" name="newsletterEmail" placeholder="Enter your email" class="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:border-amber-400 outline-none" />
                <button type="submit" class="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition">Join</button>
              </form>
              <div id="newsletter-msg" class="hidden text-emerald-300 text-[11px] mt-1.5"></div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="font-bold text-white uppercase tracking-wider">General</div>
            <ul class="space-y-1 text-stone-400">
              ${(DATA.footerColumns?.general || []).map(item => `<li><a href="#faq-section" class="hover:text-amber-300 transition">${item}</a></li>`).join("")}
            </ul>
          </div>

          <div class="space-y-2">
            <div class="font-bold text-white uppercase tracking-wider">Mobile Homes & Locations</div>
            <ul class="space-y-1 text-stone-400">
              ${(DATA.footerColumns?.mobileHomes || []).slice(0, 6).map(item => `<li><a href="#homes-section" class="hover:text-amber-300 transition">${item}</a></li>`).join("")}
            </ul>
            <div class="font-bold text-white uppercase tracking-wider pt-2">Locations</div>
            <div class="flex flex-wrap gap-1.5 text-stone-400">
              ${(DATA.footerColumns?.locations || []).map(loc => `<span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px]">${loc}</span>`).join("")}
            </div>
          </div>

          <div class="space-y-2">
            <div class="font-bold text-white uppercase tracking-wider">Contact</div>
            <div>Freephone: <strong class="text-white">${DATA.settings.freephone}</strong></div>
            <div>International: <strong class="text-white">${DATA.settings.internationalPhone}</strong></div>
            <div>Mobile: <strong class="text-white">${DATA.settings.mobilePhone}</strong></div>
            <div>Email: <strong class="text-amber-300">${DATA.settings.email}</strong></div>
            <div class="pt-1 text-stone-400">${DATA.settings.openingHours}</div>
            <div class="text-rose-300 font-medium">${DATA.settings.closureNotice}</div>
            <div class="pt-2 flex flex-wrap gap-2">
              <button id="btn-open-terms-footer" type="button" class="underline text-stone-300 hover:text-amber-300">Terms & Conditions</button>
              <span>•</span>
              <a href="#faq-section" class="underline text-stone-300 hover:text-amber-300">Privacy Policy</a>
              <span>•</span>
              <a href="#top-anchor" class="underline text-stone-300 hover:text-amber-300">Sitemap</a>
            </div>
          </div>
        </div>
      </footer>

      ${renderTermsModal()}
    `;

    const openTerms = () => { state.termsOpen = true; render(); };
    const closeTerms = () => { state.termsOpen = false; render(); };

    const tNav = document.getElementById("btn-open-terms-nav");
    const tFaq = document.getElementById("btn-open-terms-faq");
    const tFoot = document.getElementById("btn-open-terms-footer");
    const tClose = document.getElementById("btn-close-terms");
    if (tNav) tNav.onclick = openTerms;
    if (tFaq) tFaq.onclick = openTerms;
    if (tFoot) tFoot.onclick = openTerms;
    if (tClose) tClose.onclick = closeTerms;

    app.querySelectorAll("[data-team-tab]").forEach(btn => {
      btn.onclick = () => {
        state.teamFilter = btn.dataset.teamTab || "All";
        render();
      };
    });

    const currBtn = document.getElementById("btn-currency");
    if (currBtn) {
      currBtn.onclick = () => {
        state.currency = state.currency === "GBP" ? "EUR" : "GBP";
        render();
      };
    }

    const resetBtn = document.getElementById("btn-reset-filters");
    if (resetBtn) {
      resetBtn.onclick = () => {
        state.country = "All";
        state.spainRegion = "All Regions";
        state.homeType = "All";
        state.maxPriceGbp = 200000;
        state.license = "All";
        render();
      };
    }

    const fRegion = document.getElementById("filter-spain-region");
    const fType = document.getElementById("filter-type");
    const fPrice = document.getElementById("filter-price");
    const fLicense = document.getElementById("filter-license");

    if (fRegion) fRegion.onchange = () => { state.spainRegion = fRegion.value; render(); };
    if (fType) fType.onchange = () => { state.homeType = fType.value; render(); };
    if (fPrice) fPrice.onchange = () => { state.maxPriceGbp = Number(fPrice.value); render(); };
    if (fLicense) fLicense.onchange = () => { state.license = fLicense.value; render(); };

    app.querySelectorAll("[data-pick-park]").forEach(btn => {
      btn.onclick = () => {
        state.selectedParkId = btn.dataset.pickPark || state.selectedParkId;
        state.selectionBannerVisible = true;
        render();
      };
    });

    app.querySelectorAll("[data-open-park]").forEach(el => {
      el.onclick = e => {
        const parkId = el.dataset.openPark;
        const park = DATA.parks.find(p => p.id === parkId);
        if (park && park.photos) {
          openLightbox(park.photos, 0, e.currentTarget);
        }
      };
    });

    app.querySelectorAll("[data-pick-home]").forEach(btn => {
      btn.onclick = () => {
        state.selectedHomeId = btn.dataset.pickHome || state.selectedHomeId;
        state.selectionBannerVisible = true;
        render();
      };
    });

    app.querySelectorAll("[data-save-home]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.saveHome;
        if (!id) return;
        if (state.shortlist.includes(id)) {
          state.shortlist = state.shortlist.filter(x => x !== id);
        } else if (state.shortlist.length < 3) {
          state.shortlist.push(id);
        }
        render();
      };
    });

    app.querySelectorAll("[data-open-home]").forEach(el => {
      el.onclick = e => {
        const homeId = el.dataset.openHome;
        const home = DATA.homes.find(h => h.id === homeId);
        if (home && home.photos) {
          openLightbox(home.photos, 0, e.currentTarget);
        }
      };
    });

    app.querySelectorAll("[data-pick-plot-idx]").forEach(btn => {
      btn.onclick = () => {
        state.selectedPlotIndex = Number(btn.dataset.pickPlotIdx);
        state.selectionBannerVisible = true;
        render();
      };
    });

    app.querySelectorAll("[data-faq-idx]").forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.faqIdx);
        state.openFaqIndex = state.openFaqIndex === idx ? -1 : idx;
        render();
      };
    });

    const jumpEnquiry = () => document.getElementById("enquiry-section")?.scrollIntoView({ behavior: "smooth" });
    const bookTop = document.getElementById("btn-book-top");
    const saleBtn = document.getElementById("btn-sale-enquiry");
    const travelBtn = document.getElementById("btn-travel-enquiry");
    const jumpBtn = document.getElementById("btn-jump-enquiry");
    const dismissBtn = document.getElementById("btn-dismiss-selection");

    if (bookTop) bookTop.onclick = jumpEnquiry;
    if (saleBtn) saleBtn.onclick = jumpEnquiry;
    if (travelBtn) travelBtn.onclick = jumpEnquiry;
    if (jumpBtn) jumpBtn.onclick = jumpEnquiry;
    if (dismissBtn) {
      dismissBtn.onclick = () => {
        state.selectionBannerVisible = false;
        render();
      };
    }

    const form = document.getElementById("enquiry-form");
    if (form) {
      form.onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = String(fd.get("name") || "").trim();
        const email = String(fd.get("email") || "").trim();
        const phone = String(fd.get("phone") || "Not provided").trim();
        const visitType = String(fd.get("visitType") || "");
        const selectionSummary = String(fd.get("selectionSummary") || "");
        const subject = encodeURIComponent(`Viewing & Quote Request — ${name}`);
        const body = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nAppointment: ${visitType}\nSelection: ${selectionSummary}`
        );
        const mailtoHref = `mailto:${DATA.settings.email}?subject=${subject}&body=${body}`;

        const box = document.getElementById("enquiry-confirmation");
        if (box) {
          box.className = "rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-950 leading-relaxed space-y-2";
          box.innerHTML = `
            <strong class="text-sm block">✓ Enquiry Prepared for ${name}</strong>
            <div>Appointment: <strong>${visitType}</strong> • Package: <strong>${selectionSummary}</strong></div>
            <div class="pt-1">
              <a href="${mailtoHref}" class="inline-block px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold transition">
                Open Email to ${DATA.settings.email} →
              </a>
            </div>
          `;
        }
      };
    }

    const nlForm = document.getElementById("newsletter-form");
    if (nlForm) {
      nlForm.onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(nlForm);
        const msg = document.getElementById("newsletter-msg");
        if (msg) {
          msg.className = "text-emerald-300 text-[11px] mt-1.5";
          msg.textContent = `Subscribed ${fd.get("newsletterEmail")} to Caravans in the Sun™ updates.`;
          nlForm.reset();
        }
      };
    }
  }

  render();
})();
