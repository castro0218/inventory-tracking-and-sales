(function (globalScope) {
  'use strict';

  const STORAGE_KEY = 'shoestock_ph_v1';
  const DEFAULT_EU_SIZES = ['38', '39', '40', '41', '42', '43', '44', '45', '46'];

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function sortEuSizes(sizes) {
    return [...sizes].sort((a, b) => parseFloat(a) - parseFloat(b));
  }

  function generateSku(brand, model, colorway) {
    const clean = (str, len) =>
      String(str || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, len) || 'XX';
    return `${clean(brand, 2)}-${clean(model, 4)}-${clean(colorway, 3)}`;
  }

  function formatPhp(amount) {
    const num = Number(amount) || 0;
    return '₱' + num.toLocaleString('en-PH', { maximumFractionDigits: 0 });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createSampleData() {
    const now = Date.now();
    const variants = [
      {
        id: 'var_crocs_bone',
        brand: 'Crocs',
        model: 'Classic Clog',
        colorway: 'Bone',
        colorHex: '#E5E0D8',
        sku: 'CR-CLAS-BON',
        category: 'Slides / Sandals',
        costPrice: 1850,
        price: 3195,
        lowThreshold: 2,
        sizes: { '38': 3, '39': 5, '40': 4, '41': 6, '42': 4, '43': 3, '44': 2, '45': 1, '46': 0 },
        updatedAt: now - 1200000
      },
      {
        id: 'var_crocs_blk',
        brand: 'Crocs',
        model: 'Classic Clog',
        colorway: 'Black',
        colorHex: '#111827',
        sku: 'CR-CLAS-BLK',
        category: 'Slides / Sandals',
        costPrice: 1850,
        price: 3195,
        lowThreshold: 2,
        sizes: { '38': 2, '39': 4, '40': 6, '41': 5, '42': 5, '43': 3, '44': 2, '45': 2, '46': 1 },
        updatedAt: now - 1800000
      },
      {
        id: 'var_crocs_vlt',
        brand: 'Crocs',
        model: 'Classic Clog',
        colorway: 'Digital Violet',
        colorHex: '#7C3AED',
        sku: 'CR-CLAS-VLT',
        category: 'Slides / Sandals',
        costPrice: 1850,
        price: 3195,
        lowThreshold: 2,
        sizes: { '38': 4, '39': 3, '40': 2, '41': 2, '42': 1, '43': 0, '44': 1, '45': 0, '46': 0 },
        updatedAt: now - 2400000
      },
      {
        id: 'var_af1_wht',
        brand: 'Nike',
        model: "Air Force 1 '07",
        colorway: 'Triple White',
        colorHex: '#F8FAFC',
        sku: 'NK-AF10-WHI',
        category: 'Lifestyle / Sneakers',
        costPrice: 3800,
        price: 5495,
        lowThreshold: 2,
        sizes: { '38': 3, '39': 4, '40': 6, '41': 5, '42': 2, '43': 4, '44': 1, '45': 0, '46': 1 },
        updatedAt: now - 3600000
      },
      {
        id: 'var_af1_blk',
        brand: 'Nike',
        model: "Air Force 1 '07",
        colorway: 'Triple Black',
        colorHex: '#111827',
        sku: 'NK-AF10-BLK',
        category: 'Lifestyle / Sneakers',
        costPrice: 3800,
        price: 5495,
        lowThreshold: 2,
        sizes: { '38': 2, '39': 3, '40': 5, '41': 4, '42': 3, '43': 2, '44': 2, '45': 1, '46': 0 },
        updatedAt: now - 5400000
      },
      {
        id: 'var_samba_wht',
        brand: 'Adidas',
        model: 'Samba OG',
        colorway: 'Cloud White / Core Black',
        colorHex: '#E5E7EB',
        sku: 'AD-SAMB-WHT',
        category: 'Lifestyle / Sneakers',
        costPrice: 4700,
        price: 6800,
        lowThreshold: 2,
        sizes: { '38': 4, '39': 5, '40': 3, '41': 1, '42': 0, '43': 2, '44': 3, '45': 1, '46': 0 },
        updatedAt: now - 7200000
      },
      {
        id: 'var_nb550_grn',
        brand: 'New Balance',
        model: '550',
        colorway: 'White / Forest Green',
        colorHex: '#15803D',
        sku: 'NB-550-GRN',
        category: 'Lifestyle / Sneakers',
        costPrice: 4400,
        price: 6295,
        lowThreshold: 2,
        sizes: { '38': 1, '39': 2, '40': 4, '41': 5, '42': 6, '43': 3, '44': 2, '45': 2, '46': 1 },
        updatedAt: now - 10800000
      }
    ];

    const history = [
      {
        id: 'hist_sample_1',
        timestamp: now - 1800000,
        type: 'OUT',
        variantId: 'var_af1_wht',
        brand: 'Nike',
        model: "Air Force 1 '07",
        colorway: 'Triple White',
        colorHex: '#F8FAFC',
        sku: 'NK-AF10-WHI',
        size: '42',
        quantity: 1,
        prevQty: 3,
        newQty: 2,
        note: 'Walk-in sale'
      },
      {
        id: 'hist_sample_2',
        timestamp: now - 5400000,
        type: 'IN',
        variantId: 'var_nb550_grn',
        brand: 'New Balance',
        model: '550',
        colorway: 'White / Forest Green',
        colorHex: '#15803D',
        sku: 'NB-550-GRN',
        size: '42',
        quantity: 4,
        prevQty: 2,
        newQty: 6,
        note: 'Supplier restock'
      }
    ];

    const sales = [
      {
        id: 'sale_sample_1',
        timestamp: now - 1800000,
        variantId: 'var_af1_wht',
        brand: 'Nike',
        model: "Air Force 1 '07",
        colorway: 'Triple White',
        colorHex: '#F8FAFC',
        sku: 'NK-AF10-WHI',
        size: '42',
        quantity: 1,
        unitPrice: 5495,
        unitCost: 3800,
        totalAmount: 5495,
        totalCost: 3800,
        profit: 1695,
        customer: 'Walk-in Customer',
        payment: 'Cash',
        note: 'Walk-in sale'
      },
      {
        id: 'sale_sample_2',
        timestamp: now - 86400000,
        variantId: 'var_samba_wht',
        brand: 'Adidas',
        model: 'Samba OG',
        colorway: 'Cloud White / Core Black',
        colorHex: '#E5E7EB',
        sku: 'AD-SAMB-WHT',
        size: '41',
        quantity: 1,
        unitPrice: 6800,
        unitCost: 4700,
        totalAmount: 6800,
        totalCost: 4700,
        profit: 2100,
        customer: 'Messenger / IG',
        payment: 'GCash',
        note: 'Yesterday order'
      },
      {
        id: 'sale_sample_3',
        timestamp: now - 3 * 86400000,
        variantId: 'var_nb550_grn',
        brand: 'New Balance',
        model: '550',
        colorway: 'White / Forest Green',
        colorHex: '#15803D',
        sku: 'NB-550-GRN',
        size: '42',
        quantity: 2,
        unitPrice: 6295,
        unitCost: 4400,
        totalAmount: 12590,
        totalCost: 8800,
        profit: 3790,
        customer: 'Shopee Order',
        payment: 'COD / Online',
        note: '3 days ago'
      }
    ];

    return { variants, history, sales };
  }

  function getVariantTotalPairs(variant) {
    return Object.values(variant.sizes || {}).reduce((sum, q) => sum + (Number(q) || 0), 0);
  }

  function getSizeStatus(qty, threshold) {
    const q = Number(qty) || 0;
    const t = Number(threshold ?? 2);
    if (q <= 0) return 'out';
    if (q <= t) return 'low';
    return 'ok';
  }

  function groupVariantsByProduct(variants) {
    const groupsMap = new Map();
    for (const v of variants || []) {
      const key = `${(v.brand || '').trim().toLowerCase()}::${(v.model || '').trim().toLowerCase()}`;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, {
          key,
          brand: v.brand,
          model: v.model,
          category: v.category || 'Sneakers',
          variants: [],
          totalPairs: 0,
          totalCost: 0,
          totalValue: 0
        });
      }
      const group = groupsMap.get(key);
      const pairs = getVariantTotalPairs(v);
      group.variants.push(v);
      group.totalPairs += pairs;
      group.totalCost += pairs * (Number(v.costPrice) || 0);
      group.totalValue += pairs * (Number(v.price) || 0);
    }
    return Array.from(groupsMap.values());
  }

  function computeSummary(variants) {
    let totalPairs = 0;
    let totalCost = 0;
    let totalValue = 0;
    let lowStockCount = 0;
    const modelKeys = new Set();

    for (const v of variants) {
      modelKeys.add(`${(v.brand || '').trim().toLowerCase()}::${(v.model || '').trim().toLowerCase()}`);
      const pairs = getVariantTotalPairs(v);
      totalPairs += pairs;
      totalCost += pairs * (Number(v.costPrice) || 0);
      totalValue += pairs * (Number(v.price) || 0);

      for (const qty of Object.values(v.sizes || {})) {
        const status = getSizeStatus(qty, v.lowThreshold);
        if (status === 'low' || status === 'out') {
          lowStockCount += 1;
        }
      }
    }

    return {
      totalPairs,
      totalModels: modelKeys.size,
      totalColorways: variants.length,
      totalCost,
      totalValue,
      lowStockCount
    };
  }

  function applyStockMovement(state, { variantId, size, action, quantity, note }) {
    const variant = state.variants.find((v) => v.id === variantId);
    if (!variant) {
      return { ok: false, error: 'Hindi nahanap ang shoe colorway.' };
    }

    const sizeKey = String(size);
    const qty = Math.floor(Number(quantity));
    if (!Number.isFinite(qty) || qty < 0) {
      return { ok: false, error: 'Hindi valid ang quantity.' };
    }

    const prevQty = Number(variant.sizes[sizeKey] ?? 0);
    let newQty = prevQty;
    let recordedQty = qty;

    if (action === 'IN') {
      if (qty <= 0) return { ok: false, error: 'Maglagay ng quantity na 1 o higit pa.' };
      newQty = prevQty + qty;
    } else if (action === 'OUT') {
      if (qty <= 0) return { ok: false, error: 'Maglagay ng quantity na 1 o higit pa.' };
      if (qty > prevQty) {
        return {
          ok: false,
          error: `Hindi sapat ang stock sa EU ${sizeKey} (kasalukuyan: ${prevQty} pairs).`
        };
      }
      newQty = prevQty - qty;
    } else if (action === 'ADJUST') {
      newQty = qty;
      recordedQty = Math.abs(newQty - prevQty);
      if (newQty === prevQty) {
        return { ok: false, error: 'Pareho pa rin ang quantity—walang binago.' };
      }
    } else {
      return { ok: false, error: 'Unknown stock action.' };
    }

    variant.sizes[sizeKey] = newQty;
    variant.updatedAt = Date.now();

    const entry = {
      id: makeId('hist'),
      timestamp: Date.now(),
      type: action,
      variantId: variant.id,
      brand: variant.brand,
      model: variant.model,
      colorway: variant.colorway,
      colorHex: variant.colorHex,
      sku: variant.sku,
      size: sizeKey,
      quantity: recordedQty,
      prevQty,
      newQty,
      note: (note || '').trim() || (action === 'IN' ? 'Stock In' : action === 'OUT' ? 'Stock Out' : 'Adjustment')
    };

    state.history.unshift(entry);
    return { ok: true, entry, variant };
  }

  function undoHistoryEntry(state, historyId) {
    const idx = state.history.findIndex((h) => h.id === historyId);
    if (idx === -1) return { ok: false, error: 'Hindi nahanap ang history record.' };

    const entry = state.history[idx];
    const variant = state.variants.find((v) => v.id === entry.variantId);
    if (!variant) {
      return { ok: false, error: 'Deleted na ang shoe colorway kaya hindi ma-undo.' };
    }

    const currentQty = Number(variant.sizes[entry.size] ?? 0);
    const delta = entry.newQty - entry.prevQty;
    const revertedQty = currentQty - delta;

    if (revertedQty < 0) {
      return {
        ok: false,
        error: `Hindi ma-undo dahil magiging negative ang stock sa EU ${entry.size}.`
      };
    }

    variant.sizes[entry.size] = revertedQty;
    variant.updatedAt = Date.now();
    state.history.splice(idx, 1);
    return { ok: true, revertedQty };
  }

  function deleteHistoryEntry(state, historyId) {
    const idx = state.history.findIndex((h) => h.id === historyId);
    if (idx === -1) return { ok: false, error: 'Hindi nahanap ang history record.' };
    state.history.splice(idx, 1);
    return { ok: true };
  }

  function resetVariantStock(state, variantId) {
    const variant = state.variants.find((v) => v.id === variantId);
    if (!variant) return { ok: false, error: 'Hindi nahanap ang shoe colorway.' };

    let resetCount = 0;
    for (const [sizeKey, oldQty] of Object.entries(variant.sizes || {})) {
      const prev = Number(oldQty) || 0;
      if (prev !== 0) {
        variant.sizes[sizeKey] = 0;
        resetCount += 1;
        state.history.unshift({
          id: makeId('hist'),
          timestamp: Date.now(),
          type: 'ADJUST',
          variantId: variant.id,
          brand: variant.brand,
          model: variant.model,
          colorway: variant.colorway,
          colorHex: variant.colorHex,
          sku: variant.sku,
          size: sizeKey,
          quantity: prev,
          prevQty: prev,
          newQty: 0,
          note: 'Reset stock to 0'
        });
      }
    }
    variant.updatedAt = Date.now();
    return { ok: true, resetCount, variant };
  }

  function duplicateVariant(state, variantId) {
    const source = state.variants.find((v) => v.id === variantId);
    if (!source) return { ok: false, error: 'Hindi nahanap ang shoe colorway.' };

    const baseColorway = String(source.colorway || '').replace(/(?:\s*\(Copy\))+$/i, '').trim();
    const copyColorway = `${baseColorway} (Copy)`;
    const baseSku = String(source.sku || generateSku(source.brand, source.model, baseColorway)).replace(/(?:-COPY)+$/i, '');
    const copySku = `${baseSku}-COPY`;
    const copySizes = { ...(source.sizes || {}) };

    const copy = {
      id: makeId('var'),
      brand: source.brand,
      model: source.model,
      colorway: copyColorway,
      colorHex: source.colorHex || '#111827',
      sku: copySku,
      category: source.category || 'Lifestyle / Sneakers',
      costPrice: Number(source.costPrice) || 0,
      price: Number(source.price) || 0,
      lowThreshold: Number(source.lowThreshold ?? 2),
      image: source.image || '',
      sizes: copySizes,
      updatedAt: Date.now()
    };

    state.variants.unshift(copy);

    for (const [sKey, qty] of Object.entries(copySizes)) {
      if (Number(qty) > 0) {
        state.history.unshift({
          id: makeId('hist'),
          timestamp: Date.now(),
          type: 'IN',
          variantId: copy.id,
          brand: copy.brand,
          model: copy.model,
          colorway: copy.colorway,
          colorHex: copy.colorHex,
          sku: copy.sku,
          size: sKey,
          quantity: Number(qty),
          prevQty: 0,
          newQty: Number(qty),
          note: `Duplicated from ${source.colorway}`
        });
      }
    }

    return { ok: true, copy };
  }

  function updateProductPrices(state, { productKey, costPrice, price }) {
    const matched = (state.variants || []).filter(
      (v) => `${(v.brand || '').trim().toLowerCase()}::${(v.model || '').trim().toLowerCase()}` === productKey
    );
    if (matched.length === 0) return { ok: false, error: 'Hindi nahanap ang product.' };

    const newCost = Math.max(0, Number(costPrice) || 0);
    const newPrice = Math.max(0, Number(price) || 0);
    const now = Date.now();
    for (const v of matched) {
      v.costPrice = newCost;
      v.price = newPrice;
      v.updatedAt = now;
    }
    return { ok: true, updatedCount: matched.length, costPrice: newCost, price: newPrice };
  }

  function filterVariants(variants, { query = '', brand = 'ALL', model = 'ALL', stockStatus = 'ALL', size = 'ALL' } = {}) {
    const q = query.trim().toLowerCase();

    return variants.filter((v) => {
      if (brand !== 'ALL' && v.brand !== brand) return false;
      if (model !== 'ALL' && v.model !== model) return false;

      if (q) {
        const hay = `${v.brand} ${v.model} ${v.colorway} ${v.sku} ${v.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const sizeEntries = Object.entries(v.sizes || {});
      if (size !== 'ALL') {
        if (Number(v.sizes?.[size] ?? 0) <= 0) return false;
      }

      if (stockStatus === 'LOW') {
        const hasLow = sizeEntries.some(([, qty]) => getSizeStatus(qty, v.lowThreshold) === 'low');
        if (!hasLow) return false;
      } else if (stockStatus === 'OUT') {
        const hasOut = sizeEntries.some(([, qty]) => Number(qty) <= 0);
        if (!hasOut) return false;
      } else if (stockStatus === 'IN_STOCK') {
        if (getVariantTotalPairs(v) <= 0) return false;
      }

      return true;
    });
  }

  function filterHistory(history, { query = '', type = 'ALL' } = {}) {
    const q = query.trim().toLowerCase();
    return history.filter((h) => {
      if (type !== 'ALL' && h.type !== type) return false;
      if (q) {
        const hay = `${h.brand} ${h.model} ${h.colorway} ${h.sku} EU ${h.size} ${h.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function escapeCsvCell(val) {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function buildInventoryCsv(variants) {
    const allSizes = sortEuSizes(
      Array.from(
        variants.reduce((set, v) => {
          Object.keys(v.sizes || {}).forEach((s) => set.add(s));
          return set;
        }, new Set(DEFAULT_EU_SIZES))
      )
    );

    const header = ['SKU', 'Brand', 'Model', 'Colorway', 'Category', 'Cost Price (PHP)', 'Selling Price (PHP)', 'Total Pairs', 'Total Cost (PHP)', ...allSizes.map((s) => `EU ${s}`)];
    const rows = variants.map((v) => {
      const pairs = getVariantTotalPairs(v);
      const cost = Number(v.costPrice) || 0;
      return [
        v.sku,
        v.brand,
        v.model,
        v.colorway,
        v.category,
        cost,
        v.price,
        pairs,
        pairs * cost,
        ...allSizes.map((s) => Number(v.sizes?.[s] ?? 0))
      ];
    });

    return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  }

  function buildHistoryCsv(history) {
    const header = ['Date', 'Type', 'SKU', 'Brand', 'Model', 'Colorway', 'EU Size', 'Qty', 'Prev Stock', 'New Stock', 'Note'];
    const rows = history.map((h) => [
      new Date(h.timestamp).toLocaleString('en-PH'),
      h.type,
      h.sku,
      h.brand,
      h.model,
      h.colorway,
      `EU ${h.size}`,
      h.quantity,
      h.prevQty,
      h.newQty,
      h.note
    ]);
    return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  }

  function recordSale(state, { variantId, size, quantity, unitPrice, discount = 0, discountSource = '', buyerName = '', customer, payment, note }) {
    if (!Array.isArray(state.sales)) state.sales = [];
    const variant = state.variants.find((v) => v.id === variantId);
    if (!variant) return { ok: false, error: 'Hindi nahanap ang shoe colorway.' };

    const qty = Math.floor(Number(quantity));
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, error: 'Maglagay ng quantity na 1 o higit pa.' };
    }

    const soldPrice = Math.max(0, Number(unitPrice) || 0);
    const unitCost = Math.max(0, Number(variant.costPrice) || 0);
    const grossAmount = qty * soldPrice;
    const discountAmt = Math.min(grossAmount, Math.max(0, Number(discount) || 0));
    const discSourceText = discountAmt > 0 ? (discountSource || '').trim() || 'Manual Discount' : '';
    const buyerLabel = (buyerName || '').trim();
    const custLabel = (customer || '').trim() || 'Walk-in Customer';
    const payLabel = (payment || '').trim() || 'Cash';
    const noteText = (note || '').trim();
    const discTag = discountAmt > 0 ? ` · -${formatPhp(discountAmt)} ${discSourceText}` : '';
    const buyerTag = buyerLabel ? `${buyerLabel} · ` : '';
    const historyNote = `Sale (${buyerTag}${custLabel} · ${payLabel}${discTag})${noteText ? ' - ' + noteText : ''}`;

    const stockRes = applyStockMovement(state, {
      variantId,
      size,
      action: 'OUT',
      quantity: qty,
      note: historyNote
    });
    if (!stockRes.ok) return stockRes;

    const totalAmount = grossAmount - discountAmt;
    const totalCost = qty * unitCost;
    const sale = {
      id: makeId('sale'),
      timestamp: Date.now(),
      variantId: variant.id,
      brand: variant.brand,
      model: variant.model,
      colorway: variant.colorway,
      colorHex: variant.colorHex,
      sku: variant.sku,
      size: String(size),
      quantity: qty,
      unitPrice: soldPrice,
      grossAmount,
      discount: discountAmt,
      discountSource: discSourceText,
      unitCost,
      totalAmount,
      totalCost,
      profit: totalAmount - totalCost,
      buyerName: buyerLabel,
      customer: custLabel,
      payment: payLabel,
      note: noteText
    };

    state.sales.unshift(sale);
    return { ok: true, sale, entry: stockRes.entry, variant };
  }

  function voidSale(state, saleId) {
    if (!Array.isArray(state.sales)) return { ok: false, error: 'Walang sales record.' };
    const idx = state.sales.findIndex((s) => s.id === saleId);
    if (idx === -1) return { ok: false, error: 'Hindi nahanap ang sale record.' };

    const sale = state.sales[idx];
    const variant = state.variants.find((v) => v.id === sale.variantId);
    if (variant) {
      applyStockMovement(state, {
        variantId: sale.variantId,
        size: sale.size,
        action: 'IN',
        quantity: sale.quantity,
        note: `Voided Sale (${sale.customer})`
      });
    }

    state.sales.splice(idx, 1);
    return { ok: true, sale };
  }

  function computeSalesSummary(sales) {
    return (sales || []).reduce(
      (acc, s) => {
        acc.totalRevenue += Number(s.totalAmount) || 0;
        acc.totalCost += Number(s.totalCost) || 0;
        acc.totalProfit += Number(s.profit) || 0;
        acc.totalPairsSold += Number(s.quantity) || 0;
        acc.count += 1;
        return acc;
      },
      { totalRevenue: 0, totalCost: 0, totalProfit: 0, totalPairsSold: 0, count: 0 }
    );
  }

  function getSalesDayBounds(nowMs = Date.now()) {
    const d = new Date(nowMs);
    const startOfToday = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const dayMs = 86400000;
    return {
      startOfToday,
      startOfYesterday: startOfToday - dayMs,
      startOfLast7Days: startOfToday - 6 * dayMs,
      startOfLast30Days: startOfToday - 29 * dayMs
    };
  }

  function isSaleInPeriod(timestamp, period, nowMs = Date.now()) {
    if (!period || period === 'ALL') return true;
    const { startOfToday, startOfYesterday, startOfLast7Days, startOfLast30Days } = getSalesDayBounds(nowMs);
    if (period === 'TODAY') return timestamp >= startOfToday;
    if (period === 'YESTERDAY') return timestamp >= startOfYesterday && timestamp < startOfToday;
    if (period === 'LAST_7_DAYS') return timestamp >= startOfLast7Days;
    if (period === 'LAST_30_DAYS') return timestamp >= startOfLast30Days;
    return true;
  }

  function computeSalesBreakdown(sales, nowMs = Date.now()) {
    const list = sales || [];
    return {
      today: computeSalesSummary(list.filter((s) => isSaleInPeriod(s.timestamp, 'TODAY', nowMs))),
      yesterday: computeSalesSummary(list.filter((s) => isSaleInPeriod(s.timestamp, 'YESTERDAY', nowMs))),
      last7Days: computeSalesSummary(list.filter((s) => isSaleInPeriod(s.timestamp, 'LAST_7_DAYS', nowMs))),
      all: computeSalesSummary(list)
    };
  }

  function filterSales(sales, { query = '', payment = 'ALL', period = 'ALL', nowMs = Date.now() } = {}) {
    const q = query.trim().toLowerCase();
    return (sales || []).filter((s) => {
      if (!isSaleInPeriod(s.timestamp, period, nowMs)) return false;
      if (payment !== 'ALL' && s.payment !== payment) return false;
      if (q) {
        const hay = `${s.brand} ${s.model} ${s.colorway} ${s.sku} EU ${s.size} ${s.buyerName || ''} ${s.customer} ${s.payment} ${s.discountSource || ''} ${s.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function buildSalesCsv(sales) {
    const header = ['Date', 'SKU', 'Brand', 'Model', 'Colorway', 'EU Size', 'Qty', 'Unit Price (PHP)', 'Discount (PHP)', 'Discount Source', 'Total Sale (PHP)', 'Total Cost (PHP)', 'Profit (PHP)', 'Buyer Name', 'Channel', 'Payment', 'Note'];
    const rows = (sales || []).map((s) => [
      new Date(s.timestamp).toLocaleString('en-PH'),
      s.sku,
      s.brand,
      s.model,
      s.colorway,
      `EU ${s.size}`,
      s.quantity,
      s.unitPrice,
      Number(s.discount) || 0,
      s.discountSource || '',
      s.totalAmount,
      s.totalCost,
      s.profit,
      s.buyerName || '',
      s.customer,
      s.payment,
      s.note
    ]);
    return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  }

  const CoreAPI = {
    DEFAULT_EU_SIZES,
    sortEuSizes,
    generateSku,
    formatPhp,
    createSampleData,
    getVariantTotalPairs,
    getSizeStatus,
    groupVariantsByProduct,
    computeSummary,
    applyStockMovement,
    undoHistoryEntry,
    deleteHistoryEntry,
    resetVariantStock,
    duplicateVariant,
    updateProductPrices,
    recordSale,
    voidSale,
    computeSalesSummary,
    computeSalesBreakdown,
    filterSales,
    filterVariants,
    filterHistory,
    buildInventoryCsv,
    buildHistoryCsv,
    buildSalesCsv
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CoreAPI;
  }

  if (typeof document === 'undefined') {
    return;
  }

  // ---------------- BROWSER APP CONTROLLER ----------------
  let state = loadState();
  let activeTab = 'inventory';
  let inventoryViewMode = 'box';
  let activeDetailProductKey = null;
  let currentStockAction = 'OUT';
  let editorSizes = [...DEFAULT_EU_SIZES];
  let currentEditorImage = '';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.variants) && Array.isArray(parsed.history)) {
          if (!Array.isArray(parsed.sales)) parsed.sales = [];
          return parsed;
        }
      }
    } catch (err) {
      console.error('Failed to load localStorage:', err);
    }
    const sample = createSampleData();
    saveState(sample);
    return sample;
  }

  function saveState(targetState = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(targetState));
    } catch (err) {
      showToast('Warning: Could not save to browser storage.');
    }
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 2800);
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    if (id === 'productDetailModal') {
      activeDetailProductKey = null;
    }
  }

  function renderAll() {
    renderSummary();
    populateFilterOptions();
    renderInventory();
    if (activeDetailProductKey && !document.getElementById('productDetailModal').classList.contains('hidden')) {
      renderProductDetailModal(activeDetailProductKey);
    }
    renderSales();
    renderHistory();
  }

  function renderSummary() {
    const summary = computeSummary(state.variants);
    document.getElementById('kpiTotalPairs').textContent = summary.totalPairs.toLocaleString('en-PH');
    document.getElementById('kpiColorways').textContent = summary.totalColorways;
    document.getElementById('kpiModels').textContent = `${summary.totalModels} shoe model${summary.totalModels === 1 ? '' : 's'}`;
    document.getElementById('kpiTotalCost').textContent = formatPhp(summary.totalCost);
    document.getElementById('kpiTotalValue').textContent = formatPhp(summary.totalValue);
    document.getElementById('kpiLowStock').textContent = summary.lowStockCount;
    document.getElementById('salesCountBadge').textContent = (state.sales || []).length;
    document.getElementById('historyCountBadge').textContent = state.history.length;
  }

  function populateFilterOptions() {
    const brandSelect = document.getElementById('brandFilter');
    const prevBrand = brandSelect.value;
    const brands = Array.from(new Set(state.variants.map((v) => v.brand).filter(Boolean))).sort();
    brandSelect.innerHTML =
      '<option value="ALL">All Brands</option>' +
      brands.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('');
    if (brands.includes(prevBrand)) brandSelect.value = prevBrand;

    const selectedBrand = brandSelect.value;
    const modelSelect = document.getElementById('modelFilter');
    const prevModel = modelSelect.value;
    const models = Array.from(
      new Set(
        state.variants
          .filter((v) => selectedBrand === 'ALL' || v.brand === selectedBrand)
          .map((v) => v.model)
          .filter(Boolean)
      )
    ).sort();
    modelSelect.innerHTML =
      '<option value="ALL">All Shoe Models</option>' +
      models.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('');
    if (models.includes(prevModel)) modelSelect.value = prevModel;

    const sizeSelect = document.getElementById('sizeFilter');
    const prevSize = sizeSelect.value;
    const allSizes = sortEuSizes(
      Array.from(
        state.variants.reduce((set, v) => {
          Object.keys(v.sizes || {}).forEach((s) => set.add(s));
          return set;
        }, new Set(DEFAULT_EU_SIZES))
      )
    );
    sizeSelect.innerHTML =
      '<option value="ALL">All EU Sizes</option>' +
      allSizes.map((s) => `<option value="${escapeHtml(s)}">Has EU ${escapeHtml(s)} in stock</option>`).join('');
    if (allSizes.includes(prevSize)) sizeSelect.value = prevSize;
  }

  function buildColorwaysHtml(group) {
    return group.variants
      .map((v) => {
        const totalPairs = getVariantTotalPairs(v);
        const sizes = sortEuSizes(Object.keys(v.sizes || {}));

        const sizeCells = sizes
          .map((size) => {
            const qty = Number(v.sizes[size] ?? 0);
            const status = getSizeStatus(qty, v.lowThreshold);
            return `
              <div class="size-cell status-${status}" data-open-stock="${escapeHtml(v.id)}" data-size="${escapeHtml(size)}" title="Click to adjust EU ${escapeHtml(size)}">
                <span class="size-eu">EU ${escapeHtml(size)}</span>
                <span class="size-qty">${qty}</span>
                <div class="size-quick-btns">
                  <button type="button" class="mini-adj-btn" data-quick-out="${escapeHtml(v.id)}" data-size="${escapeHtml(size)}" ${qty <= 0 ? 'disabled' : ''} title="Quick Stock Out (-1)">&minus;</button>
                  <button type="button" class="mini-adj-btn" data-quick-in="${escapeHtml(v.id)}" data-size="${escapeHtml(size)}" title="Quick Stock In (+1)">+</button>
                </div>
              </div>
            `;
          })
          .join('');

        const mediaHtml = v.image
          ? `<div class="shoe-thumb-wrap" data-view-image="${escapeHtml(v.id)}" title="Click to view photo">
               <img class="shoe-thumb" src="${escapeHtml(v.image)}" alt="${escapeHtml(v.brand)} ${escapeHtml(v.model)}" loading="lazy" />
             </div>`
          : `<div class="color-swatch-badge" style="background:${escapeHtml(v.colorHex || '#111827')}" title="${escapeHtml(v.colorway)}"></div>`;

        return `
          <div class="colorway-item">
            <div class="shoe-card-header">
              <div class="shoe-identity">
                ${mediaHtml}
                <div>
                  <div class="shoe-title-row">
                    <span class="colorway-label">${escapeHtml(v.colorway)}</span>
                    <span class="sku-code">${escapeHtml(v.sku)}</span>
                  </div>
                  <div class="shoe-meta-row">
                    <span>Cost/pair: ${formatPhp(v.costPrice || 0)}</span>
                    <span>Total Cost: <strong>${formatPhp(totalPairs * (Number(v.costPrice) || 0))}</strong></span>
                    <span>Low alert &le; ${Number(v.lowThreshold ?? 2)}</span>
                  </div>
                </div>
              </div>

              <div class="shoe-card-right">
                <div class="price-pairs-box">
                  <div class="price-text">${formatPhp(v.price)}</div>
                  <div class="pairs-total"><strong>${totalPairs}</strong> pair${totalPairs === 1 ? '' : 's'}</div>
                </div>
                <div class="card-actions">
                  <button type="button" class="btn btn-primary btn-xs" data-sell-variant="${escapeHtml(v.id)}">₱ Sell</button>
                  <button type="button" class="btn btn-secondary btn-xs" data-duplicate-variant="${escapeHtml(v.id)}">Duplicate</button>
                  <button type="button" class="btn btn-secondary btn-xs" data-edit-variant="${escapeHtml(v.id)}">Edit</button>
                  <button type="button" class="btn btn-secondary btn-xs" data-reset-variant="${escapeHtml(v.id)}">Reset Stock</button>
                  <button type="button" class="btn btn-danger-outline btn-xs" data-delete-variant="${escapeHtml(v.id)}">Delete</button>
                </div>
              </div>
            </div>

            <div class="size-matrix">${sizeCells}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderProductDetailModal(productKey) {
    const groups = groupVariantsByProduct(state.variants);
    const group = groups.find((g) => g.key === productKey);
    if (!group) {
      closeModal('productDetailModal');
      return;
    }

    activeDetailProductKey = productKey;
    const firstVariant = group.variants[0];
    document.getElementById('productDetailBrand').textContent = group.brand;
    document.getElementById('productDetailTitle').textContent = group.model;
    document.getElementById('productDetailColorwayCount').textContent = `${group.variants.length} colorway${group.variants.length === 1 ? '' : 's'}`;
    document.getElementById('productDetailMeta').innerHTML = `
      <span>${escapeHtml(group.category)}</span>
      <span><strong>${group.totalPairs}</strong> total pairs</span>
      <span>Total Cost: <strong>${formatPhp(group.totalCost)}</strong></span>
      <span>Total Value: <strong>${formatPhp(group.totalValue)}</strong></span>
    `;
    document.getElementById('productDetailTopActions').innerHTML = `
      <button type="button" class="btn btn-primary btn-xs" data-sell-variant="${escapeHtml(firstVariant.id)}">₱ Sell</button>
      <button type="button" class="btn btn-secondary btn-xs" data-edit-product-price="${escapeHtml(group.key)}">Edit Price</button>
      <button type="button" class="btn btn-secondary btn-xs" data-add-colorway="${escapeHtml(firstVariant.id)}">+ Add Colorway</button>
    `;
    document.getElementById('productDetailBody').innerHTML = buildColorwaysHtml(group);
    openModal('productDetailModal');
  }

  function renderInventory() {
    const listEl = document.getElementById('inventoryList');
    const emptyEl = document.getElementById('emptyInventory');

    listEl.classList.toggle('inventory-grid', inventoryViewMode === 'box');
    listEl.classList.toggle('inventory-list', inventoryViewMode !== 'box');

    const filtered = filterVariants(state.variants, {
      query: document.getElementById('searchInput').value,
      brand: document.getElementById('brandFilter').value,
      model: document.getElementById('modelFilter').value,
      stockStatus: document.getElementById('stockFilter').value,
      size: document.getElementById('sizeFilter').value
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    const productGroups = groupVariantsByProduct(filtered);

    if (inventoryViewMode === 'box') {
      listEl.innerHTML = productGroups
        .map((group) => {
          const firstVariant = group.variants[0];
          const coverVariant = group.variants.find((v) => v.image) || firstVariant;
          const hasLow = group.variants.some((v) =>
            Object.values(v.sizes || {}).some((q) => {
              const st = getSizeStatus(q, v.lowThreshold);
              return st === 'low' || st === 'out';
            })
          );

          const mediaContent = coverVariant.image
            ? `<img src="${escapeHtml(coverVariant.image)}" alt="${escapeHtml(group.brand)} ${escapeHtml(group.model)}" loading="lazy" />`
            : `<div class="product-box-placeholder">
                 <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                   <rect x="3" y="3" width="18" height="18" rx="3"/>
                   <circle cx="8.5" cy="8.5" r="1.5"/>
                   <path d="m21 15-5-5L5 21"/>
                 </svg>
                 <span>Tap to add photo</span>
               </div>`;

          return `
            <article class="product-box-card" data-open-product="${escapeHtml(group.key)}" title="Tap para i-edit o tingnan ang colorways at sizes">
              <div class="product-box-media">
                ${mediaContent}
                ${hasLow ? '<span class="product-box-low">Low Stock</span>' : ''}
                <span class="product-box-badge">${group.variants.length} colorway${group.variants.length === 1 ? '' : 's'}</span>
              </div>
              <div class="product-box-body">
                <div><span class="brand-tag">${escapeHtml(group.brand)}</span></div>
                <h3 class="product-box-title">${escapeHtml(group.model)}</h3>
                <span class="product-box-hint">${escapeHtml(group.category)}</span>
                <div class="product-box-footer">
                  <strong>${formatPhp(firstVariant.price)}</strong>
                  <span class="muted-text">${group.totalPairs} pair${group.totalPairs === 1 ? '' : 's'}</span>
                </div>
              </div>
            </article>
          `;
        })
        .join('');
      return;
    }

    listEl.innerHTML = productGroups
      .map((group) => {
        const firstVariant = group.variants[0];
        return `
          <article class="product-group-card">
            <div class="product-group-header">
              <div>
                <div class="product-group-title">
                  <span class="brand-tag">${escapeHtml(group.brand)}</span>
                  <h3>${escapeHtml(group.model)}</h3>
                  <span class="pill-count">${group.variants.length} colorway${group.variants.length === 1 ? '' : 's'}</span>
                </div>
                <div class="product-group-meta">
                  <span>${escapeHtml(group.category)}</span>
                  <span><strong>${group.totalPairs}</strong> total pairs</span>
                  <span>Total Cost: <strong>${formatPhp(group.totalCost)}</strong></span>
                  <span>Total Value: <strong>${formatPhp(group.totalValue)}</strong></span>
                </div>
              </div>
              <div class="card-actions">
                <button type="button" class="btn btn-primary btn-xs" data-sell-variant="${escapeHtml(firstVariant.id)}">₱ Sell</button>
                <button type="button" class="btn btn-secondary btn-xs" data-edit-product-price="${escapeHtml(group.key)}">Edit Price</button>
                <button type="button" class="btn btn-secondary btn-xs" data-add-colorway="${escapeHtml(firstVariant.id)}">+ Add Colorway</button>
              </div>
            </div>
            <div class="product-colorways-list">${buildColorwaysHtml(group)}</div>
          </article>
        `;
      })
      .join('');
  }

  function renderSales() {
    const salesList = state.sales || [];
    const nowMs = Date.now();
    const breakdown = computeSalesBreakdown(salesList, nowMs);

    document.getElementById('salesTodayAmount').textContent = formatPhp(breakdown.today.totalRevenue);
    document.getElementById('salesTodayMeta').textContent = `${breakdown.today.totalPairsSold} pair${breakdown.today.totalPairsSold === 1 ? '' : 's'} · Profit ${formatPhp(breakdown.today.totalProfit)}`;

    document.getElementById('salesYesterdayAmount').textContent = formatPhp(breakdown.yesterday.totalRevenue);
    document.getElementById('salesYesterdayMeta').textContent = `${breakdown.yesterday.totalPairsSold} pair${breakdown.yesterday.totalPairsSold === 1 ? '' : 's'} · Profit ${formatPhp(breakdown.yesterday.totalProfit)}`;

    document.getElementById('sales7DaysAmount').textContent = formatPhp(breakdown.last7Days.totalRevenue);
    document.getElementById('sales7DaysMeta').textContent = `${breakdown.last7Days.totalPairsSold} pair${breakdown.last7Days.totalPairsSold === 1 ? '' : 's'} · Profit ${formatPhp(breakdown.last7Days.totalProfit)}`;

    document.getElementById('salesAllAmount').textContent = formatPhp(breakdown.all.totalRevenue);
    document.getElementById('salesAllMeta').textContent = `${breakdown.all.totalPairsSold} pair${breakdown.all.totalPairsSold === 1 ? '' : 's'} · Profit ${formatPhp(breakdown.all.totalProfit)}`;

    const selectedPeriod = document.getElementById('salesPeriodFilter').value;
    document.querySelectorAll('.period-card[data-sales-period]').forEach((card) => {
      card.classList.toggle('active', card.dataset.salesPeriod === selectedPeriod);
    });

    const filtered = filterSales(salesList, {
      query: document.getElementById('salesSearchInput').value,
      payment: document.getElementById('salesPaymentFilter').value,
      period: selectedPeriod,
      nowMs
    });

    const summary = computeSalesSummary(filtered);
    document.getElementById('salesTotalRevenue').textContent = formatPhp(summary.totalRevenue);
    document.getElementById('salesOrderCount').textContent = `${summary.count} transaction${summary.count === 1 ? '' : 's'}`;
    document.getElementById('salesPairsSold').textContent = summary.totalPairsSold.toLocaleString('en-PH');
    document.getElementById('salesTotalProfit').textContent = formatPhp(summary.totalProfit);
    document.getElementById('salesTotalCostMeta').textContent = `Cost: ${formatPhp(summary.totalCost)}`;

    const tbody = document.getElementById('salesTableBody');
    const emptyEl = document.getElementById('emptySales');

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    const { startOfToday, startOfYesterday } = getSalesDayBounds(nowMs);
    tbody.innerHTML = filtered
      .map((s) => {
        const dt = new Date(s.timestamp).toLocaleString('en-PH', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const dayTag =
          s.timestamp >= startOfToday
            ? '<div class="muted-text"><strong>Today</strong></div>'
            : s.timestamp >= startOfYesterday
              ? '<div class="muted-text">Yesterday</div>'
              : '';

        const discountHtml = Number(s.discount) > 0
          ? `<div class="muted-text">-${formatPhp(s.discount)} (${escapeHtml(s.discountSource || 'Discount')})</div>`
          : '';

        return `
          <tr>
            <td>${escapeHtml(dt)}${dayTag}</td>
            <td>
              <div><strong>${escapeHtml(s.brand)} ${escapeHtml(s.model)}</strong></div>
              <div class="muted-text">
                <span class="inline-swatch" style="background:${escapeHtml(s.colorHex || '#111827')}"></span>
                ${escapeHtml(s.colorway)} &middot; ${escapeHtml(s.sku)}
              </div>
            </td>
            <td><strong>EU ${escapeHtml(s.size)}</strong></td>
            <td><strong>${s.quantity}</strong></td>
            <td><strong>${formatPhp(s.totalAmount)}</strong>${discountHtml}</td>
            <td><strong>${formatPhp(s.profit)}</strong></td>
            <td>
              <div>${s.buyerName ? `<strong>${escapeHtml(s.buyerName)}</strong> &middot; ` : ''}${escapeHtml(s.customer)}</div>
              <div class="muted-text">${escapeHtml(s.payment)}${s.note ? ' &middot; ' + escapeHtml(s.note) : ''}</div>
            </td>
            <td>
              <button type="button" class="btn btn-secondary btn-xs" data-void-sale="${escapeHtml(s.id)}">Void</button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderHistory() {
    const tbody = document.getElementById('historyTableBody');
    const emptyEl = document.getElementById('emptyHistory');
    const filtered = filterHistory(state.history, {
      query: document.getElementById('historySearchInput').value,
      type: document.getElementById('historyTypeFilter').value
    });

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    tbody.innerHTML = filtered
      .map((h) => {
        const dt = new Date(h.timestamp).toLocaleString('en-PH', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const sign = h.type === 'IN' ? '+' : h.type === 'OUT' ? '-' : '±';
        const typeLabel = h.type === 'IN' ? 'Stock In' : h.type === 'OUT' ? 'Stock Out' : 'Adjust';

        return `
          <tr>
            <td>${escapeHtml(dt)}</td>
            <td><span class="type-pill type-${escapeHtml(h.type)}">${typeLabel}</span></td>
            <td>
              <div><strong>${escapeHtml(h.brand)} ${escapeHtml(h.model)}</strong></div>
              <div class="muted-text">
                <span class="inline-swatch" style="background:${escapeHtml(h.colorHex || '#111827')}"></span>
                ${escapeHtml(h.colorway)} &middot; ${escapeHtml(h.sku)}
              </div>
            </td>
            <td><strong>EU ${escapeHtml(h.size)}</strong></td>
            <td><strong>${sign}${h.quantity}</strong></td>
            <td>${h.prevQty} &rarr; <strong>${h.newQty}</strong></td>
            <td>${escapeHtml(h.note)}</td>
            <td>
              <div class="card-actions">
                <button type="button" class="btn btn-secondary btn-xs" data-undo-history="${escapeHtml(h.id)}">Undo</button>
                <button type="button" class="btn btn-danger-outline btn-xs" data-delete-history="${escapeHtml(h.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  // ---------------- SHOE / COLORWAY MODAL ----------------
  function renderEditorSizeGrid(sizeMap) {
    const grid = document.getElementById('sizeInputsGrid');
    editorSizes = sortEuSizes(editorSizes);
    grid.innerHTML = editorSizes
      .map((s) => {
        const val = Number(sizeMap[s] ?? 0);
        return `
          <div class="size-input-box">
            <label for="sizeInput_${escapeHtml(s)}">EU ${escapeHtml(s)}</label>
            <input type="number" min="0" id="sizeInput_${escapeHtml(s)}" data-size-key="${escapeHtml(s)}" value="${val}" />
          </div>
        `;
      })
      .join('');
  }

  function setEditorImagePreview(src) {
    currentEditorImage = src || '';
    const img = document.getElementById('imagePreviewImg');
    const empty = document.getElementById('imagePreviewEmpty');
    const removeBtn = document.getElementById('btnRemoveImage');
    const urlInput = document.getElementById('inputImageUrl');

    if (currentEditorImage) {
      img.src = currentEditorImage;
      img.classList.remove('hidden');
      empty.classList.add('hidden');
      removeBtn.classList.remove('hidden');
      urlInput.value = currentEditorImage.startsWith('data:') ? '' : currentEditorImage;
    } else {
      img.removeAttribute('src');
      img.classList.add('hidden');
      empty.classList.remove('hidden');
      removeBtn.classList.add('hidden');
      urlInput.value = '';
    }
  }

  function compressImageFile(file, maxSize = 360, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function updateShoeProfitPreview() {
    const cost = Math.max(0, Number(document.getElementById('inputCostPrice').value) || 0);
    const price = Math.max(0, Number(document.getElementById('inputPrice').value) || 0);
    const profitPerPair = price - cost;
    let totalPairs = 0;
    document.querySelectorAll('#sizeInputsGrid input[data-size-key]').forEach((inp) => {
      totalPairs += Math.max(0, Math.floor(Number(inp.value) || 0));
    });
    const totalProfit = totalPairs * profitPerPair;

    document.getElementById('shoeProfitPerPair').textContent = formatPhp(profitPerPair);
    document.getElementById('shoeTotalPairsPreview').textContent = totalPairs;
    document.getElementById('shoeTotalProfit').textContent = formatPhp(totalProfit);
  }

  function openAddShoeModal(prefillVariant = null, isNewColorway = false) {
    document.getElementById('shoeForm').reset();

    if (prefillVariant && !isNewColorway) {
      document.getElementById('shoeModalTitle').textContent = 'Edit Shoe / Colorway';
      document.getElementById('editVariantId').value = prefillVariant.id;
      document.getElementById('inputBrand').value = prefillVariant.brand;
      document.getElementById('inputModel').value = prefillVariant.model;
      document.getElementById('inputColorway').value = prefillVariant.colorway;
      document.getElementById('inputSku').value = prefillVariant.sku || '';
      document.getElementById('inputCategory').value = prefillVariant.category || 'Lifestyle / Sneakers';
      document.getElementById('inputCostPrice').value = prefillVariant.costPrice ?? '';
      document.getElementById('inputPrice').value = prefillVariant.price ?? 0;
      document.getElementById('inputLowThreshold').value = prefillVariant.lowThreshold ?? 2;
      setEditorImagePreview(prefillVariant.image || '');
      editorSizes = sortEuSizes(Array.from(new Set([...DEFAULT_EU_SIZES, ...Object.keys(prefillVariant.sizes || {})])));
      renderEditorSizeGrid(prefillVariant.sizes || {});
    } else if (prefillVariant && isNewColorway) {
      document.getElementById('shoeModalTitle').textContent = `Add Colorway — ${prefillVariant.brand} ${prefillVariant.model}`;
      document.getElementById('editVariantId').value = '';
      document.getElementById('inputBrand').value = prefillVariant.brand;
      document.getElementById('inputModel').value = prefillVariant.model;
      document.getElementById('inputColorway').value = '';
      document.getElementById('inputSku').value = '';
      document.getElementById('inputCategory').value = prefillVariant.category || 'Lifestyle / Sneakers';
      document.getElementById('inputCostPrice').value = prefillVariant.costPrice ?? '';
      document.getElementById('inputPrice').value = prefillVariant.price ?? 0;
      document.getElementById('inputLowThreshold').value = prefillVariant.lowThreshold ?? 2;
      setEditorImagePreview('');
      editorSizes = [...DEFAULT_EU_SIZES];
      renderEditorSizeGrid({});
    } else {
      document.getElementById('shoeModalTitle').textContent = 'Add Shoe / Colorway';
      document.getElementById('editVariantId').value = '';
      document.getElementById('inputLowThreshold').value = 2;
      setEditorImagePreview('');
      editorSizes = [...DEFAULT_EU_SIZES];
      renderEditorSizeGrid({});
    }

    updateShoeProfitPreview();
    openModal('shoeModal');
  }

  function openPriceModal(productKey) {
    const groups = groupVariantsByProduct(state.variants);
    const group = groups.find((g) => g.key === productKey);
    if (!group) return;

    const first = group.variants[0];
    document.getElementById('editPriceProductKey').value = group.key;
    document.getElementById('editPriceProductInfo').textContent =
      `${group.brand} ${group.model} — Ia-update ang presyo ng lahat ng ${group.variants.length} colorway${group.variants.length === 1 ? '' : 's'}.`;
    document.getElementById('editProductCostInput').value = Number(first.costPrice) || 0;
    document.getElementById('editProductPriceInput').value = Number(first.price) || 0;
    updatePriceModalPreview();
    openModal('priceModal');
  }

  function updatePriceModalPreview() {
    const cost = Math.max(0, Number(document.getElementById('editProductCostInput').value) || 0);
    const price = Math.max(0, Number(document.getElementById('editProductPriceInput').value) || 0);
    document.getElementById('editPriceProfitPreview').textContent = formatPhp(price - cost);
  }

  // ---------------- RECORD SALE MODAL ----------------
  function openSaleModal(variantId = null) {
    if (state.variants.length === 0) {
      showToast('Mag-add muna ng sapatos bago mag-record ng benta.');
      openAddShoeModal();
      return;
    }

    const groups = groupVariantsByProduct(state.variants);
    const productSelect = document.getElementById('saleProductSelect');
    productSelect.innerHTML = groups
      .map((g) => `<option value="${escapeHtml(g.key)}">${escapeHtml(g.brand)} ${escapeHtml(g.model)} (${g.variants.length} colorway${g.variants.length === 1 ? '' : 's'})</option>`)
      .join('');

    document.getElementById('saleForm').reset();

    const targetVariant = variantId ? state.variants.find((v) => v.id === variantId) : state.variants[0];
    if (targetVariant) {
      const targetKey = `${(targetVariant.brand || '').trim().toLowerCase()}::${(targetVariant.model || '').trim().toLowerCase()}`;
      productSelect.value = targetKey;
    }

    refreshSaleColorways(targetVariant ? targetVariant.id : null);
    openModal('saleModal');
  }

  function refreshSaleColorways(preferredVariantId = null) {
    const productKey = document.getElementById('saleProductSelect').value;
    const groups = groupVariantsByProduct(state.variants);
    const group = groups.find((g) => g.key === productKey) || groups[0];
    if (!group) return;

    const variantSelect = document.getElementById('saleVariantSelect');
    variantSelect.innerHTML = group.variants
      .map((v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.colorway)} (${getVariantTotalPairs(v)} pairs)</option>`)
      .join('');

    if (preferredVariantId && group.variants.some((v) => v.id === preferredVariantId)) {
      variantSelect.value = preferredVariantId;
    } else {
      const firstWithStock = group.variants.find((v) => getVariantTotalPairs(v) > 0);
      if (firstWithStock) variantSelect.value = firstWithStock.id;
    }

    refreshSaleVariantFields();
  }

  function refreshSaleVariantFields() {
    const variantId = document.getElementById('saleVariantSelect').value;
    const variant = state.variants.find((v) => v.id === variantId);
    if (!variant) return;

    const sizes = sortEuSizes(Object.keys(variant.sizes || {}));
    const sizeSelect = document.getElementById('saleSizeSelect');
    sizeSelect.innerHTML = sizes
      .map((s) => `<option value="${escapeHtml(s)}">EU ${escapeHtml(s)} (${variant.sizes[s] ?? 0} left)</option>`)
      .join('');

    const firstInStock = sizes.find((s) => Number(variant.sizes[s] ?? 0) > 0);
    if (firstInStock) sizeSelect.value = firstInStock;

    document.getElementById('salePriceInput').value = variant.price ?? 0;
    document.getElementById('saleQtyInput').value = 1;
    document.getElementById('saleDiscountInput').value = 0;
    document.getElementById('saleDiscountSourceInput').value = '';
    updateSalePreview();
  }

  function updateSalePreview() {
    const variantId = document.getElementById('saleVariantSelect').value;
    const variant = state.variants.find((v) => v.id === variantId);
    const qty = Math.max(0, Math.floor(Number(document.getElementById('saleQtyInput').value) || 0));
    const unitPrice = Math.max(0, Number(document.getElementById('salePriceInput').value) || 0);
    const unitCost = variant ? Math.max(0, Number(variant.costPrice) || 0) : 0;
    const gross = qty * unitPrice;
    const discount = Math.min(gross, Math.max(0, Number(document.getElementById('saleDiscountInput').value) || 0));

    const total = gross - discount;
    const profit = total - qty * unitCost;
    document.getElementById('salePreviewTotal').textContent = formatPhp(total);
    document.getElementById('salePreviewDiscount').textContent = discount > 0 ? `(less ${formatPhp(discount)})` : '';
    document.getElementById('salePreviewProfit').textContent = formatPhp(profit);
  }

  // ---------------- STOCK IN / OUT MODAL ----------------
  function openStockModal(variantId = null, size = null, defaultAction = 'OUT') {
    if (state.variants.length === 0) {
      showToast('Mag-add muna ng shoe colorway bago mag-record ng stock.');
      openAddShoeModal();
      return;
    }

    const variantSelect = document.getElementById('stockVariantSelect');
    variantSelect.innerHTML = state.variants
      .map((v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.brand)} ${escapeHtml(v.model)} — ${escapeHtml(v.colorway)}</option>`)
      .join('');

    if (variantId && state.variants.some((v) => v.id === variantId)) {
      variantSelect.value = variantId;
    }

    setStockAction(defaultAction);
    refreshStockSizeDropdown(size);
    document.getElementById('stockQtyInput').value = 1;
    document.getElementById('stockNoteInput').value = '';
    updateStockPreview();
    openModal('stockModal');
  }

  function refreshStockSizeDropdown(preferredSize = null) {
    const variantId = document.getElementById('stockVariantSelect').value;
    const variant = state.variants.find((v) => v.id === variantId);
    const sizeSelect = document.getElementById('stockSizeSelect');
    if (!variant) return;

    const sizes = sortEuSizes(Object.keys(variant.sizes || {}));
    sizeSelect.innerHTML = sizes
      .map((s) => `<option value="${escapeHtml(s)}">EU ${escapeHtml(s)} (${variant.sizes[s] ?? 0} pairs)</option>`)
      .join('');

    if (preferredSize && sizes.includes(String(preferredSize))) {
      sizeSelect.value = String(preferredSize);
    }
    updateStockCurrentDisplay();
  }

  function updateStockCurrentDisplay() {
    const variantId = document.getElementById('stockVariantSelect').value;
    const size = document.getElementById('stockSizeSelect').value;
    const variant = state.variants.find((v) => v.id === variantId);
    const qty = variant ? Number(variant.sizes[size] ?? 0) : 0;
    document.getElementById('stockCurrentDisplay').textContent = `${qty} pair${qty === 1 ? '' : 's'}`;
    updateStockPreview();
  }

  function setStockAction(action) {
    currentStockAction = action;
    document.querySelectorAll('#stockActionSegment .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.action === action);
    });
    const label = document.getElementById('stockQtyLabel');
    label.textContent = action === 'ADJUST' ? 'New Exact Stock (Pairs) *' : 'Quantity (Pairs) *';
    updateStockPreview();
  }

  function updateStockPreview() {
    const variantId = document.getElementById('stockVariantSelect').value;
    const size = document.getElementById('stockSizeSelect').value;
    const variant = state.variants.find((v) => v.id === variantId);
    const current = variant ? Number(variant.sizes[size] ?? 0) : 0;
    const qty = Math.floor(Number(document.getElementById('stockQtyInput').value) || 0);

    let next = current;
    if (currentStockAction === 'IN') next = current + qty;
    else if (currentStockAction === 'OUT') next = current - qty;
    else next = qty;

    const preview = document.getElementById('stockPreviewText');
    if (next < 0) {
      preview.textContent = `Hindi sapat ang stock (magiging ${next}).`;
      preview.style.color = '#000000';
    } else {
      preview.textContent = `Magiging: ${current} → ${next} pairs sa EU ${size}`;
      preview.style.color = '#525252';
    }
  }

  // ---------------- EVENT WIRING ----------------
  function initEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => {
          const active = b.dataset.tab === activeTab;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.getElementById('view-inventory').classList.toggle('hidden', activeTab !== 'inventory');
        document.getElementById('view-sales').classList.toggle('hidden', activeTab !== 'sales');
        document.getElementById('view-history').classList.toggle('hidden', activeTab !== 'history');
      });
    });

    // Filters
    ['searchInput', 'modelFilter', 'stockFilter', 'sizeFilter'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderInventory);
      document.getElementById(id).addEventListener('change', renderInventory);
    });
    document.getElementById('brandFilter').addEventListener('change', () => {
      populateFilterOptions();
      renderInventory();
    });
    document.getElementById('btnClearInventoryFilters').addEventListener('click', () => {
      document.getElementById('searchInput').value = '';
      document.getElementById('brandFilter').value = 'ALL';
      populateFilterOptions();
      document.getElementById('modelFilter').value = 'ALL';
      document.getElementById('stockFilter').value = 'ALL';
      document.getElementById('sizeFilter').value = 'ALL';
      renderInventory();
    });

    document.getElementById('btnToggleViewMode').addEventListener('click', () => {
      inventoryViewMode = inventoryViewMode === 'box' ? 'list' : 'box';
      document.getElementById('btnToggleViewMode').textContent = inventoryViewMode === 'box' ? 'View: Box' : 'View: List';
      renderInventory();
    });

    ['salesSearchInput', 'salesPaymentFilter', 'salesPeriodFilter'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderSales);
      document.getElementById(id).addEventListener('change', renderSales);
    });

    document.querySelectorAll('.period-card[data-sales-period]').forEach((card) => {
      card.addEventListener('click', () => {
        document.getElementById('salesPeriodFilter').value = card.dataset.salesPeriod;
        renderSales();
      });
    });

    ['historySearchInput', 'historyTypeFilter'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderHistory);
      document.getElementById(id).addEventListener('change', renderHistory);
    });

    // KPI Low Stock click shortcut
    document.getElementById('kpiLowStockCard').addEventListener('click', () => {
      document.querySelector('.tab-btn[data-tab="inventory"]').click();
      const stockFilter = document.getElementById('stockFilter');
      stockFilter.value = stockFilter.value === 'LOW' ? 'ALL' : 'LOW';
      renderInventory();
    });

    // Open Add / Sale / Stock Modals
    document.getElementById('btnAddShoe').addEventListener('click', () => openAddShoeModal());
    document.getElementById('btnEmptyAdd').addEventListener('click', () => openAddShoeModal());
    document.getElementById('btnRecordSale').addEventListener('click', () => openSaleModal());
    document.getElementById('btnQuickAdjust').addEventListener('click', () => openStockModal());

    // Close Modals
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        // Only close the photo lightbox on backdrop click; keep form modals open so accidental clicks don't wipe inputs.
        if (e.target === backdrop && backdrop.id === 'imageModal') {
          backdrop.classList.add('hidden');
        }
      });
    });

    // Custom EU Size in Editor
    document.getElementById('btnAddCustomSize').addEventListener('click', () => {
      const input = window.prompt('Enter EU size (hal. 36, 37, 42.5, 47):');
      if (!input) return;
      const cleaned = input.trim();
      if (!/^\d{2}(\.5)?$/.test(cleaned)) {
        showToast('Invalid EU size. Gumamit ng number tulad ng 37 o 42.5.');
        return;
      }
      const currentMap = collectEditorSizes();
      if (!editorSizes.includes(cleaned)) {
        editorSizes.push(cleaned);
        currentMap[cleaned] = 0;
        renderEditorSizeGrid(currentMap);
      }
    });

    document.getElementById('btnFillOneEach').addEventListener('click', () => {
      document.querySelectorAll('#sizeInputsGrid input[data-size-key]').forEach((inp) => {
        inp.value = 1;
      });
      updateShoeProfitPreview();
    });

    document.getElementById('btnResetAllSizes').addEventListener('click', () => {
      document.querySelectorAll('#sizeInputsGrid input[data-size-key]').forEach((inp) => {
        inp.value = 0;
      });
      updateShoeProfitPreview();
    });

    document.getElementById('inputCostPrice').addEventListener('input', updateShoeProfitPreview);
    document.getElementById('inputPrice').addEventListener('input', updateShoeProfitPreview);
    document.getElementById('sizeInputsGrid').addEventListener('input', updateShoeProfitPreview);

    function collectEditorSizes() {
      const map = {};
      document.querySelectorAll('#sizeInputsGrid input[data-size-key]').forEach((inp) => {
        const val = Math.max(0, Math.floor(Number(inp.value) || 0));
        map[inp.dataset.sizeKey] = val;
      });
      return map;
    }

    // Image Upload / URL / Remove
    document.getElementById('inputImageFile').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const compressed = await compressImageFile(file);
        setEditorImagePreview(compressed);
      } catch (err) {
        showToast('Hindi mabasa ang image file.');
      }
      e.target.value = '';
    });

    document.getElementById('inputImageUrl').addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        currentEditorImage = val;
        const img = document.getElementById('imagePreviewImg');
        img.src = val;
        img.classList.remove('hidden');
        document.getElementById('imagePreviewEmpty').classList.add('hidden');
        document.getElementById('btnRemoveImage').classList.remove('hidden');
      } else if (!currentEditorImage.startsWith('data:')) {
        setEditorImagePreview('');
      }
    });

    document.getElementById('btnRemoveImage').addEventListener('click', () => {
      setEditorImagePreview('');
    });

    // Save Shoe Form
    document.getElementById('shoeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('editVariantId').value;
      const brand = document.getElementById('inputBrand').value.trim();
      const model = document.getElementById('inputModel').value.trim();
      const colorway = document.getElementById('inputColorway').value.trim();
      const colorHex = '#111827';
      const sku = document.getElementById('inputSku').value.trim() || generateSku(brand, model, colorway);
      const category = document.getElementById('inputCategory').value;
      const costPrice = Math.max(0, Number(document.getElementById('inputCostPrice').value) || 0);
      const price = Math.max(0, Number(document.getElementById('inputPrice').value) || 0);
      const lowThreshold = Math.max(0, Math.floor(Number(document.getElementById('inputLowThreshold').value) || 0));
      const sizes = collectEditorSizes();

      if (editId) {
        const existing = state.variants.find((v) => v.id === editId);
        if (existing) {
          const oldSizes = { ...existing.sizes };
          existing.brand = brand;
          existing.model = model;
          existing.colorway = colorway;
          existing.colorHex = colorHex;
          existing.sku = sku;
          existing.category = category;
          existing.costPrice = costPrice;
          existing.price = price;
          existing.lowThreshold = lowThreshold;
          existing.image = currentEditorImage;
          existing.sizes = sizes;
          existing.updatedAt = Date.now();

          // Record size edits in history if quantities changed
          for (const [sKey, newVal] of Object.entries(sizes)) {
            const oldVal = Number(oldSizes[sKey] ?? 0);
            if (newVal !== oldVal) {
              state.history.unshift({
                id: makeId('hist'),
                timestamp: Date.now(),
                type: 'ADJUST',
                variantId: existing.id,
                brand,
                model,
                colorway,
                colorHex,
                sku,
                size: sKey,
                quantity: Math.abs(newVal - oldVal),
                prevQty: oldVal,
                newQty: newVal,
                note: 'Edited via Shoe Form'
              });
            }
          }
          showToast(`Updated ${brand} ${model} (${colorway})`);
        }
      } else {
        const newVariant = {
          id: makeId('var'),
          brand,
          model,
          colorway,
          colorHex,
          sku,
          category,
          costPrice,
          price,
          lowThreshold,
          image: currentEditorImage,
          sizes,
          updatedAt: Date.now()
        };
        state.variants.unshift(newVariant);

        // Log initial positive stock
        for (const [sKey, qty] of Object.entries(sizes)) {
          if (qty > 0) {
            state.history.unshift({
              id: makeId('hist'),
              timestamp: Date.now(),
              type: 'IN',
              variantId: newVariant.id,
              brand,
              model,
              colorway,
              colorHex,
              sku,
              size: sKey,
              quantity: qty,
              prevQty: 0,
              newQty: qty,
              note: 'Initial stock'
            });
          }
        }
        showToast(`Added ${brand} ${model} (${colorway})`);
      }

      saveState();
      closeModal('shoeModal');
      renderAll();
    });

    // Inventory List & Product Detail Delegation (Quick +/- , Open Size Modal, Add Colorway, Edit, Delete)
    function handleInventoryActionClick(e) {
      const openProductCard = e.target.closest('[data-open-product]');
      if (openProductCard) {
        renderProductDetailModal(openProductCard.dataset.openProduct);
        return;
      }

      const quickOutBtn = e.target.closest('[data-quick-out]');
      if (quickOutBtn) {
        e.stopPropagation();
        const res = applyStockMovement(state, {
          variantId: quickOutBtn.dataset.quickOut,
          size: quickOutBtn.dataset.size,
          action: 'OUT',
          quantity: 1,
          note: 'Quick Stock Out'
        });
        if (!res.ok) return showToast(res.error);
        saveState();
        renderAll();
        showToast(`-1 EU ${res.entry.size} (${res.variant.model} - ${res.variant.colorway})`);
        return;
      }

      const quickInBtn = e.target.closest('[data-quick-in]');
      if (quickInBtn) {
        e.stopPropagation();
        const res = applyStockMovement(state, {
          variantId: quickInBtn.dataset.quickIn,
          size: quickInBtn.dataset.size,
          action: 'IN',
          quantity: 1,
          note: 'Quick Stock In'
        });
        if (!res.ok) return showToast(res.error);
        saveState();
        renderAll();
        showToast(`+1 EU ${res.entry.size} (${res.variant.model} - ${res.variant.colorway})`);
        return;
      }

      const sizeCell = e.target.closest('[data-open-stock]');
      if (sizeCell) {
        openStockModal(sizeCell.dataset.openStock, sizeCell.dataset.size, 'OUT');
        return;
      }

      const viewImgBtn = e.target.closest('[data-view-image]');
      if (viewImgBtn) {
        const v = state.variants.find((x) => x.id === viewImgBtn.dataset.viewImage);
        if (v && v.image) {
          document.getElementById('imageModalTitle').textContent = `${v.brand} ${v.model} — ${v.colorway}`;
          document.getElementById('lightboxImg').src = v.image;
          openModal('imageModal');
        }
        return;
      }

      const sellBtn = e.target.closest('[data-sell-variant]');
      if (sellBtn) {
        openSaleModal(sellBtn.dataset.sellVariant);
        return;
      }

      const editPriceBtn = e.target.closest('[data-edit-product-price]');
      if (editPriceBtn) {
        openPriceModal(editPriceBtn.dataset.editProductPrice);
        return;
      }

      const addColorwayBtn = e.target.closest('[data-add-colorway]');
      if (addColorwayBtn) {
        const v = state.variants.find((x) => x.id === addColorwayBtn.dataset.addColorway);
        if (v) openAddShoeModal(v, true);
        return;
      }

      const dupBtn = e.target.closest('[data-duplicate-variant]');
      if (dupBtn) {
        const res = duplicateVariant(state, dupBtn.dataset.duplicateVariant);
        if (res.ok) {
          saveState();
          renderAll();
          showToast(`Duplicated ${res.copy.brand} ${res.copy.model} (${res.copy.colorway})`);
        }
        return;
      }

      const editBtn = e.target.closest('[data-edit-variant]');
      if (editBtn) {
        const v = state.variants.find((x) => x.id === editBtn.dataset.editVariant);
        if (v) openAddShoeModal(v, false);
        return;
      }

      const resetBtn = e.target.closest('[data-reset-variant]');
      if (resetBtn) {
        const v = state.variants.find((x) => x.id === resetBtn.dataset.resetVariant);
        if (!v) return;
        if (window.confirm(`I-reset sa 0 lahat ng EU sizes ng ${v.brand} ${v.model} (${v.colorway})?`)) {
          const res = resetVariantStock(state, v.id);
          if (res.ok) {
            saveState();
            renderAll();
            showToast(`Na-reset sa 0 ang stock ng ${v.model} (${v.colorway}).`);
          }
        }
        return;
      }

      const delBtn = e.target.closest('[data-delete-variant]');
      if (delBtn) {
        const v = state.variants.find((x) => x.id === delBtn.dataset.deleteVariant);
        if (!v) return;
        if (window.confirm(`I-delete ang ${v.brand} ${v.model} (${v.colorway})?`)) {
          state.variants = state.variants.filter((x) => x.id !== v.id);
          saveState();
          renderAll();
          showToast('Deleted shoe colorway.');
        }
      }
    }

    document.getElementById('inventoryList').addEventListener('click', handleInventoryActionClick);
    document.getElementById('productDetailModal').addEventListener('click', handleInventoryActionClick);

    // Edit Product Price Modal Controls
    document.getElementById('editProductCostInput').addEventListener('input', updatePriceModalPreview);
    document.getElementById('editProductPriceInput').addEventListener('input', updatePriceModalPreview);
    document.getElementById('priceForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = updateProductPrices(state, {
        productKey: document.getElementById('editPriceProductKey').value,
        costPrice: document.getElementById('editProductCostInput').value,
        price: document.getElementById('editProductPriceInput').value
      });
      if (!res.ok) return showToast(res.error);
      saveState();
      closeModal('priceModal');
      renderAll();
      showToast(`Updated price para sa ${res.updatedCount} colorway(s)!`);
    });

    // Sale Modal Controls
    document.getElementById('saleProductSelect').addEventListener('change', () => refreshSaleColorways());
    document.getElementById('saleVariantSelect').addEventListener('change', refreshSaleVariantFields);
    document.getElementById('saleQtyInput').addEventListener('input', updateSalePreview);
    document.getElementById('salePriceInput').addEventListener('input', updateSalePreview);
    document.getElementById('saleDiscountInput').addEventListener('input', updateSalePreview);

    document.getElementById('saleForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = recordSale(state, {
        variantId: document.getElementById('saleVariantSelect').value,
        size: document.getElementById('saleSizeSelect').value,
        quantity: document.getElementById('saleQtyInput').value,
        unitPrice: document.getElementById('salePriceInput').value,
        discount: document.getElementById('saleDiscountInput').value,
        discountSource: document.getElementById('saleDiscountSourceInput').value,
        buyerName: document.getElementById('saleBuyerNameInput').value,
        customer: document.getElementById('saleCustomerInput').value,
        payment: document.getElementById('salePaymentSelect').value,
        note: document.getElementById('saleNoteInput').value
      });

      if (!res.ok) {
        showToast(res.error);
        return;
      }

      saveState();
      closeModal('saleModal');
      renderAll();
      showToast(`Sold ${res.sale.quantity}x EU ${res.sale.size} (${formatPhp(res.sale.totalAmount)})`);
    });

    // Sales Table Void
    document.getElementById('salesTableBody').addEventListener('click', (e) => {
      const voidBtn = e.target.closest('[data-void-sale]');
      if (!voidBtn) return;
      if (!window.confirm('I-void ang sale na ito at ibalik ang stock sa inventory?')) return;
      const res = voidSale(state, voidBtn.dataset.voidSale);
      if (!res.ok) return showToast(res.error);
      saveState();
      renderAll();
      showToast('Na-void ang sale at naibalik ang stock.');
    });

    document.getElementById('btnExportSalesCsv').addEventListener('click', () => {
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(`shoe-sales-${dateStr}.csv`, buildSalesCsv(state.sales), 'text/csv;charset=utf-8;');
      showToast('Exported Sales CSV.');
    });

    // Stock Modal Controls
    document.getElementById('stockVariantSelect').addEventListener('change', () => refreshStockSizeDropdown());
    document.getElementById('stockSizeSelect').addEventListener('change', updateStockCurrentDisplay);
    document.getElementById('stockQtyInput').addEventListener('input', updateStockPreview);

    document.querySelectorAll('#stockActionSegment .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setStockAction(btn.dataset.action));
    });

    document.getElementById('btnQtyMinus').addEventListener('click', () => {
      const inp = document.getElementById('stockQtyInput');
      inp.value = Math.max(0, (Number(inp.value) || 0) - 1);
      updateStockPreview();
    });

    document.getElementById('btnQtyPlus').addEventListener('click', () => {
      const inp = document.getElementById('stockQtyInput');
      inp.value = (Number(inp.value) || 0) + 1;
      updateStockPreview();
    });

    document.getElementById('stockForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = applyStockMovement(state, {
        variantId: document.getElementById('stockVariantSelect').value,
        size: document.getElementById('stockSizeSelect').value,
        action: currentStockAction,
        quantity: document.getElementById('stockQtyInput').value,
        note: document.getElementById('stockNoteInput').value
      });

      if (!res.ok) {
        showToast(res.error);
        return;
      }

      saveState();
      closeModal('stockModal');
      renderAll();
      showToast(`Updated EU ${res.entry.size}: ${res.entry.prevQty} → ${res.entry.newQty} pairs`);
    });

    // History Undo & Delete
    document.getElementById('historyTableBody').addEventListener('click', (e) => {
      const undoBtn = e.target.closest('[data-undo-history]');
      if (undoBtn) {
        const res = undoHistoryEntry(state, undoBtn.dataset.undoHistory);
        if (!res.ok) return showToast(res.error);
        saveState();
        renderAll();
        showToast('Na-undo ang stock movement.');
        return;
      }

      const delBtn = e.target.closest('[data-delete-history]');
      if (delBtn) {
        const res = deleteHistoryEntry(state, delBtn.dataset.deleteHistory);
        if (!res.ok) return showToast(res.error);
        saveState();
        renderAll();
        showToast('Deleted history record.');
      }
    });

    document.getElementById('btnClearHistory').addEventListener('click', () => {
      if (state.history.length === 0) return showToast('Wala pang history na buburahin.');
      if (!window.confirm('Burahin lahat ng Stock History logs? (Hindi nito babaguhin ang current inventory stock.)')) return;
      state.history = [];
      saveState();
      renderAll();
      showToast('Cleared all stock history.');
    });

    // Exports, Backup, Restore, Reset
    document.getElementById('btnExportInventoryCsv').addEventListener('click', () => {
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(`shoe-inventory-${dateStr}.csv`, buildInventoryCsv(state.variants), 'text/csv;charset=utf-8;');
      showToast('Exported Inventory CSV.');
    });

    document.getElementById('btnExportHistoryCsv').addEventListener('click', () => {
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(`shoe-stock-history-${dateStr}.csv`, buildHistoryCsv(state.history), 'text/csv;charset=utf-8;');
      showToast('Exported Stock History CSV.');
    });

    document.getElementById('btnBackupJson').addEventListener('click', () => {
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(`shoestock-backup-${dateStr}.json`, JSON.stringify(state, null, 2), 'application/json');
      showToast('Downloaded JSON backup.');
    });

    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed.variants) || !Array.isArray(parsed.history)) {
            throw new Error('Invalid backup format');
          }
          if (!Array.isArray(parsed.sales)) parsed.sales = [];
          state = parsed;
          saveState();
          renderAll();
          showToast('Na-restore ang backup data!');
        } catch (err) {
          showToast('Invalid JSON backup file.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnLoadSampleEmpty').addEventListener('click', () => {
      state = createSampleData();
      saveState();
      renderAll();
      showToast('Loaded sample shoe inventory.');
    });

    document.getElementById('btnResetDemo').addEventListener('click', () => {
      const choice = window.confirm('I-load ang sample shoe data? Papalitan nito ang kasalukuyang listahan.');
      if (!choice) return;
      state = createSampleData();
      saveState();
      renderAll();
      showToast('Loaded sample shoe data.');
    });

    document.getElementById('btnClearAll').addEventListener('click', () => {
      const choice = window.confirm('Sigurado ka bang buburahin lahat ng sapatos at stock history? Mag-Backup JSON muna kung kailangan.');
      if (!choice) return;
      state = { variants: [], history: [], sales: [] };
      saveState();
      renderAll();
      showToast('Cleared all inventory and history.');
    });
  }

  initEvents();
  renderAll();
})(typeof window !== 'undefined' ? window : globalThis);
