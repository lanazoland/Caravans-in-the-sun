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
    page: "home",
    currency: "GBP",
    country: "All",
    homeType: "All",
    maxPriceGbp: 200000,
    license: "All",
    selectedParkId: DATA.parks[0]?.id || "saydo-manhattan",
    selectedHomeId: DATA.homes[0]?.id || "willerby-malton-2024",
    selectedPlot: "16m × 16m Mobile Home Plot (€417.00/mo)",
    shortlist: DATA.homes[0] ? [DATA.homes[0].id] : [],
    selectionBannerVisible: true,
    lightbox: { open: false, items: [], index: 0 },
    lastFocusEl: null
  };

  /** @param {number} gbp */
  function fmtPriceFromGbp(gbp) {
    if (state.currency === "GBP") {
      return `£${Number(gbp).toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
    }
    const eur = Number(gbp) * DATA.settings.eurPerGbp;
    return `€${eur.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  }

  /** @param {number} eur */
  function fmtEur(eur) {
    const eurStr = `€${Number(eur).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (state.currency === "EUR") return eurStr;
    const gbp = Number(eur) * DATA.settings.gbpPerEur;
    return `${eurStr} (~£${gbp.toLocaleString("en-GB", { maximumFractionDigits: 0 })})`;
  }

  /** @param {{src: string, alt: string, caption?: string}} photo */
  function imgTag(photo, extraClass = "w-full h-full object-cover object-center") {
    return `<img src="${photo.src}" alt="${photo.alt}" loading="lazy" class="${extraClass}" onerror="this.onerror=null;this.style.opacity='0.35';" />`;
  }

  /** @param {Array<{src: string, alt: string, caption?: string}>} items @param {number} index @param {HTMLElement | null} triggerEl */
  function openLightbox(items, index = 0, triggerEl = null) {
    if (!items || !items.length) return;
    state.lastFocusEl = triggerEl || /** @type {HTMLElement | null} */ (document.activeElement);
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

  /** @param {number} delta */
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
    el.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.95);color:#ffffff;padding:16px;display:flex;flex-direction:column;justify-content:space-between;overflow:auto;";

    el.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <span style="font-size:14px;color:#e7e5e4;">${index + 1} / ${items.length} — ${current.caption || current.alt || ""}</span>
        <button id="lb-close" type="button" style="background:#f59e0b;color:#0f172a;padding:8px 14px;border-radius:8px;font-weight:700;">Close (Esc)</button>
      </div>

      <div style="position:relative;flex:1;margin:16px auto;width:100%;max-width:920px;display:flex;align-items:center;justify-content:center;">
        <div style="width:100%;max-height:65vh;overflow:hidden;border-radius:14px;background:#1e293b;display:flex;align-items:center;justify-content:center;">
          ${imgTag(current, "w-full max-h-[65vh] object-contain")}
        </div>
        <button id="lb-prev" type="button" aria-label="Previous photo" style="position:absolute;left:10px;background:rgba(15,23,42,0.8);color:#fff;padding:10px 14px;border-radius:999px;font-weight:700;">←</button>
        <button id="lb-next" type="button" aria-label="Next photo" style="position:absolute;right:10px;background:rgba(15,23,42,0.8);color:#fff;padding:10px 14px;border-radius:999px;font-weight:700;">→</button>
      </div>

      <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;max-width:920px;width:100%;margin:0 auto;">
        ${items.map((/** @type {any} */ p, /** @type {number} */ i) => `
          <button data-lb-thumb="${i}" type="button" style="flex:0 0 auto;width:84px;height:60px;padding:2px;border-radius:8px;overflow:hidden;background:#1e293b;border:2px solid ${i === index ? "#f59e0b" : "transparent"};opacity:${i === index ? "1" : "0.65"};">
            ${imgTag(p, "w-full h-full object-cover")}
          </button>
        `).join("")}
      </div>
    `;

    const closeBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById("lb-close"));
    const prevBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById("lb-prev"));
    const nextBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById("lb-next"));

    if (closeBtn) closeBtn.onclick = closeLightbox;
    if (prevBtn) prevBtn.onclick = () => stepLightbox(-1);
    if (nextBtn) nextBtn.onclick = () => stepLightbox(1);

    el.querySelectorAll("[data-lb-thumb]").forEach(btn => {
      /** @type {HTMLElement} */ (btn).onclick = () => {
        state.lightbox.index = Number(/** @type {HTMLElement} */ (btn).dataset.lbThumb);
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

  /** @param {string} page */
  function goToPage(page) {
    state.page = page;
    render();
    document.getElementById("top-anchor")?.scrollIntoView({ behavior: "smooth" });
  }

  function renderSelectionBar() {
    if (!state.selectionBannerVisible) return "";
    const park = DATA.parks.find((/** @type {any} */ p) => p.id === state.selectedParkId) || DATA.parks[0];
    const home = DATA.homes.find((/** @type {any} */ h) => h.id === state.selectedHomeId) || DATA.homes[0];
    return `
      <div class="bg-amber-50 border-b border-amber-200">
        <div class="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div class="flex flex-wrap items-center gap-2 text-slate-700">
            <span class="font-semibold text-amber-900">Your Selection:</span>
            <span>Park: <strong>${park ? park.name : "None"}</strong></span>
            <span>• Home: <strong>${home ? home.name : "None"}</strong></span>
            <span>• Plot: <strong>${state.selectedPlot}</strong></span>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-jump-enquiry" type="button" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold">Book Viewing / Quote</button>
            <button id="btn-dismiss-selection" type="button" class="px-2.5 py-1.5 rounded-lg bg-stone-200 text-slate-800 text-xs font-semibold">Dismiss</button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const filteredHomes = DATA.homes.filter((/** @type {any} */ h) => {
      const park = DATA.parks.find((/** @type {any} */ p) => p.id === h.parkId);
      const matchCountry = state.country === "All" || (park && park.country === state.country);
      const matchType = state.homeType === "All" || h.type === state.homeType;
      const matchPrice = Number(h.priceGbp) <= Number(state.maxPriceGbp);
      const matchLicense = state.license === "All" || h.license === state.license;
      return matchCountry && matchType && matchPrice && matchLicense;
    });

    const filteredParks = DATA.parks.filter((/** @type {any} */ p) => {
      const matchCountry = state.country === "All" || p.country === state.country;
      const matchLicense = state.license === "All" || p.license === state.license;
      return matchCountry && matchLicense;
    });

    const comparedHomes = DATA.homes.filter((/** @type {any} */ h) => state.shortlist.includes(h.id)).slice(0, 3);
    const activePark = DATA.parks.find((/** @type {any} */ p) => p.id === state.selectedParkId) || DATA.parks[0];
    const activeHome = DATA.homes.find((/** @type {any} */ h) => h.id === state.selectedHomeId) || DATA.homes[0];

    app.innerHTML = `
      <div id="top-anchor"></div>
      <header class="sticky top-0 z-30 bg-white border-b border-stone-200">
        <div class="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button data-nav="home" type="button" class="text-left bg-transparent text-slate-900 p-0">
            <div class="font-bold text-lg text-slate-900">${DATA.settings.brandName}</div>
            <div class="text-xs text-amber-700">${DATA.settings.tagline}</div>
          </button>

          <div class="flex flex-wrap items-center gap-2">
            <button id="btn-currency" type="button" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold">
              ${state.currency === "GBP" ? "Currency: GBP → EUR" : "Currency: EUR → GBP"}
            </button>
            <button id="btn-book-top" type="button" class="px-3.5 py-1.5 rounded-lg bg-sky-800 text-white text-xs font-semibold">
              Book a Viewing
            </button>
          </div>
        </div>
        ${renderSelectionBar()}
      </header>

      <main class="max-w-6xl mx-auto px-4 py-6 space-y-8">
        <section class="rounded-2xl bg-sky-900 text-white p-6 space-y-3">
          <h1 class="text-2xl sm:text-4xl font-bold text-white">Mobile Homes & Residential Parks in Europe</h1>
          <p class="text-sm text-sky-100">
            Explore 12-month residential and resort parks including Saydo Manhattan and Saydo Park in Mollina near Antequera, plus Benidorm. Tap any photo to open the gallery viewer.
          </p>
          <p class="text-xs text-amber-200">${DATA.settings.rateNote}</p>
        </section>

        <section class="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-slate-900">Filter Parks & Homes</h2>
            <div class="flex items-center gap-3">
              <span class="text-xs font-semibold text-amber-900">${filteredHomes.length} homes • ${filteredParks.length} parks</span>
              <button id="btn-reset-filters" type="button" class="px-3 py-1.5 rounded-lg bg-stone-200 text-slate-800 text-xs font-semibold">Reset</button>
            </div>
          </div>
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <label class="space-y-1">
              <span class="text-xs font-semibold text-slate-600 block">Country</span>
              <select id="filter-country" class="w-full rounded-lg border border-stone-300 px-3 py-2 bg-stone-50">
                ${["All", "Spain"].map(c => `<option value="${c}" ${state.country === c ? "selected" : ""}>${c}</option>`).join("")}
              </select>
            </label>
            <label class="space-y-1">
              <span class="text-xs font-semibold text-slate-600 block">Home Type</span>
              <select id="filter-type" class="w-full rounded-lg border border-stone-300 px-3 py-2 bg-stone-50">
                ${["All", "Mobile Home", "Lodge"].map(t => `<option value="${t}" ${state.homeType === t ? "selected" : ""}>${t}</option>`).join("")}
              </select>
            </label>
            <label class="space-y-1">
              <span class="text-xs font-semibold text-slate-600 block">Max Budget (${fmtPriceFromGbp(state.maxPriceGbp)})</span>
              <select id="filter-price" class="w-full rounded-lg border border-stone-300 px-3 py-2 bg-stone-50">
                <option value="200000" ${state.maxPriceGbp === 200000 ? "selected" : ""}>Any budget</option>
                <option value="60000" ${state.maxPriceGbp === 60000 ? "selected" : ""}>Up to ${fmtPriceFromGbp(60000)}</option>
                <option value="110000" ${state.maxPriceGbp === 110000 ? "selected" : ""}>Up to ${fmtPriceFromGbp(110000)}</option>
              </select>
            </label>
            <label class="space-y-1">
              <span class="text-xs font-semibold text-slate-600 block">License</span>
              <select id="filter-license" class="w-full rounded-lg border border-stone-300 px-3 py-2 bg-stone-50">
                ${["All", "12-Month Residential"].map(l => `<option value="${l}" ${state.license === l ? "selected" : ""}>${l}</option>`).join("")}
              </select>
            </label>
          </div>
        </section>

        <section class="space-y-4">
          <h2 class="text-xl font-bold text-slate-900">Featured Parks & Galleries</h2>
          <div class="grid md:grid-cols-3 gap-4">
            ${filteredParks.map((/** @type {any} */ p) => {
              const isSelected = p.id === state.selectedParkId;
              return `
                <article class="bg-white rounded-2xl border ${isSelected ? "border-amber-500" : "border-stone-200"} overflow-hidden shadow-sm space-y-3 p-4">
                  <div class="aspect-[16/10] bg-stone-100 rounded-xl overflow-hidden cursor-pointer" data-open-park="${p.id}">
                    ${imgTag(p.photos[0])}
                  </div>
                  <div class="text-xs font-semibold text-sky-800">${p.region} • ${p.license}</div>
                  <h3 class="text-lg font-bold text-slate-900">${p.name}</h3>
                  <p class="text-xs text-slate-600">${p.summary}</p>
                  <p class="text-xs font-semibold text-amber-900">From ${fmtEur(p.startingMonthlyEur)}/mo ground rent</p>
                  <div class="flex flex-wrap gap-2 pt-1">
                    <button data-pick-park="${p.id}" type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${isSelected ? "bg-amber-600 text-white" : "bg-stone-200 text-slate-800"}">
                      ${isSelected ? "Selected ✓" : "Pick Park"}
                    </button>
                    <button data-open-park="${p.id}" type="button" class="px-3 py-1.5 rounded-lg bg-sky-800 text-white text-xs font-semibold">
                      Open Gallery (${p.photos.length})
                    </button>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>

        <section class="space-y-4">
          <h2 class="text-xl font-bold text-slate-900">Mobile Homes & Lodges</h2>
          <div class="grid md:grid-cols-2 gap-4">
            ${filteredHomes.map((/** @type {any} */ h) => {
              const isPicked = h.id === state.selectedHomeId;
              const isSaved = state.shortlist.includes(h.id);
              return `
                <article class="bg-white rounded-2xl border ${isPicked ? "border-amber-500" : "border-stone-200"} p-4 space-y-3 shadow-sm">
                  <div class="aspect-[4/3] bg-stone-100 rounded-xl overflow-hidden cursor-pointer" data-open-home="${h.id}">
                    ${imgTag(h.photos[0])}
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-lg font-bold text-slate-900">${h.name}</h3>
                    <span class="font-bold text-sky-900">${fmtPriceFromGbp(h.priceGbp)}</span>
                  </div>
                  <p class="text-xs text-slate-600">${h.type} • ${h.dimensions} • ${h.bedrooms} bed • ${h.license}</p>
                  <div class="flex flex-wrap gap-2 pt-1">
                    <button data-pick-home="${h.id}" type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${isPicked ? "bg-amber-600 text-white" : "bg-sky-800 text-white"}">
                      ${isPicked ? "Selected ✓" : "Select Home"}
                    </button>
                    <button data-save-home="${h.id}" type="button" class="px-3 py-1.5 rounded-lg bg-stone-200 text-slate-800 text-xs font-semibold">
                      ${isSaved ? "Shortlisted ★" : "Shortlist ☆"}
                    </button>
                    <button data-open-home="${h.id}" type="button" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold">
                      View Photos (${h.photos.length})
                    </button>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>

        <section class="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
          <h2 class="text-lg font-bold text-slate-900">Indicative Ground Rents & One-Off Water Meter</h2>
          <p class="text-xs text-slate-600">One-off water meter fee at handover: <strong>${fmtEur(DATA.oneOffWaterMeterEur)}</strong></p>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-stone-200 text-slate-500">
                  <th class="py-2 pr-3">Plot</th>
                  <th class="py-2 px-3">Monthly</th>
                  <th class="py-2 px-3">Annual</th>
                  <th class="py-2 pl-3">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                ${DATA.groundRents.map((/** @type {any} */ r) => {
                  const label = `${r.plotSize} (${fmtEur(r.monthlyEur)}/mo)`;
                  return `
                    <tr>
                      <td class="py-2 pr-3 font-medium text-slate-900">${r.plotSize}</td>
                      <td class="py-2 px-3">${fmtEur(r.monthlyEur)}</td>
                      <td class="py-2 px-3">${fmtEur(r.annualEur)}</td>
                      <td class="py-2 pl-3">
                        <button data-pick-plot="${label}" type="button" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${state.selectedPlot === label ? "bg-amber-600 text-white" : "bg-stone-200 text-slate-800"}">
                          ${state.selectedPlot === label ? "Chosen ✓" : "Choose"}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
          <h2 class="text-lg font-bold text-slate-900">Shortlist Comparison (${comparedHomes.length})</h2>
          <div class="grid sm:grid-cols-2 gap-3">
            ${comparedHomes.map((/** @type {any} */ ch) => `
              <div class="rounded-xl bg-stone-50 p-3 border border-stone-200 text-xs space-y-1">
                <div class="font-bold text-slate-900 text-sm">${ch.name}</div>
                <div>Guide Price: <strong>${fmtPriceFromGbp(ch.priceGbp)}</strong></div>
                <div>Dimensions: ${ch.dimensions} • ${ch.bedrooms} bed</div>
              </div>
            `).join("")}
          </div>
        </section>

        <section id="enquiry-section" class="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
          <h2 class="text-lg font-bold text-slate-900">Book a Viewing Trip or Request a Callback</h2>
          <form id="enquiry-form" class="grid sm:grid-cols-2 gap-3 text-sm">
            <input required name="name" placeholder="Your full name" class="rounded-lg border border-stone-300 px-3 py-2" />
            <input required type="email" name="email" placeholder="Your email address" class="rounded-lg border border-stone-300 px-3 py-2" />
            <select name="visitType" class="rounded-lg border border-stone-300 px-3 py-2 bg-stone-50">
              <option>In-Person Park Viewing Trip</option>
              <option>UK Showground Visit (7 Days, 9:30am–5:30pm)</option>
              <option>Video / Phone Consultation</option>
            </select>
            <input name="selectionSummary" readonly value="${activePark ? activePark.name : ""} | ${activeHome ? activeHome.name : ""} | ${state.selectedPlot}" class="rounded-lg border border-stone-300 px-3 py-2 bg-amber-50 text-xs" />
            <button type="submit" class="sm:col-span-2 py-2.5 px-4 rounded-lg bg-sky-800 text-white font-semibold">
              Confirm Viewing / Enquiry
            </button>
          </form>
          <div id="enquiry-confirmation" class="hidden rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950"></div>
        </section>
      </main>
    `;

    app.querySelectorAll("[data-nav]").forEach(el => {
      /** @type {HTMLElement} */ (el).onclick = () => goToPage(/** @type {HTMLElement} */ (el).dataset.nav || "home");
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
        state.homeType = "All";
        state.maxPriceGbp = 200000;
        state.license = "All";
        render();
      };
    }

    const fCountry = /** @type {HTMLSelectElement | null} */ (document.getElementById("filter-country"));
    const fType = /** @type {HTMLSelectElement | null} */ (document.getElementById("filter-type"));
    const fPrice = /** @type {HTMLSelectElement | null} */ (document.getElementById("filter-price"));
    const fLicense = /** @type {HTMLSelectElement | null} */ (document.getElementById("filter-license"));

    if (fCountry) fCountry.onchange = () => { state.country = fCountry.value; render(); };
    if (fType) fType.onchange = () => { state.homeType = fType.value; render(); };
    if (fPrice) fPrice.onchange = () => { state.maxPriceGbp = Number(fPrice.value); render(); };
    if (fLicense) fLicense.onchange = () => { state.license = fLicense.value; render(); };

    app.querySelectorAll("[data-pick-park]").forEach(btn => {
      /** @type {HTMLElement} */ (btn).onclick = () => {
        state.selectedParkId = /** @type {HTMLElement} */ (btn).dataset.pickPark || state.selectedParkId;
        state.selectionBannerVisible = true;
        render();
      };
    });

    app.querySelectorAll("[data-open-park]").forEach(el => {
      /** @type {HTMLElement} */ (el).onclick = e => {
        const parkId = /** @type {HTMLElement} */ (el).dataset.openPark;
        const park = DATA.parks.find((/** @type {any} */ p) => p.id === parkId);
        if (park && park.photos) {
          openLightbox(park.photos, 0, /** @type {HTMLElement} */ (e.currentTarget));
        }
      };
    });

    app.querySelectorAll("[data-pick-home]").forEach(btn => {
      /** @type {HTMLElement} */ (btn).onclick = () => {
        state.selectedHomeId = /** @type {HTMLElement} */ (btn).dataset.pickHome || state.selectedHomeId;
        state.selectionBannerVisible = true;
        render();
      };
    });

    app.querySelectorAll("[data-save-home]").forEach(btn => {
      /** @type {HTMLElement} */ (btn).onclick = () => {
        const id = /** @type {HTMLElement} */ (btn).dataset.saveHome;
        if (!id) return;
        if (state.shortlist.includes(id)) {
          state.shortlist = state.shortlist.filter((/** @type {string} */ x) => x !== id);
        } else if (state.shortlist.length < 4) {
          state.shortlist.push(id);
        }
        render();
      };
    });

    app.querySelectorAll("[data-open-home]").forEach(el => {
      /** @type {HTMLElement} */ (el).onclick = e => {
        const homeId = /** @type {HTMLElement} */ (el).dataset.openHome;
        const home = DATA.homes.find((/** @type {any} */ h) => h.id === homeId);
        if (home && home.photos) {
          openLightbox(home.photos, 0, /** @type {HTMLElement} */ (e.currentTarget));
        }
      };
    });

    app.querySelectorAll("[data-pick-plot]").forEach(btn => {
      /** @type {HTMLElement} */ (btn).onclick = () => {
        state.selectedPlot = /** @type {HTMLElement} */ (btn).dataset.pickPlot || state.selectedPlot;
        state.selectionBannerVisible = true;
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

    const form = /** @type {HTMLFormElement | null} */ (document.getElementById("enquiry-form"));
    if (form) {
      form.onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(form);
        const box = document.getElementById("enquiry-confirmation");
        if (box) {
          box.className = "rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950";
          box.innerHTML = `
            <strong>Enquiry recorded for ${fd.get("name")}</strong> (${fd.get("email")}).<br/>
            Visit Option: <strong>${fd.get("visitType")}</strong><br/>
            Selection: <strong>${fd.get("selectionSummary")}</strong>
          `;
        }
      };
    }
  }

  render();
  console.log("Resolved image URLs:", Array.from(document.querySelectorAll("img")).map(img => ({
  srcAttr: img.getAttribute("src"),
  resolved: img.src,
  complete: img.complete,
  naturalWidth: img.naturalWidth
})));
})();
