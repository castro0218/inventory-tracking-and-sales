const assert = require('assert');
const fs = require('fs');
const path = require('path');
const app = require('./app.js');

// 1. Sample data & EU size sorting
const state = app.createSampleData();
assert.strictEqual(state.variants.length, 7, 'Should create 7 sample shoe colorways (3 Crocs Classic + 4 sneakers)');
assert.deepStrictEqual(
  app.sortEuSizes(['42', '38', '42.5', '40', '39']),
  ['38', '39', '40', '42', '42.5'],
  'EU sizes should sort numerically including half sizes'
);

// 2. Summary calculation
const summary = app.computeSummary(state.variants);
assert.strictEqual(summary.totalColorways, 7);
assert.strictEqual(summary.totalModels, 4, 'Crocs Classic (3), AF1 (2), Samba (1), NB550 (1) => 4 models');
const grouped = app.groupVariantsByProduct(state.variants);
assert.strictEqual(grouped.length, 4, 'Should group into 4 products');
assert.strictEqual(grouped[0].variants.length, 3, 'Crocs Classic Clog should group 3 colorways');
assert.ok(summary.totalPairs > 0, 'Total pairs should be positive');
assert.ok(summary.totalCost > 0, 'Total cost in PHP should be positive');
assert.ok(summary.totalValue > 0, 'Total value in PHP should be positive');

// 3. Stock Out (valid)
const af1Wht = state.variants.find((v) => v.id === 'var_af1_wht');
const prev42 = af1Wht.sizes['42'];
const outRes = app.applyStockMovement(state, {
  variantId: 'var_af1_wht',
  size: '42',
  action: 'OUT',
  quantity: 1,
  note: 'Walk-in customer'
});
assert.strictEqual(outRes.ok, true);
assert.strictEqual(af1Wht.sizes['42'], prev42 - 1);
assert.strictEqual(state.history[0].type, 'OUT');
assert.strictEqual(state.history[0].note, 'Walk-in customer');

// 4. Stock Out (prevent negative stock)
const failOut = app.applyStockMovement(state, {
  variantId: 'var_af1_wht',
  size: '45',
  action: 'OUT',
  quantity: 1,
  note: 'Should fail'
});
assert.strictEqual(failOut.ok, false, 'Cannot stock out when size EU 45 has 0 pairs');

// 5. Stock In
const inRes = app.applyStockMovement(state, {
  variantId: 'var_af1_wht',
  size: '45',
  action: 'IN',
  quantity: 3,
  note: 'Restock EU 45'
});
assert.strictEqual(inRes.ok, true);
assert.strictEqual(af1Wht.sizes['45'], 3);

// 6. Undo & Delete history entry
const undoRes = app.undoHistoryEntry(state, inRes.entry.id);
assert.strictEqual(undoRes.ok, true);
assert.strictEqual(af1Wht.sizes['45'], 0, 'Undo should revert EU 45 back to 0');

const histLenBeforeDel = state.history.length;
const delHistRes = app.deleteHistoryEntry(state, state.history[0].id);
assert.strictEqual(delHistRes.ok, true);
assert.strictEqual(state.history.length, histLenBeforeDel - 1);

// 7. Exact Adjustment
const adjRes = app.applyStockMovement(state, {
  variantId: 'var_samba_wht',
  size: '42',
  action: 'ADJUST',
  quantity: 5,
  note: 'Physical count'
});
assert.strictEqual(adjRes.ok, true);
assert.strictEqual(state.variants.find((v) => v.id === 'var_samba_wht').sizes['42'], 5);
assert.strictEqual(adjRes.entry.quantity, 5);

// 8. Filters
const onlyTripleBlack = app.filterVariants(state.variants, { query: 'Triple Black' });
assert.strictEqual(onlyTripleBlack.length, 1);
assert.strictEqual(onlyTripleBlack[0].id, 'var_af1_blk');

const onlyClassicClog = app.filterVariants(state.variants, { model: 'Classic Clog' });
assert.strictEqual(onlyClassicClog.length, 3);

const onlyEu45InStock = app.filterVariants(state.variants, { size: '45' });
assert.ok(onlyEu45InStock.every((v) => v.sizes['45'] > 0));

const outHistory = app.filterHistory(state.history, { type: 'OUT' });
assert.ok(outHistory.every((h) => h.type === 'OUT'));

// 9. CSV export check
const invCsv = app.buildInventoryCsv(state.variants);
assert.ok(invCsv.includes('SKU,Brand,Model,Colorway'), 'Inventory CSV should include headers');
assert.ok(invCsv.includes('EU 38'), 'Inventory CSV should include EU 38 column');

const histCsv = app.buildHistoryCsv(state.history);
assert.ok(histCsv.includes('Date,Type,SKU,Brand,Model,Colorway,EU Size'), 'History CSV should include headers');

