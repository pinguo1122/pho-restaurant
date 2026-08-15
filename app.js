/**
 * app.js - Little River Pho Application Controller
 * High-fidelity implementation matching Image 1 & Image 2 design mockups.
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentPanel = 'panel-kitchen';
  let activeMobileCategory = 'cat-1';
  let activeMobileTable = 3;
  let activeAnalyticsTimeframe = 'today';
  let soundEnabled = true;

  // Cart State [{ id, name, price, image_url, quantity }]
  let mobileCart = [
    { id: 'item-1', name: '招牌牛肉河粉', price: 180, image_url: 'pho_beef.jpg', quantity: 1 },
    { id: 'item-3', name: '鮮蝦春捲', price: 90, image_url: 'spring_rolls.jpg', quantity: 1 },
    { id: 'item-5', name: '越式冰咖啡', price: 60, image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&auto=format&fit=crop&q=80', quantity: 1 }
  ];

  let selectedPaymentMethod = 'cash';

  // Menu Data matching mockup
  const MENU_ITEMS = [
    {
      id: 'item-1',
      category_id: 'cat-1',
      name: '招牌牛肉河粉',
      price: 180,
      image_url: 'pho_beef.jpg',
      description: '特選牛骨熬煮24小時濃郁高湯、生牛肉片、洋蔥與九層塔',
      is_sold_out: false
    },
    {
      id: 'item-2',
      category_id: 'cat-1',
      name: '雞肉河粉',
      price: 160,
      image_url: 'pho_chicken.jpg',
      description: '手撕仿土雞肉絲、甘甜清爽雞高湯佐以越南芫荽',
      is_sold_out: false
    },
    {
      id: 'item-3',
      category_id: 'cat-2',
      name: '鮮蝦春捲',
      price: 90,
      image_url: 'spring_rolls.jpg',
      description: '大鮮蝦、米線、薄荷葉包入生春捲皮，附特調花生魚露醬',
      is_sold_out: false
    },
    {
      id: 'item-4',
      category_id: 'cat-2',
      name: '炸春捲',
      price: 70,
      image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
      description: '金黃酥脆芋頭香菇豬肉餡，佐生菜與酸甜醋醬',
      is_sold_out: false
    },
    {
      id: 'item-5',
      category_id: 'cat-3',
      name: '越式冰咖啡',
      price: 60,
      image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&auto=format&fit=crop&q=80',
      description: '越南深度烘焙羅布斯塔咖啡豆，搭配濃郁甜煉乳與碎冰',
      is_sold_out: false
    },
    {
      id: 'item-6',
      category_id: 'cat-3',
      name: '越式滴漏咖啡',
      price: 70,
      image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
      description: '現滴傳統金屬滴漏壺，濃郁甘醇體驗',
      is_sold_out: false
    }
  ];

  // Orders Data matching Image 1 Kanban Board
  let ordersList = [
    {
      id: 'ord-1028',
      order_number: '1028',
      table_number: 3,
      time_tag: '剛才',
      status: 'new',
      notes: '不要香菜，牛肉要熟一點',
      items: [
        { qty: 1, name: '招牌牛肉河粉' },
        { qty: 1, name: '鮮蝦春捲' },
        { qty: 1, name: '越式冰咖啡' }
      ]
    },
    {
      id: 'ord-1029',
      order_number: '1029',
      table_number: 8,
      time_tag: '1 分鐘前',
      status: 'new',
      notes: '少冰',
      items: [
        { qty: 2, name: '雞肉河粉' },
        { qty: 1, name: '越式冰咖啡' }
      ]
    },
    {
      id: 'ord-1030',
      order_number: '1030',
      table_number: 5,
      time_tag: '2 分鐘前',
      status: 'new',
      notes: '',
      items: [
        { qty: 1, name: '招牌牛肉河粉' }
      ]
    },
    {
      id: 'ord-1026',
      order_number: '1026',
      table_number: 1,
      time_tag: '6 分鐘前',
      status: 'preparing',
      notes: '牛肉要熟一點',
      items: [
        { qty: 1, name: '招牌牛肉河粉' },
        { qty: 1, name: '炸春捲' }
      ]
    },
    {
      id: 'ord-1027',
      order_number: '1027',
      table_number: 6,
      time_tag: '8 分鐘前',
      status: 'preparing',
      notes: '不要香菜',
      items: [
        { qty: 1, name: '雞肉河粉' },
        { qty: 1, name: '鮮蝦春捲' },
        { qty: 1, name: '越式冰咖啡' }
      ]
    },
    {
      id: 'ord-1025',
      order_number: '1025',
      table_number: 2,
      time_tag: '12 分鐘前',
      status: 'served',
      notes: '',
      items: [
        { qty: 1, name: '招牌牛肉河粉' },
        { qty: 1, name: '鮮蝦春捲' },
        { qty: 1, name: '越式冰咖啡' }
      ]
    }
  ];

  // Analytics Data matching Image 1 Bottom
  const ANALYTICS_DATA = {
    revenue: '28,650',
    revenueTrend: '較昨日 ▲ 12.5%',
    orders: '156',
    ordersTrend: '較昨日 ▲ 8.9%',
    aov: '184',
    aovTrend: '較昨日 ▲ 3.7%',
    items: '312',
    itemsTrend: '較昨日 ▲ 10.1%',
    dishes: [
      { rank: 1, name: '招牌牛肉河粉', qty: 126, sales: 'NT$ 12,600' },
      { rank: 2, name: '雞肉河粉', qty: 84, sales: 'NT$ 6,720' },
      { rank: 3, name: '鮮蝦春捲', qty: 62, sales: 'NT$ 3,720' },
      { rank: 4, name: '越式冰咖啡', qty: 40, sales: 'NT$ 2,400' },
      { rank: 5, name: '炸春捲', qty: 27, sales: 'NT$ 1,890' }
    ],
    categories: [
      { name: '河粉', sales: 'NT$ 20,280', percent: '70.8%', color: '#255d36' },
      { name: '小菜', sales: 'NT$ 4,860', percent: '17.0%', color: '#d1c7be' },
      { name: '飲品', sales: 'NT$ 3,510', percent: '12.2%', color: '#90a4ae' }
    ],
    payments: [
      { name: '現金', sales: 'NT$ 12,450', percent: '43.5%', color: '#255d36' },
      { name: '信用卡', sales: 'NT$ 10,230', percent: '35.8%', color: '#90a4ae' },
      { name: '行動支付', sales: 'NT$ 5,970', percent: '20.9%', color: '#d1c7be' }
    ],
    feedback: [
      { time: '2025/05/16 12:45', table: '3 號桌', rating: 5, comment: '河粉湯頭真的很濃郁，牛肉也很嫩，下次會再來！', status: '已回覆' },
      { time: '2025/05/16 12:15', table: '8 號桌', rating: 4, comment: '春捲很好吃，但等餐時間稍微長了一點。', status: '已回覆' },
      { time: '2025/05/16 11:50', table: '5 號桌', rating: 5, comment: '越式冰咖啡超讚！', status: '未回覆' }
    ]
  };

  // Initialize
  initSidebarNavigation();
  initKitchenKanban();
  initAnalyticsDashboard();
  initMobileCustomerView();
  initCartDrawer();
  initTableManagement();
  initMenuManagement();
  initFeedbackStaffView();
  initCameraScanner();

  // ==========================================================================
  // SIDEBAR NAVIGATION
  // ==========================================================================
  function initSidebarNavigation() {
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-item[data-target]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPanel = link.getAttribute('data-target');
        switchPanel(targetPanel);

        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });

    // Printer Reconnect Toggle
    document.getElementById('btn-reconnect-printer')?.addEventListener('click', () => {
      const dot = document.getElementById('printer-dot');
      const text = document.getElementById('printer-text');
      if (dot.classList.contains('green')) {
        dot.className = 'dot red';
        text.textContent = '斷線中';
        showToast('⚠️ 印表機已模擬斷線');
      } else {
        dot.className = 'dot green';
        text.textContent = '已連線';
        showToast('✅ 印表機已成功連線');
      }
    });

    // Sound toggle
    document.getElementById('btn-toggle-sound')?.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      const icon = document.querySelector('#btn-toggle-sound i');
      icon.className = soundEnabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
      showToast(soundEnabled ? '已開啟聲音提示' : '已關閉聲音提示');
    });
  }

  function switchPanel(panelId) {
    currentPanel = panelId;
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(panelId)?.classList.add('active');

    if (panelId === 'panel-kitchen') renderKanbanCards();
    if (panelId === 'panel-analytics') renderAnalyticsView();
    if (panelId === 'panel-tables') renderPosTables();
    if (panelId === 'panel-menu') renderMenuAdmin();
    if (panelId === 'panel-feedback') renderStaffFeedback();
  }

  // ==========================================================================
  // 1. KITCHEN KANBAN BOARD (Matching Image 1 Top)
  // ==========================================================================
  function initKitchenKanban() {
    renderKanbanCards();

    // Filter pills
    document.querySelectorAll('#kanban-status-pills .k-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#kanban-status-pills .k-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const filter = pill.getAttribute('data-filter');

        const cols = document.querySelectorAll('.kanban-column');
        if (filter === 'all') {
          cols.forEach(c => c.style.display = 'block');
        } else {
          cols.forEach(c => c.style.display = 'none');
          if (filter === 'new') document.querySelector('.col-new').style.display = 'block';
          if (filter === 'preparing') document.querySelector('.col-prep').style.display = 'block';
          if (filter === 'served') document.querySelector('.col-served').style.display = 'block';
        }
      });
    });
  }

  function renderKanbanCards() {
    const cNew = document.getElementById('container-kanban-new');
    const cPrep = document.getElementById('container-kanban-prep');
    const cServed = document.getElementById('container-kanban-served');

    if (!cNew || !cPrep || !cServed) return;

    cNew.innerHTML = '';
    cPrep.innerHTML = '';
    cServed.innerHTML = '';

    const newOrders = ordersList.filter(o => o.status === 'new');
    const prepOrders = ordersList.filter(o => o.status === 'preparing');
    const servedOrders = ordersList.filter(o => o.status === 'served');

    document.getElementById('badge-new-count').textContent = newOrders.length;
    document.getElementById('badge-prep-count').textContent = prepOrders.length;
    document.getElementById('badge-served-count').textContent = servedOrders.length;

    newOrders.forEach(o => cNew.appendChild(createKanbanCardElement(o)));
    prepOrders.forEach(o => cPrep.appendChild(createKanbanCardElement(o)));
    servedOrders.forEach(o => cServed.appendChild(createKanbanCardElement(o)));
  }

  function createKanbanCardElement(o) {
    const div = document.createElement('div');
    div.className = 'kanban-order-card';

    const itemsHtml = o.items.map(i => `
      <div class="dish-row">
        <span class="qty">${i.qty}</span>
        <span class="name">${i.name}</span>
      </div>
    `).join('');

    let actionButtons = '';
    if (o.status === 'new') {
      actionButtons = `
        <button class="btn-card-primary btn-accept" data-id="${o.id}"><i class="fa-solid fa-check"></i> 確認接單</button>
        <button class="btn-card-outline btn-print" data-id="${o.id}"><i class="fa-solid fa-print"></i> 列印</button>
      `;
    } else if (o.status === 'preparing') {
      actionButtons = `
        <button class="btn-card-orange btn-finish" data-id="${o.id}"><i class="fa-solid fa-play"></i> 開始製作</button>
        <button class="btn-card-outline btn-print" data-id="${o.id}"><i class="fa-solid fa-print"></i> 列印</button>
      `;
    } else if (o.status === 'served') {
      actionButtons = `
        <button class="btn-card-primary btn-done" data-id="${o.id}"><i class="fa-solid fa-check"></i> 完成出餐</button>
        <button class="btn-card-outline btn-print" data-id="${o.id}"><i class="fa-solid fa-print"></i> 列印</button>
        <button class="btn-card-outline btn-reprint" data-id="${o.id}"><i class="fa-solid fa-rotate"></i> 重新列印</button>
      `;
    }

    div.innerHTML = `
      <div class="card-top-row">
        <div class="card-table-title">${o.table_number} 號桌</div>
        <div>
          <div class="card-order-id">訂單 #${o.order_number}</div>
          <div class="card-time-tag">${o.time_tag}</div>
        </div>
      </div>

      <div class="card-dish-list">
        ${itemsHtml}
      </div>

      ${o.notes ? `<div class="card-note-box">備註：${o.notes}</div>` : ''}

      <div class="card-actions-row">
        ${actionButtons}
      </div>
    `;

    div.querySelector('.btn-accept')?.addEventListener('click', () => {
      o.status = 'preparing';
      o.time_tag = '剛才';
      renderKanbanCards();
      showToast(`已接單 #${o.order_number} (${o.table_number}號桌)`);
    });

    div.querySelector('.btn-finish')?.addEventListener('click', () => {
      o.status = 'served';
      o.time_tag = '剛才';
      renderKanbanCards();
      showToast(`訂單 #${o.order_number} 製作完成，待上菜`);
    });

    div.querySelector('.btn-done')?.addEventListener('click', () => {
      ordersList = ordersList.filter(item => item.id !== o.id);
      renderKanbanCards();
      showToast(`訂單 #${o.order_number} 已完成上菜`);
    });

    div.querySelector('.btn-print')?.addEventListener('click', () => {
      openPrintSlipModal(o);
    });

    div.querySelector('.btn-reprint')?.addEventListener('click', () => {
      openPrintSlipModal(o);
    });

    return div;
  }

  // ==========================================================================
  // 2. OPERATIONS ANALYTICS (Matching Image 1 Bottom)
  // ==========================================================================
  function initAnalyticsDashboard() {
    renderAnalyticsView();

    document.querySelectorAll('#analytics-time-pills .a-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#analytics-time-pills .a-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeAnalyticsTimeframe = pill.getAttribute('data-range');
        renderAnalyticsView();
      });
    });

    document.getElementById('link-all-ranking')?.addEventListener('click', () => {
      showToast('已展開全部品項銷售報表');
    });

    document.getElementById('link-all-feedback')?.addEventListener('click', () => {
      switchPanel('panel-feedback');
      document.querySelectorAll('.sidebar-nav .nav-item').forEach(l => l.classList.remove('active'));
      document.querySelector('.sidebar-nav .nav-item[data-target="panel-feedback"]').classList.add('active');
    });
  }

  function renderAnalyticsView() {
    const data = ANALYTICS_DATA;

    document.getElementById('kpi-revenue').textContent = data.revenue;
    document.getElementById('kpi-revenue-trend').textContent = data.revenueTrend;

    document.getElementById('kpi-orders').textContent = data.orders;
    document.getElementById('kpi-orders-trend').textContent = data.ordersTrend;

    document.getElementById('kpi-aov').textContent = data.aov;
    document.getElementById('kpi-aov-trend').textContent = data.aovTrend;

    document.getElementById('kpi-items').textContent = data.items;
    document.getElementById('kpi-items-trend').textContent = data.itemsTrend;

    // Render Dual Axis SVG Trend Chart
    renderSalesTrendSVG();

    // Render Top 5 Ranking Table
    const rankTbody = document.getElementById('table-ranking-tbody');
    if (rankTbody) {
      rankTbody.innerHTML = data.dishes.map(d => `
        <tr>
          <td><b>${d.rank}</b></td>
          <td><b>${d.name}</b></td>
          <td>${d.qty}</td>
          <td><b>${d.sales}</b></td>
        </tr>
      `).join('');
    }

    // Render Category Table
    const catTbody = document.getElementById('table-category-tbody');
    if (catTbody) {
      catTbody.innerHTML = data.categories.map(c => `
        <tr>
          <td><b>${c.name}</b></td>
          <td>${c.sales}</td>
          <td style="width: 80px;">
            <div>${c.percent}</div>
            <div class="progress-bar-thin"><div class="progress-fill" style="width: ${c.percent}; background-color: ${c.color};"></div></div>
          </td>
        </tr>
      `).join('');
    }

    // Render Payment Table
    const payTbody = document.getElementById('table-payment-tbody');
    if (payTbody) {
      payTbody.innerHTML = data.payments.map(p => `
        <tr>
          <td><b>${p.name}</b></td>
          <td>${p.sales}</td>
          <td style="width: 80px;">
            <div>${p.percent}</div>
            <div class="progress-bar-thin"><div class="progress-fill" style="width: ${p.percent}; background-color: ${p.color};"></div></div>
          </td>
        </tr>
      `).join('');
    }

    // Render Feedback Table
    const fbTbody = document.getElementById('table-analytics-feedback-tbody');
    if (fbTbody) {
      fbTbody.innerHTML = data.feedback.map(f => {
        const stars = '★'.repeat(f.rating) + '☆'.repeat(5 - f.rating);
        const tagColor = f.status === '已回覆' ? '#16a34a' : '#dc2626';
        return `
          <tr>
            <td>${f.time}</td>
            <td><b>${f.table}</b></td>
            <td style="color: #f59e0b; font-size: 1rem;">${stars}</td>
            <td>${f.comment}</td>
            <td style="color: ${tagColor}; font-weight: 700;">${f.status}</td>
          </tr>
        `;
      }).join('');
    }
  }

  function renderSalesTrendSVG() {
    const box = document.getElementById('sales-trend-chart-box');
    if (!box) return;

    const width = 500;
    const height = 180;
    const paddingLeft = 35;
    const paddingRight = 35;
    const paddingTop = 15;
    const paddingBottom = 30;

    const points = [
      { time: '00:00', sales: 0, orders: 0 },
      { time: '04:00', sales: 0, orders: 0 },
      { time: '08:00', sales: 3200, orders: 18 },
      { time: '12:00', sales: 14800, orders: 82 },
      { time: '16:00', sales: 18200, orders: 98 },
      { time: '20:00', sales: 28650, orders: 156 }
    ];

    const maxSales = 32000;
    const maxOrders = 180;

    const getX = (i) => paddingLeft + (i / (points.length - 1)) * (width - paddingLeft - paddingRight);
    const getYSales = (val) => height - paddingBottom - (val / maxSales) * (height - paddingTop - paddingBottom);
    const getYOrders = (val) => height - paddingBottom - (val / maxOrders) * (height - paddingTop - paddingBottom);

    const bars = points.map((p, i) => {
      const x = getX(i) - 8;
      const y = getYOrders(p.orders);
      const h = height - paddingBottom - y;
      return `<rect x="${x}" y="${y}" width="16" height="${h}" fill="#d1c7be" rx="2" opacity="0.85"/>`;
    }).join('');

    let pathD = `M ${getX(0)} ${getYSales(points[0].sales)}`;
    points.forEach((p, i) => {
      if (i > 0) {
        const prevX = getX(i - 1);
        const prevY = getYSales(points[i - 1].sales);
        const currX = getX(i);
        const currY = getYSales(p.sales);
        const cp1x = prevX + (currX - prevX) / 2;
        const cp2x = prevX + (currX - prevX) / 2;
        pathD += ` C ${cp1x} ${prevY}, ${cp2x} ${currY}, ${currX} ${currY}`;
      }
    });

    const dots = points.map((p, i) => `
      <circle cx="${getX(i)}" cy="${getYSales(p.sales)}" r="4.5" fill="#255d36" stroke="#ffffff" stroke-width="2"/>
      <text x="${getX(i)}" y="${height - 10}" font-size="10" font-weight="600" text-anchor="middle" fill="#6b7280">${p.time}</text>
    `).join('');

    const gridLines = [0, 0.5, 1.0].map(ratio => {
      const y = height - paddingBottom - ratio * (height - paddingTop - paddingBottom);
      const val = Math.round((ratio * maxSales) / 1000);
      return `
        <line x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}" stroke="#f3f4f6" stroke-dasharray="2 2"/>
        <text x="${paddingLeft - 6}" y="${y + 4}" font-size="9" text-anchor="end" fill="#9ca3af">${val}K</text>
      `;
    }).join('');

    box.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: 100%;">
        ${gridLines}
        ${bars}
        <path d="${pathD}" fill="none" stroke="#255d36" stroke-width="2.5" stroke-linecap="round"/>
        ${dots}
      </svg>
    `;
  }

  // ==========================================================================
  // 3. CUSTOMER MOBILE VIEW (Matching Image 2)
  // ==========================================================================
  function initMobileCustomerView() {
    const modal = document.getElementById('mobile-customer-modal');
    const openBtn = document.getElementById('btn-open-mobile-sim');
    const closeBtn = document.getElementById('btn-close-mobile-sim');

    openBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('active');
      renderMobileCategoryItems();
      updateMobileCartUI();
    });

    closeBtn?.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    // Category Tabs
    document.querySelectorAll('.mob-cat-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.mob-cat-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeMobileCategory = tab.getAttribute('data-cat');
        renderMobileCategoryItems();
      });
    });

    // Mobile Table Selector Dropdown
    document.getElementById('btn-mobile-table-selector')?.addEventListener('click', () => {
      const nextTable = (activeMobileTable % 20) + 1;
      activeMobileTable = nextTable;
      document.getElementById('mobile-current-table-label').textContent = `${nextTable} 號桌`;
      document.getElementById('drawer-table-badge').textContent = `${nextTable} 號桌 ∨`;
      showToast(`已切換為第 ${nextTable} 桌視角`);
    });

    // Return to Menu from Success Screen
    document.getElementById('btn-mobile-order-again')?.addEventListener('click', () => {
      document.getElementById('mobile-success-screen').style.display = 'none';
      document.getElementById('mobile-menu-screen').style.display = 'block';
    });
  }

  function renderMobileCategoryItems() {
    const container = document.getElementById('mobile-items-list-container');
    if (!container) return;

    const filtered = MENU_ITEMS.filter(i => i.category_id === activeMobileCategory);

    container.innerHTML = filtered.map(item => {
      const inCart = mobileCart.find(c => c.id === item.id);
      const qty = inCart ? inCart.quantity : 1;

      return `
        <div class="mob-food-card">
          <img src="${item.image_url}" alt="${item.name}" class="mob-dish-thumb">
          <div class="mob-dish-info">
            <div class="mob-dish-name">${item.name}</div>
            
            <div class="mob-stepper-box">
              <button class="mob-stepper-btn btn-mob-minus" data-id="${item.id}">—</button>
              <span class="mob-stepper-val" id="stepper-val-${item.id}">${qty}</span>
              <button class="mob-stepper-btn btn-mob-plus" data-id="${item.id}">+</button>
            </div>

            <button class="btn-mob-add" data-id="${item.id}">加入</button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.btn-mob-plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const span = document.getElementById(`stepper-val-${id}`);
        let val = parseInt(span.textContent) || 1;
        span.textContent = val + 1;
      });
    });

    container.querySelectorAll('.btn-mob-minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const span = document.getElementById(`stepper-val-${id}`);
        let val = parseInt(span.textContent) || 1;
        if (val > 1) span.textContent = val - 1;
      });
    });

    container.querySelectorAll('.btn-mob-add').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = MENU_ITEMS.find(i => i.id === id);
        const qtySpan = document.getElementById(`stepper-val-${id}`);
        const qty = parseInt(qtySpan.textContent) || 1;

        const exist = mobileCart.find(c => c.id === id);
        if (exist) {
          exist.quantity += qty;
        } else {
          mobileCart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            image_url: item.image_url,
            quantity: qty
          });
        }

        updateMobileCartUI();
        showToast(`已將 ${item.name} x${qty} 加入購物車`);
      });
    });
  }

  function updateMobileCartUI() {
    const totalCount = mobileCart.reduce((sum, c) => sum + c.quantity, 0);
    const totalPrice = mobileCart.reduce((sum, c) => sum + c.price * c.quantity, 0);

    const bar = document.getElementById('mobile-floating-cart');
    const badge = document.getElementById('cart-floating-badge');
    const text = document.getElementById('cart-floating-summary');

    if (badge) badge.textContent = totalCount;
    if (text) text.textContent = `${totalCount} 項餐點`;
    if (bar) bar.style.display = totalCount > 0 ? 'flex' : 'none';

    document.getElementById('drawer-total-amount').textContent = totalPrice;
  }

  // ==========================================================================
  // 4. CART DRAWER (Matching Image 2 Bottom Left)
  // ==========================================================================
  function initCartDrawer() {
    const floatingBar = document.getElementById('mobile-floating-cart');
    const drawerModal = document.getElementById('mobile-cart-drawer-modal');
    const closeDrawerBtn = document.getElementById('btn-close-cart-drawer');
    const submitBtn = document.getElementById('btn-submit-cart-order');

    floatingBar?.addEventListener('click', () => {
      renderCartDrawerItems();
      drawerModal.classList.add('active');
    });

    closeDrawerBtn?.addEventListener('click', () => {
      drawerModal.classList.remove('active');
    });

    // Payment chips toggle
    document.querySelectorAll('.pay-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.pay-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        selectedPaymentMethod = chip.getAttribute('data-method');
      });
    });

    // Submit order
    submitBtn?.addEventListener('click', () => {
      if (mobileCart.length === 0) return;

      const notes = document.getElementById('drawer-notes-input').value;
      const newOrderNum = `${1031 + ordersList.length}`;

      const newOrder = {
        id: `ord-${newOrderNum}`,
        order_number: newOrderNum,
        table_number: activeMobileTable,
        time_tag: '剛才',
        status: 'new',
        notes: notes || '',
        items: mobileCart.map(c => ({ qty: c.quantity, name: c.name }))
      };

      ordersList.unshift(newOrder);

      mobileCart = [];
      updateMobileCartUI();
      drawerModal.classList.remove('active');

      document.getElementById('mobile-menu-screen').style.display = 'none';
      document.getElementById('mobile-success-screen').style.display = 'block';

      renderKanbanCards();
      if (soundEnabled) playNotificationSound();
      showToast(`🎉 訂單 #${newOrderNum} 已送出並傳送至廚房接單看板！`);
    });
  }

  function renderCartDrawerItems() {
    const container = document.getElementById('drawer-items-scroll-list');
    if (!container) return;

    container.innerHTML = mobileCart.map(c => `
      <div class="drawer-item-row">
        <img src="${c.image_url}" alt="${c.name}" class="drawer-item-thumb">
        <div class="drawer-item-name">${c.name}</div>
        <div class="mob-stepper-box" style="margin: 0; width: 85px;">
          <button class="mob-stepper-btn btn-cart-minus" data-id="${c.id}">—</button>
          <span class="mob-stepper-val">${c.quantity}</span>
          <button class="mob-stepper-btn btn-cart-plus" data-id="${c.id}">+</button>
        </div>
        <button class="btn-trash" data-id="${c.id}"><i class="fa-regular fa-trash-can"></i></button>
      </div>
    `).join('');

    container.querySelectorAll('.btn-cart-plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = mobileCart.find(c => c.id === id);
        if (item) item.quantity += 1;
        renderCartDrawerItems();
        updateMobileCartUI();
      });
    });

    container.querySelectorAll('.btn-cart-minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = mobileCart.find(c => c.id === id);
        if (item) {
          item.quantity -= 1;
          if (item.quantity <= 0) {
            mobileCart = mobileCart.filter(c => c.id !== id);
          }
        }
        renderCartDrawerItems();
        updateMobileCartUI();
      });
    });

    container.querySelectorAll('.btn-trash').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        mobileCart = mobileCart.filter(c => c.id !== id);
        renderCartDrawerItems();
        updateMobileCartUI();
      });
    });
  }

  // ==========================================================================
  // 5. TABLE MANAGEMENT (POS Grid 1–20)
  // ==========================================================================
  function initTableManagement() {
    document.getElementById('btn-batch-download-qr')?.addEventListener('click', () => {
      showToast('已匯出全店 20 桌高清向量 QR Code 立牌印刷檔！');
    });
  }

  function renderPosTables() {
    const container = document.getElementById('container-pos-tables');
    if (!container) return;

    let tablesHtml = '';
    for (let i = 1; i <= 20; i++) {
      const isOccupied = [1, 2, 3, 5, 6, 8].includes(i);
      tablesHtml += `
        <div class="pos-table-card ${isOccupied ? 'occupied' : ''}">
          <div style="font-size: 1.2rem; font-weight: 900;">${i} 號桌</div>
          <div style="font-size: 0.85rem; margin: 6px 0; font-weight: 700; color: ${isOccupied ? 'var(--herb-green)' : '#9ca3af'};">
            ${isOccupied ? '● 使用中' : '○ 空桌'}
          </div>
          ${isOccupied ? '<div style="font-size: 1rem; font-weight: 800; margin-bottom: 10px;">NT$ 330</div>' : ''}
          <div style="display: flex; gap: 4px; justify-content: center;">
            <button class="btn btn-secondary btn-sm" onclick="alert('第 ${i} 桌操作已就緒')">
              ${isOccupied ? '結帳' : '開桌'}
            </button>
          </div>
        </div>
      `;
    }
    container.innerHTML = tablesHtml;
  }

  // ==========================================================================
  // 6. MENU ADMIN & FEEDBACK
  // ==========================================================================
  function initMenuManagement() {
    document.getElementById('btn-add-dish')?.addEventListener('click', () => {
      showToast('新增餐點功能運作正常');
    });
  }

  function renderMenuAdmin() {
    const tbody = document.getElementById('table-menu-admin-tbody');
    if (!tbody) return;

    tbody.innerHTML = MENU_ITEMS.map(i => `
      <tr>
        <td><img src="${i.image_url}" alt="${i.name}" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover;"></td>
        <td><b>${i.name}</b><div style="font-size: 0.75rem; color: #6b7280;">${i.description}</div></td>
        <td>${i.category_id === 'cat-1' ? '河粉' : i.category_id === 'cat-2' ? '小菜' : '飲品'}</td>
        <td><b>NT$ ${i.price}</b></td>
        <td><span style="background: #e8f5e9; color: #16a34a; font-weight: 700; font-size: 0.75rem; padding: 2px 8px; border-radius: 4px;">供應中</span></td>
        <td><button class="btn btn-secondary btn-sm">編輯</button></td>
      </tr>
    `).join('');
  }

  function initFeedbackStaffView() {}

  function renderStaffFeedback() {
    const tbody = document.getElementById('table-staff-feedback-tbody');
    if (!tbody) return;

    tbody.innerHTML = ANALYTICS_DATA.feedback.map(f => {
      const stars = '★'.repeat(f.rating) + '☆'.repeat(5 - f.rating);
      return `
        <tr>
          <td>${f.time}</td>
          <td><b>${f.table}</b></td>
          <td style="color: #f59e0b; font-size: 1.1rem;">${stars}</td>
          <td>${f.comment}</td>
          <td><span style="color: #16a34a; font-weight: 700;">${f.status}</span></td>
          <td><button class="btn btn-secondary btn-sm">回覆顧客</button></td>
        </tr>
      `;
    }).join('');
  }

  // ==========================================================================
  // 7. CAMERA SCANNER SIMULATOR & PRINTER MODAL
  // ==========================================================================
  function initCameraScanner() {
    const modal = document.getElementById('camera-scanner-modal');
    const openBtn = document.getElementById('btn-open-qr-scanner-modal');
    const closeBtn = document.getElementById('btn-close-camera-modal');
    const select = document.getElementById('select-scanner-table');
    const executeBtn = document.getElementById('btn-execute-scan');

    if (select) {
      select.innerHTML = '';
      for (let i = 1; i <= 20; i++) {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = `第 ${i} 桌 (https://pho-ordering.app/t/token-table-${i})`;
        if (i === 3) opt.selected = true;
        select.appendChild(opt);
      }
    }

    openBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('active');
    });

    closeBtn?.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    executeBtn?.addEventListener('click', () => {
      const chosen = parseInt(select.value);
      activeMobileTable = chosen;
      document.getElementById('mobile-current-table-label').textContent = `${chosen} 號桌`;
      document.getElementById('drawer-table-badge').textContent = `${chosen} 號桌 ∨`;
      modal.classList.remove('active');

      document.getElementById('mobile-customer-modal').classList.add('active');
      renderMobileCategoryItems();
      updateMobileCartUI();
      showToast(`📷 掃碼成功！已載入第 ${chosen} 桌點餐介面`);
    });

    document.getElementById('btn-close-printer-modal')?.addEventListener('click', () => {
      document.getElementById('cloud-printer-modal').classList.remove('active');
    });
  }

  function openPrintSlipModal(order) {
    const modal = document.getElementById('cloud-printer-modal');
    const content = document.getElementById('printer-slip-content');
    if (!modal || !content) return;

    content.innerHTML = `
      <div style="text-align: center; font-weight: bold; font-size: 1.1rem; border-bottom: 1px solid #000; padding-bottom: 6px;">小河越南河粉 (出單明細)</div>
      <div style="margin: 6px 0;">桌號：<b>${order.table_number} 號桌</b> | 單號：#${order.order_number}</div>
      <div style="margin-bottom: 8px;">時間：${new Date().toLocaleTimeString('zh-TW')}</div>
      <hr style="border: 0.5px dashed #000; margin: 6px 0;">
      ${order.items.map(i => `<div style="display:flex; justify-content:space-between;"><span>${i.name}</span><span>x${i.qty}</span></div>`).join('')}
      ${order.notes ? `<div style="color: #c62828; font-weight: bold; margin-top: 6px;">【備註】：${order.notes}</div>` : ''}
      <hr style="border: 0.5px dashed #000; margin: 6px 0;">
      <div style="text-align: center; font-size: 0.75rem; color: #666;">Star CloudPRNT 80mm 列印成功</div>
    `;

    modal.classList.add('active');
  }

  // Helpers
  function showToast(msg) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: rgba(32, 20, 15, 0.95);
      color: #ffffff;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 0.9rem;
      box-shadow: 0 4px 16px rgba(0,0,0,0.25);
      z-index: 99999;
    `;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function playNotificationSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  }
});
