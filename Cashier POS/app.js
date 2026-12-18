/* ============ CONFIG: palitan mo ito ============ */
const CONFIG = {
  BASE_URL: LATTE_CONFIG.API_BASE,
  API_KEY: "",        // ERPNext > User > API Access > Generate Keys
  API_SECRET: "",
  KONG_KEY: "",       // kung may key-auth plugin ang Kong (header: apikey)
  WAREHOUSE: "Stores - L&L",
  PRICE_LIST: LATTE_CONFIG.PRICE_LIST,
  CUSTOMER: LATTE_CONFIG.CUSTOMER,
  COMPANY: LATTE_CONFIG.COMPANY,
  LOW_STOCK: 5,
  DISC_RATE: 0.20,    // PWD / Senior discount (20%)
  PAY_ACCOUNT: "1101 - Cash on Hand - L&L"   // account na paglalagyan ng bayad
};
/* ================================================= */

// Clearly labeled offline menu examples; real sales remain disabled when offline.
const DEMO = [
  {code:"DEMO-LATTE",name:"Café Latte",group:"Coffee",price:120,stock:20},
  {code:"DEMO-AMERICANO",name:"Americano",group:"Coffee",price:95,stock:15},
  {code:"DEMO-CROISSANT",name:"Butter Croissant",group:"Pastry",price:85,stock:9},
  {code:"DEMO-MUFFIN",name:"Chocolate Muffin",group:"Pastry",price:95,stock:3},
  {code:"DEMO-ICED",name:"Iced Caramel Latte",group:"Coffee",price:155,stock:12},
  {code:"DEMO-LOAF",name:"Banana Bread",group:"Bakery",price:75,stock:0}
];
const $ = id => document.getElementById(id);
const fmt = n => "₱" + Number(n).toFixed(2);
const {queueCode, codeToSeq, today, released, FIELD, PAYMENT, KITCHEN, esc} = OrderFlow;
let disc = "none", meta = {type:"", method:"Cash"};
let items = [], cart = new Map(), cat = "All", demo = true, kioskOrder = null;
let busy = false;
let paymentRecorded = false;

function headers(){
  const h = {"Content-Type":"application/json"};
  if (CONFIG.API_KEY) h.Authorization = `token ${CONFIG.API_KEY}:${CONFIG.API_SECRET}`;
  if (CONFIG.KONG_KEY) h.apikey = CONFIG.KONG_KEY;
  return h;
}
async function api(path, opt = {}, params){
  const q = params ? "?" + new URLSearchParams(Object.entries(params).map(([k,v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])) : "";
  const r = await fetch(CONFIG.BASE_URL + path + q, {headers: headers(), ...opt});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.exception || j.message || r.status);
  return j.data ?? j.message ?? j;
}

/* ---------- ERPNext: items, price, stock ---------- */
async function loadItems(){
  try{
    const [it, pr, st] = await Promise.all([
      api("/api/resource/Item", {}, {fields:["item_code","item_name","item_group","image"], filters:[["disabled","=",0],["is_sales_item","=",1]], limit_page_length:500}),
      api("/api/resource/Item Price", {}, {fields:["item_code","price_list_rate"], filters:[["price_list","=",CONFIG.PRICE_LIST],["selling","=",1]], limit_page_length:500}),
      api("/api/resource/Bin", {}, {fields:["item_code","actual_qty"], filters:[["warehouse","=",CONFIG.WAREHOUSE]], limit_page_length:500})
    ]);
    const price = Object.fromEntries(pr.map(p => [p.item_code, p.price_list_rate]));
    const stock = Object.fromEntries(st.map(s => [s.item_code, s.actual_qty]));
    items = it.map(i => ({code:i.item_code, name:i.item_name, group:i.item_group, image:i.image, price:price[i.item_code] || 0, stock:stock[i.item_code] ?? null}));
    if (demo && !kioskOrder) cart.clear();
    demo = false; setStatus(true, "Connected to ERPNext");
  }catch(e){
    items = DEMO.map(d => ({...d})); demo = true;
    setStatus(false, "Offline demo — payment disabled (" + e.message + ")");
  }
  update();
}
function setStatus(ok, t){ $("dot").className = ok ? "dot on" : "dot off"; $("conn").textContent = t; }

