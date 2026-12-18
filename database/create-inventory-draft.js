/*
 * Latte & Loaf — DEMO INVENTORY installer
 * Run in your signed-in ERPNext Desk. This creates ONE DRAFT Material Receipt.
 * Sample stock and unit-cost figures for a school demo only. No auto-submission,
 * no deletion, no stock overwrite, no price update, no outside network requests.
 */
(async () => {
  "use strict";

  const COMPANY = "Latte & Loaf";
  const WAREHOUSE = "Stores - L&L";
  const MARKER = "LL-DEMO-INVENTORY-v1 | Sample inventory for school demonstration only";
  // [item code, quantity, sample cost per unit in PHP]
  const INVENTORY = [
    ["LL-PAS-BUT",   40, 48],
    ["LL-PAS-CIN",   40, 55],
    ["LL-DES-BRW",   30, 45],
    ["LL-DES-CHS",   30, 80],
    ["LL-COF-SPA-R", 50, 65],
    ["LL-COF-SPA-L", 50, 78],
    ["LL-COF-CAR-R", 50, 73],
    ["LL-COF-CAR-L", 50, 85],
    ["LL-COF-AME-R", 50, 38],
    ["LL-COF-AME-L", 50, 48],
    ["LL-NCF-MAT-R", 50, 72],
    ["LL-NCF-MAT-L", 50, 85],
    ["LL-NCF-CHO-R", 50, 58],
    ["LL-NCF-CHO-L", 50, 70]
  ];

  if (!["localhost", "127.0.0.1"].includes(location.hostname) ||
      !/^\/(desk|app)(\/|$)/.test(location.pathname)) {
    alert("Open YOUR signed-in ERPNext Desk at localhost:8080 and run the snippet there.");
    return;
  }
  if (window.__LL_STOCK_RUNNING__) {
    alert("Inventory installer is already running.");
    return;
  }
  window.__LL_STOCK_RUNNING__ = true;
  const csrf = window.frappe?.csrf_token || window.csrf_token ||
    document.querySelector('meta[name="csrf-token"]')?.content;
  const log = (...args) => console.log("[LL Inventory]", ...args);
  const apiPath = (dt, name) => "/api/resource/" + encodeURIComponent(dt) +
    (name == null ? "" : "/" + encodeURIComponent(name));

  async function api(url, method = "GET", body) {
    const headers = {Accept: "application/json"};
    if (csrf) headers["X-Frappe-CSRF-Token"] = csrf;
    const options = {method, headers, credentials: "same-origin", cache: "no-store"};
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    const res = await fetch(url, options);
    let j;
    try { j = await res.json(); }
    catch { throw new Error(method + " " + url + " returned HTTP " + res.status + ", not ERPNext JSON."); }
    if (!res.ok || j.exc || j.exc_type) {
      let message = j.exception || j._server_messages || j.message || ("HTTP " + res.status);
      if (typeof message !== "string") message = JSON.stringify(message);
      throw new Error(method + " " + url + " — " + message);
    }
    return j.data ?? j.message ?? j;
  }
  const list = (dt, filters, fields) => api(apiPath(dt) + "?" + new URLSearchParams({
    filters: JSON.stringify(filters), fields: JSON.stringify(fields), limit_page_length: "500"
  }));
  const read = (dt, name) => api(apiPath(dt, name));
  const existingReceipt = () => list("Stock Entry", [
    ["company", "=", COMPANY], ["remarks", "=", MARKER], ["docstatus", "<", 2]
  ], ["name", "docstatus"]);
  const receiptRoute = name => "/desk/stock-entry/" + encodeURIComponent(name);

  async function openReceipt(existing) {
    const doc = await read("Stock Entry", existing.name);
    log("Existing installer receipt:", doc.name, "status:", doc.docstatus);
    alert("Inventory installer entry already exists: " + doc.name +
      (Number(doc.docstatus) === 1 ? "\nAlready submitted. No duplicate will be created."
        : "\nStill Draft. Review and Submit from the Stock Entry page."));
    if (confirm("Open " + doc.name + " now?")) location.assign(receiptRoute(doc.name));
  }

  try {
    const user = await api("/api/method/frappe.auth.get_logged_user");
    if (!user || user === "Guest") throw new Error("Sign in with permission to create Stock Entries.");

    const existing = await existingReceipt();
    if (existing.length) {
      await openReceipt(existing[0]);
      return;
    }

    const company = await read("Company", COMPANY);
    if (company.default_currency !== "PHP")
      throw new Error("Company currency is not PHP. Review sample costs before creating stock.");
    const warehouse = await read("Warehouse", WAREHOUSE);
    if (warehouse.company !== COMPANY || Number(warehouse.is_group) || Number(warehouse.disabled))
      throw new Error("Warehouse " + WAREHOUSE + " is not an active leaf warehouse for " + COMPANY + ".");
    const type = await read("Stock Entry Type", "Material Receipt");
    if (type.purpose !== "Material Receipt") throw new Error("Material Receipt stock type is not configured correctly.");

    const codes = INVENTORY.map(row => row[0]);
    const records = await list("Item", [["name", "in", codes]],
      ["name", "item_code", "item_name", "disabled", "is_sales_item", "is_stock_item", "has_variants", "stock_uom"]);
    const map = new Map(records.map(row => [row.name, row]));
    const bins = await list("Bin", [["warehouse", "=", WAREHOUSE], ["item_code", "in", codes]],
      ["item_code", "actual_qty"]);
    const quantities = new Map(bins.map(row => [row.item_code, Number(row.actual_qty)]));
    const skipped = [];
    const rows = [];

    for (const [code, qty, cost] of INVENTORY) {
      const item = map.get(code);
      if (!item || Number(item.disabled) || !Number(item.is_sales_item) ||
          !Number(item.is_stock_item) || Number(item.has_variants) || item.stock_uom !== "Nos") {
        throw new Error("Check new item " + code + ": missing, disabled, not sellable/stockable, a template, or not UOM Nos.");
      }
      const stock = quantities.get(code) ?? 0;
      if (stock !== 0) {
        skipped.push({item_code: code, actual_qty: stock, reason: "Existing stock preserved"});
        continue;
      }
      const row = {
        item_code: code, item_name: item.item_name,
        t_warehouse: WAREHOUSE,
        qty, uom: "Nos", stock_uom: "Nos", conversion_factor: 1,
        basic_rate: cost, set_basic_rate_manually: 1, allow_zero_valuation_rate: 0
      };
      if (company.stock_adjustment_account) row.expense_account = company.stock_adjustment_account;
      if (company.cost_center) row.cost_center = company.cost_center;
      rows.push(row);
    }
    if (skipped.length) console.table(skipped);
    if (!rows.length) {
      alert("No zero-stock new products found. Nothing created; existing stock is unchanged.");
      return;
    }
    const totalUnits = rows.reduce((sum,r) => sum + r.qty, 0);
    const totalCost = rows.reduce((sum,r) => sum + r.qty * r.basic_rate, 0);
    console.table(rows.map(r => ({code:r.item_code, item:r.item_name, quantity:r.qty, sample_unit_cost:r.basic_rate})));
    if (!confirm("SCHOOL DEMO ONLY — create a DRAFT Stock Entry (Material Receipt)?\n\n" +
      "Warehouse: " + WAREHOUSE + "\n" +
      "New zero-stock items: " + rows.length + "\n" +
      "Total demo units: " + totalUnits + "\n" +
      "Sample inventory cost: PHP " + totalCost.toFixed(2) + "\n" +
      "Existing nonzero-stock items skipped: " + skipped.length + "\n\n" +
      "No stock will be posted until you review and manually Submit. Existing prices and quantities will not change.")) return;

    // Recheck after confirmation, in case another tab ran the installer.
    const duplicate = await existingReceipt();
    if (duplicate.length) { await openReceipt(duplicate[0]); return; }
    const currentBins = await list("Bin", [["warehouse", "=", WAREHOUSE], ["item_code", "in", rows.map(r=>r.item_code)]], ["item_code","actual_qty"]);
    if (currentBins.some(b => Number(b.actual_qty) !== 0))
      throw new Error("Stock changed during review. Nothing created. Rerun to refresh eligible items.");

    const doc = await api(apiPath("Stock Entry"), "POST", {
      stock_entry_type: "Material Receipt",
      purpose: "Material Receipt",
      company: COMPANY,
      to_warehouse: WAREHOUSE,
      docstatus: 0,
      remarks: MARKER,
      items: rows
    });
    log("Draft created:", doc.name, doc);
    if (Number(doc.docstatus) !== 0)
      throw new Error("Unexpected document status. Check Stock Entry " + doc.name + ".");
    const expected = new Map(rows.map(r => [r.item_code, r]));
    const received = doc.items || [];
    const mismatches = received.length !== rows.length || received.some(r =>
      !expected.has(r.item_code) ||
      Number(r.qty) !== expected.get(r.item_code).qty ||
      Math.abs(Number(r.basic_rate) - expected.get(r.item_code).basic_rate) > 0.005 ||
      r.t_warehouse !== WAREHOUSE);
    if (mismatches) {
      alert("Draft " + doc.name + " was saved, but ERPNext adjusted some rows/rates. Please verify all values manually before submitting.");
    } else {
      alert("INVENTORY DRAFT CREATED!\n" + doc.name + "\n" +
        rows.length + " products, " + totalUnits + " units.\n" +
        "Now open it, check the sample amounts and Submit ONLY on your school demo site. Then refresh the Cashier POS.");
    }
    if (confirm("Open the new Stock Entry draft?")) location.assign(receiptRoute(doc.name));
  } catch (e) {
    console.error("[LL Inventory] STOPPED:", e);
    alert("Inventory installer stopped. No automatic submission was performed.\n" +
      String(e.message || e).slice(0, 1400) + "\nTake a screenshot of this message. Check Stock Entry before rerunning.");
  } finally {
    window.__LL_STOCK_RUNNING__ = false;
  }
})();
