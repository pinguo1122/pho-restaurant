/**
 * data.js - Data Layer & Mock State Store for 「小河越南河粉」
 * 包含：門市、桌次 (1-20, 支援桌號鎖定 is_locked)、點餐 Session、菜單分類、餐點品項、訂單、列印工作、評價、稽核紀錄
 */

const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: '河粉', sort_order: 1 },
  { id: 'cat-2', name: '小菜', sort_order: 2 },
  { id: 'cat-3', name: '飲品', sort_order: 3 }
];

const INITIAL_MENU_ITEMS = [
  {
    id: 'item-1',
    category_id: 'cat-1',
    name: '招牌牛肉河粉',
    price: 180,
    image_url: 'pho_beef.jpg',
    is_sold_out: false,
    description: '特選牛骨熬煮24小時濃郁高湯、新鮮生牛肉片、洋蔥絲與九層塔香草',
    sort_order: 1
  },
  {
    id: 'item-2',
    category_id: 'cat-1',
    name: '雞肉河粉',
    price: 160,
    image_url: 'pho_chicken.jpg',
    is_sold_out: false,
    description: '嚴選手撕仿土雞肉絲、甘甜清爽雞高湯、佐以越南芫荽與檸檬',
    sort_order: 2
  },
  {
    id: 'item-3',
    category_id: 'cat-2',
    name: '鮮蝦春捲',
    price: 90,
    image_url: 'spring_rolls.jpg',
    is_sold_out: false,
    description: 'Q彈大鮮蝦、米線、薄荷葉包入清爽越南生春捲皮，附特調花生魚露醬',
    sort_order: 3
  },
  {
    id: 'item-4',
    category_id: 'cat-2',
    name: '炸春捲',
    price: 70,
    image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    is_sold_out: false,
    description: '金黃酥脆芋頭香菇豬肉餡，佐生菜與酸甜醋醬',
    sort_order: 4
  },
  {
    id: 'item-5',
    category_id: 'cat-3',
    name: '越式冰咖啡',
    price: 60,
    image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&auto=format&fit=crop&q=80',
    is_sold_out: false,
    description: '越南深度烘焙羅布斯塔咖啡豆，搭配濃郁甜煉乳與碎冰',
    sort_order: 5
  },
  {
    id: 'item-6',
    category_id: 'cat-3',
    name: '越式滴漏咖啡',
    price: 70,
    image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
    is_sold_out: false,
    description: '現滴傳統金屬滴漏壺，濃郁甘醇體驗',
    sort_order: 6
  }
];

function generateInitialTables() {
  const tables = [];
  for (let i = 1; i <= 20; i++) {
    let isOccupied = [2, 3, 5, 6, 8].includes(i);
    tables.push({
      id: `table-${i}`,
      table_number: i,
      qr_token: `token-table-${i}`,
      status: isOccupied ? 'occupied' : 'idle',
      is_locked: false,
      current_session_id: isOccupied ? `session-table-${i}` : null
    });
  }
  return tables;
}

const INITIAL_SESSIONS = [
  {
    id: 'session-table-3',
    table_id: 'table-3',
    table_number: 3,
    status: 'active',
    opened_at: new Date(Date.now() - 45 * 60000).toISOString(),
    closed_at: null,
  },
  {
    id: 'session-table-8',
    table_id: 'table-8',
    table_number: 8,
    status: 'active',
    opened_at: new Date(Date.now() - 30 * 60000).toISOString(),
    closed_at: null,
  },
  {
    id: 'session-table-1',
    table_id: 'table-1',
    table_number: 1,
    status: 'active',
    opened_at: new Date(Date.now() - 20 * 60000).toISOString(),
    closed_at: null,
  },
  {
    id: 'session-table-2',
    table_id: 'table-2',
    table_number: 2,
    status: 'active',
    opened_at: new Date(Date.now() - 15 * 60000).toISOString(),
    closed_at: null,
  },
  {
    id: 'session-table-6',
    table_id: 'table-6',
    table_number: 6,
    status: 'active',
    opened_at: new Date(Date.now() - 10 * 60000).toISOString(),
    closed_at: null,
  }
];