// 9b. Sales recording, profit calculation & voiding
const beforeSale40 = af1Wht.sizes['40'];
const saleRes = app.recordSale(state, {
  variantId: 'var_af1_wht',
  size: '40',
  quantity: 2,
  unitPrice: 5495,
  discount: 590,
  discountSource: 'Suki / Repeat Buyer',
  buyerName: 'Juan Dela Cruz',
  customer: 'Messenger / IG',
  payment: 'GCash',
  note: 'Discounted pair'
});
assert.strictEqual(saleRes.ok, true);
assert.strictEqual(saleRes.sale.buyerName, 'Juan Dela Cruz');
assert.strictEqual(af1Wht.sizes['40'], beforeSale40 - 2);
assert.strictEqual(saleRes.sale.discount, 590);
assert.strictEqual(saleRes.sale.discountSource, 'Suki / Repeat Buyer');
assert.strictEqual(saleRes.sale.totalAmount, 10400);
assert.strictEqual(saleRes.sale.totalCost, 7600);
assert.strictEqual(saleRes.sale.profit, 2800);

const salesSummary = app.computeSalesSummary(state.sales);
assert.ok(salesSummary.totalRevenue >= 10400);
assert.ok(salesSummary.totalProfit >= 2800);

const voidRes = app.voidSale(state, saleRes.sale.id);
assert.strictEqual(voidRes.ok, true);
assert.strictEqual(af1Wht.sizes['40'], beforeSale40, 'Voiding sale should restore stock');

const salesCsv = app.buildSalesCsv(state.sales);
assert.ok(salesCsv.includes('Total Sale (PHP),Total Cost (PHP),Profit (PHP)'), 'Sales CSV should include profit headers');

// 9c. Sales period breakdown (Today, Yesterday, Last 7 Days)
const fixedNow = new Date(2026, 11, 18, 15, 0, 0).getTime();
const dayMs = 86400000;
const periodSales = [
  { timestamp: fixedNow - 1000, totalAmount: 5000, totalCost: 3000, profit: 2000, quantity: 1, payment: 'Cash' },
  { timestamp: fixedNow - dayMs, totalAmount: 6000, totalCost: 4000, profit: 2000, quantity: 1, payment: 'GCash' },
  { timestamp: fixedNow - 4 * dayMs, totalAmount: 7000, totalCost: 4500, profit: 2500, quantity: 2, payment: 'Cash' },
  { timestamp: fixedNow - 15 * dayMs, totalAmount: 8000, totalCost: 5000, profit: 3000, quantity: 1, payment: 'Cash' }
];
const bd = app.computeSalesBreakdown(periodSales, fixedNow);
assert.strictEqual(bd.today.totalRevenue, 5000);
assert.strictEqual(bd.yesterday.totalRevenue, 6000);
assert.strictEqual(bd.last7Days.totalRevenue, 18000);
assert.strictEqual(bd.all.totalRevenue, 26000);
assert.strictEqual(app.filterSales(periodSales, { period: 'YESTERDAY', nowMs: fixedNow }).length, 1);
assert.strictEqual(app.filterSales(periodSales, { period: 'LAST_7_DAYS', nowMs: fixedNow }).length, 3);

// 9d. Reset variant stock to 0
const resetRes = app.resetVariantStock(state, 'var_af1_blk');
assert.strictEqual(resetRes.ok, true);
assert.strictEqual(app.getVariantTotalPairs(state.variants.find((v) => v.id === 'var_af1_blk')), 0, 'All EU sizes should be 0 after reset');

// 9e. Duplicate product
const beforeDupCount = state.variants.length;
const dupRes = app.duplicateVariant(state, 'var_af1_wht');
assert.strictEqual(dupRes.ok, true);
assert.strictEqual(state.variants.length, beforeDupCount + 1);
assert.strictEqual(dupRes.copy.colorway, 'Triple White (Copy)');
assert.strictEqual(dupRes.copy.sku, 'NK-AF10-WHI-COPY');
assert.strictEqual(app.getVariantTotalPairs(dupRes.copy), app.getVariantTotalPairs(state.variants.find((v) => v.id === 'var_af1_wht')));

// Duplicating a copy should keep only one (Copy) and one -COPY
const dupTwiceRes = app.duplicateVariant(state, dupRes.copy.id);
assert.strictEqual(dupTwiceRes.ok, true);
assert.strictEqual(dupTwiceRes.copy.colorway, 'Triple White (Copy)');
assert.strictEqual(dupTwiceRes.copy.sku, 'NK-AF10-WHI-COPY');

// 9f. Update product price across all colorways
const priceRes = app.updateProductPrices(state, {
  productKey: 'crocs::classic clog',
  costPrice: 1900,
  price: 3395
});
assert.strictEqual(priceRes.ok, true);
assert.strictEqual(priceRes.updatedCount, 3);
assert.ok(state.variants.filter((v) => v.model === 'Classic Clog').every((v) => v.price === 3395 && v.costPrice === 1900));

// 10. HTML & JS DOM ID consistency check
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const idMatches = [...js.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
for (const id of new Set(idMatches)) {
  assert.ok(html.includes(`id="${id}"`), `index.html is missing id="${id}" referenced in app.js`);
}

console.log('ALL TESTS PASSED (' + idMatches.length + ' DOM ID refs checked, 10 test suites passed)');