/* ---------- Menu ---------- */
function render(){
  const groups = ["All", ...new Set(items.map(i => i.group))];
  $("cats").innerHTML = groups.map(g => `<button class="${g===cat?"on":""}" data-g="${esc(g)}">${esc(g)}</button>`).join("");
  const q = $("search").value.toLowerCase();
  const list = items.filter(i => (cat==="All" || i.group===cat) && i.name.toLowerCase().includes(q));
  $("menuCount").textContent = list.length + (list.length === 1 ? " item" : " items");
  $("grid").innerHTML = list.map(i => {
    const inCart = cart.get(i.code)?.qty || 0, left = i.stock == null ? 999 : i.stock - inCart;
    const noPrice = !i.price, blocked = left <= 0 || noPrice;
    const cls = blocked ? "out" + (noPrice && left > 0 ? " noprice" : "") : left <= CONFIG.LOW_STOCK ? "low" : "";
    const fallback = esc((i.name || "Item").slice(0,2).toUpperCase());
    const rawPhoto = i.image ? (/^https?:/.test(i.image) ? i.image : LATTE_CONFIG.FILES_BASE + (i.image.startsWith("/") ? "" : "/") + i.image) : "";
    const validPhoto = /^https?:\/\//.test(rawPhoto);
    const photo = validPhoto ? `<img src="${esc(rawPhoto)}" loading="lazy" alt="${esc(i.name)}">` : fallback;
    return `<button class="tile ${cls}" data-c="${esc(i.code)}" ${blocked || busy || kioskOrder ? "disabled" : ""}>
      <span class="tile-photo" data-fallback="${fallback}">${photo}</span>
      <span class="tile-info"><span class="n">${esc(i.name)}</span><span class="p">${fmt(i.price)}</span>
      <span class="s">${noPrice?"No price":left<=0?"Sold out":i.stock==null?"In stock":left+" available"}</span></span>
      <span class="add-indicator" aria-hidden="true">+</span></button>`;
  }).join("") || `<p class="empty">No items found.</p>`;
  document.querySelectorAll("#grid .tile-photo img").forEach(img => {
    img.onerror = () => { img.parentElement.textContent = img.parentElement.dataset.fallback; };
  });
}
$("cats").onclick = e => { if (e.target.dataset.g){ cat = e.target.dataset.g; render(); } };
$("grid").onclick = e => { const b = e.target.closest(".tile"); if (b) add(b.dataset.c, 1); };
$("search").oninput = render;
$("refresh").onclick = loadItems;

