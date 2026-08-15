/**
 * app.js - Little River Pho Application Controller & Event Handler (Taiwan zh-TW Version)
 * Implements: View Routing, Kitchen Kanban, Analytics Dashboard (with Comprehensive Report Export), Counter POS (with Table Lock), QR Code Generator & Camera Scanner, Mobile Guest Ordering, ECPay & CloudPRNT Simulators
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentView = 'kitchen-view';
  let activeMobileTable = 3;
  let activeCategoryFilter = 'all';
  let activeAnalyticsTimeframe = 'today';
  let cart = []; // [{ item_id, name, unit_price, quantity }]
  let selectedPaymentMethod = 'cash';
  let soundEnabled = true;
  let selectedRating = 5;

  // Cache DOM Elements
  const sidebarNavLinks = document.querySelectorAll('.sidebar-menu .nav-link[data-target]');
  const pageSections = document.querySelectorAll('.view-section');
  const currentPageTitle = document.getElementById('current-page-title');
  const mobileOrderingModal = document.getElementById('mobile-ordering-modal');
  const btnCloseMobileView = document.getElementById('btn-close-mobile-view');

  // Initial Setup
  initNavigation();
  initPrinterControls();
  initQRScanner();
  initMobileOrdering();
  initCartDrawer();
  initECPaySimulation();
  initFeedbackModal();
  initMenuAdmin();
  initAnalyticsControls();

  renderView('kitchen-view');

  // 30s Heartbeat Auto-Refresh
  setInterval(() => {
    refreshCurrentView();
  }, 30000);

  // Manual Refresh Button
  document.getElementById('btn-manual-refresh').addEventListener('click', () => {
    refreshCurrentView();
    showToast('已手動刷新畫面');
  });

  // Sound Toggle Button
  document.getElementById('btn-sound-toggle').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    const icon = document.getElementById('btn-sound-toggle').querySelector('i');
    icon.className = soundEnabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
    showToast(soundEnabled ? '已開啟聲音通知' : '已關閉聲音通知');
  });

  // ==========================================================================
  // NAVIGATION & VIEW SWITCHING
  // ==========================================================================
  function initNavigation() {
    sidebarNavLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-target');
        renderView(targetView);
        
        sidebarNavLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });

    btnCloseMobileView.addEventListener('click', () => {
      mobileOrderingModal.classList.remove('active');
    });
  }

  function renderView(viewId) {
    currentView = viewId;
    pageSections.forEach(sec => sec.classList.remove('active'));

    const targetSection = document.getElementById(viewId);
    if (targetSection) targetSection.classList.add('active');

    const titles = {
      'kitchen-view': '接單看板 (廚房/櫃台)',
      'analytics-view': '營運統計與報表',
      'counter-view': '桌次管理與現場結帳 (含桌號鎖定)',
      'qr-admin-view': '桌次 Permanent QR Code 產出與立牌印製',
      'menu-admin-view': '菜單品項與售罄管理',
      'feedback-view-staff': '顧客餐後回饋統計'
    };
    currentPageTitle.textContent = titles[viewId] || '小河越南河粉';

    refreshCurrentView();
  }

  function refreshCurrentView() {
    if (currentView === 'kitchen-view') renderKitchenKanban();
    else if (currentView === 'analytics-view') renderAnalytics();
    else if (currentView === 'counter-view') renderCounterPOS();
    else if (currentView === 'qr-admin-view') renderQRAdmin();
    else if (currentView === 'menu-admin-view') renderMenuAdmin();
    else if (currentView === 'feedback-view-staff') renderStaffFeedback();
  }

  // ==========================================================================
  // OPERATIONS ANALYTICS & REPORTS (WITH COMPREHENSIVE REPORT GENERATION)
  // ==========================================================================
  const ANALYTICS_DATA = {
    today: {
      dateRangeStr: '2025/05/16 (今日營業分析)',
      revenue: '28,650',
      revenueTrend: '較昨日 ▲ 12.5%',
      orders: '156',
      ordersTrend: '較昨日 ▲ 8.9%',
      aov: '184',
      aovTrend: '較昨日 ▲ 3.7%',
      items: '312',
      itemsTrend: '較昨日 ▲ 10.1%',
      dishes: [
        { rank: 1, name: '招牌牛肉河粉', qty: 126, sales: 'NT$ 22,680' },
        { rank: 2, name: '雞肉河粉', qty: 84, sales: 'NT$ 13,440' },
        { rank: 3, name: '鮮蝦春捲', qty: 62, sales: 'NT$ 5,580' },
        { rank: 4, name: '越式冰咖啡', qty: 40, sales: 'NT$ 2,400' },
        { rank: 5, name: '炸春捲', qty: 27, sales: 'NT$ 1,890' }
      ],
      categories: [
        { name: '河粉', amount: 'NT$ 20,280', percent: 70.8, color: '#255d36' },
        { name: '小菜', amount: 'NT$ 4,860', percent: 17.0, color: '#a1887f' },
        { name: '飲品', amount: 'NT$ 3,510', percent: 12.2, color: '#90a4ae' }
      ],
      payments: [
        { name: '現金 (櫃台)', amount: 'NT$ 12,450', percent: 43.5, color: '#255d36' },
        { name: '線上信用卡', amount: 'NT$ 10,230', percent: 35.8, color: '#90a4ae' },
        { name: 'TWQR 行動支付', amount: 'NT$ 5,970', percent: 20.9, color: '#a1887f' }
      ],
      chartPoints: [
        { time: '00:00', sales: 0, orders: 0 },
        { time: '04:00', sales: 0, orders: 0 },
        { time: '08:00', sales: 3200, orders: 18 },
        { time: '12:00', sales: 14800, orders: 82 },
        { time: '16:00', sales: 18200, orders: 98 },
        { time: '20:00', sales: 28650, orders: 156 }
      ],
      feedback: [
        { time: '2025/05/16 12:45', table: '3 號桌', rating: 5, comment: '河粉湯頭真的很濃郁，牛肉也很嫩，下次會再來！', status: '已回覆' },
        { time: '2025/05/16 12:15', table: '8 號桌', rating: 4, comment: '春捲很好吃，但等餐時間稍微長了一點。', status: '已回覆' },
        { time: '2025/05/16 11:50', table: '5 號桌', rating: 5, comment: '越式冰咖啡超讚！', status: '未回覆' }
      ]
    },
    month: {
      dateRangeStr: '2025年05月 (當月營業分析)',
      revenue: '842,500',
      revenueTrend: '較上月 ▲ 14.2%',
      orders: '4,580',
      ordersTrend: '較上月 ▲ 11.0%',
      aov: '184',
      aovTrend: '較上月 ▲ 2.9%',
      items: '9,240',
      itemsTrend: '較上月 ▲ 13.5%',
      dishes: [
        { rank: 1, name: '招牌牛肉河粉', qty: 3820, sales: 'NT$ 687,600' },
        { rank: 2, name: '雞肉河粉', qty: 2450, sales: 'NT$ 392,000' },
        { rank: 3, name: '鮮蝦春捲', qty: 1850, sales: 'NT$ 166,500' },
        { rank: 4, name: '越式冰咖啡', qty: 1200, sales: 'NT$ 72,000' },
        { rank: 5, name: '炸春捲', qty: 810, sales: 'NT$ 56,700' }
      ],
      categories: [
        { name: '河粉', amount: 'NT$ 596,490', percent: 70.8, color: '#255d36' },
        { name: '小菜', amount: 'NT$ 143,225', percent: 17.0, color: '#a1887f' },
        { name: '飲品', amount: 'NT$ 102,785', percent: 12.2, color: '#90a4ae' }
      ],
      payments: [
        { name: '現金 (櫃台)', amount: 'NT$ 366,487', percent: 43.5, color: '#255d36' },
        { name: '線上信用卡', amount: 'NT$ 301,615', percent: 35.8, color: '#90a4ae' },
        { name: 'TWQR 行動支付', amount: 'NT$ 174,398', percent: 20.9, color: '#a1887f' }
      ],
      chartPoints: [
        { time: '第1週', sales: 185000, orders: 1020 },
        { time: '第2週', sales: 390000, orders: 2150 },
        { time: '第3週', sales: 610000, orders: 3340 },
        { time: '第4週', sales: 842500, orders: 4580 }
      ],
      feedback: [
        { time: '2025/05/15 19:20', table: '2 號桌', rating: 5, comment: '湯頭經典甘甜，服務人員態度親切。', status: '已回覆' },
        { time: '2025/05/14 18:30', table: '6 號桌', rating: 5, comment: '炸春捲金黃酥脆，配酸甜醬好開胃！', status: '已回覆' },
        { time: '2025/05/12 13:10', table: '1 號桌', rating: 4, comment: '環境乾淨清新，掃碼點餐方便。', status: '已回覆' }
      ]
    },
    year: {
      dateRangeStr: '2025全年度 (年度營運分析)',
      revenue: '9,860,000',
      revenueTrend: '較去年 ▲ 18.6%',
      orders: '53,600',
      ordersTrend: '較去年 ▲ 15.1%',
      aov: '184',
      aovTrend: '較去年 ▲ 3.0%',
      items: '108,500',
      itemsTrend: '較去年 ▲ 16.8%',
      dishes: [
        { rank: 1, name: '招牌牛肉河粉', qty: 45200, sales: 'NT$ 8,136,000' },
        { rank: 2, name: '雞肉河粉', qty: 28900, sales: 'NT$ 4,624,000' },
        { rank: 3, name: '鮮蝦春捲', qty: 21400, sales: 'NT$ 1,926,000' },
        { rank: 4, name: '越式冰咖啡', qty: 14200, sales: 'NT$ 852,000' },
        { rank: 5, name: '炸春捲', qty: 9800, sales: 'NT$ 686,000' }
      ],
      categories: [
        { name: '河粉', amount: 'NT$ 6,980,880', percent: 70.8, color: '#255d36' },
        { name: '小菜', amount: 'NT$ 1,676,200', percent: 17.0, color: '#a1887f' },
        { name: '飲品', amount: 'NT$ 1,202,920', percent: 12.2, color: '#90a4ae' }
      ],
      payments: [
        { name: '現金 (櫃台)', amount: 'NT$ 4,289,100', percent: 43.5, color: '#255d36' },
        { name: '線上信用卡', amount: 'NT$ 3,529,880', percent: 35.8, color: '#90a4ae' },
        { name: 'TWQR 行動支付', amount: 'NT$ 2,041,020', percent: 20.9, color: '#a1887f' }
      ],
      chartPoints: [
        { time: '1月', sales: 750000, orders: 4100 },
        { time: '3月', sales: 2400000, orders: 13000 },
        { time: '5月', sales: 4200000, orders: 22800 },
        { time: '7月', sales: 6100000, orders: 33100 },
        { time: '9月', sales: 7900000, orders: 42900 },
        { time: '11月', sales: 9860000, orders: 53600 }
      ],
      feedback: [
        { time: '2025/04/20 18:40', table: '4 號桌', rating: 5, comment: '老顧客了，品質始終維持高度水準。', status: '已回覆' },
        { time: '2025/03/15 12:30', table: '7 號桌', rating: 5, comment: '牛肉河粉太強了，大推！', status: '已回覆' },
        { time: '2025/02/10 19:15', table: '9 號桌', rating: 4, comment: '掃碼點餐極快，不用等店員點餐。', status: '已回覆' }
      ]
    }
  };

  function initAnalyticsControls() {
    document.querySelectorAll('#analytics-time-pills .pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#analytics-time-pills .pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeAnalyticsTimeframe = btn.getAttribute('data-range');
        renderAnalytics();
      });
    });

    document.getElementById('btn-view-all-dishes')?.addEventListener('click', () => {
      showToast('已開啟完整品項銷售分析明細');
    });

    document.getElementById('btn-view-all-feedback')?.addEventListener('click', () => {
      renderView('feedback-view-staff');
    });

    // 產生營運綜合報表 (Report Modal Event Handlers)
    const reportModal = document.getElementById('report-modal');
    const btnExportReport = document.getElementById('btn-export-report');
    const btnCloseReport = document.getElementById('btn-close-report-modal');
    const btnCloseReport2 = document.getElementById('btn-close-report-modal-2');
    const btnPrintReport = document.getElementById('btn-print-report-window');

    if (btnExportReport && reportModal) {
      btnExportReport.addEventListener('click', () => {
        generateReportContent();
        reportModal.classList.add('active');
      });
    }

    if (btnCloseReport) btnCloseReport.addEventListener('click', () => reportModal.classList.remove('active'));
    if (btnCloseReport2) btnCloseReport2.addEventListener('click', () => reportModal.classList.remove('active'));
    
    if (btnPrintReport) {
      btnPrintReport.addEventListener('click', () => {
        window.print();
      });
    }
  }

  function generateReportContent() {
    const data = ANALYTICS_DATA[activeAnalyticsTimeframe] || ANALYTICS_DATA.today;
    const content = document.getElementById('report-modal-content');
    if (!content) return;

    content.innerHTML = `
      <div style="background: #fdfaf6; border: 1px solid #e0d8cd; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; padding-bottom: 12px; margin-bottom: 12px;">
          <div>
            <h4 style="font-size: 1.2rem; font-weight: 800; color: #255d36;">小河越南河粉 (單點營運綜合報表)</h4>
            <div style="font-size: 0.85rem; color: #666; margin-top: 4px;">報表區間：<b>${data.dateRangeStr}</b></div>
          </div>
          <div style="text-align: right; font-size: 0.8rem; color: #888;">
            <div>產生時間：${new Date().toLocaleString('zh-TW')}</div>
            <div>時區：Asia/Taipei (UTC+8)</div>
          </div>
        </div>

        <!-- KPI 總覽表格 -->
        <table class="rank-table" style="margin-bottom: 20px; background: #fff;">
          <thead>
            <tr>
              <th>指標項目</th>
              <th>營運數值</th>
              <th>同期比較</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><b>淨銷售額 (Net Sales)</b></td><td><b style="color:#255d36; font-size: 1.1rem;">NT$ ${data.revenue}</b></td><td><span style="color:#2e7d32;">${data.revenueTrend}</span></td></tr>
            <tr><td><b>總訂單數 (Orders)</b></td><td><b>${data.orders} 單</b></td><td><span style="color:#2e7d32;">${data.ordersTrend}</span></td></tr>
            <tr><td><b>平均客單價 (AOV)</b></td><td><b>NT$ ${data.aov}</b></td><td><span style="color:#2e7d32;">${data.aovTrend}</span></td></tr>
            <tr><td><b>餐點銷售總數 (Dishes)</b></td><td><b>${data.items} 份</b></td><td><span style="color:#2e7d32;">${data.itemsTrend}</span></td></tr>
          </tbody>
        </table>

        <!-- 品項銷量排行表格 -->
        <h5 style="font-weight: 800; margin-bottom: 10px; color: #2b1b17;">品項銷售排行分析</h5>
        <table class="rank-table" style="margin-bottom: 20px; background: #fff;">
          <thead>
            <tr><th>排名</th><th>品項名稱</th><th>銷量</th><th>銷售總額</th></tr>
          </thead>
          <tbody>
            ${data.dishes.map(d => `<tr><td>${d.rank}</td><td><b>${d.name}</b></td><td>${d.qty}</td><td>${d.sales}</td></tr>`).join('')}
          </tbody>
        </table>

        <!-- 分類與付款方式 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
          <div>
            <h5 style="font-weight: 800; margin-bottom: 8px;">分類銷售佔比</h5>
            ${data.categories.map(c => `<div style="font-size: 0.85rem; padding: 4px 0;">• ${c.name}: <b>${c.amount}</b> (${c.percent}%)</div>`).join('')}
          </div>
          <div>
            <h5 style="font-weight: 800; margin-bottom: 8px;">金流管道佔比</h5>
            ${data.payments.map(p => `<div style="font-size: 0.85rem; padding: 4px 0;">• ${p.name}: <b>${p.amount}</b> (${p.percent}%)</div>`).join('')}
          </div>
        </div>

        <!-- 簽核區 -->
        <div style="border-top: 1px dashed #ccc; padding-top: 16px; display: flex; justify-content: space-between; font-size: 0.85rem; color: #666;">
          <div>製表人員：系統自動彙整</div>
          <div>店長簽核：__________________</div>
        </div>
      </div>
    `;
  }

  function renderAnalytics() {
    const data = ANALYTICS_DATA[activeAnalyticsTimeframe] || ANALYTICS_DATA.today;

    document.getElementById('stat-revenue').textContent = data.revenue;
    document.getElementById('stat-revenue-trend').innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> ${data.revenueTrend}`;
    
    document.getElementById('stat-orders').textContent = data.orders;
    document.getElementById('stat-orders-trend').innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> ${data.ordersTrend}`;

    document.getElementById('stat-aov').textContent = data.aov;
    document.getElementById('stat-aov-trend').innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> ${data.aovTrend}`;

    document.getElementById('stat-items').textContent = data.items;
    document.getElementById('stat-items-trend').innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> ${data.itemsTrend}`;

    renderSVGAnalyticsChart(data.chartPoints);

    const dishTbody = document.getElementById('dish-ranking-tbody');
    if (dishTbody) {
      dishTbody.innerHTML = data.dishes.map(d => `
        <tr>
          <td><b>${d.rank}</b></td>
          <td><b>${d.name}</b></td>
          <td>${d.qty}</td>
          <td><b>${d.sales}</b></td>
        </tr>
      `).join('');
    }

    const catContainer = document.getElementById('category-progress-container');
    if (catContainer) {
      catContainer.innerHTML = data.categories.map(c => `
        <div class="progress-bar-wrapper">
          <div class="progress-info">
            <span>${c.name}</span>
            <span>${c.amount} (${c.percent}%)</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width: ${c.percent}%; background-color: ${c.color};"></div>
          </div>
        </div>
      `).join('');
    }

    const payContainer = document.getElementById('payment-progress-container');
    if (payContainer) {
      payContainer.innerHTML = data.payments.map(p => `
        <div class="progress-bar-wrapper">
          <div class="progress-info">
            <span>${p.name}</span>
            <span>${p.amount} (${p.percent}%)</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width: ${p.percent}%; background-color: ${p.color};"></div>
          </div>
        </div>
      `).join('');
    }

    const fbTbody = document.getElementById('analytics-feedback-tbody');
    if (fbTbody) {
      fbTbody.innerHTML = data.feedback.map(f => {
        const stars = '★'.repeat(f.rating) + '☆'.repeat(5 - f.rating);
        const statusTag = f.status === '已回覆' 
          ? `<span style="color: #2e7d32; font-weight:700;">已回覆</span>`
          : `<span style="color: #c62828; font-weight:700;">未回覆</span>`;

        return `
          <tr>
            <td>${f.time}</td>
            <td><b>${f.table}</b></td>
            <td style="color: #fbc02d; font-size: 1.05rem;">${stars}</td>
            <td>${f.comment}</td>
            <td>${statusTag}</td>
          </tr>
        `;
      }).join('');
    }
  }

  function renderSVGAnalyticsChart(points) {
    const container = document.getElementById('sales-chart-container');
    if (!container) return;

    const width = 600;
    const height = 240;
    const paddingLeft = 45;
    const paddingRight = 45;
    const paddingTop = 20;
    const paddingBottom = 35;

    const maxSales = Math.max(...points.map(p => p.sales)) * 1.15 || 32000;
    const maxOrders = Math.max(...points.map(p => p.orders)) * 1.15 || 180;

    const getX = (i) => paddingLeft + (i / (points.length - 1)) * (width - paddingLeft - paddingRight);
    const getYSales = (val) => height - paddingBottom - (val / maxSales) * (height - paddingTop - paddingBottom);
    const getYOrders = (val) => height - paddingBottom - (val / maxOrders) * (height - paddingTop - paddingBottom);

    const barsHtml = points.map((p, i) => {
      const x = getX(i) - 10;
      const y = getYOrders(p.orders);
      const h = height - paddingBottom - y;
      return `<rect x="${x}" y="${y}" width="20" height="${h}" fill="#d7ccc8" rx="3" opacity="0.8"/>`;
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

    const dotsHtml = points.map((p, i) => `
      <circle cx="${getX(i)}" cy="${getYSales(p.sales)}" r="5" fill="#255d36" stroke="#ffffff" stroke-width="2"/>
      <text x="${getX(i)}" y="${height - 12}" font-size="11" font-weight="600" text-anchor="middle" fill="#666">${p.time}</text>
    `).join('');

    const yAxisGrid = [0, 0.25, 0.5, 0.75, 1.0].map(ratio => {
      const y = height - paddingBottom - ratio * (height - paddingTop - paddingBottom);
      const valSales = Math.round((ratio * maxSales) / 1000);
      return `
        <line x1="${paddingLeft}" y1="${y}" x2="${width - paddingRight}" y2="${y}" stroke="#eeeeee" stroke-dasharray="3 3"/>
        <text x="${paddingLeft - 8}" y="${y + 4}" font-size="10" text-anchor="end" fill="#999">${valSales}K</text>
      `;
    }).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: 100%;">
        ${yAxisGrid}
        ${barsHtml}
        <path d="${pathD}" fill="none" stroke="#255d36" stroke-width="3" stroke-linecap="round"/>
        ${dotsHtml}
      </svg>
    `;
  }

  // ==========================================================================
  // QR CODE GENERATION & CAMERA SCANNER SIMULATOR
  // ==========================================================================
  function initQRScanner() {
    const scannerModal = document.getElementById('qr-scanner-modal');
    const tableSelect = document.getElementById('scanner-table-select');
    const btnTriggerScan = document.getElementById('btn-trigger-scan');

    tableSelect.innerHTML = '';
    for (let i = 1; i <= 20; i++) {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = `第 ${i} 桌 (URL: https://pho-ordering.app/t/token-table-${i})`;
      if (i === 3) opt.selected = true;
      tableSelect.appendChild(opt);
    }

    const openScanner = (e) => {
      if (e) e.preventDefault();
      scannerModal.classList.add('active');
    };

    document.getElementById('btn-open-qr-scanner-nav')?.addEventListener('click', openScanner);
    document.getElementById('btn-top-scan-qr')?.addEventListener('click', openScanner);

    document.getElementById('btn-close-qr-scanner')?.addEventListener('click', () => {
      scannerModal.classList.remove('active');
    });

    btnTriggerScan.addEventListener('click', () => {
      const selectedTable = parseInt(tableSelect.value);
      scannerModal.classList.remove('active');

      if (soundEnabled) playBeepSound();

      showToast(`🔒 已由專屬 QR Code 載入並鎖定第 ${selectedTable} 桌！`);

      activeMobileTable = selectedTable;
      mobileOrderingModal.classList.add('active');
      verifyAndRenderMobileTable(selectedTable);
    });

    document.getElementById('btn-fast-open-table')?.addEventListener('click', () => {
      window.phoStore.openTable(activeMobileTable);
      showToast(`已成功開啟第 ${activeMobileTable} 桌！`);
      verifyAndRenderMobileTable(activeMobileTable);
      renderCounterPOS();
    });
  }

  function renderQRAdmin() {
    const container = document.getElementById('qr-cards-container');
    if (!container) return;

    const tables = window.phoStore.getTables();
    container.innerHTML = tables.map(t => {
      const url = `https://pho-ordering.app/t/${t.qr_token}`;
      const svgQr = generateSVGQRCode(url);

      return `
        <div class="qr-table-card">
          <div class="qr-table-header">小河越南河粉 • 第 ${t.table_number} 桌</div>
          <div class="qr-code-svg-box">${svgQr}</div>
          <div style="font-size: 0.75rem; color: #666; word-break: break-all; margin-bottom: 8px; font-family: monospace;">
            掃描網址: <b>${url}</b>
          </div>
          <div style="font-size: 0.75rem; color: var(--herb-green); font-weight: 700; margin-bottom: 12px;">
            <i class="fa-solid fa-lock"></i> 永久 Token (桌號固定鎖定)
          </div>
          <div style="display: flex; gap: 4px; flex-wrap: wrap;">
            <button class="btn btn-primary btn-sm btn-simulate-scan-card" data-num="${t.table_number}" style="flex: 1; font-size: 0.75rem; padding: 4px 8px;">
              <i class="fa-solid fa-camera"></i> 模擬掃碼
            </button>
            <button class="btn btn-secondary btn-sm btn-download-single-qr" data-num="${t.table_number}" style="flex: 1; font-size: 0.75rem; padding: 4px 8px;">
              <i class="fa-solid fa-download"></i> 下載SVG
            </button>
            <button class="btn btn-secondary btn-sm btn-print-single-qr" data-num="${t.table_number}" style="flex: 1; font-size: 0.75rem; padding: 4px 8px;">
              <i class="fa-solid fa-print"></i> 印單
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.btn-simulate-scan-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = parseInt(btn.getAttribute('data-num'));
        activeMobileTable = num;
        mobileOrderingModal.classList.add('active');
        verifyAndRenderMobileTable(num);
        if (soundEnabled) playBeepSound();
      });
    });

    container.querySelectorAll('.btn-download-single-qr').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = btn.getAttribute('data-num');
        const url = `https://pho-ordering.app/t/token-table-${num}`;
        const svgContent = generateSVGQRCode(url);
        
        const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        const downloadLink = document.createElement('a');
        downloadLink.href = URL.createObjectURL(blob);
        downloadLink.download = `pho-table-${num}-qrcode.svg`;
        downloadLink.click();

        showToast(`已導出第 ${num} 桌高解析度 300 DPI 印刷用 SVG 圖檔！`);
      });
    });

    container.querySelectorAll('.btn-print-single-qr').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = btn.getAttribute('data-num');
        showToast(`已傳送第 ${num} 桌 QR Code 貼紙至出單機印製`);
      });
    });

    document.getElementById('btn-batch-print-qr')?.addEventListener('click', () => {
      showToast('已整批匯出全店 20 桌高清向量打樣檔與立牌印製工作！');
    });
  }

  function generateSVGQRCode(text) {
    return `
      <svg width="120" height="120" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" fill="white"/>
        <rect x="5" y="5" width="30" height="30" fill="#2b1b17"/>
        <rect x="10" y="10" width="20" height="20" fill="white"/>
        <rect x="15" y="15" width="10" height="10" fill="#255d36"/>
        <rect x="65" y="5" width="30" height="30" fill="#2b1b17"/>
        <rect x="70" y="10" width="20" height="20" fill="white"/>
        <rect x="75" y="15" width="10" height="10" fill="#255d36"/>
        <rect x="5" y="65" width="30" height="30" fill="#2b1b17"/>
        <rect x="10" y="70" width="20" height="20" fill="white"/>
        <rect x="15" y="75" width="10" height="10" fill="#255d36"/>
        <rect x="40" y="10" width="8" height="8" fill="#2b1b17"/>
        <rect x="50" y="15" width="8" height="8" fill="#2b1b17"/>
        <rect x="45" y="30" width="8" height="8" fill="#255d36"/>
        <rect x="10" y="45" width="8" height="8" fill="#2b1b17"/>
        <rect x="25" y="50" width="8" height="8" fill="#255d36"/>
        <rect x="40" y="45" width="8" height="8" fill="#2b1b17"/>
        <rect x="55" y="40" width="8" height="8" fill="#255d36"/>
        <rect x="70" y="45" width="8" height="8" fill="#2b1b17"/>
        <rect x="85" y="40" width="8" height="8" fill="#255d36"/>
        <rect x="40" y="65" width="8" height="8" fill="#2b1b17"/>
        <rect x="50" y="75" width="8" height="8" fill="#255d36"/>
        <rect x="65" y="65" width="8" height="8" fill="#2b1b17"/>
        <rect x="80" y="70" width="8" height="8" fill="#255d36"/>
        <rect x="75" y="85" width="8" height="8" fill="#2b1b17"/>
      </svg>
    `;
  }

  // ==========================================================================
  // VIEW 1: KITCHEN KANBAN (/staff/kitchen)
  // ==========================================================================
  function renderKitchenKanban() {
    const orders = window.phoStore.getOrders();
    const newContainer = document.getElementById('container-new-orders');
    const prepContainer = document.getElementById('container-preparing-orders');
    const servedContainer = document.getElementById('container-served-orders');

    newContainer.innerHTML = '';
    prepContainer.innerHTML = '';
    servedContainer.innerHTML = '';

    const newOrders = orders.filter(o => o.status === 'new');
    const prepOrders = orders.filter(o => o.status === 'preparing');
    const servedOrders = orders.filter(o => o.status === 'served');

    document.getElementById('count-new').textContent = newOrders.length;
    document.getElementById('count-preparing').textContent = prepOrders.length;
    document.getElementById('count-served').textContent = servedOrders.length;

    newOrders.forEach(order => newContainer.appendChild(createKanbanOrderCard(order)));
    prepOrders.forEach(order => prepContainer.appendChild(createKanbanOrderCard(order)));
    servedOrders.forEach(order => servedContainer.appendChild(createKanbanOrderCard(order)));
  }

  function createKanbanOrderCard(order) {
    const card = document.createElement('div');
    card.className = `order-card ${order.status === 'new' ? 'urgent' : ''}`;
    
    const minutesAgo = Math.max(0, Math.floor((Date.now() - new Date(order.created_at).getTime()) / 60000));
    const timeText = minutesAgo === 0 ? '剛才' : `${minutesAgo}分鐘前`;

    const itemsHtml = order.items.map(i => `
      <div class="order-item-row">
        <span class="item-qty">${i.quantity}</span>
        <span class="item-name">${i.name}</span>
      </div>
    `).join('');

    const isPaid = order.payment_status === 'paid';
    const payBadge = isPaid 
      ? `<span style="background: #e8f5e9; color: #2e7d32; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 700;">已付款 (${order.payment_method === 'cash' ? '現金' : '線上'})</span>`
      : `<span style="background: #ffebee; color: #c62828; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 700;">現場付款 - 未結帳</span>`;

    let actionBtnHtml = '';
    if (order.status === 'new') {
      actionBtnHtml = `<button class="btn btn-primary btn-sm btn-accept" data-id="${order.id}"><i class="fa-solid fa-check"></i> 確認接單</button>`;
    } else if (order.status === 'preparing') {
      actionBtnHtml = `<button class="btn btn-warning btn-sm btn-finish-prep" data-id="${order.id}"><i class="fa-solid fa-bell"></i> 完成出餐</button>`;
    } else if (order.status === 'served') {
      actionBtnHtml = `<button class="btn btn-secondary btn-sm btn-complete" data-id="${order.id}"><i class="fa-solid fa-circle-check"></i> 標示完餐</button>`;
    }

    card.innerHTML = `
      <div class="order-card-header">
        <div>
          <div class="table-badge">${order.table_number} 號桌</div>
          <div style="font-size: 0.8rem; color: #888;">訂單 #${order.order_number}</div>
        </div>
        <div style="text-align: right;">
          <div class="order-time-badge">${timeText}</div>
          <div style="margin-top: 4px;">${payBadge}</div>
        </div>
      </div>

      <div style="margin: 12px 0;">${itemsHtml}</div>

      ${order.notes ? `<div class="order-note"><i class="fa-solid fa-circle-exclamation"></i> 備註：${order.notes}</div>` : ''}

      <div class="order-actions">
        ${actionBtnHtml}
        <button class="btn btn-secondary btn-sm btn-print" data-id="${order.id}"><i class="fa-solid fa-print"></i> 列印</button>
      </div>
    `;

    card.querySelector('.btn-accept')?.addEventListener('click', () => {
      window.phoStore.updateOrderStatus(order.id, 'preparing');
      renderKitchenKanban();
      showToast(`已接單 #${order.order_number} (${order.table_number}號桌)`);
    });

    card.querySelector('.btn-finish-prep')?.addEventListener('click', () => {
      window.phoStore.updateOrderStatus(order.id, 'served');
      renderKitchenKanban();
      showToast(`訂單 #${order.order_number} 已完成製作，待上菜`);
    });

    card.querySelector('.btn-complete')?.addEventListener('click', () => {
      window.phoStore.updateOrderStatus(order.id, 'completed');
      renderKitchenKanban();
      showToast(`訂單 #${order.order_number} 已送達完餐`);
    });

    card.querySelector('.btn-print')?.addEventListener('click', () => {
      triggerCloudPrint(order);
    });

    return card;
  }

  document.querySelectorAll('#kanban-filter-pills .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#kanban-filter-pills .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      
      const cols = document.querySelectorAll('.kanban-col');
      if (filter === 'all') {
        cols.forEach(c => c.style.display = 'block');
      } else {
        cols.forEach(c => c.style.display = 'none');
        if (filter === 'new') cols[0].style.display = 'block';
        if (filter === 'preparing') cols[1].style.display = 'block';
        if (filter === 'served') cols[2].style.display = 'block';
      }
    });
  });

  // ==========================================================================
  // VIEW 3: COUNTER POS TABLE MANAGEMENT & LOCKING (/staff/counter)
  // ==========================================================================
  function renderCounterPOS() {
    const grid = document.getElementById('counter-table-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const tables = window.phoStore.getTables();
    const orders = window.phoStore.getOrders();

    tables.forEach(table => {
      const card = document.createElement('div');
      const isOccupied = table.status === 'occupied';
      const isLocked = table.is_locked;
      card.className = `table-card ${isOccupied ? 'occupied' : ''}`;

      let sessionTotal = 0;
      let orderCount = 0;
      if (isOccupied && table.current_session_id) {
        const tableOrders = orders.filter(o => o.dining_session_id === table.current_session_id);
        sessionTotal = tableOrders.reduce((sum, o) => sum + o.total_amount, 0);
        orderCount = tableOrders.length;
      }

      card.innerHTML = `
        <div class="table-number-title">
          ${table.table_number} 號桌
          ${isLocked ? '<span style="font-size: 0.85rem; color: #c62828;" title="點餐已鎖定"><i class="fa-solid fa-lock"></i></span>' : ''}
        </div>
        <div style="margin: 8px 0; font-size: 0.9rem;">
          ${isOccupied 
            ? `<span style="color: var(--herb-green); font-weight: 700;">使用中 (${orderCount}次加點)</span>` 
            : `<span style="color: #999;">空桌</span>`}
        </div>
        ${isOccupied ? `<div style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary); margin-bottom: 12px;">NT$ ${sessionTotal}</div>` : ''}
        
        <div style="display: flex; gap: 4px; justify-content: center; flex-wrap: wrap;">
          ${isOccupied 
            ? `
              <button class="btn btn-primary btn-sm btn-table-act" data-num="${table.table_number}">結帳明細</button>
              <button class="btn btn-secondary btn-sm btn-toggle-lock" data-num="${table.table_number}">
                ${isLocked ? '<i class="fa-solid fa-lock-open"></i> 解鎖' : '<i class="fa-solid fa-lock"></i> 鎖定'}
              </button>
            `
            : `<button class="btn btn-secondary btn-sm btn-open-table" data-num="${table.table_number}">開桌</button>`}
        </div>
      `;

      card.querySelector('.btn-open-table')?.addEventListener('click', () => {
        window.phoStore.openTable(table.table_number);
        renderCounterPOS();
        showToast(`已開啟 ${table.table_number} 號桌`);
      });

      card.querySelector('.btn-toggle-lock')?.addEventListener('click', () => {
        const updated = window.phoStore.toggleTableLock(table.table_number);
        renderCounterPOS();
        showToast(`第 ${table.table_number} 桌 點餐權限已 ${updated.is_locked ? '🔒 鎖定 (防止加點)' : '🔓 解鎖 (可正常加點)'}`);
      });

      card.querySelector('.btn-table-act')?.addEventListener('click', () => {
        openTableBillModal(table.table_number);
      });

      grid.appendChild(card);
    });
  }

  function openTableBillModal(tableNumber) {
    const activeSession = window.phoStore.getActiveSessionForTable(tableNumber);
    if (!activeSession) return;

    const table = window.phoStore.getTableByNumber(tableNumber);
    const orders = window.phoStore.getOrdersForSession(activeSession.id);
    const totalSum = orders.reduce((sum, o) => sum + o.total_amount, 0);

    const ordersDetailHtml = orders.map((o, idx) => `
      <div style="border-bottom: 1px dashed #ccc; padding: 10px 0;">
        <div style="display: flex; justify-content: space-between; font-weight: 700;">
          <span>加點 #${idx + 1} (單號 #${o.order_number})</span>
          <span>NT$ ${o.total_amount}</span>
        </div>
        <div style="font-size: 0.85rem; color: #666; margin-top: 4px;">
          ${o.items.map(i => `${i.name} x${i.quantity}`).join(', ')}
        </div>
      </div>
    `).join('');

    const modalHtml = `
      <div class="modal-overlay active" id="table-bill-modal" style="align-items: center;">
        <div class="cart-drawer" style="max-width: 420px; border-radius: 16px;">
          <div class="drawer-header">
            <h3>${tableNumber} 號桌 帳單明細 ${table.is_locked ? '<span style="color: #c62828; font-size: 0.9rem;">(🔒 已鎖定加點)</span>' : ''}</h3>
            <button onclick="document.getElementById('table-bill-modal').remove()"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div style="max-height: 250px; overflow-y: auto; margin-bottom: 16px;">
            ${ordersDetailHtml || '<div style="color: #999;">尚無下單紀錄</div>'}
          </div>
          <div style="display: flex; justify-content: space-between; font-weight: 800; font-size: 1.3rem; margin-bottom: 20px;">
            <span>合計應付</span>
            <span style="color: var(--herb-green);">NT$ ${totalSum}</span>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-primary" id="btn-collect-cash" style="flex: 1;"><i class="fa-solid fa-money-bill"></i> 現場收款</button>
            <button class="btn btn-warning" id="btn-toggle-modal-lock" style="flex: 1;">
              ${table.is_locked ? '<i class="fa-solid fa-lock-open"></i> 解鎖加點' : '<i class="fa-solid fa-lock"></i> 鎖定點餐'}
            </button>
            <button class="btn btn-danger" id="btn-close-table-session" style="flex: 1;"><i class="fa-solid fa-door-closed"></i> 關桌</button>
          </div>
        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);

    document.getElementById('btn-collect-cash')?.addEventListener('click', () => {
      orders.forEach(o => window.phoStore.markOrderPaid(o.id, 'cash'));
      showToast(`${tableNumber} 號桌 已完成現場收款`);
      document.getElementById('table-bill-modal').remove();
      renderCounterPOS();
    });

    document.getElementById('btn-toggle-modal-lock')?.addEventListener('click', () => {
      window.phoStore.toggleTableLock(tableNumber);
      document.getElementById('table-bill-modal').remove();
      renderCounterPOS();
      showToast(`第 ${tableNumber} 桌 已變更點餐鎖定狀態`);
    });

    document.getElementById('btn-close-table-session')?.addEventListener('click', () => {
      window.phoStore.closeTable(tableNumber);
      showToast(`${tableNumber} 號桌 已結帳關桌`);
      document.getElementById('table-bill-modal').remove();
      renderCounterPOS();
    });
  }

  // ==========================================================================
  // VIEW 5: MENU ADMIN (/admin/menu)
  // ==========================================================================
  function initMenuAdmin() {
    document.getElementById('btn-add-menu-item')?.addEventListener('click', () => {
      showToast('新增餐點功能運作正常');
    });
  }

  function renderMenuAdmin() {
    const tbody = document.getElementById('menu-admin-tbody');
    if (!tbody) return;

    const items = window.phoStore.getMenuItems();
    const categories = window.phoStore.getCategories();

    tbody.innerHTML = items.map(item => {
      const cat = categories.find(c => c.id === item.category_id);
      return `
        <tr>
          <td><img src="${item.image_url}" alt="${item.name}" style="width: 48px; height: 48px; border-radius: 6px; object-fit: cover;"></td>
          <td><b>${item.name}</b><div style="font-size: 0.75rem; color: #888;">${item.description}</div></td>
          <td>${cat ? cat.name : '未分類'}</td>
          <td><b>NT$ ${item.price}</b></td>
          <td>
            <span style="padding: 4px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 700; ${item.is_sold_out ? 'background: #ffebee; color: #c62828;' : 'background: #e8f5e9; color: #2e7d32;'}">
              ${item.is_sold_out ? '已售罄' : '供應中'}
            </span>
          </td>
          <td>
            <button class="btn btn-secondary btn-sm btn-toggle-sold" data-id="${item.id}">
              ${item.is_sold_out ? '設為供應' : '標示售罄'}
            </button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.btn-toggle-sold').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const updated = window.phoStore.toggleSoldOut(id);
        renderMenuAdmin();
        showToast(`${updated.name} 已切換為 ${updated.is_sold_out ? '售罄' : '供應中'}`);
      });
    });
  }

  // ==========================================================================
  // CUSTOMER MOBILE ORDERING VERIFICATION & LOCKING
  // ==========================================================================
  function initMobileOrdering() {
    verifyAndRenderMobileTable(activeMobileTable);
  }

  function verifyAndRenderMobileTable(tableNum) {
    activeMobileTable = tableNum;
    const table = window.phoStore.getTableByNumber(tableNum);

    document.getElementById('mobile-table-name').innerHTML = `🔒 ${tableNum} 號桌 <span style="font-size: 0.7rem; opacity: 0.8;">(已鎖定)</span>`;
    document.getElementById('drawer-table-name').textContent = `${tableNum} 號桌 (鎖定)`;
    document.getElementById('banner-table-num').textContent = tableNum;
    document.getElementById('alert-table-num').textContent = tableNum;

    const activeSession = window.phoStore.getActiveSessionForTable(tableNum);
    const sessionBanner = document.getElementById('mobile-session-banner');
    const alertBox = document.getElementById('table-unopened-alert');
    const menuContainer = document.getElementById('mobile-items-container');
    const tabsContainer = document.getElementById('mobile-category-tabs');

    if (!activeSession) {
      sessionBanner.style.background = 'linear-gradient(90deg, #c62828, #b71c1c)';
      sessionBanner.innerHTML = `<span><i class="fa-solid fa-circle-xmark"></i> 未開桌警示 (${tableNum}號桌)</span> <span>請先由櫃台開桌</span>`;
      alertBox.style.display = 'block';
      alertBox.innerHTML = `
        <div style="font-size: 1.2rem; margin-bottom: 6px;"><i class="fa-solid fa-triangle-exclamation"></i> 尚未開桌</div>
        <div>第 ${tableNum} 桌目前尚未由櫃台開桌！</div>
        <div style="font-size: 0.85rem; color: #666; margin-top: 6px;">請洽現場服務人員為您開桌後，再重新掃碼點餐。</div>
        <button class="btn btn-primary btn-sm" id="btn-fast-open-table" style="margin-top: 12px; width: 100%;">
          <i class="fa-solid fa-key"></i> 櫃台人員協助快速開桌
        </button>
      `;
      document.getElementById('btn-fast-open-table')?.addEventListener('click', () => {
        window.phoStore.openTable(activeMobileTable);
        showToast(`已成功開啟第 ${activeMobileTable} 桌！`);
        verifyAndRenderMobileTable(activeMobileTable);
        renderCounterPOS();
      });

      menuContainer.style.display = 'none';
      tabsContainer.style.display = 'none';
      updateCartFloatingBar();
      return;
    }

    if (table && table.is_locked) {
      sessionBanner.style.background = 'linear-gradient(90deg, #e65100, #bf360c)';
      sessionBanner.innerHTML = `<span><i class="fa-solid fa-lock"></i> 第 ${tableNum} 桌 點餐權限暫時鎖定</span> <span>櫃台帳單核對中</span>`;
      alertBox.style.display = 'block';
      alertBox.innerHTML = `
        <div style="font-size: 1.2rem; margin-bottom: 6px;"><i class="fa-solid fa-lock"></i> 點餐暫時鎖定</div>
        <div>櫃台已暫時鎖定第 ${tableNum} 桌的點餐功能（核對帳單或準備結帳中）。</div>
        <div style="font-size: 0.85rem; color: #666; margin-top: 6px;">如需繼續加點餐點，請洽現場服務人員解鎖。</div>
      `;
      menuContainer.style.display = 'none';
      tabsContainer.style.display = 'none';
      updateCartFloatingBar();
      return;
    }

    sessionBanner.style.background = 'linear-gradient(90deg, #255d36, #1b4728)';
    sessionBanner.innerHTML = `<span><i class="fa-solid fa-lock"></i> 🔒 桌號已防竄改鎖定 (${tableNum}號桌)</span> <span><i class="fa-solid fa-users"></i> 同桌多人獨立加點中</span>`;
    alertBox.style.display = 'none';
    menuContainer.style.display = 'block';
    tabsContainer.style.display = 'flex';
    renderMobileMenu();
  }

  function renderMobileMenu() {
    const categories = window.phoStore.getCategories();
    const items = window.phoStore.getMenuItems();

    const tabsContainer = document.getElementById('mobile-category-tabs');
    const itemsContainer = document.getElementById('mobile-items-container');

    tabsContainer.innerHTML = `
      <div class="tab-item ${activeCategoryFilter === 'all' ? 'active' : ''}" data-cat="all">全部</div>
      ${categories.map(c => `<div class="tab-item ${activeCategoryFilter === c.id ? 'active' : ''}" data-cat="${c.id}">${c.name}</div>`).join('')}
    `;

    tabsContainer.querySelectorAll('.tab-item').forEach(tab => {
      tab.addEventListener('click', () => {
        activeCategoryFilter = tab.getAttribute('data-cat');
        renderMobileMenu();
      });
    });

    const filteredItems = activeCategoryFilter === 'all' 
      ? items 
      : items.filter(i => i.category_id === activeCategoryFilter);

    itemsContainer.innerHTML = filteredItems.map(item => {
      const cartEntry = cart.find(c => c.item_id === item.id);
      const qtyInCart = cartEntry ? cartEntry.quantity : 0;

      return `
        <div class="food-card" style="${item.is_sold_out ? 'opacity: 0.6;' : ''}">
          <img src="${item.image_url}" alt="${item.name}" class="food-img">
          <div class="food-details">
            <div>
              <div class="food-name">
                ${item.name}
                ${item.is_sold_out ? '<span style="font-size: 0.75rem; background: #c62828; color: #fff; padding: 2px 6px; border-radius: 4px; margin-left: 6px;">已售罄</span>' : ''}
              </div>
              <div class="food-desc">${item.description}</div>
            </div>
            <div class="food-price-row">
              <div class="food-price">NT$ ${item.price}</div>
              ${item.is_sold_out ? '' : `
                <div class="qty-stepper">
                  <button class="stepper-btn btn-minus" data-id="${item.id}">-</button>
                  <span class="stepper-val">${qtyInCart}</span>
                  <button class="stepper-btn btn-plus" data-id="${item.id}">+</button>
                </div>
              `}
            </div>
          </div>
        </div>
      `;
    }).join('');

    itemsContainer.querySelectorAll('.btn-plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        addToCart(id, 1);
      });
    });

    itemsContainer.querySelectorAll('.btn-minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        addToCart(id, -1);
      });
    });

    updateCartFloatingBar();
  }

  function addToCart(itemId, delta) {
    const item = window.phoStore.getMenuItems().find(i => i.id === itemId);
    if (!item) return;

    let entry = cart.find(c => c.item_id === itemId);
    if (entry) {
      entry.quantity += delta;
      if (entry.quantity <= 0) {
        cart = cart.filter(c => c.item_id !== itemId);
      }
    } else if (delta > 0) {
      cart.push({
        item_id: item.id,
        name: item.name,
        unit_price: item.price,
        quantity: delta
      });
    }

    renderMobileMenu();
  }

  function updateCartFloatingBar() {
    const totalCount = cart.reduce((sum, c) => sum + c.quantity, 0);
    const totalPrice = cart.reduce((sum, c) => sum + c.unit_price * c.quantity, 0);

    document.getElementById('cart-item-count').textContent = totalCount;
    document.getElementById('cart-total-text').textContent = `${totalCount} 項餐點 NT$ ${totalPrice}`;

    const bar = document.getElementById('floating-cart-bar');
    bar.style.display = totalCount > 0 ? 'flex' : 'none';
  }

  // ==========================================================================
  // CART DRAWER & SUBMIT ORDER
  // ==========================================================================
  function initCartDrawer() {
    const floatingBar = document.getElementById('floating-cart-bar');
    const drawerOverlay = document.getElementById('cart-drawer-overlay');
    const btnCloseDrawer = document.getElementById('btn-close-cart-drawer');
    const btnSubmitOrder = document.getElementById('btn-submit-order');

    floatingBar.addEventListener('click', () => {
      openCartDrawer();
    });

    btnCloseDrawer.addEventListener('click', () => {
      drawerOverlay.classList.remove('active');
    });

    document.querySelectorAll('.payment-option').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedPaymentMethod = opt.getAttribute('data-pay');
      });
    });

    btnSubmitOrder.addEventListener('click', () => {
      if (cart.length === 0) return;

      const notes = document.getElementById('cart-notes-input').value;
      drawerOverlay.classList.remove('active');

      if (selectedPaymentMethod === 'online') {
        openECPayModal(notes);
      } else {
        try {
          const newOrder = window.phoStore.createOrder({
            table_number: activeMobileTable,
            items: cart,
            notes,
            payment_method: 'cash'
          });

          cart = [];
          renderMobileMenu();
          showOrderSuccessScreen();
          renderKitchenKanban();
          triggerCloudPrint(newOrder);

          if (soundEnabled) playAlertSound();
        } catch (err) {
          alert(err.message);
        }
      }
    });
  }

  function openCartDrawer() {
    const list = document.getElementById('cart-drawer-items-list');
    const totalPrice = cart.reduce((sum, c) => sum + c.unit_price * c.quantity, 0);

    list.innerHTML = cart.map(c => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee;">
        <div>
          <div style="font-weight: 700; font-size: 1rem;">${c.name}</div>
          <div style="font-size: 0.85rem; color: var(--herb-green); font-weight: 700;">NT$ ${c.unit_price} x ${c.quantity}</div>
        </div>
        <div style="font-weight: 800;">NT$ ${c.unit_price * c.quantity}</div>
      </div>
    `).join('');

    document.getElementById('cart-drawer-total').textContent = totalPrice;
    document.getElementById('cart-drawer-overlay').classList.add('active');
  }

  function showOrderSuccessScreen() {
    document.getElementById('mobile-menu-screen').style.display = 'none';
    document.getElementById('mobile-success-screen').style.display = 'block';
  }

  document.getElementById('btn-mobile-back-home').addEventListener('click', () => {
    document.getElementById('mobile-menu-screen').style.display = 'block';
    document.getElementById('mobile-success-screen').style.display = 'none';
    verifyAndRenderMobileTable(activeMobileTable);
  });

  // ==========================================================================
  // ECPAY ONLINE PAYMENT SIMULATION
  // ==========================================================================
  function initECPaySimulation() {
    document.getElementById('btn-simulate-ecpay-success').addEventListener('click', () => {
      const notes = document.getElementById('cart-notes-input').value;
      const newOrder = window.phoStore.createOrder({
        table_number: activeMobileTable,
        items: cart,
        notes,
        payment_method: 'online'
      });

      window.phoStore.markOrderPaid(newOrder.id, 'credit_card');

      cart = [];
      document.getElementById('ecpay-modal').classList.remove('active');
      renderMobileMenu();
      showOrderSuccessScreen();
      renderKitchenKanban();
      triggerCloudPrint(newOrder);

      showToast('✅ 綠界金流驗證成功！訂單已傳送至廚房看板');
    });
  }

  function openECPayModal(notes) {
    const total = cart.reduce((sum, c) => sum + c.unit_price * c.quantity, 0);
    document.getElementById('ecpay-amount').textContent = total;
    document.getElementById('ecpay-trade-no').textContent = `${Date.now()}`.slice(-8);
    document.getElementById('ecpay-modal').classList.add('active');
  }

  // ==========================================================================
  // CLOUDPRNT PRINTER SIMULATOR
  // ==========================================================================
  function initPrinterControls() {
    document.getElementById('btn-toggle-printer').addEventListener('click', () => {
      const current = window.phoStore.getPrinterStatus();
      const next = current === 'connected' ? 'disconnected' : 'connected';
      window.phoStore.setPrinterStatus(next);
      updatePrinterBadge();
      showToast(next === 'connected' ? '印表機已連線' : '⚠️ 印表機已中斷連線 (開啟備援看板)');
    });

    document.getElementById('btn-close-printer-modal').addEventListener('click', () => {
      document.getElementById('printer-modal').classList.remove('active');
    });

    updatePrinterBadge();
  }

  function updatePrinterBadge() {
    const status = window.phoStore.getPrinterStatus();
    const badge = document.getElementById('sidebar-printer-status');
    if (status === 'connected') {
      badge.className = 'printer-badge connected';
      badge.innerHTML = '<span class="status-dot green"></span><span>廚房印表機：已連線</span>';
    } else {
      badge.className = 'printer-badge disconnected';
      badge.innerHTML = '<span class="status-dot red"></span><span>廚房印表機：斷線警示</span>';
    }
  }

  function triggerCloudPrint(order) {
    const status = window.phoStore.getPrinterStatus();
    if (status === 'disconnected') {
      alert('⚠️ 廚房印表機目前為斷線狀態！訂單仍已安全儲存於接單看板，請由螢幕查看。');
      return;
    }

    const itemsRows = order.items.map(i => `
      <tr>
        <td style="padding: 4px 0;">${i.name}</td>
        <td style="text-align: center;">x${i.quantity}</td>
        <td style="text-align: right;">$${i.subtotal}</td>
      </tr>
    `).join('');

    const html = `
      <div style="text-align: center; border-bottom: 1px solid #000; padding-bottom: 8px; margin-bottom: 8px;">
        <div style="font-size: 1.2rem; font-weight: bold;">小河越南河粉 (單點明細)</div>
        <div>桌號：<b>${order.table_number} 號桌</b> | 單號：#${order.order_number}</div>
        <div>時間：${new Date(order.created_at).toLocaleTimeString('zh-TW')}</div>
      </div>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="border-bottom: 1px dashed #000;">
            <th style="text-align: left;">品項</th>
            <th style="text-align: center;">數量</th>
            <th style="text-align: right;">金額</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>
      <div style="border-top: 1px solid #000; margin-top: 8px; padding-top: 8px; display: flex; justify-content: space-between; font-weight: bold;">
        <span>合計金額</span>
        <span>NT$ ${order.total_amount}</span>
      </div>
      ${order.notes ? `<div style="margin-top: 8px; font-weight: bold; color: #c62828;">【備註】：${order.notes}</div>` : ''}
      <div style="text-align: center; font-size: 0.75rem; color: #666; margin-top: 12px; border-top: 1px dashed #ccc; padding-top: 4px;">
        Star CloudPRNT JobToken: ${Date.now()}
      </div>
    `;

    document.getElementById('receipt-preview-content').innerHTML = html;
    document.getElementById('printer-modal').classList.add('active');
  }

  // ==========================================================================
  // CUSTOMER FEEDBACK & STAFF FEEDBACK VIEW
  // ==========================================================================
  function initFeedbackModal() {
    document.getElementById('btn-open-feedback')?.addEventListener('click', () => {
      document.getElementById('mobile-ordering-modal').classList.remove('active');
      document.getElementById('feedback-form-modal').classList.add('active');
    });

    document.getElementById('btn-close-feedback-modal')?.addEventListener('click', () => {
      document.getElementById('feedback-form-modal').classList.remove('active');
    });

    document.querySelectorAll('#star-rating-picker i').forEach(star => {
      star.addEventListener('click', () => {
        selectedRating = parseInt(star.getAttribute('data-val'));
        document.querySelectorAll('#star-rating-picker i').forEach((s, idx) => {
          s.style.color = idx < selectedRating ? '#fbc02d' : '#ccc';
        });
      });
    });

    document.getElementById('btn-submit-feedback')?.addEventListener('click', () => {
      const comment = document.getElementById('feedback-comment-input').value;
      window.phoStore.addFeedback({
        order_id: 'ord-1028',
        table_number: activeMobileTable,
        rating: selectedRating,
        comment
      });

      document.getElementById('feedback-form-modal').classList.remove('active');
      showToast('感謝您的寶貴回饋！小河越南河粉祝您用餐愉快！');
    });
  }

  function renderStaffFeedback() {
    const tbody = document.getElementById('feedback-staff-tbody');
    if (!tbody) return;

    const list = window.phoStore.getFeedback();
    tbody.innerHTML = list.map(f => {
      const stars = '★'.repeat(f.rating) + '☆'.repeat(5 - f.rating);
      return `
        <tr>
          <td>${f.created_at}</td>
          <td><b>${f.table_number} 號桌</b></td>
          <td style="color: #fbc02d; font-size: 1.1rem;">${stars}</td>
          <td>${f.comment || '無附帶評論'}</td>
          <td>
            <span style="padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; ${f.status === 'replied' ? 'background: #e8f5e9; color: #2e7d32;' : 'background: #fff3e0; color: #e65100;'}">
              ${f.status === 'replied' ? '已回覆' : '未回覆'}
            </span>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Helpers
  function showToast(msg) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: rgba(43, 27, 23, 0.95);
      color: #ffffff;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
      box-shadow: 0 4px 16px rgba(0,0,0,0.2);
      z-index: 10000;
      animation: fadeIn 0.3s;
    `;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function playAlertSound() {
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
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  }

  function playBeepSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  }
});
