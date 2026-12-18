/* Show only orders confirmed by the cashier. Status is stored in ERPNext, not localStorage. */
const {FIELD, KITCHEN, queueCode, released, status, nextStatus, esc, api, orderPath, paidOrders} = OrderFlow;
const board = document.getElementById("board");
const msg = document.getElementById("msg");
const cache = new Map();
let orders = [], refreshing = false, connected = false;
const changing = new Set();
const showMsg = text => { msg.textContent = text; msg.style.display = text ? "block" : "none"; };
const fields = ["name","creation","modified","docstatus",FIELD.PAYMENT,FIELD.KITCHEN,"po_no"];
async function refresh() {
  if (refreshing || changing.size) return;
  refreshing = true;
  try {
    const list = await paidOrders(fields);
    const active = list.filter(o => status(o) !== KITCHEN.DONE);
    const docs = await Promise.all(active.map(async o => {
      const entry = cache.get(o.name);
      if (entry?.modified === o.modified) return {...entry.doc, ...o};
      const doc = await api(orderPath(o.name));
      cache.set(o.name, {modified:o.modified, doc});
      return doc;
    }));
    const names = new Set(active.map(o => o.name));
    for (const name of cache.keys()) if (!names.has(name)) cache.delete(name);
    orders = docs.filter(o => released(o) && status(o) !== KITCHEN.DONE);
    connected = true;
    showMsg("");
    document.getElementById("connection").dataset.state = "live";
    document.getElementById("connectionText").textContent = "Live";
    document.getElementById("lastUpdated").textContent = "Updated " + new Date().toLocaleTimeString("en-PH");
  } catch (error) {
    connected = false;
    document.getElementById("connection").dataset.state = "offline";
    document.getElementById("connectionText").textContent = "Offline";
    showMsg("Connection lost. Kitchen actions paused. " + error.message);
  } finally { refreshing = false; render(); }
}
function render() {
  const count = {[KITCHEN.NEW]:0,[KITCHEN.PREPARING]:0,[KITCHEN.READY]:0};
  const grouped = {[KITCHEN.NEW]:[],[KITCHEN.PREPARING]:[],[KITCHEN.READY]:[]};
  orders.forEach(o => {
    const state = status(o);
    if (!released(o) || state === KITCHEN.DONE) return;
    count[state]++;
    const cls = ({[KITCHEN.NEW]:"new",[KITCHEN.PREPARING]:"preparing",[KITCHEN.READY]:"ready"})[state];
    const label = ({[KITCHEN.NEW]:"Start preparing",[KITCHEN.PREPARING]:"Mark ready",[KITCHEN.READY]:"Picked up"})[state];
    const rawAge = Math.floor((Date.now() - new Date(String(o.creation).replace(" ","T")).getTime()) / 60000);
    const age = Number.isFinite(rawAge) ? Math.max(0,rawAge) + " min since order" : "";
    const tags = String(o.po_no || "").split("|").slice(0,1).map(x => x.trim()).filter(Boolean).map(v => '<span class="tag hot">' + esc(v) + '</span>').join("");
    const items = (o.items || []).map(i => '<li><span class="q">' + esc(i.qty) + '×</span><span>' + esc(i.item_name || i.item_code) + '</span></li>').join("");
    grouped[state].push('<article class="card '+cls+'"><div class="head"><span class="num">#'+esc(queueCode(o.name))+'</span><span class="age">'+age+'</span></div><div class="tags">'+tags+'</div><ul>'+items+'</ul><button class="action" data-name="'+esc(o.name)+'" '+(!connected || refreshing || changing.size ? "disabled":"")+'>'+ (changing.has(o.name)?"Saving…":label)+'</button></article>');
  });
  const cols = [
    [KITCHEN.NEW,"new","New orders","No new confirmed orders"],
    [KITCHEN.PREPARING,"preparing","Preparing","No orders being prepared"],
    [KITCHEN.READY,"ready","Ready for pickup","Nothing ready for pickup"]
  ];
  board.innerHTML = cols.map(([state, cls, title, empty]) =>
    '<section class="column '+cls+'"><header class="column-head"><div class="column-title"><span class="stage-dot"></span><h2>'+title+'</h2></div></header><div class="column-stack">'+(grouped[state].join("") || '<div class="empty">'+(connected ? empty : "Waiting for connection…")+'</div>')+'</div></section>'
  ).join("");
  document.getElementById("cNew").textContent = count[KITCHEN.NEW];
  document.getElementById("cPrep").textContent = count[KITCHEN.PREPARING];
  document.getElementById("cReady").textContent = count[KITCHEN.READY];
}
board.addEventListener("click", async e => {
  const b = e.target.closest("button[data-name]");
  if (!b || b.disabled || !connected || refreshing || changing.size) return;
  const current = orders.find(o => o.name === b.dataset.name);
  if (!released(current)) return;
  const name = current.name;
  changing.add(name); render();
  try {
    const fresh = await api(orderPath(name));
    if (!released(fresh)) throw new Error("Order is no longer confirmed.");
    if (status(fresh) !== status(current)) throw new Error("Order changed on another screen. Refreshing.");
    const next = nextStatus(fresh);
    if (!next) return;
    const updated = await api(orderPath(name), {method:"PUT",body:JSON.stringify({[FIELD.KITCHEN]:next})});
    if (updated[FIELD.KITCHEN] !== next) throw new Error("ERPNext did not save kitchen status.");
    orders = orders.map(o => o.name === name ? {...o,...updated} : o).filter(o => released(o) && status(o) !== KITCHEN.DONE);
    cache.delete(name);
    showMsg(""); 
  }catch(error){ showMsg("Could not update order. " + error.message); }
  finally{ changing.delete(name); render(); }
});
const clock = document.getElementById("clock");
function tick(){ clock.textContent = new Date().toLocaleTimeString("en-PH",{hour:"numeric",minute:"2-digit"}); }
const full = document.getElementById("fullscreen");
full.hidden = !document.fullscreenEnabled;
full.addEventListener("click",async()=>{try{if(document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){}});
document.addEventListener("fullscreenchange",()=>{const label=document.fullscreenElement?"Exit fullscreen":"Enter fullscreen";full.title=label;full.setAttribute("aria-label",label);});
tick();
refresh();
setInterval(tick,1000);
setInterval(refresh,LATTE_CONFIG.POLL_MS);