const INITIAL_ORDERS = [
  {
    id: 'ord-1028',
    order_number: '1028',
    dining_session_id: 'session-table-3',
    table_id: 'table-3',
    table_number: 3,
    status: 'new',
    payment_status: 'unpaid',
    payment_method: 'cash',
    notes: '不要香菜，牛肉要熟一點',
    created_at: new Date(Date.now() - 1 * 60000).toISOString(),
    paid_at: null,
    items: [
      { menu_item_id: 'item-1', name: '招牌牛肉河粉', unit_price: 180, quantity: 1, subtotal: 180 },
      { menu_item_id: 'item-3', name: '鮮蝦春捲', unit_price: 90, quantity: 1, subtotal: 90 },
      { menu_item_id: 'item-5', name: '越式冰咖啡', unit_price: 60, quantity: 1, subtotal: 60 }
    ],
    total_amount: 330,
    print_status: 'printed'
  },
  {
    id: 'ord-1029',
    order_number: '1029',
    dining_session_id: 'session-table-8',
    table_id: 'table-8',
    table_number: 8,
    status: 'new',
    payment_status: 'unpaid',
    payment_method: 'cash',
    notes: '少冰',
    created_at: new Date(Date.now() - 2 * 60000).toISOString(),
    paid_at: null,
    items: [
      { menu_item_id: 'item-2', name: '雞肉河粉', unit_price: 160, quantity: 2, subtotal: 320 },
      { menu_item_id: 'item-5', name: '越式冰咖啡', unit_price: 60, quantity: 1, subtotal: 60 }
    ],
    total_amount: 380,
    print_status: 'printed'
  },
  {
    id: 'ord-1026',
    order_number: '1026',
    dining_session_id: 'session-table-1',
    table_id: 'table-1',
    table_number: 1,
    status: 'preparing',
    payment_status: 'paid',
    payment_method: 'credit_card',
    notes: '牛肉要熟一點',
    created_at: new Date(Date.now() - 6 * 60000).toISOString(),
    paid_at: new Date(Date.now() - 6 * 60000).toISOString(),
    items: [
      { menu_item_id: 'item-1', name: '招牌牛肉河粉', unit_price: 180, quantity: 1, subtotal: 180 },
      { menu_item_id: 'item-4', name: '炸春捲', unit_price: 70, quantity: 1, subtotal: 70 }
    ],
    total_amount: 250,
    print_status: 'printed'
  },
  {
    id: 'ord-1027',
    order_number: '1027',
    dining_session_id: 'session-table-6',
    table_id: 'table-6',
    table_number: 6,
    status: 'preparing',
    payment_status: 'unpaid',
    payment_method: 'cash',
    notes: '不要香菜',
    created_at: new Date(Date.now() - 8 * 60000).toISOString(),
    paid_at: null,
    items: [
      { menu_item_id: 'item-2', name: '雞肉河粉', unit_price: 160, quantity: 1, subtotal: 160 },
      { menu_item_id: 'item-3', name: '鮮蝦春捲', unit_price: 90, quantity: 1, subtotal: 90 },
      { menu_item_id: 'item-5', name: '越式冰咖啡', unit_price: 60, quantity: 1, subtotal: 60 }
    ],
    total_amount: 310,
    print_status: 'printed'
  },
  {
    id: 'ord-1025',
    order_number: '1025',
    dining_session_id: 'session-table-2',
    table_id: 'table-2',
    table_number: 2,
    status: 'served',
    payment_status: 'paid',
    payment_method: 'mobile_pay',
    notes: '',
    created_at: new Date(Date.now() - 12 * 60000).toISOString(),
    paid_at: new Date(Date.now() - 12 * 60000).toISOString(),
    items: [
      { menu_item_id: 'item-1', name: '招牌牛肉河粉', unit_price: 180, quantity: 1, subtotal: 180 },
      { menu_item_id: 'item-3', name: '鮮蝦春捲', unit_price: 90, quantity: 1, subtotal: 90 },
      { menu_item_id: 'item-5', name: '越式冰咖啡', unit_price: 60, quantity: 1, subtotal: 60 }
    ],
    total_amount: 330,
    print_status: 'printed'
  }
];