/* ---------- Cart ---------- */
function add(code, n){
  if (busy || kioskOrder) return;
  const it = items.find(i => i.code === code); if (!it) return;
  const cur = cart.get(code)?.qty || 0, next = cur + n;
  if (it.stock != null && next > it.stock) return toast(`Only ${it.stock} ${it.name} left.`);
  if (next <= 0) cart.delete(code); else cart.set(code, {...it, qty:next});
  update();
}
function subtotal(){ return [...cart.values()].reduce((s,l) => s + l.qty*l.price, 0); }
function discAmt(){ return disc === "none" ? 0 : Math.round(subtotal()*CONFIG.DISC_RATE*100)/100; }
function total(){ return subtotal() - discAmt(); }
function update(){
  $("lines").innerHTML = cart.size ? [...cart.values()].map(l => `<li>
    <span class="nm">${esc(l.name)}<small>${fmt(l.price)} each</small></span>
    <span class="qty"><button ${kioskOrder || busy ? "disabled" : ""} data-c="${esc(l.code)}" data-d="-1">-</button>${l.qty}<button ${kioskOrder || busy ? "disabled" : ""} data-c="${esc(l.code)}" data-d="1">+</button></span>
    <b>${fmt(l.qty*l.price)}</b></li>`).join("") : `<li class="empty">Tap an item or load a kiosk order.</li>`;
  const t = total(); $("sub").textContent = fmt(subtotal()); $("tot").textContent = fmt(t);
  $("dsc").textContent = "-" + fmt(discAmt()); $("dlab").textContent = disc === "none" ? "Discount" : disc + " discount (" + CONFIG.DISC_RATE*100 + "%)";
  const cash = parseFloat($("cash").value) || 0;
  $("chg").textContent = fmt(Math.max(0, cash - t));
  $("pay").disabled = busy || demo || !cart.size || (!paymentRecorded && meta.method === "Cash" && cash < t);
  $("pay").textContent = busy ? "PROCESSING…" : paymentRecorded ? "RETRY SEND TO KITCHEN" : "PAY & SEND TO KITCHEN";
  $("ono").textContent = kioskOrder ? "#" + kioskOrder.no : "—";
  $("load").disabled = busy; $("kno").disabled = busy;
  $("clear").disabled = busy; $("refresh").disabled = busy;
  $("cash").disabled = busy || paymentRecorded || meta.method !== "Cash";
  document.querySelectorAll("#tsel button, #pmode button, #dsel button, #quick button").forEach(b => b.disabled = busy || paymentRecorded);

  document.querySelectorAll("#tsel button").forEach(b => { b.disabled = busy || paymentRecorded || !!kioskOrder; b.classList.toggle("on", b.dataset.t === meta.type); });
  document.querySelectorAll("#pmode button").forEach(b => b.classList.toggle("on", b.dataset.m === meta.method));
  document.querySelectorAll("#dsel button").forEach(b => b.classList.toggle("on", b.dataset.d === disc));
  const bits = [meta.type, meta.method !== "Cash" || kioskOrder ? "Pay: " + meta.method : "", disc !== "none" ? disc + ": CHECK ID" : ""].filter(Boolean);
  $("info").hidden = !bits.length; $("info").textContent = bits.join("  |  ");
  const exact = Math.ceil(t/50)*50;
  $("quick").innerHTML = [t, exact, exact+50, 500, 1000].filter((v,i,a) => v>0 && a.indexOf(v)===i).slice(0,4)
    .map(v => `<button data-v="${v}">${fmt(v)}</button>`).join("");
  document.querySelectorAll("#quick button").forEach(b => b.disabled = busy || paymentRecorded || meta.method !== "Cash");
  render();
}
$("lines").onclick = e => { const b = e.target.closest("button"); if (b) add(b.dataset.c, Number(b.dataset.d)); };
$("quick").onclick = e => { if (!busy && !paymentRecorded && e.target.dataset.v){ $("cash").value = e.target.dataset.v; update(); } };
$("cash").oninput = update;
$("cash").onkeydown = e => { if (e.key === "Enter" && !$("pay").disabled) pay(); };
$("clear").onclick = () => {
  if (busy) return;
  if (paymentRecorded) toast("Payment exists in ERPNext. Rescan the same order to retry sending it.");
  reset();
};
$("tsel").onclick = e => { if (!busy && !kioskOrder && !paymentRecorded && e.target.dataset.t){ meta.type = e.target.dataset.t; update(); } };
$("pmode").onclick = e => { if (!busy && !paymentRecorded && e.target.dataset.m){ meta.method = e.target.dataset.m; update(); } };
$("dsel").onclick = e => { if (!busy && !paymentRecorded && e.target.dataset.d){ disc = e.target.dataset.d; update(); } };

