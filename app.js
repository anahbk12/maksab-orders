(() => {
  'use strict';

  const STORAGE_KEY = 'maksab_orders_v1';

  const STATUS_META = {
    new:       { label: 'جديد',        color: '#2563eb' },
    preparing: { label: 'قيد التجهيز', color: '#7c3aed' },
    shipped:   { label: 'تم الشحن',    color: '#d97706' },
    delivered: { label: 'تم التسليم',  color: '#059669' },
    returned:  { label: 'مرتجع',       color: '#dc2626' },
    cancelled: { label: 'ملغي',        color: '#64748b' },
  };

  const EXPENSE_CATS = {
    ads:       'إعلانات ممولة',
    packaging: 'تغليف وشنط',
    shipping:  'فروق شحن ومرتجعات',
    salaries:  'رواتب / مودريتور',
    other:     'مصاريف أخرى',
  };

  const DEFAULT_SETTINGS = {
    storeName: 'مَكسَب ستور',
    currency: 'ج.م',
    defaultShipping: 60,
    defaultCourierCost: 50,
    returnPaidByStore: true,
    waTemplate:
      'أهلاً بحضرتك يا {العميل} 🌟\nبأكد مع حضرتك أوردرك رقم #{رقم_الأوردر} من {المتجر}:\n• المنتج: {المنتج} (الكمية: {الكمية})\n• الإجمالي شامل الشحن: {الإجمالي}\n• العنوان: {العنوان}\n\nلو البيانات مظبوطة رد علينا بـ "تمام" عشان نبدأ التجهيز فوراً 🚚',
  };

  const VIEW_META = {
    dashboard: { title: 'لوحة التحكم',         sub: 'ملخص المبيعات وصافي الربح الحقيقي' },
    orders:    { title: 'إدارة الأوردرات',     sub: 'متابعة العملاء والحالات ورسائل الواتساب' },
    products:  { title: 'المنتجات والمخزون',   sub: 'كتالوج سريع لتعبئة السعر والتكلفة تلقائياً' },
    expenses:  { title: 'المصاريف والإعلانات', sub: 'بتتخصم تلقائي لحساب صافي مكسبك الفعلي' },
    settings:  { title: 'الإعدادات والنسخ',    sub: 'بيانات المتجر، قالب الواتساب، والنسخ الاحتياطي' },
  };

  const daysAgoISO = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  };

  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

  function createSeedState() {
    return {
      isDemo: true,
      nextOrderNum: 1009,
      settings: { ...DEFAULT_SETTINGS },
      products: [
        { id: 'p1', name: 'هودي أوفر سايز ميلتون', price: 550, cost: 310, stock: 18 },
        { id: 'p2', name: 'شنطة كروس جلد طبيعي',  price: 420, cost: 230, stock: 4 },
        { id: 'p3', name: 'طقم سويت شيرت شتوي',   price: 680, cost: 390, stock: 12 },
        { id: 'p4', name: 'كاب كاجوال مطرز',      price: 190, cost: 90,  stock: 25 },
      ],
      orders: [
        { id: 'o1', num: 1001, customer: 'أحمد محمود',   phone: '01012345678', city: 'القاهرة',    address: 'مدينة نصر، شارع عباس العقاد',     product: 'هودي أوفر سايز ميلتون', qty: 1, price: 550, cost: 310, shippingCharged: 60, shippingCost: 50, status: 'delivered', date: daysAgoISO(12), notes: '' },
        { id: 'o2', num: 1002, customer: 'سارة علي',     phone: '01123456789', city: 'الجيزة',     address: 'الدقي، ميدان المساحة',             product: 'شنطة كروس جلد طبيعي',  qty: 2, price: 420, cost: 230, shippingCharged: 60, shippingCost: 50, status: 'delivered', date: daysAgoISO(9),  notes: 'لون أسود وبيج' },
        { id: 'o3', num: 1003, customer: 'محمد حسن',     phone: '01234567890', city: 'الإسكندرية', address: 'سموحة، شارع فوزي معاذ',            product: 'طقم سويت شيرت شتوي',   qty: 1, price: 680, cost: 390, shippingCharged: 70, shippingCost: 60, status: 'returned',  date: daysAgoISO(7),  notes: 'المقاس غير مناسب' },
        { id: 'o4', num: 1004, customer: 'نور إبراهيم',  phone: '01545678901', city: 'المنصورة',   address: 'حي الجامعة، برج النور',            product: 'هودي أوفر سايز ميلتون', qty: 2, price: 550, cost: 310, shippingCharged: 65, shippingCost: 55, status: 'delivered', date: daysAgoISO(5),  notes: '' },
        { id: 'o5', num: 1005, customer: 'كريم عادل',    phone: '01098765432', city: 'طنطا',       address: 'شارع البحر بجوار مول طنطا',        product: 'كاب كاجوال مطرز',      qty: 3, price: 190, cost: 90,  shippingCharged: 60, shippingCost: 50, status: 'shipped',   date: daysAgoISO(2),  notes: 'بوليصة #44821' },
        { id: 'o6', num: 1006, customer: 'مريم خالد',    phone: '01155566677', city: 'القاهرة',    address: 'التجمع الخامس، الحي الأول',        product: 'شنطة كروس جلد طبيعي',  qty: 1, price: 420, cost: 230, shippingCharged: 60, shippingCost: 50, status: 'preparing', date: daysAgoISO(1),  notes: '' },
        { id: 'o7', num: 1007, customer: 'يوسف سامي',    phone: '01277788899', city: 'الشرقية',    address: 'الزقازيق، القومية',                product: 'طقم سويت شيرت شتوي',   qty: 1, price: 680, cost: 390, shippingCharged: 65, shippingCost: 55, status: 'new',       date: daysAgoISO(0),  notes: 'التوصيل بعد 5 مساءً' },
        { id: 'o8', num: 1008, customer: 'هدى سعيد',     phone: '01044433322', city: 'الجيزة',     address: 'الشيخ زايد، الحي السابع',          product: 'هودي أوفر سايز ميلتون', qty: 1, price: 550, cost: 310, shippingCharged: 60, shippingCost: 50, status: 'new',       date: daysAgoISO(0),  notes: '' },
      ],
      expenses: [
        { id: 'e1', title: 'إعلان ممول فيسبوك (هوديز)', category: 'ads',       amount: 350, date: daysAgoISO(8) },
        { id: 'e2', title: 'أكياس شحن وتغليف (100 قطعة)', category: 'packaging', amount: 180, date: daysAgoISO(6) },
        { id: 'e3', title: 'إعلان إنستجرام ريلز',       category: 'ads',       amount: 220, date: daysAgoISO(2) },
      ],
    };
  }

  let state = loadState();
  let currentView = 'dashboard';
  let currentStatusFilter = 'all';
  let currentPeriod = '30d';
  let searchQuery = '';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          isDemo: Boolean(parsed.isDemo),
          nextOrderNum: Number(parsed.nextOrderNum) || 1001,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          products: Array.isArray(parsed.products) ? parsed.products : [],
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        };
      }
    } catch (_) {
      // ignore corrupt storage
    }
    const seed = createSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Helpers
  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function money(n) {
    const val = Number(n) || 0;
    const formatted = Math.round(val).toLocaleString('en-US');
    return `${formatted} ${state.settings.currency}`;
  }

  function inPeriod(dateStr) {
    if (currentPeriod === 'all') return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr + 'T00:00:00');
    const diffDays = Math.floor((today - d) / 86400000);
    if (currentPeriod === 'today') return diffDays <= 0;
    if (currentPeriod === '7d') return diffDays <= 7;
    if (currentPeriod === '30d') return diffDays <= 30;
    return true;
  }

  function calcOrderNumbers(o) {
    const qty = Number(o.qty) || 1;
    const price = Number(o.price) || 0;
    const cost = Number(o.cost) || 0;
    const shipCharged = Number(o.shippingCharged) || 0;
    const shipCost = Number(o.shippingCost) || 0;
    const productRevenue = price * qty;
    const totalForCustomer = productRevenue + shipCharged;
    const grossProfit = (price - cost) * qty + (shipCharged - shipCost);
    return { productRevenue, totalForCustomer, grossProfit, shipCost };
  }

  function normalizePhoneForWA(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('01') && digits.length === 11) return '2' + digits;
    if (digits.startsWith('00')) return digits.slice(2);
    if (digits.startsWith('05') && digits.length === 10) return '966' + digits.slice(1);
    return digits;
  }

  function buildWhatsAppUrl(o) {
    const { totalForCustomer } = calcOrderNumbers(o);
    const phone = normalizePhoneForWA(o.phone);
    const msg = (state.settings.waTemplate || DEFAULT_SETTINGS.waTemplate)
      .replaceAll('{العميل}', o.customer)
      .replaceAll('{رقم_الأوردر}', o.num)
      .replaceAll('{المنتج}', o.product)
      .replaceAll('{الكمية}', o.qty)
      .replaceAll('{الإجمالي}', money(totalForCustomer))
      .replaceAll('{العنوان}', [o.city, o.address].filter(Boolean).join(' - ') || '—')
      .replaceAll('{المتجر}', state.settings.storeName || 'متجرنا');
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }

  let toastTimer;
  function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  // Navigation
  function switchView(view) {
    if (!VIEW_META[view]) return;
    currentView = view;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    $('pageTitle').textContent = VIEW_META[view].title;
    $('pageSubtitle').textContent = VIEW_META[view].sub;
    renderAll();
  }

  // Rendering
  function renderAll() {
    $('sidebarStoreName').textContent = state.settings.storeName || 'مَكسَب';
    $('demoBanner').hidden = !state.isDemo;

    const newCount = state.orders.filter((o) => o.status === 'new').length;
    const badge = $('navNewOrdersCount');
    badge.textContent = newCount;
    badge.classList.toggle('zero', newCount === 0);

    if (currentView === 'dashboard') renderDashboard();
    if (currentView === 'orders') renderOrders();
    if (currentView === 'products') renderProducts();
    if (currentView === 'expenses') renderExpenses();
    if (currentView === 'settings') renderSettings();
  }

  function computeMetrics(orders, expenses) {
    let deliveredRevenue = 0;
    let deliveredProductProfit = 0;
    let returnLoss = 0;
    let activeCount = 0;
    let deliveredCount = 0;
    let returnedCount = 0;
    const statusCounts = { new: 0, preparing: 0, shipped: 0, delivered: 0, returned: 0, cancelled: 0 };

    orders.forEach((o) => {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
      const calc = calcOrderNumbers(o);
      if (o.status === 'delivered') {
        deliveredCount++;
        deliveredRevenue += calc.productRevenue;
        deliveredProductProfit += calc.grossProfit;
      } else if (o.status === 'returned') {
        returnedCount++;
        if (state.settings.returnPaidByStore) returnLoss += calc.shipCost;
      } else if (['new', 'preparing', 'shipped'].includes(o.status)) {
        activeCount++;
      }
    });

    const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const netProfit = deliveredProductProfit - returnLoss - totalExpenses;
    const closedCount = deliveredCount + returnedCount;
    const returnRate = closedCount > 0 ? Math.round((returnedCount / closedCount) * 100) : 0;

    return {
      totalOrders: orders.length,
      deliveredRevenue,
      deliveredProductProfit,
      returnLoss,
      totalExpenses,
      netProfit,
      activeCount,
      deliveredCount,
      returnedCount,
      returnRate,
      statusCounts,
    };
  }

  function renderDashboard() {
    const orders = state.orders.filter((o) => inPeriod(o.date));
    const expenses = state.expenses.filter((e) => inPeriod(e.date));
    const m = computeMetrics(orders, expenses);

    $('kpiGrid').innerHTML = `
      <div class="kpi-card highlight ${m.netProfit < 0 ? 'negative' : ''}">
        <div class="kpi-label">صافي الربح الفعلي</div>
        <div class="kpi-value">${money(m.netProfit)}</div>
        <div class="kpi-sub">بعد التكلفة والشحن والمصاريف</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">مبيعات الأوردرات المسلمة</div>
        <div class="kpi-value">${money(m.deliveredRevenue)}</div>
        <div class="kpi-sub">${m.deliveredCount} أوردر تم تسليمه</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">أوردرات قيد التنفيذ</div>
        <div class="kpi-value">${m.activeCount}</div>
        <div class="kpi-sub">${m.statusCounts.new} جديد • ${m.statusCounts.shipped} تم شحنه</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">نسبة المرتجعات</div>
        <div class="kpi-value">${m.returnRate}%</div>
        <div class="kpi-sub">${m.returnedCount} مرتجع • مصاريف ${money(m.totalExpenses)}</div>
      </div>
    `;

    const maxCount = Math.max(1, m.totalOrders);
    $('statusBreakdown').innerHTML = Object.entries(STATUS_META)
      .map(([key, meta]) => {
        const count = m.statusCounts[key] || 0;
        const pct = Math.round((count / maxCount) * 100);
        return `
          <div class="sbar-row">
            <span>${meta.label}</span>
            <div class="sbar-track"><div class="sbar-fill" style="width:${pct}%;background:${meta.color}"></div></div>
            <span class="sbar-count">${count}</span>
          </div>`;
      })
      .join('');

    $('profitBreakdown').innerHTML = `
      <div class="pb-row"><span>ربح الأوردرات المسلمة</span><span class="pos">+ ${money(m.deliveredProductProfit)}</span></div>
      <div class="pb-row"><span>خسارة شحن المرتجعات</span><span class="neg">- ${money(m.returnLoss)}</span></div>
      <div class="pb-row"><span>المصاريف والإعلانات</span><span class="neg">- ${money(m.totalExpenses)}</span></div>
      <div class="pb-row"><span>الصافي النهائي</span><span class="${m.netProfit >= 0 ? 'pos' : 'neg'}">${money(m.netProfit)}</span></div>
    `;

    const recent = [...orders].sort((a, b) => (b.date + b.num).localeCompare(a.date + a.num)).slice(0, 5);
    renderOrdersInto($('recentOrdersContainer'), recent, true);
  }

  function renderOrders() {
    const periodOrders = state.orders.filter((o) => inPeriod(o.date));

    const chips = [
      { key: 'all', label: `الكل (${periodOrders.length})` },
      ...Object.entries(STATUS_META).map(([k, meta]) => ({
        key: k,
        label: `${meta.label} (${periodOrders.filter((o) => o.status === k).length})`,
      })),
    ];

    $('statusFilterChips').innerHTML = chips
      .map(
        (c) =>
          `<button class="chip ${currentStatusFilter === c.key ? 'active' : ''}" data-status-filter="${c.key}">${c.label}</button>`
      )
      .join('');

    const q = searchQuery.trim().toLowerCase();
    const filtered = periodOrders
      .filter((o) => currentStatusFilter === 'all' || o.status === currentStatusFilter)
      .filter((o) => {
        if (!q) return true;
        return [o.customer, o.phone, o.city, o.product, o.num, o.notes].some((f) =>
          String(f || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.date + String(b.num).padStart(6, '0')).localeCompare(a.date + String(a.num).padStart(6, '0')));

    renderOrdersInto($('ordersListContainer'), filtered, false);
  }

  function statusOptionsHTML(selected) {
    return Object.entries(STATUS_META)
      .map(([k, m]) => `<option value="${k}" ${k === selected ? 'selected' : ''}>${m.label}</option>`)
      .join('');
  }

  function orderActionButtons(o) {
    return `
      <a class="act-btn wa" href="${esc(buildWhatsAppUrl(o))}" target="_blank" rel="noopener" title="رسالة واتساب للعميل" aria-label="واتساب">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
      </a>
      <button class="act-btn" data-print-order="${o.id}" title="طباعة بوليصة / فاتورة" aria-label="طباعة">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
      </button>
      <button class="act-btn" data-edit-order="${o.id}" title="تعديل" aria-label="تعديل">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      <button class="act-btn del" data-del-order="${o.id}" title="حذف" aria-label="حذف">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
      </button>
    `;
  }

  function renderOrdersInto(container, list, compact) {
    if (!list.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>مفيش أوردرات في العرض ده</h3>
          <p>اضغط على <strong>+ أوردر جديد</strong> عشان تسجل أول أوردر وتتابع أرباحك.</p>
        </div>`;
      return;
    }

    const rows = list
      .map((o) => {
        const { totalForCustomer, grossProfit } = calcOrderNumbers(o);
        const profitLabel =
          o.status === 'returned'
            ? state.settings.returnPaidByStore
              ? `<span class="neg">- ${money(o.shippingCost)}</span>`
              : `<span class="cell-sub">0</span>`
            : o.status === 'cancelled'
            ? `<span class="cell-sub">—</span>`
            : `<span class="${grossProfit >= 0 ? 'pos' : 'neg'}">${money(grossProfit)}</span>`;

        return `
          <tr>
            <td><span class="order-id-pill">#${o.num}</span><div class="cell-sub">${esc(o.date)}</div></td>
            <td>
              <div class="cell-main">${esc(o.customer)}</div>
              <div class="cell-sub">${esc(o.city)} • ${esc(o.phone)}</div>
            </td>
            <td>
              <div class="cell-main">${esc(o.product)}</div>
              <div class="cell-sub">الكمية: ${o.qty}${o.notes ? ' • ' + esc(o.notes) : ''}</div>
            </td>
            <td><div class="cell-main">${money(totalForCustomer)}</div><div class="cell-sub">شحن ${money(o.shippingCharged)}</div></td>
            <td>${profitLabel}</td>
            <td>
              <select class="status-select st-${o.status}" data-quick-status="${o.id}" aria-label="تغيير الحالة">
                ${statusOptionsHTML(o.status)}
              </select>
            </td>
            <td><div class="actions-cell">${orderActionButtons(o)}</div></td>
          </tr>`;
      })
      .join('');

    const cards = list
      .map((o) => {
        const { totalForCustomer, grossProfit } = calcOrderNumbers(o);
        return `
          <div class="m-order-card">
            <div class="m-order-top">
              <div>
                <span class="order-id-pill">#${o.num}</span>
                <strong> ${esc(o.customer)}</strong>
              </div>
              <select class="status-select st-${o.status}" data-quick-status="${o.id}" aria-label="تغيير الحالة">
                ${statusOptionsHTML(o.status)}
              </select>
            </div>
            <div class="m-order-meta">
              ${esc(o.product)} (×${o.qty}) • ${esc(o.city)} • ${esc(o.phone)}<br/>
              الإجمالي: <strong>${money(totalForCustomer)}</strong> • الربح المتوقع: <strong class="${grossProfit >= 0 ? 'pos' : 'neg'}">${money(grossProfit)}</strong>
            </div>
            <div class="m-order-foot">
              <span class="cell-sub">${esc(o.date)}</span>
              <div class="actions-cell">${orderActionButtons(o)}</div>
            </div>
          </div>`;
      })
      .join('');

    container.innerHTML = `
      <div class="table-wrap desktop-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>رقم</th>
              <th>العميل</th>
              <th>المنتج</th>
              <th>الإجمالي</th>
              <th>الربح</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="mobile-orders-list">${cards}</div>
    `;
    void compact;
  }

  function renderProducts() {
    const grid = $('productsGrid');
    if (!state.products.length) {
      grid.innerHTML = `
        <div class="card empty-state" style="grid-column:1/-1">
          <h3>مفيش منتجات مضافة لسه</h3>
          <p>أضف منتجاتك عشان تختارها بضغطة واحدة وأنت بتسجل أي أوردر.</p>
        </div>`;
      return;
    }

    grid.innerHTML = state.products
      .map((p) => {
        const profit = (Number(p.price) || 0) - (Number(p.cost) || 0);
        const stock = Number(p.stock) || 0;
        const stockClass = stock === 0 ? 'out' : stock <= 5 ? 'low' : '';
        return `
          <div class="product-card">
            <div class="product-head">
              <div class="product-name">${esc(p.name)}</div>
              <span class="stock-pill ${stockClass}">مخزون: ${stock}</span>
            </div>
            <div class="product-stats">
              <div><span>البيع</span><strong>${money(p.price)}</strong></div>
              <div><span>التكلفة</span><strong>${money(p.cost)}</strong></div>
              <div><span>المكسب</span><strong class="${profit >= 0 ? 'pos' : 'neg'}">${money(profit)}</strong></div>
            </div>
            <div class="product-actions">
              <button class="btn btn-outline btn-sm" style="flex:1" data-edit-product="${p.id}">تعديل</button>
              <button class="btn btn-danger-outline btn-sm" data-del-product="${p.id}">حذف</button>
            </div>
          </div>`;
      })
      .join('');
  }

  function renderExpenses() {
    const list = state.expenses
      .filter((e) => inPeriod(e.date))
      .sort((a, b) => b.date.localeCompare(a.date));

    const total = list.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const adsTotal = list.filter((e) => e.category === 'ads').reduce((s, e) => s + (Number(e.amount) || 0), 0);

    $('expensesSummary').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">إجمالي المصاريف</div>
        <div class="kpi-value">${money(total)}</div>
        <div class="kpi-sub">${list.length} عملية</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">مصاريف الإعلانات</div>
        <div class="kpi-value">${money(adsTotal)}</div>
        <div class="kpi-sub">${total ? Math.round((adsTotal / total) * 100) : 0}% من المصاريف</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">مصاريف أخرى وتغليف</div>
        <div class="kpi-value">${money(total - adsTotal)}</div>
        <div class="kpi-sub">شحن، تغليف، رواتب...</div>
      </div>
    `;

    const container = $('expensesListContainer');
    if (!list.length) {
      container.innerHTML = `<div class="empty-state"><h3>مفيش مصاريف مسجلة</h3><p>سجّل حملات الإعلانات والتغليف عشان تعرف مكسبك الصافي بدقة.</p></div>`;
      return;
    }

    container.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>التاريخ</th>
              <th>الوصف</th>
              <th>التصنيف</th>
              <th>المبلغ</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map(
                (e) => `
              <tr>
                <td>${esc(e.date)}</td>
                <td class="cell-main">${esc(e.title)}</td>
                <td><span class="order-id-pill">${esc(EXPENSE_CATS[e.category] || 'أخرى')}</span></td>
                <td class="neg">${money(e.amount)}</td>
                <td>
                  <div class="actions-cell">
                    <button class="act-btn" data-edit-expense="${e.id}" title="تعديل">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="act-btn del" data-del-expense="${e.id}" title="حذف">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
                    </button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderSettings() {
    $('settingStoreName').value = state.settings.storeName || '';
    $('settingCurrency').value = state.settings.currency || 'ج.م';
    $('settingDefaultShipping').value = state.settings.defaultShipping ?? 0;
    $('settingDefaultCourierCost').value = state.settings.defaultCourierCost ?? 0;
    $('settingReturnPaidByStore').checked = Boolean(state.settings.returnPaidByStore);
    $('settingWaTemplate').value = state.settings.waTemplate || DEFAULT_SETTINGS.waTemplate;
  }

  // Modals
  function openModal(id) {
    $(id).hidden = false;
  }

  function closeModal(id) {
    $(id).hidden = true;
  }

  function openOrderModal(order = null) {
    const sel = $('orderProductSelect');
    sel.innerHTML =
      `<option value="">— أدخل يدوياً أو اختر منتجاً —</option>` +
      state.products.map((p) => `<option value="${p.id}">${esc(p.name)} (${money(p.price)})</option>`).join('');

    $('orderModalTitle').textContent = order ? `تعديل أوردر #${order.num}` : 'إضافة أوردر جديد';
    $('orderId').value = order ? order.id : '';
    $('orderCustomer').value = order ? order.customer : '';
    $('orderPhone').value = order ? order.phone : '';
    $('orderCity').value = order ? order.city : '';
    $('orderAddress').value = order ? order.address || '' : '';
    $('orderStatus').value = order ? order.status : 'new';
    $('orderProduct').value = order ? order.product : '';
    $('orderQty').value = order ? order.qty : 1;
    $('orderPrice').value = order ? order.price : '';
    $('orderCost').value = order ? order.cost : 0;
    $('orderShippingCharged').value = order ? order.shippingCharged : state.settings.defaultShipping;
    $('orderShippingCost').value = order ? order.shippingCost : state.settings.defaultCourierCost;
    $('orderDate').value = order ? order.date : daysAgoISO(0);
    $('orderNotes').value = order ? order.notes || '' : '';

    updateOrderLiveCalc();
    openModal('orderModal');
  }

  function updateOrderLiveCalc() {
    const calc = calcOrderNumbers({
      qty: $('orderQty').value,
      price: $('orderPrice').value,
      cost: $('orderCost').value,
      shippingCharged: $('orderShippingCharged').value,
      shippingCost: $('orderShippingCost').value,
    });
    $('orderLiveCalc').innerHTML = `
      <span>الإجمالي على العميل: <strong>${money(calc.totalForCustomer)}</strong></span>
      <span>صافي ربح الأوردر: <strong class="${calc.grossProfit >= 0 ? 'pos' : 'neg'}">${money(calc.grossProfit)}</strong></span>
    `;
  }

  function openProductModal(product = null) {
    $('productModalTitle').textContent = product ? 'تعديل المنتج' : 'منتج جديد';
    $('productId').value = product ? product.id : '';
    $('productName').value = product ? product.name : '';
    $('productPrice').value = product ? product.price : '';
    $('productCost').value = product ? product.cost : '';
    $('productStock').value = product ? product.stock : 10;
    openModal('productModal');
  }

  function openExpenseModal(expense = null) {
    $('expenseModalTitle').textContent = expense ? 'تعديل المصروف' : 'تسجيل مصروف جديد';
    $('expenseId').value = expense ? expense.id : '';
    $('expenseTitle').value = expense ? expense.title : '';
    $('expenseCategory').value = expense ? expense.category : 'ads';
    $('expenseAmount').value = expense ? expense.amount : '';
    $('expenseDate').value = expense ? expense.date : daysAgoISO(0);
    openModal('expenseModal');
  }

  function printOrderInvoice(o) {
    const calc = calcOrderNumbers(o);
    $('printArea').innerHTML = `
      <div class="invoice-box">
        <div class="invoice-head">
          <div>
            <h2>${esc(state.settings.storeName || 'مَكسَب')}</h2>
            <div>فاتورة / بوليصة شحن</div>
          </div>
          <div style="text-align:left">
            <div><strong>أوردر #${o.num}</strong></div>
            <div>التاريخ: ${esc(o.date)}</div>
          </div>
        </div>
        <div style="margin-bottom:14px">
          <div><strong>اسم العميل:</strong> ${esc(o.customer)}</div>
          <div><strong>رقم الموبايل:</strong> ${esc(o.phone)}</div>
          <div><strong>العنوان:</strong> ${esc([o.city, o.address].filter(Boolean).join(' - ') || '—')}</div>
          ${o.notes ? `<div><strong>ملاحظات:</strong> ${esc(o.notes)}</div>` : ''}
        </div>
        <table class="invoice-table">
          <thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
          <tbody>
            <tr>
              <td>${esc(o.product)}</td>
              <td>${o.qty}</td>
              <td>${money(o.price)}</td>
              <td>${money(calc.productRevenue)}</td>
            </tr>
            <tr>
              <td colspan="3">مصاريف الشحن</td>
              <td>${money(o.shippingCharged)}</td>
            </tr>
          </tbody>
        </table>
        <div class="invoice-total">المبلغ المطلوب تحصيله: ${money(calc.totalForCustomer)}</div>
      </div>
    `;
    window.print();
  }

  // CSV Export (with UTF-8 BOM so Excel displays Arabic properly)
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function csvCell(v) {
    const s = String(v ?? '').replace(/"/g, '""');
    return `"${s}"`;
  }

  function exportOrdersCSV() {
    const header = ['رقم الأوردر', 'التاريخ', 'العميل', 'الموبايل', 'المحافظة', 'العنوان', 'المنتج', 'الكمية', 'سعر البيع', 'التكلفة', 'شحن العميل', 'تكلفة الشحن', 'الإجمالي', 'صافي الربح', 'الحالة', 'ملاحظات'];
    const rows = state.orders.map((o) => {
      const c = calcOrderNumbers(o);
      return [
        o.num, o.date, o.customer, o.phone, o.city, o.address,
        o.product, o.qty, o.price, o.cost, o.shippingCharged, o.shippingCost,
        c.totalForCustomer, c.grossProfit, STATUS_META[o.status]?.label || o.status, o.notes,
      ].map(csvCell).join(',');
    });
    downloadFile(`orders-${daysAgoISO(0)}.csv`, '\uFEFF' + [header.map(csvCell).join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
    toast('تم تصدير الأوردرات لملف Excel');
  }

  function exportExpensesCSV() {
    const header = ['التاريخ', 'الوصف', 'التصنيف', 'المبلغ'];
    const rows = state.expenses.map((e) =>
      [e.date, e.title, EXPENSE_CATS[e.category] || e.category, e.amount].map(csvCell).join(',')
    );
    downloadFile(`expenses-${daysAgoISO(0)}.csv`, '\uFEFF' + [header.map(csvCell).join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
    toast('تم تصدير المصاريف لملف Excel');
  }

  function exportProductsCSV() {
    const header = ['اسم المنتج', 'سعر البيع', 'التكلفة', 'الكمية'];
    const rows = state.products.map((p) =>
      [p.name, p.price, p.cost, p.stock].map(csvCell).join(',')
    );
    downloadFile(`products-${daysAgoISO(0)}.csv`, '\uFEFF' + [header.map(csvCell).join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
    toast('تم تصدير المنتجات لملف Excel');
  }

  function downloadProductsTemplate() {
    const header = ['اسم المنتج', 'سعر البيع', 'التكلفة', 'الكمية'];
    const samples = [
      ['تيشيرت أوفر سايز أسود', 350, 190, 25],
      ['بنطلون جينز وايد ليج', 620, 380, 15],
    ];
    const csv = '\uFEFF' + [header.map(csvCell).join(','), ...samples.map((r) => r.map(csvCell).join(','))].join('\n');
    downloadFile('products-template.csv', csv, 'text/csv;charset=utf-8;');
    toast('تم تحميل نموذج Excel — املاه وارفع الملف في «استيراد Excel»');
  }

  function parseCsvLine(line, delim) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === delim && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseNum(v) {
    const western = String(v ?? '')
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[^\d.-]/g, '');
    const n = Number(western);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  function handleImportProducts(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '').replace(/^\uFEFF/, '');
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return toast('الملف فاضي — جرب نموذج Excel الجاهز');

      const first = lines[0];
      const delim = (first.split(';').length > first.split(',').length) ? ';' : ',';
      let startIdx = 0;
      if (/اسم|منتج|name|product|سعر|price/i.test(first)) startIdx = 1;

      let added = 0;
      let updated = 0;
      for (let i = startIdx; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i], delim);
        const name = (cols[0] || '').trim();
        if (!name) continue;
        const price = parseNum(cols[1]);
        const cost = parseNum(cols[2]);
        const stock = Math.max(0, Math.round(parseNum(cols[3])));
        const existing = state.products.find((p) => p.name.trim().toLowerCase() === name.toLowerCase());
        if (existing) {
          existing.price = price || existing.price;
          existing.cost = cost;
          existing.stock = stock;
          updated++;
        } else {
          state.products.push({ id: uid(), name, price, cost, stock });
          added++;
        }
      }

      if (!added && !updated) {
        toast('لم يتم العثور على منتجات صالحة — تأكد من ترتيب الأعمدة (الاسم، السعر، التكلفة، الكمية)');
        return;
      }
      saveState();
      renderProducts();
      toast(`تم استيراد ${added} منتج جديد${updated ? ` وتحديث ${updated}` : ''} من Excel بنجاح 🎉`);
    };
    reader.readAsText(file, 'utf-8');
  }

  // Event Wiring
  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn) return switchView(viewBtn.dataset.view);

    const goBtn = e.target.closest('[data-go-view]');
    if (goBtn) return switchView(goBtn.dataset.goView);

    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) return closeModal(closeBtn.dataset.closeModal);

    const chip = e.target.closest('[data-status-filter]');
    if (chip) {
      currentStatusFilter = chip.dataset.statusFilter;
      return renderOrders();
    }

    const editOrderBtn = e.target.closest('[data-edit-order]');
    if (editOrderBtn) {
      const o = state.orders.find((x) => x.id === editOrderBtn.dataset.editOrder);
      if (o) openOrderModal(o);
      return;
    }

    const printBtn = e.target.closest('[data-print-order]');
    if (printBtn) {
      const o = state.orders.find((x) => x.id === printBtn.dataset.printOrder);
      if (o) printOrderInvoice(o);
      return;
    }

    const delOrderBtn = e.target.closest('[data-del-order]');
    if (delOrderBtn) {
      if (confirm('متأكد إنك عايز تحذف الأوردر ده؟')) {
        state.orders = state.orders.filter((x) => x.id !== delOrderBtn.dataset.delOrder);
        saveState();
        renderAll();
        toast('تم حذف الأوردر');
      }
      return;
    }

    const editProdBtn = e.target.closest('[data-edit-product]');
    if (editProdBtn) {
      const p = state.products.find((x) => x.id === editProdBtn.dataset.editProduct);
      if (p) openProductModal(p);
      return;
    }

    const delProdBtn = e.target.closest('[data-del-product]');
    if (delProdBtn) {
      if (confirm('متأكد من حذف المنتج؟')) {
        state.products = state.products.filter((x) => x.id !== delProdBtn.dataset.delProduct);
        saveState();
        renderProducts();
        toast('تم حذف المنتج');
      }
      return;
    }

    const editExpBtn = e.target.closest('[data-edit-expense]');
    if (editExpBtn) {
      const ex = state.expenses.find((x) => x.id === editExpBtn.dataset.editExpense);
      if (ex) openExpenseModal(ex);
      return;
    }

    const delExpBtn = e.target.closest('[data-del-expense]');
    if (delExpBtn) {
      if (confirm('متأكد من حذف المصروف؟')) {
        state.expenses = state.expenses.filter((x) => x.id !== delExpBtn.dataset.delExpense);
        saveState();
        renderAll();
        toast('تم حذف المصروف');
      }
      return;
    }

    if (e.target.classList.contains('modal-backdrop')) {
      e.target.hidden = true;
    }
  });

  document.addEventListener('change', (e) => {
    const qs = e.target.closest('[data-quick-status]');
    if (qs) {
      const o = state.orders.find((x) => x.id === qs.dataset.quickStatus);
      if (o) {
        o.status = qs.value;
        saveState();
        renderAll();
        toast(`تم تحديث الحالة إلى "${STATUS_META[o.status].label}"`);
      }
    }
  });

  $('periodFilter').addEventListener('change', (e) => {
    currentPeriod = e.target.value;
    renderAll();
  });

  $('orderSearch').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderOrders();
  });

  $('sidebarNewOrderBtn').addEventListener('click', () => openOrderModal());
  $('topNewOrderBtn').addEventListener('click', () => openOrderModal());
  $('newProductBtn').addEventListener('click', () => openProductModal());
  $('downloadProductsTemplateBtn').addEventListener('click', downloadProductsTemplate);
  $('exportProductsBtn').addEventListener('click', exportProductsCSV);
  $('importProductsInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleImportProducts(file);
    e.target.value = '';
  });
  $('newExpenseBtn').addEventListener('click', () => openExpenseModal());
  $('exportOrdersBtn').addEventListener('click', exportOrdersCSV);
  $('exportExpensesBtn').addEventListener('click', exportExpensesCSV);

  $('clearDemoBtn').addEventListener('click', () => {
    if (confirm('هيمسح الأوردرات والمنتجات والمصاريف التجريبية عشان تبدأ بمتجرك الفعلي. تمام؟')) {
      state = {
        isDemo: false,
        nextOrderNum: 1001,
        settings: { ...state.settings },
        products: [],
        orders: [],
        expenses: [],
      };
      saveState();
      renderAll();
      toast('جاهز! ابدأ بإضافة أول منتج أو أوردر ليك');
    }
  });

  $('orderProductSelect').addEventListener('change', (e) => {
    const p = state.products.find((x) => x.id === e.target.value);
    if (!p) return;
    $('orderProduct').value = p.name;
    $('orderPrice').value = p.price;
    $('orderCost').value = p.cost;
    updateOrderLiveCalc();
  });

  ['orderQty', 'orderPrice', 'orderCost', 'orderShippingCharged', 'orderShippingCost'].forEach((id) => {
    $(id).addEventListener('input', updateOrderLiveCalc);
  });

  $('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('orderId').value;
    const payload = {
      customer: $('orderCustomer').value.trim(),
      phone: $('orderPhone').value.trim(),
      city: $('orderCity').value.trim(),
      address: $('orderAddress').value.trim(),
      status: $('orderStatus').value,
      product: $('orderProduct').value.trim(),
      qty: Math.max(1, Number($('orderQty').value) || 1),
      price: Number($('orderPrice').value) || 0,
      cost: Number($('orderCost').value) || 0,
      shippingCharged: Number($('orderShippingCharged').value) || 0,
      shippingCost: Number($('orderShippingCost').value) || 0,
      date: $('orderDate').value || daysAgoISO(0),
      notes: $('orderNotes').value.trim(),
    };

    if (id) {
      const idx = state.orders.findIndex((o) => o.id === id);
      if (idx !== -1) state.orders[idx] = { ...state.orders[idx], ...payload };
      toast('تم تعديل الأوردر بنجاح');
    } else {
      state.orders.push({ id: uid(), num: state.nextOrderNum++, ...payload });
      toast('تم إضافة الأوردر بنجاح 🎉');
    }

    saveState();
    closeModal('orderModal');
    renderAll();
  });

  $('productForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('productId').value;
    const payload = {
      name: $('productName').value.trim(),
      price: Number($('productPrice').value) || 0,
      cost: Number($('productCost').value) || 0,
      stock: Math.max(0, Number($('productStock').value) || 0),
    };
    if (id) {
      const idx = state.products.findIndex((p) => p.id === id);
      if (idx !== -1) state.products[idx] = { ...state.products[idx], ...payload };
      toast('تم تحديث المنتج');
    } else {
      state.products.push({ id: uid(), ...payload });
      toast('تم إضافة المنتج');
    }
    saveState();
    closeModal('productModal');
    renderProducts();
  });

  $('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('expenseId').value;
    const payload = {
      title: $('expenseTitle').value.trim(),
      category: $('expenseCategory').value,
      amount: Number($('expenseAmount').value) || 0,
      date: $('expenseDate').value || daysAgoISO(0),
    };
    if (id) {
      const idx = state.expenses.findIndex((x) => x.id === id);
      if (idx !== -1) state.expenses[idx] = { ...state.expenses[idx], ...payload };
      toast('تم تعديل المصروف');
    } else {
      state.expenses.push({ id: uid(), ...payload });
      toast('تم تسجيل المصروف');
    }
    saveState();
    closeModal('expenseModal');
    renderAll();
  });

  $('settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings = {
      storeName: $('settingStoreName').value.trim() || 'مَكسَب',
      currency: $('settingCurrency').value,
      defaultShipping: Number($('settingDefaultShipping').value) || 0,
      defaultCourierCost: Number($('settingDefaultCourierCost').value) || 0,
      returnPaidByStore: $('settingReturnPaidByStore').checked,
      waTemplate: $('settingWaTemplate').value.trim() || DEFAULT_SETTINGS.waTemplate,
    };
    saveState();
    renderAll();
    toast('تم حفظ الإعدادات بنجاح');
  });

  $('backupJsonBtn').addEventListener('click', () => {
    downloadFile(`maksab-backup-${daysAgoISO(0)}.json`, JSON.stringify(state, null, 2), 'application/json');
    toast('تم تحميل النسخة الاحتياطية');
  });

  $('restoreJsonInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.orders)) throw new Error('bad format');
        state = {
          isDemo: false,
          nextOrderNum: Number(parsed.nextOrderNum) || 1001,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          products: Array.isArray(parsed.products) ? parsed.products : [],
          orders: parsed.orders,
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        };
        saveState();
        renderAll();
        toast('تم استعادة البيانات بنجاح');
      } catch (_) {
        toast('الملف غير صالح — اختر ملف نسخة احتياطية صحيح');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  $('resetAllDataBtn').addEventListener('click', () => {
    if (confirm('تحذير: سيتم مسح جميع الأوردرات والمنتجات والمصاريف نهائياً. متأكد؟')) {
      state = {
        isDemo: false,
        nextOrderNum: 1001,
        settings: { ...DEFAULT_SETTINGS },
        products: [],
        orders: [],
        expenses: [],
      };
      saveState();
      renderAll();
      toast('تم مسح البيانات بالكامل');
    }
  });

  // Boot
  renderAll();
})();