const INITIAL_FEEDBACK = [
  {
    id: 'fb-101',
    order_id: 'ord-1025',
    table_number: 3,
    rating: 5,
    comment: '河粉湯頭真的很濃郁，牛肉也很嫩，下次會再來！',
    created_at: '2025-05-16 12:45',
    status: 'replied'
  },
  {
    id: 'fb-102',
    order_id: 'ord-1020',
    table_number: 8,
    rating: 4,
    comment: '春捲很好吃，但等餐時間稍微長了一點。',
    created_at: '2025-05-16 12:15',
    status: 'replied'
  },
  {
    id: 'fb-103',
    order_id: 'ord-1018',
    table_number: 5,
    rating: 5,
    comment: '越式冰咖啡超讚！正宗煉乳香味！',
    created_at: '2025-05-16 11:50',
    status: 'pending'
  }
];

class PhoStore {
  constructor() {
    this.init();
  }

  init() {
    // 強制重置以使用最新小河越南河粉種子數據
    localStorage.setItem('pho_categories', JSON.stringify(INITIAL_CATEGORIES));
    localStorage.setItem('pho_menu_items', JSON.stringify(INITIAL_MENU_ITEMS));
    localStorage.setItem('pho_tables', JSON.stringify(generateInitialTables()));
    localStorage.setItem('pho_sessions', JSON.stringify(INITIAL_SESSIONS));
    localStorage.setItem('pho_orders', JSON.stringify(INITIAL_ORDERS));
    localStorage.setItem('pho_feedback', JSON.stringify(INITIAL_FEEDBACK));
    localStorage.setItem('pho_printer_status', 'connected');
    localStorage.setItem('pho_initialized', 'true');
  }

  getCategories() {
    return JSON.parse(localStorage.getItem('pho_categories') || '[]');
  }

  getMenuItems() {
    return JSON.parse(localStorage.getItem('pho_menu_items') || '[]');
  }

  toggleSoldOut(itemId) {
    const items = this.getMenuItems();
    const target = items.find(i => i.id === itemId);
    if (target) {
      target.is_sold_out = !target.is_sold_out;
      localStorage.setItem('pho_menu_items', JSON.stringify(items));
    }
    return target;
  }

  getTables() {
    return JSON.parse(localStorage.getItem('pho_tables') || '[]');
  }

  getTableByNumber(num) {
    return this.getTables().find(t => t.table_number === parseInt(num));
  }

  toggleTableLock(tableNumber) {
    const tables = this.getTables();
    const target = tables.find(t => t.table_number === parseInt(tableNumber));
    if (target) {
      target.is_locked = !target.is_locked;
      localStorage.setItem('pho_tables', JSON.stringify(tables));
    }
    return target;
  }

  openTable(tableNumber) {
    const tables = this.getTables();
    const target = tables.find(t => t.table_number === parseInt(tableNumber));
    if (target) {
      target.status = 'occupied';
      target.is_locked = false;
      const sessions = JSON.parse(localStorage.getItem('pho_sessions') || '[]');
      const newSession = {
        id: `session-table-${tableNumber}-${Date.now()}`,
        table_id: target.id,
        table_number: parseInt(tableNumber),
        status: 'active',
        opened_at: new Date().toISOString(),
        closed_at: null
      };
      sessions.push(newSession);
      target.current_session_id = newSession.id;
      localStorage.setItem('pho_sessions', JSON.stringify(sessions));
      localStorage.setItem('pho_tables', JSON.stringify(tables));
      return newSession;
    }
    return null;
  }