/* ---------- Kiosk order number ---------- */
// ERPNext invoice reference lets a cashier retry a failed kitchen release without invoicing twice.
const invoiceRef = name => "LATTE-LOAF:" + name;
const findInvoice = name => api("/api/resource/Sales Invoice", {}, {
  fields:["name","docstatus"], filters:[["company","=",CONFIG.COMPANY],["po_no","=",invoiceRef(name)],["docstatus","<",2]],
  limit_page_length: 2
});
function dropLoaded(){
  cart.clear(); kioskOrder = null; paymentRecorded = false; disc = "none"; meta = {type:"", method:"Cash"}; $("cash").value = ""; update();
}
async function loadKiosk(){
  if (busy) return;
  const no = $("kno").value.trim().toUpperCase(); if (!no) return;
  const seq = codeToSeq(no), full = /^SAL-ORD-\d{4}-\d{5,}$/.test(no);
  if (!seq && !full){ dropLoaded(); return toast("Invalid number. Scan the slip or type A1020."); }
  busy = true; dropLoaded();
  try{
    if (demo) throw new Error("Connect to ERPNext first.");
    const filters = [["company","=",CONFIG.COMPANY],["transaction_date","=",today()],["docstatus","<",2],
      full ? ["name","=",no] : ["name","like","%-" + String(seq).padStart(5, "0")]];
    const list = await api("/api/resource/Sales Order", {}, {fields:["name"], filters, order_by:"creation desc", limit_page_length:10});
    const matches = list.filter(o => full ? o.name === no : queueCode(o.name) === no);
    if (matches.length !== 1) throw new Error(matches.length ? "More than one order matches. Scan the full barcode." : "Order #" + no + " not found today.");
    const doc = await api(OrderFlow.orderPath(matches[0].name));
    if (released(doc)) throw new Error("Order #" + no + " was already paid and released.");
    if (Number(doc.docstatus) >= 2) throw new Error("Order is cancelled.");
    if (String(doc.po_no || "").split("|").map(x=>x.trim()).at(-1) === "DEMO DIRECT") throw new Error("This unpaid demo cashless order must be confirmed in the separate demo payment verifier.");
    const invoices = await findInvoice(doc.name);
    if (invoices.length > 1 || invoices.some(i => Number(i.docstatus) !== 1)) throw new Error("Review existing invoice(s) in ERPNext before proceeding.");
    paymentRecorded = invoices.length === 1;
    kioskOrder = {no:queueCode(doc.name), name:doc.name};
    const [ty = "", me = "", di = ""] = String(doc.po_no || "").split("|").map(x => x.trim());
    meta = {type: /dine/i.test(ty) ? "Dine-in" : /take/i.test(ty) ? "Take-out" : ty, method: /gcash/i.test(me) ? "GCash" : /card/i.test(me) ? "Card" : "Cash"};
    disc = /pwd/i.test(di) ? "PWD" : /senior/i.test(di) ? "Senior" : "none";
    doc.items.forEach(l => {
      const prev = cart.get(l.item_code);
      cart.set(l.item_code, {code:l.item_code, name:l.item_name || l.item_code, group:"", price:Number(l.rate), stock:null, qty:Number(l.qty)+(prev?.qty || 0)});
    });
    toast(paymentRecorded ? "Payment already recorded. Press Retry Send to Kitchen." : "Loaded #" + kioskOrder.no + ". Confirm payment to release.");
  }catch(e){ dropLoaded(); toast("Cannot load order: " + e.message); }
  finally{ busy = false; update(); if (kioskOrder) $("cash").focus(); }
}
$("load").onclick = loadKiosk;
$("kno").onkeydown = e => { if (e.key === "Enter") loadKiosk(); };

