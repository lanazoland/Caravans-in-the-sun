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
    homeType: "All",
    maxPriceGbp: 200000,
    license: "All",
    selectedParkId: DATA.parks[0]?.id || "saydo-manhattan",
    selectedHomeId: DATA.homes[0]?.id || "willerby-malton-2024",
    selectedPlotIndex: 1,
    shortlist: DATA.homes[0] ? [DATA.homes[0].id] : [],
    selectionBannerVisible: true,
    openFaqIndex: 0,
    lightbox: { open: false, items: [], index: 0 },
    lastFocusEl: null
  };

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
    return `<img src="${photo.src}" alt="${photo.alt}" loading="lazy" class="${extraClass}" onerror="this.onerror=null;this.style.opacity='0.35';" />`;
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

  document.addEventListener("keydown", e => {
    if (!state.lightbox.open) return;
    if (e.key === "Escape") closeLightbox();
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

  function render() {
    const filteredHomes = DATA.homes.filter(h => {
      const park = DATA.parks.find(p => p.id === h.parkId);
      const matchCountry = state.country === "All" || (park && park.country === state.country);
      const matchType = state.homeType === "All" || h.type === state.homeType;
      const matchPrice = Number(h.priceGbp) <= Number(state.maxPriceGbp);
      const matchLicense = state.license === "All" || h.license === state.license;
      return matchCountry && matchType && matchPrice && matchLicense;
    });

    const filteredParks = DATA.parks.filter(p => {
      const matchCountry = state.country === "All" || p.country === state.country;
      const matchLicense = state.license === "All" || p.license === state.license;
      return matchCountry && matchLicense;
    });

    const comparedHomes = DATA.homes.filter(h => state.shortlist.includes(h.id)).slice(0, 3);
    const activePark = DATA.parks.find(p => p.id === state.selectedParkId) || DATA.parks[0];
    const activeHome = DATA.homes.find(h => h.id === state.selectedHomeId) || DATA.homes[0];
    const activePlot = getSelectedPlotObj();
    const heroPhoto = DATA.parks[2]?.photos[0] || DATA.parks[0]?.photos[0];

    app.innerHTML = `
      <div id="top-anchor"></div>

      <!-- Top Utility Bar -->
      <div class="bg-slate-900 text-stone-300 text-xs">
        <div class="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-4">
            <span>UK Freephone: <strong class="text-white">${DATA.settings.freephone}</strong></span>
            <span class="hidden sm:inline text-slate-600">•</span>
            <span class="hidden sm:inline">${DATA.settings.showgroundHours}</span>
          </div>
          <div class="text-amber-300 font-medium">Up to £150 viewing trip refund on qualifying new homes</div>
        </div>
      </div>

      <!-- Sticky Header -->
      <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-sm">
        <div class="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <a href="#top-anchor" class="flex items-center gap-3 group">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center font-editorial font-bold text-lg shadow-sm">
              ☀
            </div>
            <div>
              <div class="font-editorial font-bold text-xl text-slate-900 tracking-tight leading-none">${DATA.settings.brandName}</div>
              <div class="text-xs text-amber-700 font-medium mt-1">${DATA.settings.tagline}</div>
            </div>
          </a>

          <nav class="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#parks-section" class="hover:text-sky-900 transition">Parks</a>
            <a href="#homes-section" class="hover:text-sky-900 transition">Mobile Homes</a>
            <a href="#costs-section" class="hover:text-sky-900 transition">Ground Rents</a>
            <a href="#faq-section" class="hover:text-sky-900 transition">FAQs</a>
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

      <main class="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-12">

        <!-- Editorial Hero -->
        <section class="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-xl">
          ${heroPhoto ? `<img src="${heroPhoto.src}" alt="${heroPhoto.alt}" class="absolute inset-0 w-full h-full object-cover opacity-35" />` : ""}
          <div class="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-sky-950/85 to-sky-900/60"></div>

          <div class="relative z-10 p-7 sm:p-12 max-w-3xl space-y-5">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold">
              12-Month Residential Living in Southern Spain
            </div>
            <h1 class="font-editorial text-3xl sm:text-5xl font-bold text-white leading-tight">
              Your Year-Round Home Under the Mediterranean Sun
            </h1>
            <p class="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              Compare 12-month residential parks in Mollina near Antequera and coastal Benidorm, customize your plot size, and view transparent turnkey pricing with transport, siting, and hook-up included.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <a href="#parks-section" class="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-md transition">
                Explore Parks
              </a>
              <a href="#homes-section" class="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold backdrop-blur-sm transition">
                Browse Homes & Lodges
              </a>
            </div>
            <p class="text-xs text-slate-300/90 pt-2 border-t border-white/10">
              ${DATA.settings.rateNote}
            </p>
          </div>
        </section>

        <!-- Search & Filter Bar -->
        <section class="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-editorial text-xl font-bold text-slate-900">Tailor Your Search</h2>
              <p class="text-xs text-slate-500">Filter by location, home style, maximum guide budget, or license type</p>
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
              <span class="text-xs font-semibold text-slate-600 block">Destination</span>
              <select id="filter-country" class="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 bg-stone-50/70 focus:bg-white focus:border-sky-800 outline-none">
                ${["All", "Spain"].map(c => `<option value="${c}" ${state.country === c ? "selected" : ""}>${c === "All" ? "All Destinations (Spain)" : c}</option>`).join("")}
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
        </section>

        <!-- Featured Parks -->
        <section id="parks-section" class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Destinations</span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Featured Residential Parks</h2>
            </div>
            <p class="text-xs text-slate-500">Tap any park photo to open the full gallery</p>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            ${filteredParks.map(p => {
              const isSelected = p.id === state.selectedParkId;
              return `
                <article class="group bg-white rounded-2xl border-2 ${isSelected ? "border-amber-500 ring-4 ring-amber-500/10" : "border-stone-200/90"} overflow-hidden shadow-sm card-lift flex flex-col justify-between">
                  <div>
                    <div class="relative aspect-[16/10] bg-stone-100 overflow-hidden cursor-pointer" data-open-park="${p.id}">
                      ${imgTag(p.photos[0], "w-full h-full object-cover object-center img-zoom")}
                      <div class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-semibold">
                        ${p.setting} • ${p.license}
                      </div>
                      <div class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/90 text-slate-900 text-[11px] font-bold shadow-sm">
                        📷 ${p.photos.length} Photos
                      </div>
                    </div>

                    <div class="p-5 space-y-3">
                      <div class="text-xs font-semibold text-sky-800">${p.region}</div>
                      <h3 class="font-editorial text-xl font-bold text-slate-900">${p.name}</h3>
                      <p class="text-xs text-slate-600 leading-relaxed">${p.summary}</p>

                      <ul class="space-y-1.5 pt-2 border-t border-stone-100 text-[11px] text-slate-600">
                        ${(p.essentials || []).map(item => `
                          <li class="flex items-start gap-1.5">
                            <span class="text-amber-600 font-bold">•</span>
                            <span>${item}</span>
                          </li>
                        `).join("")}
                      </ul>
                    </div>
                  </div>

                  <div class="px-5 pb-5 pt-3 border-t border-stone-100 bg-stone-50/60 space-y-3">
                    <div class="flex items-baseline justify-between">
                      <span class="text-xs text-slate-500">Ground rent from</span>
                      <span class="text-sm font-bold text-slate-900">${fmtEur(p.startingMonthlyEur)}<span class="text-xs font-normal text-slate-500">/mo</span></span>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <button data-pick-park="${p.id}" type="button" class="py-2 px-3 rounded-xl text-xs font-bold transition ${isSelected ? "bg-amber-600 text-white shadow-sm" : "bg-white hover:bg-stone-100 text-slate-800 border border-stone-300"}">
                        ${isSelected ? "Selected Park ✓" : "Select Park"}
                      </button>
                      <button data-open-park="${p.id}" type="button" class="py-2 px-3 rounded-xl bg-sky-900 hover:bg-sky-800 text-white text-xs font-semibold transition">
                        View Gallery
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
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Turnkey Models</span>
              <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Mobile Homes & Residential Lodges</h2>
            </div>
            <p class="text-xs text-slate-500">Includes UK export transport, siting & utility connection</p>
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
                          <div class="font-bold text-slate-800">Optional Extras</div>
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

        <!-- Ground Rents & Running Cost Overview -->
        <section id="costs-section" class="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Transparent Park Fees</span>
              <h2 class="font-editorial text-2xl font-bold text-slate-900 mt-0.5">Indicative Ground Rents & Plot Sizes</h2>
              <p class="text-xs text-slate-500 mt-1">Select a plot tier below to include it in your viewing quote summary.</p>
            </div>
            <div class="rounded-2xl bg-sky-50 border border-sky-200/80 px-4 py-3 text-xs">
              <div class="text-sky-900 font-semibold">One-off Handover Water Meter Fee</div>
              <div class="text-base font-bold text-sky-950 mt-0.5">${fmtEur(DATA.oneOffWaterMeterEur)}</div>
            </div>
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

          <!-- First-Year Estimate Summary -->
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
          <!-- Shortlist Panel -->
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

          <!-- Enquiry / Viewing Form -->
          <section id="enquiry-section" class="lg:col-span-3 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-5">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Personal Consultation</span>
              <h2 class="font-editorial text-2xl font-bold text-slate-900 mt-0.5">Book a Viewing Trip or Request a Callback</h2>
              <p class="text-xs text-slate-500 mt-1">Speak directly with our UK & Spain team or schedule a park visit.</p>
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
                  <option>UK Showground Visit (Open 7 Days)</option>
                  <option>Video / Phone Consultation</option>
                </select>
              </label>
              <label class="sm:col-span-2 space-y-1">
                <span class="text-xs font-semibold text-slate-700">Selected Park, Home & Plot</span>
                <input name="selectionSummary" readonly value="${activePark ? activePark.name : ""} • ${activeHome ? activeHome.name : ""} • ${getSelectedPlotLabel()}" class="w-full rounded-xl border border-amber-300 px-3.5 py-2.5 bg-amber-50/80 text-amber-950 font-medium text-xs" />
              </label>
              <button type="submit" class="sm:col-span-2 py-3 px-5 rounded-xl bg-sky-900 hover:bg-sky-800 text-white font-bold shadow-md transition">
                Send Viewing & Quote Request
              </button>
            </form>
            <div id="enquiry-confirmation" class="hidden rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-950 leading-relaxed"></div>
          </section>
        </div>

        <!-- FAQ Accordion -->
        <section id="faq-section" class="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-4">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-amber-700">Buyer Guide</span>
            <h2 class="font-editorial text-2xl font-bold text-slate-900 mt-0.5">Frequently Asked Questions</h2>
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

      <!-- Professional Brand Footer -->
      <footer class="bg-slate-950 text-stone-300 mt-14 border-t border-slate-800">
        <div class="max-w-6xl mx-auto px-4 py-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-8 text-xs">
          <div class="space-y-2.5">
            <div class="font-editorial text-xl font-bold text-white">${DATA.settings.brandName}</div>
            <p class="text-stone-400 leading-relaxed">
              Helping buyers find 12-month residential mobile homes and lodges across Andalusia and the Costa Blanca with clear pricing and personal support.
            </p>
          </div>
          <div class="space-y-2">
            <div class="font-bold text-white uppercase tracking-wider">Contact Our Team</div>
            <div>UK Freephone: <strong class="text-white">${DATA.settings.freephone}</strong></div>
            <div>International: <strong class="text-white">${DATA.settings.internationalPhone}</strong></div>
            <div>Mobile / WhatsApp: <strong class="text-white">${DATA.settings.mobilePhone}</strong></div>
            <div>Email: <strong class="text-amber-300">${DATA.settings.email}</strong></div>
          </div>
          <div class="space-y-2">
            <div class="font-bold text-white uppercase tracking-wider">UK Showground & Viewings</div>
            <div>${DATA.settings.showgroundHours}</div>
            <div class="text-stone-400 pt-1">
              ${DATA.settings.rateNote}
            </div>
          </div>
        </div>
      </footer>
    `;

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
        state.homeType = "All";
        state.maxPriceGbp = 200000;
        state.license = "All";
        render();
      };
    }

    const fCountry = document.getElementById("filter-country");
    const fType = document.getElementById("filter-type");
    const fPrice = document.getElementById("filter-price");
    const fLicense = document.getElementById("filter-license");

    if (fCountry) fCountry.onchange = () => { state.country = fCountry.value; render(); };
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
    const jumpBtn = document.getElementById("btn-jump-enquiry");
    const dismissBtn = document.getElementById("btn-dismiss-selection");

    if (bookTop) bookTop.onclick = jumpEnquiry;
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
        const box = document.getElementById("enquiry-confirmation");
        if (box) {
          box.className = "rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-950 leading-relaxed";
          box.innerHTML = `
            <strong class="text-sm block mb-1">✓ Enquiry Received for ${fd.get("name")}</strong>
            We have logged your <strong>${fd.get("visitType")}</strong> request for <strong>${fd.get("selectionSummary")}</strong> and will reply to <strong>${fd.get("email")}</strong>.
          `;
        }
      };
    }
  }

  render();
})();
