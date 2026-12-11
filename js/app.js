"use strict";

const state = {
        lang: "es",
        isAuthenticated: false,
        currentView: "inicio",
        invoiceSearch: "",
        invoiceStatusFilter: "Todas",
        activeModal: null // { type: 'demo' } | { type: 'invoice', numero: 'TN-1047' }
      };

      function t() {
        return I18N[state.lang];
      }

      /* ========================================================================
         UTILIDADES DE FORMATO Y CÁLCULO
         ======================================================================== */
      function formatCurrency(amount) {
        const fixed = Number(amount || 0).toFixed(2);
        const parts = fixed.split(".");
        const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        return "$ " + integerPart + "," + parts[1];
      }

      function getClientName(clienteId) {
        const client = CLIENTES.find((c) => c.id === clienteId);
        return client ? client.nombre : "—";
      }

      function getInvoiceConcept(inv) {
        return state.lang === "en" ? inv.conceptEn : inv.conceptEs;
      }

      function getStatusLabel(estado) {
        return t().status[estado] || estado;
      }

      function getMethodLabel(medio) {
        return t().method[medio] || medio;
      }

      function getStatusBadgeClass(estado) {
        const map = {
          "Borrador": "badge-borrador",
          "Enviada": "badge-enviada",
          "Pagada": "badge-pagada",
          "Vencida": "badge-vencida"
        };
        return map[estado] || "badge-borrador";
      }

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      /* ========================================================================
         CÁLCULOS FINANCIEROS DINÁMICOS
         ======================================================================== */
      function computeKPIs() {
        // Por cobrar: suma de facturas Enviadas + Vencidas
        const openInvoices = FACTURAS.filter(
          (f) => f.estado === "Enviada" || f.estado === "Vencida"
        );
        const porCobrar = openInvoices.reduce((acc, f) => acc + f.monto, 0);

        // Vencido: suma de facturas Vencidas
        const vencido = FACTURAS
          .filter((f) => f.estado === "Vencida")
          .reduce((acc, f) => acc + f.monto, 0);

        // Cobrado este mes: suma de cobros de diciembre 2026 (/12/2026)
        const cobradoMes = COBROS
          .filter((c) => c.fecha.endsWith("/12/2026"))
          .reduce((acc, c) => acc + c.monto, 0);

        return {
          porCobrar,
          vencido,
          cobradoMes,
          facturasAbiertas: openInvoices.length
        };
      }

      function computeClientStats(clienteId) {
        const clientInvoices = FACTURAS.filter((f) => f.clienteId === clienteId);
        const saldoPendiente = clientInvoices
          .filter((f) => f.estado === "Enviada" || f.estado === "Vencida")
          .reduce((acc, f) => acc + f.monto, 0);

        return {
          emitidas: clientInvoices.length,
          saldoPendiente
        };
      }

      /* ========================================================================
         MODAL DE DEMOSTRACIÓN Y DETALLE DE FACTURA
         ======================================================================== */
      const modalBackdrop = document.getElementById("modalBackdrop");
      const modalTitle = document.getElementById("modalTitle");
      const modalBody = document.getElementById("modalBody");
      const modalCloseBtn = document.getElementById("modalCloseBtn");
      const modalActionBtn = document.getElementById("modalActionBtn");
      const modalPrintBtn = document.getElementById("modalPrintBtn");

      function openModal(title, htmlContent, actionLabel, withPrint) {
        modalTitle.textContent = title;
        modalBody.innerHTML = htmlContent;
        modalActionBtn.textContent = actionLabel;
        modalPrintBtn.hidden = !withPrint;
        modalPrintBtn.textContent = t().printInvoice;
        modalBackdrop.classList.add("open");
      }

      function closeModal() {
        state.activeModal = null;
        modalBackdrop.classList.remove("open");
      }

      modalCloseBtn.addEventListener("click", closeModal);
      modalActionBtn.addEventListener("click", closeModal);
      modalPrintBtn.addEventListener("click", () => {
        if (!state.activeModal || state.activeModal.type !== "invoice") return;
        renderPrintSheet(state.activeModal.numero);
        window.print();
      });
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeModal();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modalBackdrop.classList.contains("open")) {
          closeModal();
        }
      });

      function showDemoNotice() {
        state.activeModal = { type: "demo" };
        const tr = t();
        openModal(
          tr.demoModalTitle,
          `<p>${escapeHtml(tr.demoModalBody)}</p>`,
          tr.modalGotIt
        );
      }

      function showInvoiceDetail(numero) {
        const inv = FACTURAS.find((f) => f.numero === numero);
        if (!inv) return;

        state.activeModal = { type: "invoice", numero };
        const tr = t();

        let html = `
          <div class="detail-grid">
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(tr.cols.number)}</span>
              <span class="detail-val cell-code">${escapeHtml(inv.numero)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(tr.cols.customer)}</span>
              <span class="detail-val">${escapeHtml(getClientName(inv.clienteId))}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(tr.detailService)}</span>
              <span class="detail-val">${escapeHtml(getInvoiceConcept(inv))}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(tr.cols.issueDate)}</span>
              <span class="detail-val">${escapeHtml(inv.emision)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(tr.cols.dueDate)}</span>
              <span class="detail-val">${escapeHtml(inv.vencimiento)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(tr.cols.status)}</span>
              <span class="detail-val"><span class="badge ${getStatusBadgeClass(inv.estado)}">${escapeHtml(getStatusLabel(inv.estado))}</span></span>
            </div>
            <div class="detail-row">
              <span class="detail-label">${escapeHtml(tr.detailTotalAmount)}</span>
              <span class="detail-val" style="font-weight:700; font-variant-numeric: tabular-nums;">${formatCurrency(inv.monto)}</span>
            </div>
          </div>
        `;
        html += `<p class="print-hint">${escapeHtml(tr.printHint)}</p>`;
        renderPrintSheet(numero);
        openModal(tr.detailModalTitle, html, tr.modalClose, true);
      }

      function renderPrintSheet(numero) {
        const inv = FACTURAS.find((f) => f.numero === numero);
        const root = document.getElementById("printRoot");
        if (!inv || !root) return;
        const tr = t();
        const client = CLIENTES.find((c) => c.id === inv.clienteId);
        const phone = client ? client.telefono : "";
        root.innerHTML = `
          <article class="invoice-sheet">
            <header class="invoice-head">
              <div>
                <div class="invoice-brand">Taller Norte</div>
                <div class="invoice-address">${escapeHtml(tr.workshopLine)}</div>
              </div>
              <div>
                <div class="invoice-kicker">${escapeHtml(tr.invoiceWord)}</div>
                <div class="invoice-number">${escapeHtml(inv.numero)}</div>
              </div>
            </header>
            <table class="invoice-table">
              <tbody>
                <tr>
                  <th>${escapeHtml(tr.cols.customer)}</th>
                  <td>${escapeHtml(getClientName(inv.clienteId))}</td>
                </tr>
                <tr>
                  <th>${escapeHtml(tr.cols.phone)}</th>
                  <td>${escapeHtml(phone)}</td>
                </tr>
                <tr>
                  <th>${escapeHtml(tr.detailService)}</th>
                  <td>${escapeHtml(getInvoiceConcept(inv))}</td>
                </tr>
                <tr>
                  <th>${escapeHtml(tr.cols.issueDate)}</th>
                  <td>${escapeHtml(inv.emision)}</td>
                </tr>
                <tr>
                  <th>${escapeHtml(tr.cols.dueDate)}</th>
                  <td>${escapeHtml(inv.vencimiento)}</td>
                </tr>
                <tr>
                  <th>${escapeHtml(tr.cols.status)}</th>
                  <td>${escapeHtml(getStatusLabel(inv.estado))}</td>
                </tr>
                <tr class="invoice-total">
                  <th>${escapeHtml(tr.detailTotalAmount)}</th>
                  <td>${formatCurrency(inv.monto)}</td>
                </tr>
              </tbody>
            </table>
          </article>
        `;
      }

      /* ========================================================================
         RENDERIZADO DE VISTAS
         ======================================================================== */
      const appContent = document.getElementById("appContent");
      const pageTitle = document.getElementById("pageTitle");

      // 1. VISTA INICIO / HOME
      function renderInicio() {
        const tr = t();
        const kpis = computeKPIs();
        const recientes = FACTURAS.slice(0, 8);

        const rowsHtml = recientes.map((inv) => `
          <tr class="clickable-row" data-invoice="${escapeHtml(inv.numero)}" title="${escapeHtml(tr.rowTitleDetail)}">
            <td class="cell-code">${escapeHtml(inv.numero)}</td>
            <td>${escapeHtml(getClientName(inv.clienteId))}</td>
            <td class="cell-secondary">${escapeHtml(inv.emision)}</td>
            <td class="cell-secondary">${escapeHtml(inv.vencimiento)}</td>
            <td class="num cell-amount">${formatCurrency(inv.monto)}</td>
            <td><span class="badge ${getStatusBadgeClass(inv.estado)}">${escapeHtml(getStatusLabel(inv.estado))}</span></td>
          </tr>
        `).join("");

        appContent.innerHTML = `
          <section class="kpi-grid" aria-label="${escapeHtml(tr.nav.inicio)}">
            <div class="kpi-card">
              <div class="kpi-label">${escapeHtml(tr.kpi.outstanding)}</div>
              <div class="kpi-value">${formatCurrency(kpis.porCobrar)}</div>
              <div class="kpi-sub">${escapeHtml(tr.kpi.outstandingSub)}</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-label">${escapeHtml(tr.kpi.overdue)}</div>
              <div class="kpi-value">${formatCurrency(kpis.vencido)}</div>
              <div class="kpi-sub">${escapeHtml(tr.kpi.overdueSub)}</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-label">${escapeHtml(tr.kpi.collectedMonth)}</div>
              <div class="kpi-value">${formatCurrency(kpis.cobradoMes)}</div>
              <div class="kpi-sub">${escapeHtml(tr.kpi.collectedMonthSub)}</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-label">${escapeHtml(tr.kpi.openInvoices)}</div>
              <div class="kpi-value">${kpis.facturasAbiertas}</div>
              <div class="kpi-sub">${escapeHtml(tr.kpi.openInvoicesSub)}</div>
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">${escapeHtml(tr.recentInvoices)}</h2>
              <span class="card-meta">${escapeHtml(tr.recentInvoicesMeta)}</span>
            </div>
            <div class="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>${escapeHtml(tr.cols.number)}</th>
                    <th>${escapeHtml(tr.cols.customer)}</th>
                    <th>${escapeHtml(tr.cols.issueDate)}</th>
                    <th>${escapeHtml(tr.cols.dueDate)}</th>
                    <th class="num">${escapeHtml(tr.cols.amount)}</th>
                    <th>${escapeHtml(tr.cols.status)}</th>
                  </tr>
                </thead>
                <tbody>
                  ${rowsHtml}
                </tbody>
              </table>
            </div>
          </section>
        `;

        appContent.querySelectorAll("tr[data-invoice]").forEach((row) => {
          row.addEventListener("click", () => {
            showInvoiceDetail(row.getAttribute("data-invoice"));
          });
        });
      }

      // 2. VISTA FACTURAS / INVOICES
      function renderFacturas() {
        const tr = t();
        const statuses = ["Todas", "Borrador", "Enviada", "Pagada", "Vencida"];

        const filterButtonsHtml = statuses.map((st) => `
          <button
            type="button"
            class="filter-btn ${state.invoiceStatusFilter === st ? "active" : ""}"
            data-status="${st}"
          >${escapeHtml(tr.status[st])}</button>
        `).join("");

        appContent.innerHTML = `
          <section class="card">
            <div class="toolbar">
              <div class="toolbar-left">
                <div class="search-box">
                  <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                  <input
                    type="text"
                    id="invoiceSearchInput"
                    class="search-input"
                    placeholder="${escapeHtml(tr.searchPlaceholder)}"
                    value="${escapeHtml(state.invoiceSearch)}"
                    autocomplete="off"
                  />
                </div>

                <div class="filter-group" role="tablist" aria-label="${escapeHtml(tr.cols.status)}">
                  ${filterButtonsHtml}
                </div>
              </div>

              <button type="button" id="newInvoiceBtn" class="btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>${escapeHtml(tr.newInvoice)}</span>
              </button>
            </div>

            <div class="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>${escapeHtml(tr.cols.number)}</th>
                    <th>${escapeHtml(tr.cols.customer)}</th>
                    <th>${escapeHtml(tr.cols.concept)}</th>
                    <th>${escapeHtml(tr.cols.issueDate)}</th>
                    <th>${escapeHtml(tr.cols.dueDate)}</th>
                    <th class="num">${escapeHtml(tr.cols.amount)}</th>
                    <th>${escapeHtml(tr.cols.status)}</th>
                  </tr>
                </thead>
                <tbody id="invoicesTableBody"></tbody>
              </table>
            </div>

            <div class="table-footer" id="invoicesTableFooter"></div>
          </section>
        `;

        const searchInput = document.getElementById("invoiceSearchInput");
        const newInvoiceBtn = document.getElementById("newInvoiceBtn");

        searchInput.addEventListener("input", (e) => {
          state.invoiceSearch = e.target.value;
          updateInvoicesTable();
        });

        appContent.querySelectorAll(".filter-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.invoiceStatusFilter = btn.getAttribute("data-status");
            appContent.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            updateInvoicesTable();
          });
        });

        newInvoiceBtn.addEventListener("click", showDemoNotice);

        updateInvoicesTable();
      }

      function updateInvoicesTable() {
        const tbody = document.getElementById("invoicesTableBody");
        const footer = document.getElementById("invoicesTableFooter");
        if (!tbody || !footer) return;

        const tr = t();
        const query = state.invoiceSearch.trim().toLowerCase();
        const statusFilter = state.invoiceStatusFilter;

        const filtered = FACTURAS.filter((inv) => {
          const matchesStatus = statusFilter === "Todas" || inv.estado === statusFilter;
          if (!matchesStatus) return false;

          if (!query) return true;
          const clientName = getClientName(inv.clienteId).toLowerCase();
          const conceptEs = inv.conceptEs.toLowerCase();
          const conceptEn = inv.conceptEn.toLowerCase();
          return (
            inv.numero.toLowerCase().includes(query) ||
            clientName.includes(query) ||
            conceptEs.includes(query) ||
            conceptEn.includes(query)
          );
        });

        if (filtered.length === 0) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7" class="empty-state">
                ${escapeHtml(tr.emptyInvoices)}
              </td>
            </tr>
          `;
          footer.innerHTML = `<span>${escapeHtml(tr.showingZero)}</span><span>${escapeHtml(tr.totalLabel)} <strong class="table-footer-total">$ 0,00</strong></span>`;
          return;
        }

        const totalFiltered = filtered.reduce((acc, inv) => acc + inv.monto, 0);

        tbody.innerHTML = filtered.map((inv) => `
          <tr class="clickable-row" data-invoice="${escapeHtml(inv.numero)}" title="${escapeHtml(tr.rowTitleDetail)}">
            <td class="cell-code">${escapeHtml(inv.numero)}</td>
            <td>${escapeHtml(getClientName(inv.clienteId))}</td>
            <td class="cell-secondary">${escapeHtml(getInvoiceConcept(inv))}</td>
            <td class="cell-secondary">${escapeHtml(inv.emision)}</td>
            <td class="cell-secondary">${escapeHtml(inv.vencimiento)}</td>
            <td class="num cell-amount">${formatCurrency(inv.monto)}</td>
            <td><span class="badge ${getStatusBadgeClass(inv.estado)}">${escapeHtml(getStatusLabel(inv.estado))}</span></td>
          </tr>
        `).join("");

        footer.innerHTML = `
          <span>${escapeHtml(tr.showingCount(filtered.length, FACTURAS.length))}</span>
          <span>${escapeHtml(tr.listedTotal)} <strong class="table-footer-total">${formatCurrency(totalFiltered)}</strong></span>
        `;

        tbody.querySelectorAll("tr[data-invoice]").forEach((row) => {
          row.addEventListener("click", () => {
            showInvoiceDetail(row.getAttribute("data-invoice"));
          });
        });
      }

      // 3. VISTA CLIENTES / CUSTOMERS
      function renderClientes() {
        const tr = t();
        let totalPendienteGeneral = 0;

        const rowsHtml = CLIENTES.map((client) => {
          const stats = computeClientStats(client.id);
          totalPendienteGeneral += stats.saldoPendiente;

          return `
            <tr>
              <td style="font-weight: 500;">${escapeHtml(client.nombre)}</td>
              <td class="cell-secondary" style="font-variant-numeric: tabular-nums;">${escapeHtml(client.telefono)}</td>
              <td class="num cell-secondary">${stats.emitidas}</td>
              <td class="num cell-amount">${formatCurrency(stats.saldoPendiente)}</td>
            </tr>
          `;
        }).join("");

        appContent.innerHTML = `
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">${escapeHtml(tr.customersTitle)}</h2>
              <span class="card-meta">${escapeHtml(tr.customersMeta(CLIENTES.length))}</span>
            </div>
            <div class="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>${escapeHtml(tr.cols.customer)}</th>
                    <th>${escapeHtml(tr.cols.phone)}</th>
                    <th class="num">${escapeHtml(tr.cols.issuedCount)}</th>
                    <th class="num">${escapeHtml(tr.cols.pendingBalance)}</th>
                  </tr>
                </thead>
                <tbody>
                  ${rowsHtml}
                </tbody>
              </table>
            </div>
            <div class="table-footer">
              <span>${escapeHtml(tr.customersFooterLeft)}</span>
              <span>${escapeHtml(tr.customersFooterRight)} <strong class="table-footer-total">${formatCurrency(totalPendienteGeneral)}</strong></span>
            </div>
          </section>
        `;
      }

      // 4. VISTA COBROS / PAYMENTS
      function renderCobros() {
        const tr = t();
        const totalCobrado = COBROS.reduce((acc, c) => acc + c.monto, 0);

        const rowsHtml = COBROS.map((cobro) => `
          <tr class="clickable-row" data-invoice="${escapeHtml(cobro.factura)}" title="${escapeHtml(tr.rowTitlePayment)}">
            <td class="cell-secondary">${escapeHtml(cobro.fecha)}</td>
            <td class="cell-code">${escapeHtml(cobro.factura)}</td>
            <td>${escapeHtml(getClientName(cobro.clienteId))}</td>
            <td><span class="method-tag">${escapeHtml(getMethodLabel(cobro.medio))}</span></td>
            <td class="num cell-amount">${formatCurrency(cobro.monto)}</td>
          </tr>
        `).join("");

        appContent.innerHTML = `
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">${escapeHtml(tr.paymentsTitle)}</h2>
              <span class="card-meta">${escapeHtml(tr.paymentsMeta)}</span>
            </div>
            <div class="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>${escapeHtml(tr.cols.date)}</th>
                    <th>${escapeHtml(tr.cols.invoice)}</th>
                    <th>${escapeHtml(tr.cols.customer)}</th>
                    <th>${escapeHtml(tr.cols.method)}</th>
                    <th class="num">${escapeHtml(tr.cols.amount)}</th>
                  </tr>
                </thead>
                <tbody>
                  ${rowsHtml}
                </tbody>
              </table>
            </div>
            <div class="table-footer">
              <span>${escapeHtml(tr.paymentsFooterLeft(COBROS.length))}</span>
              <span>${escapeHtml(tr.paymentsFooterRight)} <strong class="table-footer-total">${formatCurrency(totalCobrado)}</strong></span>
            </div>
          </section>
        `;

        appContent.querySelectorAll("tr[data-invoice]").forEach((row) => {
          row.addEventListener("click", () => {
            showInvoiceDetail(row.getAttribute("data-invoice"));
          });
        });
      }

      /* ========================================================================
         NAVEGACIÓN SPA SIN RECARGAR
         ======================================================================== */
      const sidebar = document.getElementById("sidebar");
      const sidebarOverlay = document.getElementById("sidebarOverlay");
      const mobileMenuBtn = document.getElementById("mobileMenuBtn");

      function closeMobileMenu() {
        sidebar.classList.remove("open");
        sidebarOverlay.classList.remove("open");
      }

      mobileMenuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        sidebarOverlay.classList.toggle("open");
      });

      sidebarOverlay.addEventListener("click", closeMobileMenu);

      function navigateTo(viewName) {
        const tr = t();
        if (!tr.nav[viewName]) return;
        state.currentView = viewName;
        pageTitle.textContent = tr.nav[viewName];

        document.querySelectorAll(".nav-item").forEach((btn) => {
          btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
        });

        closeMobileMenu();

        if (viewName === "inicio") renderInicio();
        else if (viewName === "facturas") renderFacturas();
        else if (viewName === "clientes") renderClientes();
        else if (viewName === "cobros") renderCobros();
      }

      document.querySelectorAll(".nav-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          navigateTo(btn.getAttribute("data-view"));
        });
      });

      /* ========================================================================
         CONTROL DE IDIOMA (ES | EN)
         ======================================================================== */
      function setLanguage(lang) {
        if (lang !== "es" && lang !== "en") return;
        state.lang = lang;
        document.documentElement.lang = lang;

        const tr = t();
        document.title = tr.docTitle;

        // Actualizar botones activos ES | EN en login y topbar
        document.querySelectorAll(".lang-btn").forEach((btn) => {
          btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
        });

        // Subtítulos de marca ("Cobros" / "Billing")
        document.querySelectorAll("[data-i18n='brandSubtitle']").forEach((el) => {
          el.textContent = tr.brandSubtitle;
        });

        // Textos de Login
        document.getElementById("loginHeading").textContent = tr.loginHeading;
        document.getElementById("loginUserLabel").textContent = tr.userLabel;
        document.getElementById("loginPassLabel").textContent = tr.passLabel;
        document.getElementById("loginError").textContent = tr.loginError;
        document.getElementById("loginSubmitBtn").textContent = tr.loginSubmit;
        document.getElementById("demoHintBox").textContent = tr.demoHint;

        // Textos de Sidebar y Topbar
        document.getElementById("navInicioLabel").textContent = tr.nav.inicio;
        document.getElementById("navFacturasLabel").textContent = tr.nav.facturas;
        document.getElementById("navClientesLabel").textContent = tr.nav.clientes;
        document.getElementById("navCobrosLabel").textContent = tr.nav.cobros;
        document.getElementById("sidebarFooter").textContent = tr.fiscalYear;
        document.getElementById("userRoleLabel").textContent = tr.userRole;
        document.getElementById("logoutBtn").textContent = tr.logout;
        document.getElementById("modalPrintBtn").textContent = tr.printInvoice;

        // Re-renderizar vista activa si está dentro del panel
        if (state.isAuthenticated) {
          navigateTo(state.currentView);
        }

        // Re-renderizar modal si estaba abierto
        if (state.activeModal && modalBackdrop.classList.contains("open")) {
          if (state.activeModal.type === "demo") {
            showDemoNotice();
          } else if (state.activeModal.type === "invoice") {
            showInvoiceDetail(state.activeModal.numero);
          }
        }
      }

      document.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          setLanguage(btn.getAttribute("data-lang"));
        });
      });

      /* ========================================================================
         CONTROL DE ACCESO (LOGIN / LOGOUT SIN PERSISTENCIA)
         ======================================================================== */
      const loginScreen = document.getElementById("loginScreen");
      const appShell = document.getElementById("appShell");
      const loginForm = document.getElementById("loginForm");
      const loginUser = document.getElementById("loginUser");
      const loginPass = document.getElementById("loginPass");
      const loginError = document.getElementById("loginError");
      const logoutBtn = document.getElementById("logoutBtn");

      function showLoginScreen() {
        state.isAuthenticated = false;
        closeModal();
        closeMobileMenu();
        loginForm.reset();
        loginError.hidden = true;
        appShell.hidden = true;
        loginScreen.hidden = false;
        loginUser.focus();
      }

      function enterPanel() {
        state.isAuthenticated = true;
        loginError.hidden = true;
        loginScreen.hidden = true;
        appShell.hidden = false;
        state.invoiceSearch = "";
        state.invoiceStatusFilter = "Todas";
        navigateTo("inicio");
      }

      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const userVal = loginUser.value;
        const passVal = loginPass.value;

        if (userVal === "DEMO" && passVal === "DEMO") {
          enterPanel();
        } else {
          loginError.textContent = t().loginError;
          loginError.hidden = false;
        }
      });

      loginUser.addEventListener("input", () => {
        if (!loginError.hidden) loginError.hidden = true;
      });

      loginPass.addEventListener("input", () => {
        if (!loginError.hidden) loginError.hidden = true;
      });

      logoutBtn.addEventListener("click", showLoginScreen);

      // Estado inicial al abrir o recargar: español y pantalla de login
      setLanguage("es");
      loginUser.focus();
