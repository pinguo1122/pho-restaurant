/**
 * app.js - Controller Layer cho Phở Việt Smart Self-Service System
 */

document.addEventListener('DOMContentLoaded', () => {
  const store = window.phoStore;
  let activeCashierOrderId = null;
  let phoneCart = [];

  // Audio Beep for Calling Screen
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  function playNotificationDing() {
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.log('Audio Context restricted until user interaction');
    }
  }

  // --- NAVIGATION ---
  const navLinks = document.querySelectorAll('.nav-link[data-target]');
  const viewPanels = document.querySelectorAll('.view-panel');
  const pageTitle = document.getElementById('current-page-title');

  const titleMap = {
    'cashier-view': 'Quầy Thu Ngân & Thanh Toán Tiền Mặt',
    'kitchen-view': 'Màn Hình Bếp (KDS) - Đơn Hàng Đang Chế Biến',
    'calling-tv-view': 'Màn Hình Tivi Gọi Số Khách Nhận Món',
    'return-hub-view': 'Trạm Thu Gom Bát Đĩa & Voucher Tri Ân',
    'analytics-view': 'Báo Cáo Doanh Thu & Analytics Bán Hàng'
  };

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target');

      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      viewPanels.forEach(panel => {
        if (panel.id === targetId) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });

      if (titleMap[targetId]) {
        pageTitle.textContent = titleMap[targetId];
      }

      refreshAllViews();
    });
  });

  // --- VIEW RENDERERS ---

  function refreshAllViews() {
    renderCashierView();
    renderKitchenView();
    renderCallingTvView();
    renderReturnHubView();
    renderAnalyticsView();
    updateSidebarBadges();
  }

  function updateSidebarBadges() {
    const orders = store.getOrders();
    const unpaidCount = orders.filter(o => o.payment_status === 'unpaid').length;
    const prepCount = orders.filter(o => o.status === 'preparing').length;

    document.getElementById('pending-cash-badge').textContent = unpaidCount;
    document.getElementById('kitchen-prep-badge').textContent = prepCount;
  }

  // 1. CASHIER POS VIEW
  function renderCashierView() {
    const unpaidListContainer = document.getElementById('cashier-unpaid-list');
    const orders = store.getOrders().filter(o => o.payment_status === 'unpaid');

    if (orders.length === 0) {
      unpaidListContainer.innerHTML = `
        <div class="empty-state" style="text-align: center; padding: 30px; color: var(--text-muted);">
          <i class="fa-solid fa-circle-check" style="font-size: 2.5rem; color: #4caf50; margin-bottom: 10px;"></i>
          <p>Không có đơn hàng nào đang chờ thanh toán tiền mặt</p>
        </div>
      `;
    } else {
      unpaidListContainer.innerHTML = orders.map(ord => `
        <div class="order-card-item ${ord.id === activeCashierOrderId ? 'selected' : ''}" data-id="${ord.id}">
          <div class="order-card-head">
            <span class="order-num">Đơn #${ord.order_number}</span>
            <span class="table-tag">${ord.type === 'takeaway' ? '🥡 Mang Về' : `🍜 Bàn ${ord.table_number}`}</span>
          </div>
          <div class="order-card-items-summary">
            ${ord.items.map(i => `${i.name} x${i.quantity}`).join(', ')}
          </div>
          <div class="order-card-foot">
            <span style="font-size: 0.8rem; color: var(--text-muted);">${new Date(ord.created_at).toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'})}</span>
            <span class="price-bold">${ord.total_amount.toLocaleString('vi-VN')} đ</span>
          </div>
        </div>
      `).join('');

      // Add click listeners to order items
      unpaidListContainer.querySelectorAll('.order-card-item').forEach(card => {
        card.addEventListener('click', () => {
          activeCashierOrderId = card.getAttribute('data-id');
          renderCashierView();
        });
      });
    }

    renderCashierOrderDetails();
  }

  function renderCashierOrderDetails() {
    const detailsContainer = document.getElementById('cashier-active-order-details');
    if (!activeCashierOrderId) {
      detailsContainer.innerHTML = `
        <div class="empty-state" style="text-align: center; padding: 40px; color: var(--text-muted);">
          <i class="fa-solid fa-hand-pointer" style="font-size: 2.5rem; margin-bottom: 12px; opacity: 0.5;"></i>
          <p>Vui lòng chọn 1 đơn hàng bên trái để thực hiện thu tiền mặt</p>
        </div>
      `;
      return;
    }

    const order = store.getOrders().find(o => o.id === activeCashierOrderId);
    if (!order || order.payment_status === 'paid') {
      activeCashierOrderId = null;
      renderCashierOrderDetails();
      return;
    }

    const total = order.total_amount;

    detailsContainer.innerHTML = `
      <div style="background-color: #fff; padding: 16px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px dashed var(--border-color);">
          <h4 style="font-size: 1.2rem; font-weight: 800; color: var(--wood-dark);">Đơn #${order.order_number} (${order.type === 'takeaway' ? 'Mang Về' : `Bàn ${order.table_number}`})</h4>
          <span class="badge badge-warning">Chờ Tiền Mặt</span>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem; margin-bottom: 12px;">
          <thead>
            <tr style="border-bottom: 1px solid #eee; text-align: left; color: var(--text-muted);">
              <th style="padding: 6px 0;">Món ăn</th>
              <th style="text-align: center;">SL</th>
              <th style="text-align: right;">Đơn giá</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map(item => `
              <tr style="border-bottom: 1px solid #fafafa;">
                <td style="padding: 8px 0; font-weight: 600;">${item.name}</td>
                <td style="text-align: center;">${item.quantity}</td>
                <td style="text-align: right;">${item.subtotal.toLocaleString('vi-VN')} đ</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        ${order.notes ? `<div style="background: #fff8e1; padding: 8px 12px; border-radius: 6px; font-size: 0.85rem; color: #e65100; font-weight: 600; margin-bottom: 12px;"><i class="fa-solid fa-comment-dots"></i> Ghi chú: ${order.notes}</div>` : ''}

        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-top: 2px solid var(--wood-dark); font-size: 1.1rem;">
          <span style="font-weight: 700;">TỔNG TIỀN PHẢI THU:</span>
          <span style="font-weight: 900; font-size: 1.4rem; color: var(--chili-red);">${total.toLocaleString('vi-VN')} đ</span>
        </div>

        <!-- Cash Input Form -->
        <div class="payment-box">
          <label style="font-weight: 700; font-size: 0.9rem;"><i class="fa-solid fa-money-bill-1-wave"></i> Tiền Mặt Khách Đưa (VNĐ):</label>
          <div class="cash-input-group">
            <input type="number" class="cash-input" id="input-cash-amount" value="${total}" step="5000">
          </div>

          <div class="quick-cash-btns">
            <button class="btn-quick-cash" data-val="${total}">Vừa đủ (${total.toLocaleString('vi-VN')}đ)</button>
            <button class="btn-quick-cash" data-val="100000">100.000đ</button>
            <button class="btn-quick-cash" data-val="200000">200.000đ</button>
            <button class="btn-quick-cash" data-val="500000">500.000đ</button>
          </div>

          <div class="cash-change-display" id="cash-change-box">
            <span>Tiền Thừa Trả Khách:</span>
            <span id="cash-change-value">0 đ</span>
          </div>

          <button class="btn btn-success btn-lg" id="btn-process-cash-pay" style="width: 100%; margin-top: 16px;">
            <i class="fa-solid fa-print"></i> XÁC NHẬN THU TIỀN & IN HÓA ĐƠN
          </button>
        </div>
      </div>
    `;

    const cashInput = document.getElementById('input-cash-amount');
    const changeVal = document.getElementById('cash-change-value');

    function calculateChange() {
      const received = parseFloat(cashInput.value) || 0;
      const change = received - total;
      if (change >= 0) {
        changeVal.textContent = change.toLocaleString('vi-VN') + ' đ';
      } else {
        changeVal.textContent = 'Thiếu ' + Math.abs(change).toLocaleString('vi-VN') + ' đ';
      }
    }

    cashInput.addEventListener('input', calculateChange);
    calculateChange();

    detailsContainer.querySelectorAll('.btn-quick-cash').forEach(btn => {
      btn.addEventListener('click', () => {
        cashInput.value = btn.getAttribute('data-val');
        calculateChange();
      });
    });

    document.getElementById('btn-process-cash-pay').addEventListener('click', () => {
      const received = parseFloat(cashInput.value) || 0;
      try {
        const updatedOrder = store.processCashPayment(order.id, received);
        showReceiptModal(updatedOrder);
        activeCashierOrderId = null;
        refreshAllViews();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // 2. KITCHEN KDS VIEW
  function renderKitchenView() {
    const kdsContainer = document.getElementById('kds-orders-grid');
    const prepOrders = store.getOrders().filter(o => o.status === 'preparing');
    document.getElementById('kds-active-count').textContent = `${prepOrders.length} Đơn Đang Làm`;

    if (prepOrders.length === 0) {
      kdsContainer.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 50px; background: #fff; border-radius: var(--radius-md); color: var(--text-muted);">
          <i class="fa-solid fa-utensils" style="font-size: 3rem; margin-bottom: 12px; color: #4caf50;"></i>
          <p style="font-size: 1.1rem; font-weight: 600;">Bếp hiện tại đã làm xong hết các đơn!</p>
        </div>
      `;
      return;
    }

    kdsContainer.innerHTML = prepOrders.map(ord => `
      <div class="kds-card">
        <div class="kds-card-head">
          <span class="kds-order-no">Đơn #${ord.order_number}</span>
          <span class="table-tag">${ord.type === 'takeaway' ? '🥡 Mang Về' : `Bàn ${ord.table_number}`}</span>
        </div>

        <div style="font-size: 0.8rem; color: var(--text-muted);">
          Thanh toán lúc: ${new Date(ord.paid_at || ord.created_at).toLocaleTimeString('vi-VN')}
        </div>

        <div class="kds-items-list" style="margin: 10px 0;">
          ${ord.items.map(i => `
            <div class="kds-item-line">
              <span>${i.name}</span>
              <span style="font-weight: 800; color: var(--chili-red);">x${i.quantity}</span>
            </div>
          `).join('')}
        </div>

        ${ord.notes ? `<div class="kds-notes"><i class="fa-solid fa-triangle-exclamation"></i> ${ord.notes}</div>` : ''}

        <button class="btn btn-success btn-finish-kds" data-id="${ord.id}" style="margin-top: auto; width: 100%;">
          <i class="fa-solid fa-check"></i> HOÀN THÀNH MÓN & GỌI KHÁCH
        </button>
      </div>
    `).join('');

    kdsContainer.querySelectorAll('.btn-finish-kds').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-id');
        store.updateOrderStatus(orderId, 'ready');
        playNotificationDing();
        refreshAllViews();
      });
    });
  }

  // 3. TV CALLING DISPLAY
  function renderCallingTvView() {
    const orders = store.getOrders();
    const prepNumbers = orders.filter(o => o.status === 'preparing').map(o => o.order_number);
    const readyNumbers = orders.filter(o => o.status === 'ready').map(o => o.order_number);

    const prepContainer = document.getElementById('tv-preparing-numbers');
    const readyContainer = document.getElementById('tv-ready-numbers');

    prepContainer.innerHTML = prepNumbers.length > 0 
      ? prepNumbers.map(n => `<div class="tv-num-card">${n}</div>`).join('')
      : '<div style="color: #666; font-size: 1rem;">Không có đơn</div>';

    readyContainer.innerHTML = readyNumbers.length > 0
      ? readyNumbers.map(n => `<div class="tv-num-card">${n}</div>`).join('')
      : '<div style="color: #666; font-size: 1rem;">Không có đơn</div>';
  }

  // Clock tick for TV screen
  setInterval(() => {
    const clockEl = document.getElementById('tv-clock-time');
    if (clockEl) {
      clockEl.textContent = new Date().toLocaleTimeString('vi-VN');
    }
  }, 1000);

  // 4. RETURN HUB & VOUCHERS
  function renderReturnHubView() {
    const listEl = document.getElementById('return-voucher-list');
    const vouchers = store.getVouchers();

    if (vouchers.length === 0) {
      listEl.innerHTML = '<p style="color: var(--text-muted);">Chưa có voucher nào được phát hành.</p>';
      return;
    }

    listEl.innerHTML = vouchers.map(v => `
      <div class="voucher-card">
        <div>
          <div class="v-code"><i class="fa-solid fa-gift" style="color: var(--gold-accent);"></i> ${v.code}</div>
          <div style="font-size: 0.85rem; color: var(--herb-green); font-weight: 700;">${v.discount}</div>
        </div>
        <span style="font-size: 0.75rem; color: var(--text-muted);">${v.created_at}</span>
      </div>
    `).join('');
  }

  document.getElementById('btn-sim-customer-clean').addEventListener('click', () => {
    const voucher = store.generateCleanVoucher();
    alert(`🎉 CẢM ƠN QUÝ KHÁCH ĐÃ TỰ DỌN BÁT ĐĨA!\n\nHệ thống vừa tạo 1 Voucher Tri Ân:\n👉 Mã: ${voucher.code}\n👉 Ưu đãi: ${voucher.discount}`);
    refreshAllViews();
  });

  // 5. ANALYTICS & REVENUE DASHBOARD
  function renderAnalyticsView() {
    const stats = store.getRevenueStats();

    document.getElementById('stat-total-revenue').textContent = stats.totalRevenue.toLocaleString('vi-VN') + ' đ';
    document.getElementById('stat-cash-total').textContent = stats.cashTotal.toLocaleString('vi-VN') + ' đ';
    document.getElementById('stat-total-orders').textContent = stats.totalOrders + ' Đơn';
    document.getElementById('stat-avg-order').textContent = stats.avgOrderValue.toLocaleString('vi-VN') + ' đ';

    const topListEl = document.getElementById('stat-top-items');
    topListEl.innerHTML = stats.topItems.map((item, idx) => `
      <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; font-size: 0.9rem;">
        <span><strong>#${idx + 1}</strong> ${item.name}</span>
        <span style="font-weight: 700; color: var(--herb-green);">${item.qty} tô/phần</span>
      </div>
    `).join('');
  }

  // --- SMARTPHONE SIMULATOR ---
  const phoneModal = document.getElementById('modal-phone-simulator');
  const btnOpenPhone = document.getElementById('btn-open-customer-phone');
  const btnQuickPhone = document.getElementById('btn-quick-customer-sim');
  const btnClosePhone = document.getElementById('btn-close-phone-sim');

  function openPhoneModal() {
    phoneCart = [];
    renderPhoneMenu();
    phoneModal.classList.add('active');
  }

  [btnOpenPhone, btnQuickPhone].forEach(b => b.addEventListener('click', openPhoneModal));
  btnClosePhone.addEventListener('click', () => phoneModal.classList.remove('active'));

  function renderPhoneMenu() {
    const container = document.getElementById('phone-menu-container');
    const items = store.getMenuItems();
    const categories = store.getCategories();

    container.innerHTML = categories.map(cat => {
      const catItems = items.filter(i => i.category_id === cat.id);
      return `
        <div style="margin-bottom: 16px;">
          <h4 style="font-size: 0.9rem; color: var(--wood-dark); margin-bottom: 8px; border-bottom: 1px solid #ddd; padding-bottom: 4px;">${cat.name}</h4>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${catItems.map(item => `
              <div style="display: flex; gap: 10px; background: #fff; padding: 8px; border-radius: 8px; border: 1px solid #eee; align-items: center;">
                <img src="${item.image_url}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px;">
                <div style="flex: 1;">
                  <div style="font-size: 0.85rem; font-weight: 700;">${item.name}</div>
                  <div style="font-size: 0.8rem; color: var(--chili-red); font-weight: 800;">${item.price.toLocaleString('vi-VN')} đ</div>
                </div>
                <button class="btn btn-primary btn-sm btn-add-phone-cart" data-id="${item.id}" style="padding: 4px 10px;">+ Thêm</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.btn-add-phone-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = items.find(i => i.id === id);
        const existing = phoneCart.find(c => c.menu_item_id === id);
        if (existing) {
          existing.quantity++;
        } else {
          phoneCart.push({ menu_item_id: id, name: item.name, unit_price: item.price, quantity: 1 });
        }
        updatePhoneCartBar();
      });
    });

    updatePhoneCartBar();
  }

  function updatePhoneCartBar() {
    const totalCount = phoneCart.reduce((sum, i) => sum + i.quantity, 0);
    const totalPrice = phoneCart.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);

    document.getElementById('phone-cart-count').textContent = totalCount;
    document.getElementById('phone-cart-total').textContent = totalPrice.toLocaleString('vi-VN') + ' đ';
  }

  document.getElementById('btn-phone-submit-order').addEventListener('click', () => {
    if (phoneCart.length === 0) {
      alert('Vui lòng chọn ít nhất 1 món phở!');
      return;
    }

    const tableNum = document.getElementById('phone-sim-table-num').textContent;
    const newOrd = store.createCustomerOrder({
      table_number: tableNum,
      type: 'dine_in',
      items: phoneCart,
      notes: 'Khách gọi từ QR Smartphone'
    });

    alert(`✅ ĐÃ GỬI ĐƠN GỌI MÓN THÀNH CÔNG!\n\nMã Đơn Hàng Của Bạn: #${newOrd.order_number}\n\n👉 Vui lòng di chuyển đến Quầy Thu Ngân đọc Số Đơn #${newOrd.order_number} để thanh toán TIỀN MẶT.`);
    phoneModal.classList.remove('active');
    refreshAllViews();
  });

  // --- THERMAL RECEIPT MODAL ---
  const receiptModal = document.getElementById('modal-receipt-preview');
  const btnCloseReceipt = document.getElementById('btn-close-receipt-modal');
  const btnDoneReceipt = document.getElementById('btn-confirm-print-done');

  function showReceiptModal(order) {
    const receiptContent = document.getElementById('receipt-paper-content');
    const now = new Date().toLocaleString('vi-VN');

    receiptContent.innerHTML = `
      <div class="title">🍜 PHỞ VIỆT SMART</div>
      <div class="sub">Quán Phở Tự Phục Vụ Thông Minh<br>ĐC: 123 Đường Phở Việt, Q.1, TP.HCM</div>
      <div class="line"></div>
      <div><strong>HÓA ĐƠN THU NGÂN - ĐƠN #${order.order_number}</strong></div>
      <div>Bàn: ${order.type === 'takeaway' ? 'Mang Về' : `Số ${order.table_number}`} | Giờ: ${now}</div>
      <div>Thu ngân: Cashier 01</div>
      <div class="line"></div>
      ${order.items.map(i => `
        <div style="display: flex; justify-content: space-between;">
          <span>${i.name} x${i.quantity}</span>
          <span>${i.subtotal.toLocaleString('vi-VN')}đ</span>
        </div>
      `).join('')}
      <div class="line"></div>
      <div style="display: flex; justify-content: space-between; font-weight: bold;">
        <span>TỔNG TIỀN:</span>
        <span>${order.total_amount.toLocaleString('vi-VN')}đ</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Tiền mặt nhận:</span>
        <span>${order.cash_received.toLocaleString('vi-VN')}đ</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Tiền thừa trả khách:</span>
        <span>${order.cash_change.toLocaleString('vi-VN')}đ</span>
      </div>
      <div class="line"></div>
      <div class="title" style="font-size: 0.9rem; margin-top: 10px;">✂️ PHIẾU IN BẾP (KITCHEN TICKET)</div>
      <div>Đơn #${order.order_number} | Bàn ${order.table_number}</div>
      <div style="font-weight: bold; margin-top: 6px;">
        ${order.items.map(i => `• ${i.name} [SL: ${i.quantity}]`).join('<br>')}
      </div>
      ${order.notes ? `<div style="margin-top: 4px;">Ghi chú: ${order.notes}</div>` : ''}
      <div class="line"></div>
      <div class="sub">Cảm ơn quý khách! Xin vui lòng chờ gọi số tại Tivi để nhận món.</div>
    `;

    receiptModal.classList.add('active');
  }

  [btnCloseReceipt, btnDoneReceipt].forEach(b => b.addEventListener('click', () => {
    receiptModal.classList.remove('active');
  }));

  // Printer toggle simulation
  document.getElementById('btn-sim-printer-toggle').addEventListener('click', () => {
    const current = store.getPrinterStatus();
    const next = current === 'connected' ? 'disconnected' : 'connected';
    store.setPrinterStatus(next);

    const dot = document.getElementById('printer-dot');
    const text = document.getElementById('printer-status-text');

    if (next === 'connected') {
      dot.className = 'status-indicator online';
      text.textContent = 'Máy in Quầy & Bếp: Sẵn sàng';
      alert('🟢 Máy in Quầy & Bếp đã kết nối thành công!');
    } else {
      dot.className = 'status-indicator offline';
      text.textContent = 'Máy in: Mất kết nối!';
      alert('🔴 Đã ngắt kết nối máy in mô phỏng.');
    }
  });

  // Operational Report Generator Handler
  function renderOperationsReport() {
    const revenue = 28650;
    const ordersCount = 156;
    const aov = 184;
    const totalItems = 312;
    const dateStr = new Date().toISOString().split('T')[0];

    const html = `
      <div style="background: #f9f6f0; border-radius: 12px; padding: 16px; margin-bottom: 20px; border: 1px solid #e0d5c1;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #d7ccc8; padding-bottom: 8px; margin-bottom: 12px;">
          <div><strong>報表類型：</strong>門市營運與銷售綜合分析 (Daily/Monthly Operations Report)</div>
          <div><strong>產生日期：</strong>${dateStr}</div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; font-weight: 700;">
          <div style="background:#fff; padding:10px; border-radius:8px; border:1px solid #eee;">總營業額：<span style="color:#2e7d32;">NT$ ${revenue.toLocaleString()}</span></div>
          <div style="background:#fff; padding:10px; border-radius:8px; border:1px solid #eee;">總訂單數：<span>${ordersCount} 筆</span></div>
          <div style="background:#fff; padding:10px; border-radius:8px; border:1px solid #eee;">平均客單價：<span>NT$ ${aov}</span></div>
          <div style="background:#fff; padding:10px; border-radius:8px; border:1px solid #eee;">餐點售出總量：<span>${totalItems} 份</span></div>
        </div>
      </div>

      <h4 style="font-weight:800; margin-bottom:10px; color:#3e2723;"><i class="fa-solid fa-trophy" style="color:#fbc02d;"></i> 熱銷餐點 Top 4 榜單</h4>
      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:0.9rem;">
        <thead>
          <tr style="background:#f5eef0; text-align:left; border-bottom:2px solid #ddd;">
            <th style="padding:8px;">排名</th>
            <th style="padding:8px;">餐點名稱</th>
            <th style="padding:8px;">銷量</th>
            <th style="padding:8px;">銷售小計</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:8px;">🥇 1</td>
            <td style="padding:8px; font-weight:700;">招牌牛肉河粉</td>
            <td style="padding:8px;">118 份</td>
            <td style="padding:8px; font-weight:700; color:#2e7d32;">NT$ 21,240</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:8px;">🥈 2</td>
            <td style="padding:8px; font-weight:700;">雞肉河粉</td>
            <td style="padding:8px;">64 份</td>
            <td style="padding:8px; font-weight:700; color:#2e7d32;">NT$ 10,240</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:8px;">🥉 3</td>
            <td style="padding:8px; font-weight:700;">鮮蝦春捲</td>
            <td style="padding:8px;">86 份</td>
            <td style="padding:8px; font-weight:700; color:#2e7d32;">NT$ 7,740</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:8px;">4</td>
            <td style="padding:8px; font-weight:700;">越式冰咖啡</td>
            <td style="padding:8px;">44 份</td>
            <td style="padding:8px; font-weight:700; color:#2e7d32;">NT$ 2,640</td>
          </tr>
        </tbody>
      </table>

      <h4 style="font-weight:800; margin-bottom:8px; color:#3e2723;"><i class="fa-solid fa-lightbulb" style="color:#2e7d32;"></i> 營運分析與建議摘要</h4>
      <ul style="padding-left:20px; line-height:1.6; color:#555;">
        <li><b>主食貢獻</b>：招牌牛肉河粉佔總銷售額近 40%，維持牛骨高湯品質為顧客忠誠度關鍵。</li>
        <li><b>套餐加價購</b>：鮮蝦春捲與越式冰咖啡配餐比例高，建議推出超值三件式經典組合。</li>
        <li><b>翻桌率提升</b>：掃碼點餐減少 3.5 分鐘點餐時間，翻桌率達 4.2 次/桌/日。</li>
      </ul>
    `;

    document.getElementById('report-modal-content').innerHTML = html;
    document.getElementById('report-modal').classList.add('active');
  }

  const btnExportReport = document.getElementById('btn-export-report');
  if (btnExportReport) {
    btnExportReport.addEventListener('click', renderOperationsReport);
  }

  const reportModal = document.getElementById('report-modal');
  const btnCloseReport1 = document.getElementById('btn-close-report-modal');
  const btnCloseReport2 = document.getElementById('btn-close-report-modal-2');
  const btnPrintReport = document.getElementById('btn-print-report-window');

  if (btnCloseReport1) btnCloseReport1.addEventListener('click', () => reportModal.classList.remove('active'));
  if (btnCloseReport2) btnCloseReport2.addEventListener('click', () => reportModal.classList.remove('active'));
  if (btnPrintReport) {
    btnPrintReport.addEventListener('click', () => {
      window.print();
    });
  }

  // Initial Load
  refreshAllViews();
});
