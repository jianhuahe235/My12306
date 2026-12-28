/* My12306 前端预览 · 交互逻辑（第一版）
 * 纯前端演示：没有后端请求与持久化，刷新页面即恢复初始演示数据。
 *
 * 业务主干与流程图一致：
 *   查询 → 选择车次/席别/乘车人提交订单 → 校验并预占库存 → 待支付
 *        → 支付成功：出票（预占 → 已售）
 *        → 取消 / 超时未支付：关闭订单（预占 → 可售）
 */
(function () {
  'use strict';

  var Data = window.My12306Data;
  var PAY_TIMEOUT_SECONDS = Data.paymentTimeoutSeconds;
  var PAY_MINUTES = Math.round(PAY_TIMEOUT_SECONDS / 60);
  var WEEKDAYS = '日一二三四五六';

  function $(id) { return document.getElementById(id); }

  var els = {
    form: $('searchForm'),
    from: $('fromStation'),
    to: $('toStation'),
    date: $('travelDate'),
    swapBtn: $('swapBtn'),
    queryBtn: $('queryBtn'),
    hotRoutes: $('hotRoutes'),
    resultSummary: $('resultSummary'),
    results: $('results'),
    snapAvailable: $('snapAvailable'),
    snapReserved: $('snapReserved'),
    snapSold: $('snapSold'),
    orders: $('orders'),
    orderCount: $('orderCount'),
    logs: $('logs'),
    modalRoot: $('modalRoot'),
    toastRoot: $('toastRoot')
  };

  /* 页面状态：订单、流水、当前查询结果都放在内存里 */
  var state = {
    query: null,
    results: [],
    orders: [],
    logs: [],
    orderSeq: 0,
    logSeq: 0,
    payingOrderId: null,
    paymentSeq: 0,
    loading: false,
    queryTimer: null,
    modalOpen: false,
    confirmAction: null
  };

  /* 库存账本：key = 日期|出发站|到达站|车次|席别
   * 每项包含 可售 remaining / 预占 reserved / 已售 sold 三个数字 */
  var inventory = new Map();
  var lastSnapshot = { available: null, reserved: null, sold: null };
  var todayStr = '';
  var maxDateStr = '';
  var defaultDateStr = '';

  var TRAIN_ICON_SVG =
    '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2Z"/>' +
    '<path d="M5 9h14"/><path d="M9 21l-2-4M15 21l2-4"/><path d="M9 13h.01M15 13h.01"/>' +
    '</svg>';

  /* ----------------------------- 工具函数 ----------------------------- */

  function pad(n) { return String(n).padStart(2, '0'); }

  function toISODate(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseDate(dateStr) {
    var p = dateStr.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function formatDateCn(dateStr) {
    var d = parseDate(dateStr);
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日（周' + WEEKDAYS[d.getDay()] + '）';
  }

  function formatDateShort(dateStr) {
    var d = parseDate(dateStr);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日（周' + WEEKDAYS[d.getDay()] + '）';
  }

  function formatClock(d) {
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function formatPrice(p) {
    return Number.isInteger(p) ? String(p) : p.toFixed(1);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /** 简单确定性哈希：同一天、同一车次、同一席别的初始余票保持一致 */
  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function trainType(no) {
    if (no.charAt(0) === 'G') return '高速动车';
    if (no.charAt(0) === 'C') return '城际动车';
    if (no.charAt(0) === 'D') return '动车';
    return '列车';
  }

  function formatCountdown(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return pad(m) + ':' + pad(s);
  }

  /* ----------------------------- 日期与初始化 ----------------------------- */

  function initDates() {
    var now = new Date();
    todayStr = toISODate(now);
    var max = parseDate(todayStr);
    max.setDate(max.getDate() + 14);
    maxDateStr = toISODate(max);
    var def = parseDate(todayStr);
    def.setDate(def.getDate() + 1);
    defaultDateStr = toISODate(def);
    els.date.min = todayStr;
    els.date.max = maxDateStr;
    els.date.value = defaultDateStr;
  }

  /* ----------------------------- 库存与查询结果 ----------------------------- */

  function getInventory(train, seat, date, from, to) {
    var key = [date, from, to, train.no, seat.type].join('|');
    var inv = inventory.get(key);
    if (!inv) {
      var initial;
      if (seat.base === 0) {
        // base 为 0 的席别固定售罄，用于演示「库存不足，下单失败」
        initial = 0;
      } else {
        // 以 -2 ~ +2 的小幅波动模拟不同日期的余票差异
        var spread = (hashString(date + '|' + train.no + '|' + seat.type) % 5) - 2;
        initial = Math.max(0, Math.min(seat.total, seat.base + spread));
      }
      inv = {
        key: key,
        date: date,
        from: from,
        to: to,
        trainNo: train.no,
        seatType: seat.type,
        total: seat.total,
        remaining: initial,
        reserved: 0,
        sold: seat.total - initial
      };
      inventory.set(key, inv);
    }
    return inv;
  }

  function buildResults(from, to, date) {
    var trains = Data.routes[from + '|' + to] || [];
    return trains.map(function (train) {
      return {
        no: train.no,
        from: from,
        to: to,
        date: date,
        depart: train.depart,
        arrive: train.arrive,
        duration: train.duration,
        seats: train.seats.map(function (seat) {
          return {
            type: seat.type,
            price: seat.price,
            inv: getInventory(train, seat, date, from, to)
          };
        })
      };
    });
  }

  /* ----------------------------- 渲染：搜索区 ----------------------------- */

  function hotRouteButtons() {
    return Data.hotRoutes.map(function (r) {
      return '<button type="button" class="chip" data-action="hot-route" data-from="' + escapeHtml(r.from) +
        '" data-to="' + escapeHtml(r.to) + '">' + escapeHtml(r.from) + ' → ' + escapeHtml(r.to) + '</button>';
    }).join('');
  }

  function renderHotRoutes() {
    els.hotRoutes.innerHTML = hotRouteButtons();
  }

  function setQueryLoading(loading) {
    state.loading = loading;
    els.queryBtn.disabled = loading;
    els.queryBtn.classList.toggle('is-loading', loading);
    els.queryBtn.setAttribute('aria-busy', loading ? 'true' : 'false');
  }

  function renderSkeleton() {
    var rows = '';
    for (var i = 0; i < 3; i++) {
      rows += '<div class="train-card card skeleton-card" aria-hidden="true">' +
        '<div class="sk-row"><div class="sk sk-id"></div><div class="sk sk-time"></div><div class="sk sk-time"></div></div>' +
        '<div class="sk-row sk-seats"><div class="sk sk-seat"></div><div class="sk sk-seat"></div><div class="sk sk-seat"></div></div>' +
        '</div>';
    }
    els.results.innerHTML = rows;
    els.resultSummary.textContent = '正在查询余票…';
  }

  /* ----------------------------- 渲染：车次列表 ----------------------------- */

  function emptyStateHtml() {
    return '<div class="empty-state card">' +
      '<div class="empty-icon">' + TRAIN_ICON_SVG + '</div>' +
      '<h3>暂无符合条件的车次</h3>' +
      '<p>当前预览只内置了部分热门线路的演示数据。换一条线路试试，或调整出发站和到达站。</p>' +
      '<div class="empty-routes">' + hotRouteButtons() + '</div>' +
      '</div>';
  }

  function seatButtonHtml(t, s) {
    var inv = s.inv;
    var stockCls = inv.remaining === 0 ? 'is-empty' : (inv.remaining <= 10 ? 'is-tight' : 'is-ok');
    var badge = inv.remaining === 0
      ? '无票'
      : (inv.reserved > 0 ? '余 ' + inv.remaining + ' · 预占 ' + inv.reserved : '余 ' + inv.remaining + ' 张');
    var cta = inv.remaining === 0 ? '售罄' : '预订';
    var aria = t.no + ' ' + s.type + ' ' + formatPrice(s.price) + ' 元 ' + badge;
    return '<button type="button" class="seat-btn ' + stockCls + '" data-action="book" data-train="' + escapeHtml(t.no) +
      '" data-seat="' + escapeHtml(s.type) + '" aria-label="' + escapeHtml(aria) + '">' +
      '<span class="seat-head"><span class="seat-type">' + escapeHtml(s.type) + '</span><span class="stock-badge">' + badge + '</span></span>' +
      '<span class="seat-foot"><span class="seat-price"><small>¥</small>' + formatPrice(s.price) + '</span><span class="seat-cta">' + cta + '</span></span>' +
      '</button>';
  }

  function trainCardHtml(t) {
    var seats = t.seats.map(function (s) { return seatButtonHtml(t, s); }).join('');
    return '<article class="train-card card" data-train="' + escapeHtml(t.no) + '">' +
      '<div class="train-top">' +
        '<div class="train-id"><span class="train-no">' + escapeHtml(t.no) + '</span><span class="train-type">' + trainType(t.no) + '</span></div>' +
        '<div class="timeline">' +
          '<div class="stop"><strong>' + t.depart + '</strong><span>' + escapeHtml(t.from) + '</span></div>' +
          '<div class="ride"><span class="ride-duration">' + escapeHtml(t.duration) + '</span><div class="ride-line"><i></i><b></b><i></i></div></div>' +
          '<div class="stop stop-end"><strong>' + t.arrive + '</strong><span>' + escapeHtml(t.to) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="seat-grid">' + seats + '</div>' +
      '</article>';
  }

  function renderResults() {
    if (!state.query) return;
    var q = state.query;
    var count = state.results.length;
    els.resultSummary.textContent = formatDateCn(q.date) + ' · ' + q.from + ' → ' + q.to + ' · ' + (count ? '共 ' + count + ' 个车次' : '暂无车次');
    if (!count) {
      els.results.innerHTML = emptyStateHtml();
      renderSnapshot();
      return;
    }
    els.results.innerHTML = state.results.map(trainCardHtml).join('');
    renderSnapshot();
  }

  function setSnap(el, key, value) {
    if (lastSnapshot[key] !== null && lastSnapshot[key] !== value) {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }
    el.textContent = String(value);
    lastSnapshot[key] = value;
  }

  function renderSnapshot() {
    var available = 0;
    var reserved = 0;
    var sold = 0;
    state.results.forEach(function (t) {
      t.seats.forEach(function (s) {
        available += s.inv.remaining;
        reserved += s.inv.reserved;
        sold += s.inv.sold;
      });
    });
    setSnap(els.snapAvailable, 'available', available);
    setSnap(els.snapReserved, 'reserved', reserved);
    setSnap(els.snapSold, 'sold', sold);
  }

  /* ----------------------------- 渲染：订单 ----------------------------- */

  var STATUS_TEXT = { PENDING: '待支付', PAID: '已出票', CANCELLED: '已取消', EXPIRED: '已超时' };
  var STATUS_CLASS = { PENDING: 'pending', PAID: 'paid', CANCELLED: 'closed', EXPIRED: 'closed' };

  function orderCardHtml(o) {
    var remain = Math.max(0, o.expiresAt - Date.now());
    var paying = state.payingOrderId === o.id;
    var note = '';
    var actions = '';

    if (o.status === 'PENDING') {
      note = '<div class="order-note note-pending">席位已预占，请在 <span class="countdown' +
        (remain <= 5 * 60 * 1000 ? ' is-urgent' : '') + '" data-countdown="' + o.id + '">' +
        formatCountdown(remain) + '</span> 内完成支付</div>';
      actions = '<div class="order-actions">' +
        '<button type="button" class="btn btn-pay" data-action="pay" data-order-id="' + o.id + '"' + (paying ? ' disabled' : '') + '>' +
          (paying ? '<span class="mini-spinner"></span>支付处理中…' : '立即支付') + '</button>' +
        '<button type="button" class="btn btn-outline" data-action="cancel" data-order-id="' + o.id + '"' + (paying ? ' disabled' : '') + '>取消订单</button>' +
        '<button type="button" class="link-btn" data-action="expire" data-order-id="' + o.id + '"' + (paying ? ' disabled' : '') +
          ' title="仅用于预览超时分支">模拟超时</button>' +
      '</div>';
    } else if (o.status === 'PAID') {
      note = '<div class="order-note note-paid">支付成功，已出票。可凭购票证件进站乘车（演示）。</div>';
    } else if (o.status === 'CANCELLED') {
      note = '<div class="order-note note-closed">订单已取消，预占的 1 张车票已释放回可售库存。</div>';
    } else {
      note = '<div class="order-note note-closed">超过支付时限，订单已关闭，预占的 1 张车票已释放回可售库存。</div>';
    }

    return '<article class="order-card status-' + o.status.toLowerCase() + '" data-order-id="' + o.id + '">' +
      '<div class="order-head"><span class="order-id">订单 ' + o.id + '</span><span class="status-badge status-' + STATUS_CLASS[o.status] + '">' + STATUS_TEXT[o.status] + '</span></div>' +
      '<div class="order-route"><strong>' + escapeHtml(o.trainNo) + '</strong><span>' + escapeHtml(o.from) + ' <em>→</em> ' + escapeHtml(o.to) + '</span></div>' +
      '<div class="order-sub">' + formatDateShort(o.date) + ' ' + o.depart + ' 开 · ' + escapeHtml(o.seatType) + ' × ' + o.quantity +
        ' · <span class="order-passenger">乘车人 ' + escapeHtml(o.passenger) + '</span></div>' +
      '<div class="order-amount"><span>票价</span><strong>¥' + formatPrice(o.price) + '</strong></div>' +
      note + actions +
      '</article>';
  }

  function renderOrders() {
    var pendingCount = state.orders.filter(function (o) { return o.status === 'PENDING'; }).length;
    els.orderCount.textContent = state.orders.length === 0 ? '0 笔订单' : (pendingCount > 0 ? pendingCount + ' 笔待支付' : state.orders.length + ' 笔订单');
    els.orderCount.classList.toggle('has-pending', pendingCount > 0);
    if (state.orders.length === 0) {
      els.orders.innerHTML = '<div class="side-empty"><strong>还没有订单</strong>选择车次、席别并提交订单后，<br>订单会出现在这里。</div>';
      return;
    }
    els.orders.innerHTML = state.orders.map(orderCardHtml).join('');
  }

  /* ----------------------------- 渲染：库存流水 ----------------------------- */

  function addLog(type, text) {
    state.logSeq += 1;
    state.logs.unshift({ id: state.logSeq, type: type, text: text, time: new Date() });
    if (state.logs.length > 40) state.logs.length = 40;
  }

  function renderLogs() {
    if (state.logs.length === 0) {
      els.logs.innerHTML = '<div class="side-empty"><strong>暂无库存变动</strong>下单预占、支付出票、取消或超时释放<br>都会记录在这里。</div>';
      return;
    }
    els.logs.innerHTML = state.logs.map(function (log) {
      return '<div class="log-item log-' + log.type + '"><span class="log-dot" aria-hidden="true"></span>' +
        '<div class="log-body"><p>' + escapeHtml(log.text) + '</p><time>' + formatClock(log.time) + '</time></div></div>';
    }).join('');
  }

  function seedInfoLog() {
    if (!state.query || !state.results.length) return;
    var available = 0;
    state.results.forEach(function (t) {
      t.seats.forEach(function (s) { available += s.inv.remaining; });
    });
    addLog('info', '演示数据就绪：' + state.query.from + ' → ' + state.query.to + ' 共 ' + state.results.length +
      ' 个车次，可售 ' + available + ' 张（' + formatDateCn(state.query.date) + '）');
    renderLogs();
  }

  /* ----------------------------- Toast 与弹窗 ----------------------------- */

  function toast(message, type) {
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.textContent = message;
    els.toastRoot.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 240);
    }, 3200);
  }

  function openModal(config) {
    state.modalOpen = true;
    els.modalRoot.innerHTML = '<div class="modal-backdrop" data-action="modal-backdrop">' +
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' +
        '<div class="modal-head"><h3 id="modalTitle">' + escapeHtml(config.title) + '</h3>' +
          '<button type="button" class="icon-btn" data-action="close-modal" aria-label="关闭弹窗">×</button></div>' +
        '<div class="modal-body">' + config.body + '</div>' +
        '<div class="modal-foot">' + config.footer + '</div>' +
      '</div>' +
    '</div>';
    document.body.classList.add('modal-open');
    // 默认聚焦最左侧按钮（“再想想 / 暂不取消 / 先不重置”），避免误操作
    var focusEl = els.modalRoot.querySelector('.modal-foot .btn');
    if (focusEl) focusEl.focus();
  }

  function closeModal() {
    state.modalOpen = false;
    state.confirmAction = null;
    els.modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  /* ----------------------------- 业务动作 ----------------------------- */

  function nextOrderId(date) {
    state.orderSeq += 1;
    return 'MY' + date.replace(/-/g, '') + String(state.orderSeq).padStart(4, '0');
  }

  function getOrder(orderId) {
    return state.orders.find(function (o) { return o.id === orderId; }) || null;
  }

  function executeQuery(options) {
    options = options || {};
    var from = els.from.value;
    var to = els.to.value;
    var date = els.date.value;

    if (!from || !to) { toast('请选择出发站和到达站', 'error'); return; }
    if (from === to) { toast('出发站和到达站不能相同', 'error'); return; }
    if (!date) { toast('请选择出发日期', 'error'); return; }
    if (date < todayStr || date > maxDateStr) { toast('演示数据仅支持查询今天起 14 天内的车次', 'error'); return; }

    // 上一次查询还没返回时又触发了新查询：取消旧定时器，以最新条件为准
    if (state.queryTimer) { clearTimeout(state.queryTimer); state.queryTimer = null; }

    var finish = function () {
      state.queryTimer = null;
      state.query = { from: from, to: to, date: date };
      state.results = buildResults(from, to, date);
      lastSnapshot = { available: null, reserved: null, sold: null };
      setQueryLoading(false);
      renderResults();
    };

    if (options.loading === false) {
      finish();
      return;
    }
    setQueryLoading(true);
    renderSkeleton();
    // 250ms 的查询动效只是为了让交互更接近真实查询；数据仍全部来自本地
    state.queryTimer = setTimeout(finish, 250);
  }

  function swapStations() {
    var from = els.from.value;
    els.from.value = els.to.value;
    els.to.value = from;
    els.swapBtn.classList.remove('spin');
    void els.swapBtn.offsetWidth;
    els.swapBtn.classList.add('spin');
    executeQuery({ loading: true });
  }

  function applyHotRoute(target) {
    els.from.value = target.getAttribute('data-from');
    els.to.value = target.getAttribute('data-to');
    executeQuery({ loading: true });
  }

  function openBookingModal(trainNo, seatType) {
    var train = state.results.find(function (t) { return t.no === trainNo; });
    if (!train) { toast('车次信息已变化，请重新查询', 'error'); return; }
    var seat = train.seats.find(function (s) { return s.type === seatType; });
    if (!seat) return;
    var inv = seat.inv;

    // 演示「库存不足，下单失败」：无票席别仍可点击，提交前统一拦截
    if (inv.remaining <= 0) {
      addLog('error', '下单失败：' + train.no + ' ' + seatType + ' 库存不足（可售 0 张）');
      renderLogs();
      toast(train.no + ' ' + seatType + ' 已无票，请选择其他席别', 'error');
      return;
    }

    var body = '<div class="booking-route">' +
        '<div class="booking-train"><strong>' + escapeHtml(train.no) + '</strong><span>' + trainType(train.no) + '</span></div>' +
        '<div class="booking-time"><span>' + escapeHtml(train.from) + ' <b>' + train.depart + '</b></span><i>→</i><span>' +
          escapeHtml(train.to) + ' <b>' + train.arrive + '</b></span></div>' +
        '<div class="booking-date">' + formatDateCn(train.date) + ' · 历时 ' + escapeHtml(train.duration) + '</div>' +
      '</div>' +
      '<dl class="booking-detail">' +
        '<div><dt>席别</dt><dd>' + escapeHtml(seat.type) + ' × 1</dd></div>' +
        '<div><dt>票价</dt><dd class="price-strong">¥' + formatPrice(seat.price) + '</dd></div>' +
        '<div><dt>乘车人</dt><dd>' + escapeHtml(Data.demoPassenger) + '（成人 · 演示乘车人）</dd></div>' +
        '<div><dt>当前余票</dt><dd>可售 ' + inv.remaining + ' 张' + (inv.reserved > 0 ? ' · 已预占 ' + inv.reserved + ' 张' : '') + '</dd></div>' +
      '</dl>' +
      '<p class="modal-tip">提交订单后系统会预占 1 张车票，并生成待支付订单。请在 ' + PAY_MINUTES +
        ' 分钟内完成支付；超时未支付或取消订单，预占库存会自动释放回可售。</p>';

    var footer = '<button type="button" class="btn btn-outline" data-action="close-modal">再想想</button>' +
      '<button type="button" class="btn btn-primary" data-action="submit-order" data-train="' + escapeHtml(train.no) +
        '" data-seat="' + escapeHtml(seat.type) + '">提交订单 · ¥' + formatPrice(seat.price) + '</button>';

    openModal({ title: '确认订单', body: body, footer: footer });
  }

  function placeOrder(trainNo, seatType) {
    var train = state.results.find(function (t) { return t.no === trainNo; });
    if (!train) { toast('车次信息已变化，请重新查询', 'error'); return; }
    var seat = train.seats.find(function (s) { return s.type === seatType; });
    if (!seat) return;
    var inv = seat.inv;

    // 真正扣减前再校验一次库存：查询结果只是展示，下单时校验才算数
    if (inv.remaining <= 0) {
      addLog('error', '下单失败：' + train.no + ' ' + seatType + ' 库存不足（可售 0 张）');
      renderLogs();
      toast(train.no + ' ' + seatType + ' 已无票，请选择其他席别', 'error');
      return;
    }

    inv.remaining -= 1;
    inv.reserved += 1;
    var now = Date.now();
    var order = {
      id: nextOrderId(train.date),
      trainNo: train.no,
      from: train.from,
      to: train.to,
      date: train.date,
      depart: train.depart,
      arrive: train.arrive,
      seatType: seatType,
      price: seat.price,
      quantity: 1,
      passenger: Data.demoPassenger,
      inventoryKey: inv.key,
      status: 'PENDING',
      createdAt: now,
      expiresAt: now + PAY_TIMEOUT_SECONDS * 1000,
      paidAt: null,
      closedAt: null
    };
    state.orders.unshift(order);

    addLog('reserve', '预占：' + train.no + ' ' + seatType + ' ×1，可售 ' + (inv.remaining + 1) + ' → ' + inv.remaining +
      '，预占 +1，生成订单 ' + order.id);
    renderResults();
    renderOrders();
    renderLogs();
    toast('下单成功：已预占 1 张' + seatType + '，请在 ' + PAY_MINUTES + ' 分钟内完成支付', 'success');

    // 窄屏下订单在车次列表下方，滚动到订单卡片，避免用户看不到变化
    if (window.matchMedia('(max-width: 980px)').matches) {
      requestAnimationFrame(function () {
        var el = els.orders.querySelector('[data-order-id="' + order.id + '"]');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  function payOrder(orderId) {
    var order = getOrder(orderId);
    if (!order || order.status !== 'PENDING' || state.payingOrderId) return;
    state.payingOrderId = orderId;
    state.paymentSeq += 1;
    var attempt = state.paymentSeq;
    renderOrders();
    // 650ms 模拟第三方支付渠道异步返回结果
    setTimeout(function () { finishPayment(orderId, attempt); }, 650);
  }

  function finishPayment(orderId, attempt) {
    // 重置或新的支付请求会让旧回调失效，避免改动重置后的订单
    if (attempt !== state.paymentSeq) return;
    var order = getOrder(orderId);
    state.payingOrderId = null;
    if (!order || order.status !== 'PENDING') {
      renderOrders();
      return;
    }
    var inv = inventory.get(order.inventoryKey);
    if (inv) {
      if (inv.reserved > 0) inv.reserved -= 1;
      inv.sold += 1;
    }
    order.status = 'PAID';
    order.paidAt = Date.now();

    addLog('sold', '出票：' + order.trainNo + ' ' + order.seatType + ' ×1，支付成功，预占 -1，已售 +1（订单 ' + order.id + '）');
    renderResults();
    renderOrders();
    renderLogs();
    toast('支付成功，已出票！', 'success');

    var el = els.orders.querySelector('[data-order-id="' + order.id + '"]');
    if (el) {
      el.classList.add('just-updated');
      setTimeout(function () { el.classList.remove('just-updated'); }, 900);
    }
  }

  /** 关闭待支付订单并把预占的 1 张票还回可售，返回对应库存对象 */
  function closePendingOrder(order, newStatus) {
    var inv = inventory.get(order.inventoryKey);
    if (inv && inv.reserved > 0) {
      inv.reserved -= 1;
      inv.remaining += 1;
    }
    order.status = newStatus;
    order.closedAt = Date.now();
    return inv;
  }

  function cancelOrder(orderId) {
    var order = getOrder(orderId);
    if (!order || order.status !== 'PENDING') return;
    var inv = closePendingOrder(order, 'CANCELLED');
    if (inv) {
      addLog('release', '取消订单 ' + order.id + '：释放 ' + order.trainNo + ' ' + order.seatType + ' ×1，可售 ' +
        (inv.remaining - 1) + ' → ' + inv.remaining + '，预占 -1');
    }
    renderResults();
    renderOrders();
    renderLogs();
    toast('订单已取消，预占的 1 张车票已释放', 'info');
  }

  function expireOrder(orderId, auto) {
    var order = getOrder(orderId);
    if (!order || order.status !== 'PENDING') return;
    if (state.payingOrderId === order.id) return; // 支付处理中不打断
    var inv = closePendingOrder(order, 'EXPIRED');
    if (inv) {
      addLog('release', (auto ? '支付超时：' : '模拟支付超时：') + '订单 ' + order.id + ' 关闭，释放 ' + order.trainNo + ' ' +
        order.seatType + ' ×1，可售 ' + (inv.remaining - 1) + ' → ' + inv.remaining + '，预占 -1');
    }
    renderResults();
    renderOrders();
    renderLogs();
    toast(auto ? '订单超时未支付，已关闭并释放预占车票' : '已模拟支付超时：订单关闭，预占车票已释放', 'info');
  }

  function requestCancelOrder(orderId) {
    var order = getOrder(orderId);
    if (!order || order.status !== 'PENDING') return;
    state.confirmAction = { action: 'cancel-order', orderId: orderId };
    openModal({
      title: '取消订单',
      body: '<p class="confirm-text">确定取消订单 <strong>' + order.id + '</strong> 吗？<br>取消后订单将关闭，预占的 1 张' +
        escapeHtml(order.seatType) + '车票会立即释放回可售库存。</p>',
      footer: '<button type="button" class="btn btn-outline" data-action="close-modal">暂不取消</button>' +
        '<button type="button" class="btn btn-danger" data-action="confirm">确认取消</button>'
    });
  }

  function requestExpireOrder(orderId) {
    var order = getOrder(orderId);
    if (!order || order.status !== 'PENDING') return;
    state.confirmAction = { action: 'expire-order', orderId: orderId };
    openModal({
      title: '模拟支付超时',
      body: '<p class="confirm-text">这是预览用的演示操作：将直接把订单 <strong>' + order.id +
        '</strong> 置为「已超时」，关闭订单并释放预占的车票。<br>真实系统中，这一步由支付时限到达后自动触发。</p>',
      footer: '<button type="button" class="btn btn-outline" data-action="close-modal">先不模拟</button>' +
        '<button type="button" class="btn btn-primary" data-action="confirm">模拟超时</button>'
    });
  }

  function requestReset() {
    state.confirmAction = { action: 'reset' };
    openModal({
      title: '重置演示数据',
      body: '<p class="confirm-text">将清空本次会话的全部订单、库存流水和库存变化，并恢复初始余票。<br>重置后回到默认查询：北京南 → 上海虹桥（明天）。</p>',
      footer: '<button type="button" class="btn btn-outline" data-action="close-modal">先不重置</button>' +
        '<button type="button" class="btn btn-danger" data-action="confirm">确认重置</button>'
    });
  }

  function handleConfirm() {
    var pending = state.confirmAction;
    if (!pending) { closeModal(); return; }
    if (pending.action === 'cancel-order') { closeModal(); cancelOrder(pending.orderId); }
    else if (pending.action === 'expire-order') { closeModal(); expireOrder(pending.orderId, false); }
    else if (pending.action === 'reset') { closeModal(); resetDemo(); }
    else { closeModal(); }
  }

  function resetDemo() {
    if (state.queryTimer) { clearTimeout(state.queryTimer); state.queryTimer = null; }
    setQueryLoading(false);
    state.paymentSeq += 1;
    state.payingOrderId = null;
    inventory.clear();
    state.orders = [];
    state.logs = [];
    state.orderSeq = 0;
    state.logSeq = 0;
    lastSnapshot = { available: null, reserved: null, sold: null };
    els.from.value = '北京南';
    els.to.value = '上海虹桥';
    els.date.value = defaultDateStr;
    executeQuery({ loading: false });
    seedInfoLog();
    renderOrders();
    renderLogs();
    toast('已重置演示数据', 'info');
  }

  /* ----------------------------- 定时器：倒计时与自动超时 ----------------------------- */

  function tick() {
    var now = Date.now();
    // 到点自动超时（支付处理中的订单不打断，视为支付请求已在时限内到达）
    state.orders.forEach(function (order) {
      if (order.status === 'PENDING' && order.id !== state.payingOrderId && now >= order.expiresAt) {
        expireOrder(order.id, true);
      }
    });
    var nodes = els.orders.querySelectorAll('[data-countdown]');
    nodes.forEach(function (el) {
      var order = getOrder(el.getAttribute('data-countdown'));
      if (!order || order.status !== 'PENDING') return;
      var remain = Math.max(0, order.expiresAt - Date.now());
      el.textContent = formatCountdown(remain);
      el.classList.toggle('is-urgent', remain <= 5 * 60 * 1000);
    });
  }

  /* ----------------------------- 事件绑定 ----------------------------- */

  function handleDocumentClick(event) {
    var target = event.target.closest ? event.target.closest('[data-action]') : null;
    if (!target) return;
    var action = target.getAttribute('data-action');

    if (action === 'modal-backdrop') {
      if (event.target === target) closeModal();
      return;
    }
    if (action === 'close-modal') { closeModal(); return; }
    if (action === 'confirm') { handleConfirm(); return; }
    if (action === 'hot-route') { applyHotRoute(target); return; }
    if (action === 'book') {
      openBookingModal(target.getAttribute('data-train'), target.getAttribute('data-seat'));
      return;
    }
    if (action === 'submit-order') {
      var trainNo = target.getAttribute('data-train');
      var seatType = target.getAttribute('data-seat');
      closeModal();
      placeOrder(trainNo, seatType);
      return;
    }
    if (action === 'pay') { payOrder(target.getAttribute('data-order-id')); return; }
    if (action === 'cancel') { requestCancelOrder(target.getAttribute('data-order-id')); return; }
    if (action === 'expire') { requestExpireOrder(target.getAttribute('data-order-id')); return; }
    if (action === 'reset') { requestReset(); return; }
  }

  function bindEvents() {
    els.form.addEventListener('submit', function (event) {
      event.preventDefault();
      executeQuery({ loading: true });
    });
    els.swapBtn.addEventListener('click', swapStations);
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.modalOpen) closeModal();
    });
  }

  function init() {
    initDates();
    Data.stations.forEach(function (name) {
      [els.from, els.to].forEach(function (select) {
        var opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        select.appendChild(opt);
      });
    });
    els.from.value = '北京南';
    els.to.value = '上海虹桥';
    renderHotRoutes();
    bindEvents();
    executeQuery({ loading: false });
    seedInfoLog();
    renderOrders();
    renderLogs();
    setInterval(tick, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