  closeTable(tableNumber) {
    const tables = this.getTables();
    const target = tables.find(t => t.table_number === parseInt(tableNumber));
    if (target) {
      target.status = 'idle';
      target.is_locked = false;
      const sessionId = target.current_session_id;
      target.current_session_id = null;

      if (sessionId) {
        const sessions = JSON.parse(localStorage.getItem('pho_sessions') || '[]');
        const sess = sessions.find(s => s.id === sessionId);
        if (sess) {
          sess.status = 'closed';
          sess.closed_at = new Date().toISOString();
          localStorage.setItem('pho_sessions', JSON.stringify(sessions));
        }
      }
      localStorage.setItem('pho_tables', JSON.stringify(tables));
    }
  }

  getActiveSessionForTable(tableNumber) {
    const sessions = JSON.parse(localStorage.getItem('pho_sessions') || '[]');
    return sessions.find(s => s.table_number === parseInt(tableNumber) && s.status === 'active');
  }

  getOrders() {
    return JSON.parse(localStorage.getItem('pho_orders') || '[]');
  }

  getOrdersForSession(sessionId) {
    return this.getOrders().filter(o => o.dining_session_id === sessionId);
  }

  createOrder({ table_number, items, notes, payment_method }) {
    const table = this.getTableByNumber(table_number);
    if (table && table.is_locked) {
      throw new Error(`🔒 第 ${table_number} 桌已被櫃台暫時鎖定點餐權限！如需加點請洽服務人員。`);
    }

    const activeSession = this.getActiveSessionForTable(table_number);
    if (!activeSession) {
      throw new Error(`桌號 ${table_number} 尚未由櫃台開桌，無法下單！`);
    }

    const orders = this.getOrders();
    const nextNum = 1030 + orders.length;
    const totalAmount = items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);

    const isOnline = payment_method === 'online';
    const newOrder = {
      id: `ord-${nextNum}`,
      order_number: `${nextNum}`,
      dining_session_id: activeSession.id,
      table_id: `table-${table_number}`,
      table_number: parseInt(table_number),
      status: isOnline ? 'pending_payment' : 'new',
      payment_status: isOnline ? 'pending' : 'unpaid',
      payment_method: isOnline ? 'credit_card' : 'cash',
      notes: notes || '',
      created_at: new Date().toISOString(),
      paid_at: null,
      items: items.map(i => ({
        menu_item_id: i.menu_item_id,
        name: i.name,
        unit_price: i.unit_price,
        quantity: i.quantity,
        subtotal: i.unit_price * i.quantity
      })),
      total_amount: totalAmount,
      print_status: isOnline ? 'pending' : 'printed'
    };

    orders.unshift(newOrder);
    localStorage.setItem('pho_orders', JSON.stringify(orders));
    return newOrder;
  }

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.status = newStatus;
      if (newStatus === 'completed' && order.payment_status !== 'paid') {
        order.payment_status = 'paid';
        order.paid_at = new Date().toISOString();
      }
      localStorage.setItem('pho_orders', JSON.stringify(orders));
    }
    return order;
  }

  markOrderPaid(orderId, method = 'cash') {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.payment_status = 'paid';
      order.payment_method = method;
      order.paid_at = new Date().toISOString();
      if (order.status === 'pending_payment') {
        order.status = 'new';
      }
      localStorage.setItem('pho_orders', JSON.stringify(orders));
    }
    return order;
  }

  getPrinterStatus() {
    return localStorage.getItem('pho_printer_status') || 'connected';
  }

  setPrinterStatus(status) {
    localStorage.setItem('pho_printer_status', status);
  }

  getFeedback() {
    return JSON.parse(localStorage.getItem('pho_feedback') || '[]');
  }

  addFeedback({ order_id, table_number, rating, comment }) {
    const feedbackList = this.getFeedback();
    const newFb = {
      id: `fb-${Date.now()}`,
      order_id,
      table_number: parseInt(table_number),
      rating: parseInt(rating),
      comment: comment || '',
      created_at: new Date().toLocaleString('zh-TW', { hour12: false }),
      status: 'pending'
    };
    feedbackList.unshift(newFb);
    localStorage.setItem('pho_feedback', JSON.stringify(feedbackList));
    return newFb;
  }
}

window.phoStore = new PhoStore();
