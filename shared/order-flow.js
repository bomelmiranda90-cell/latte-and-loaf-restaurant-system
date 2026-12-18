/* Shared contract: ERPNext Sales Order is the source of truth on every device.
   Only the cashier may mark payment_status Paid. */
(function (global) {
  "use strict";
  const config = global.LATTE_CONFIG;
  const FIELD = Object.freeze({PAYMENT: config.PAYMENT_FIELD, KITCHEN: config.KITCHEN_FIELD});
  const PAYMENT = Object.freeze({ UNPAID: "Unpaid", PAID: "Paid" });
  const KITCHEN = Object.freeze({ NEW: "Pending", PREPARING: "Preparing", READY: "Ready", DONE: "Served" });
  function queueCode(name) {
    const match = String(name ?? "").match(/(\d+)\D*$/);
    if (!match || Number(match[1]) < 1) return String(name ?? "—");
    const k = Number(match[1]) - 1;
    return String.fromCharCode(65 + Math.floor(k / 9000) % 26) + (1000 + k % 9000);
  }
  function codeToSeq(code) {
    const m = /^([A-Z])(\d{4})$/.exec(String(code).toUpperCase());
    if (!m || Number(m[2]) < 1000) return null;
    return (m[1].charCodeAt(0) - 65) * 9000 + Number(m[2]) - 999;
  }
  function today() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  }
  function released(order) {
    return !!order && Number(order.docstatus) < 2 && order[FIELD.PAYMENT] === PAYMENT.PAID;
  }
  function status(order) {
    const value = order?.[FIELD.KITCHEN];
    // Legacy "Done" is read-only compatibility; ERPNext accepts "Served".
    if (value === "Done") return KITCHEN.DONE;
    return Object.values(KITCHEN).includes(value) ? value : KITCHEN.NEW;
  }
  function nextStatus(order) {
    return ({[KITCHEN.NEW]: KITCHEN.PREPARING, [KITCHEN.PREPARING]: KITCHEN.READY, [KITCHEN.READY]: KITCHEN.DONE})[status(order)] || null;
  }
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function query(params) {
    return new URLSearchParams(Object.entries(params).map(([k,v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])).toString();
  }
  async function api(path, options = {}, params) {
    const res = await fetch(config.API_BASE + path + (params ? "?" + query(params) : ""), {
      cache: "no-store", ...options,
      headers: {"Content-Type": "application/json", ...(options.headers || {})}
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.exception || json.message || ("HTTP " + res.status));
    return json.data ?? json.message ?? json;
  }
  const orderPath = name => "/api/resource/Sales Order/" + encodeURIComponent(name);
  async function paidOrders(fields) {
    const result = [];
    const filters = [["company","=",config.COMPANY],["transaction_date","=",today()],["docstatus","<",2],[FIELD.PAYMENT,"=",PAYMENT.PAID]];
    for (let start=0;;start+=100) {
      const page = await api("/api/resource/Sales Order", {}, { fields, filters, order_by:"creation asc, name asc", limit_start:start, limit_page_length:100 });
      if (!Array.isArray(page)) throw new Error("Unexpected Sales Order response");
      result.push(...page.filter(released));
      if (page.length < 100) return result;
    }
  }
  global.OrderFlow = Object.freeze({FIELD,PAYMENT,KITCHEN,queueCode,codeToSeq,today,released,status,nextStatus,esc,api,orderPath,paidOrders});
})(window);