/* ---------- Pay ---------- */
async function pay(){
  if (busy || demo || !cart.size) return;
  const t = total(), cash = parseFloat($("cash").value) || 0;
  if (!paymentRecorded && meta.method === "Cash" && cash < t) return;
  if (!paymentRecorded && !window.confirm("Confirm that payment has actually been received" + (disc !== "none" ? " and the discount ID was verified" : "") + "?")) return;
  const poNo = [meta.type || "WALK-IN", meta.method.toUpperCase(), disc === "none" ? "" : disc.toUpperCase()].filter(Boolean).join(" | ");
  const lines = [...cart.values()].map(l => ({item_code:l.code, qty:l.qty, rate:l.price}));
  busy = true; update();
  try{
    // Walk-in purchases get a real ERPNext order number, too. It stays invisible until paid.
    if (!kioskOrder){
      const so = await api("/api/resource/Sales Order", {method:"POST", body:JSON.stringify({
        doctype:"Sales Order", company:CONFIG.COMPANY, customer:CONFIG.CUSTOMER,
        transaction_date:today(), delivery_date:today(), set_warehouse:CONFIG.WAREHOUSE, selling_price_list:CONFIG.PRICE_LIST,
        po_no:poNo, [FIELD.PAYMENT]:PAYMENT.UNPAID, [FIELD.KITCHEN]:KITCHEN.NEW,
        items:lines.map(l => ({...l, delivery_date:today()}))
      })});
      if (!so.name) throw new Error("ERPNext did not return an order number.");
      kioskOrder = {name:so.name, no:queueCode(so.name)};
    }
    const doc = await api(OrderFlow.orderPath(kioskOrder.name));
    if (released(doc)) { toast("Order #" + kioskOrder.no + " is already released."); reset(); return; }
    if (Number(doc.docstatus) >= 2) throw new Error("Order is cancelled.");
    const invoices = await findInvoice(doc.name);
    if (invoices.length > 1 || invoices.some(i => Number(i.docstatus) !== 1)) throw new Error("Review existing invoice(s) in ERPNext before continuing.");
    if (invoices.length === 1) paymentRecorded = true;
    if (!paymentRecorded) {
      // Leave the kiosk PO metadata intact: standard fields can be locked after submission.
      // Actual payment method and discount are recorded on the Sales Invoice.

      const invoice = await api("/api/resource/Sales Invoice", {method:"POST", body:JSON.stringify({
        doctype:"Sales Invoice", docstatus:1, is_pos:1, update_stock:1, company:CONFIG.COMPANY, customer:CONFIG.CUSTOMER,
        set_warehouse:CONFIG.WAREHOUSE, selling_price_list:CONFIG.PRICE_LIST, po_no:invoiceRef(doc.name),
        items:lines,
        payments:[{mode_of_payment:meta.method === "Card" ? "Credit Card" : meta.method, amount:t, account:CONFIG.PAY_ACCOUNT}],
        paid_amount:t, account_for_change_amount:CONFIG.PAY_ACCOUNT,
        discount_amount:discAmt(), apply_discount_on:"Grand Total"
      })});
      if (!invoice.name || Number(invoice.docstatus) !== 1) throw new Error("Invoice not confirmed as submitted. Review ERPNext.");
      paymentRecorded = true;
    }
    // ONLY this successful cashier action releases the order to the other displays.
    const updated = await api(OrderFlow.orderPath(doc.name), {method:"PUT", body:JSON.stringify({
      [FIELD.PAYMENT]:PAYMENT.PAID, [FIELD.KITCHEN]:KITCHEN.NEW
    })});
    if (!released(updated)) throw new Error("ERPNext did not save Paid status.");
    const number = kioskOrder.no;
    reset(); toast("Order #" + number + " confirmed and sent to kitchen."); loadItems();
  }catch(e){
    toast((paymentRecorded ? "Payment recorded. Retry sending to kitchen — do not collect again: " : "Not released. Check ERPNext before retrying: ") + e.message);
  }finally{ busy = false; update(); }
}
$("pay").onclick = pay;

function reset(){
  cart.clear(); kioskOrder = null; paymentRecorded = false; disc = "none"; meta = {type:"", method:"Cash"};
  $("cash").value = ""; $("kno").value = ""; update(); $("kno").focus();
}
function toast(m){ const t = $("toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3200); }
setInterval(() => $("clock").textContent = new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), 1000);
$("co").textContent = CONFIG.COMPANY + ".";
document.title = CONFIG.COMPANY + " | Cashier POS";
update(); loadItems(); $("kno").focus();