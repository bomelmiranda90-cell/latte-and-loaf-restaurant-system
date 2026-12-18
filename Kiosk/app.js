// ===== Settings: change these =====
  const API_BASE = LATTE_CONFIG.API_BASE;
  const FILES_BASE = LATTE_CONFIG.FILES_BASE;
  const COMPANY = LATTE_CONFIG.COMPANY;             // must match the Company name in ERPNext
  const CUSTOMER = LATTE_CONFIG.CUSTOMER;
  const PRICE_LIST = LATTE_CONFIG.PRICE_LIST;
  // CLASSROOM DEMO ONLY: this simulates payment; no money moves and no live QR is used.
  // Set false before any real use. Live cashless payment must be verified server-side.
  const DEMO_CASHLESS_DIRECT = true;
  const DEMO_PAYMENT_MODE = { gcash: "GCash", card: "Card" };
  const DEMO_QR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQgAAAEICAIAAAAslP2oAAAEjUlEQVR4nO3dQYodNxRA0XTwIkwm3v+yMgneRXmQkeGWjUBCkvucoTH1q/tzEdTrkj6e5/kL+Nnfu28ATiQMCMKAIAwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgPBl9Qd8/fbP6o+Y4vu//w39/1k/1+rP3fVzrTb6c42yYkAQBgRhQBAGBGFAEAYEYUBYPsd4s/o59JvR5/Sz5gZv13n797frrL7+m1u+r1msGBCEAUEYEIQBQRgQhAFBGBC2zTHe7HrPYdb1Z93/6vcuZrnl+xplxYAgDAjCgCAMCMKAIAwIwoBw3BzjNKPzitXzjVn3w69ZMSAIA4IwIAgDgjAgCAOCMCCYY/zGaedFzNoXy3zj16wYEIQBQRgQhAFBGBCEAUEYEI6bY9zyfH3Wexer3/fYtb/W7awYEIQBQRgQhAFBGBCEAUEYELbNMU57z2G1XfOKWfONz/Z9WTEgCAOCMCAIA4IwIAgDgjAgLJ9j/Kl/rz/L6O9n9bzC9/U/KwYEYUAQBgRhQBAGBGFAEAaEj+d5ln7Arn2WVt/Parvuc9d55KPXWc2KAUEYEIQBQRgQhAFBGBCEAWHbHGP1vklvZl1n9Pqz7Pp5d31fo/czixUDgjAgCAOCMCAIA4IwIAgDwnHnfI+a9T7GaednnzYfWL1v1Wnnb1gxIAgDgjAgCAOCMCAIA4IwIFw/xxh9vr5r/6XTzp24Zf+uXfMNKwYEYUAQBgRhQBAGBGFAEAaE487HeLP6Ofqoz7bP0mdjxYAgDAjCgCAMCMKAIAwIwoCw/H2M0/Zrun2esHp+cst+Wc7HgA2EAUEYEIQBQRgQhAFBGBCuP+d71v28Oe29i1Grzw+ZdZ1d84o3VgwIwoAgDAjCgCAMCMKAIAwIy+cYb1bPAU6be8z63NPO+Z51ndPmG1YMCMKAIAwIwoAgDAjCgCAMCMedj7Hr7/5H3fI+yWluOcfDigFBGBCEAUEYEIQBQRgQhAFh2/sYtzjtvPBZ1/lT3xuZxYoBQRgQhAFBGBCEAUEYEIQBYfk537e8PzDrufiuc75nWT338D4GXEwYEIQBQRgQhAFBGBCEAWH5HOPNrufZu/a5mmXX+yGznHae9xsrBgRhQBAGBGFAEAYEYUAQBoRtc4w3t+w7dNp+SqPXv+U9Ged8w0GEAUEYEIQBQRgQhAFBGBCOm2OcZtZ8YNf7BrvOF79lHvXGigFBGBCEAUEYEIQBQRgQhAHBHOM3Zu0rddp54avPBT/tOqOsGBCEAUEYEIQBQRgQhAFBGBCOm2Ocdk7Crv2Xdu2LNes6q+ckq1kxIAgDgjAgCAOCMCAIA4IwIGybY9xyPsOo1edj3PJ7u+U+31gxIAgDgjAgCAOCMCAIA4IwIHw8z7P7HuA4VgwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgCAMCMKAIAwIwoAgDAjCgCAMCMKAIAwIPwCpRJg6oseRqwAAAABJRU5ErkJggg==";
  const SUBMIT_ORDERS = true;                 // false = save as Draft Sales Order
  const RESET_SECONDS = 12;                   // confirmation screen closes by itself
  const LOAD_MS = 2200;                       // how long the opening loading screen shows at least
  const IDLE_SECONDS = 90;                    // back to the start screen after this many seconds without a touch

  const peso = n => "₱" + Number(n).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $ = id => document.getElementById(id);
  let items = [], groups = [], category = "All", query = "", cart = new Map(), resetTimer = null, lastAdded = null, statsShown = false;
  let lang = "en", orderType = "dine", flowReady = false, idleTimer = null;

  // ===== Languages: English, Tagalog, Chinese =====
  const STR = {
    en: {
      welcome: "Welcome", hello: "Hello, what are you craving today?",
      sub: "Tap an item to add it to your order. We'll call your number when it's ready.",
      statItems: "Menu items", statCats: "Categories", statCart: "In your order",
      start: "Start ordering", search: "Search the menu", yourOrder: "Your order", clearAll: "Clear all",
      place: "Place order", sending: "Sending…", pick: "Today's pick", best: "Best seller", all: "All", allItems: "All items",
      item1: "1 item", items: n => `${n} items`,
      empty: "Your order is empty. Tap any item to add it.",
      noMatch: "Nothing matches that search. Try another word or pick a different category.",
      menuEmpty: "The menu is empty. Add items in ERPNext (Allow Sales on, with a price) and refresh this page.",
      cannotLoad: "Cannot load the menu. Check that ERPNext and Kong (port 8000) are running. ",
      orderFail: "Could not place the order. ",
      closing: n => `Closing in ${n} seconds.`,
      addAria: (n, p) => `Add ${n}, ${p}`, removeOne: "Remove one", addOne: "Add one",
      how: "Dine in or take out?", dine: "Dine in", take: "Take out", back: "← Back"
    },
    tl: {
      welcome: "Maligayang pagdating", hello: "Kumusta, ano ang gusto mong kainin ngayon?",
      sub: "Pindutin ang isang item para idagdag sa order mo. Tatawagin namin ang numero mo kapag handa na.",
      statItems: "Mga item sa menu", statCats: "Mga kategorya", statCart: "Nasa order mo",
      start: "Simulan ang pag-order", search: "Hanapin sa menu", yourOrder: "Order mo", clearAll: "Burahin lahat",
      place: "I-place ang order", sending: "Ipinapadala…", pick: "Pili ngayon", best: "Best seller", all: "Lahat", allItems: "Lahat ng item",
      item1: "1 item", items: n => `${n} na item`,
      empty: "Walang laman ang order mo. Pindutin ang kahit anong item para idagdag.",
      noMatch: "Walang tumugma sa hinanap mo. Subukan ang ibang salita o pumili ng ibang kategorya.",
      menuEmpty: "Walang laman ang menu. Magdagdag ng items sa ERPNext (naka-on ang Allow Sales at may presyo) at i-refresh ang page na ito.",
      cannotLoad: "Hindi ma-load ang menu. Siguraduhing tumatakbo ang ERPNext at Kong (port 8000). ",
      orderFail: "Hindi na-place ang order. ",
      closing: n => `Magsasara sa loob ng ${n} segundo.`,
      addAria: (n, p) => `Idagdag ang ${n}, ${p}`, removeOne: "Bawasan ng isa", addOne: "Dagdagan ng isa",
      how: "Dine in o take out?", dine: "Kakain dito", take: "Take out", back: "← Bumalik"
    },
    zh: {
      welcome: "欢迎光临", hello: "你好，今天想吃点什么？",
      sub: "点击商品即可加入订单，餐点准备好时我们会叫您的号码。",
      statItems: "菜单商品", statCats: "分类", statCart: "订单中",
      start: "开始点餐", search: "搜索菜单", yourOrder: "您的订单", clearAll: "全部清除",
      place: "提交订单", sending: "发送中…", pick: "今日推荐", best: "热销第一", all: "全部", allItems: "所有商品",
      item1: "1 件商品", items: n => `${n} 件商品`,
      empty: "您的订单是空的，点击任意商品即可添加。",
      noMatch: "没有找到相符的商品，请换个关键字或选择其他分类。",
      menuEmpty: "菜单是空的。请在 ERPNext 中添加商品（开启“允许销售”并设置价格），然后刷新此页面。",
      cannotLoad: "无法加载菜单。请确认 ERPNext 和 Kong（端口 8000）正在运行。",
      orderFail: "订单提交失败。",
      closing: n => `将在 ${n} 秒后关闭。`,
      addAria: (n, p) => `添加 ${n}，${p}`, removeOne: "减少一件", addOne: "增加一件",
      how: "堂食还是外带？", dine: "堂食", take: "外带", back: "← 返回"
    },
    ceb: {
      welcome: "Malipayong pag-abot", hello: "Kumusta, unsa'y gusto nimong kan-on karon?",
      sub: "Pindota ang usa ka item aron idugang sa imong order. Tawgon namo ang imong numero kung andam na.",
      statItems: "Mga item sa menu", statCats: "Mga kategoriya", statCart: "Anaa sa imong order",
      start: "Sugdi ang pag-order", search: "Pangitaa sa menu", yourOrder: "Imong order", clearAll: "Kuhaa tanan",
      place: "I-place ang order", sending: "Gipadala…", pick: "Pili karon", best: "Best seller", all: "Tanan", allItems: "Tanang item",
      item1: "1 ka item", items: n => `${n} ka item`,
      empty: "Walay sulod ang imong order. Pindota ang bisan unsang item aron idugang.",
      noMatch: "Walay nahiuyon sa imong gipangita. Sulayi ang lain nga pulong o pagpili og lain nga kategoriya.",
      menuEmpty: "Walay sulod ang menu. Pagdugang og mga item sa ERPNext (naka-on ang Allow Sales ug adunay presyo) ug i-refresh kini nga panid.",
      cannotLoad: "Dili ma-load ang menu. Siguroha nga nagdagan ang ERPNext ug Kong (port 8000). ",
      orderFail: "Wala na-place ang order. ",
      closing: n => `Magsira sa ${n} segundo.`,
      addAria: (n, p) => `Idugang ang ${n}, ${p}`, removeOne: "Kuhaa ang usa", addOne: "Dugangi og usa",
      how: "Dine in o take out?", dine: "Mokaon dinhi", take: "Take out", back: "← Balik"
    },
    ja: {
      welcome: "いらっしゃいませ", hello: "こんにちは、今日は何を召し上がりますか？",
      sub: "商品をタップして注文に追加してください。できあがりましたら番号をお呼びします。",
      statItems: "メニュー数", statCats: "カテゴリー", statCart: "ご注文内容",
      start: "注文をはじめる", search: "メニューを検索", yourOrder: "ご注文", clearAll: "すべて削除",
      place: "注文を確定", sending: "送信中…", pick: "本日のおすすめ", best: "人気No.1", all: "すべて", allItems: "すべての商品",
      item1: "1点", items: n => `${n}点`,
      empty: "ご注文はまだありません。商品をタップして追加してください。",
      noMatch: "一致する商品がありません。別の言葉で検索するか、別のカテゴリーを選んでください。",
      menuEmpty: "メニューが空です。ERPNextで商品を追加し（販売を許可、価格を設定）、このページを更新してください。",
      cannotLoad: "メニューを読み込めません。ERPNextとKong（ポート8000）が起動しているか確認してください。",
      orderFail: "注文できませんでした。",
      closing: n => `${n}秒後に閉じます。`,
      addAria: (n, p) => `${n}を追加、${p}`, removeOne: "1つ減らす", addOne: "1つ増やす",
      how: "店内でお召し上がりですか、お持ち帰りですか？", dine: "店内", take: "お持ち帰り", back: "← 戻る"
    },
    ko: {
      welcome: "어서 오세요", hello: "안녕하세요, 오늘은 무엇을 드시겠어요?",
      sub: "메뉴를 눌러 주문에 추가하세요. 준비되면 번호를 불러 드립니다.",
      statItems: "메뉴 수", statCats: "카테고리", statCart: "주문 내역",
      start: "주문 시작", search: "메뉴 검색", yourOrder: "주문 내역", clearAll: "모두 지우기",
      place: "주문하기", sending: "전송 중…", pick: "오늘의 추천", best: "베스트셀러", all: "전체", allItems: "전체 메뉴",
      item1: "1개", items: n => `${n}개`,
      empty: "주문 내역이 비어 있습니다. 메뉴를 눌러 추가하세요.",
      noMatch: "일치하는 메뉴가 없습니다. 다른 단어로 검색하거나 다른 카테고리를 선택하세요.",
      menuEmpty: "메뉴가 비어 있습니다. ERPNext에서 상품을 추가하고(판매 허용 켜기, 가격 설정) 이 페이지를 새로고침하세요.",
      cannotLoad: "메뉴를 불러올 수 없습니다. ERPNext와 Kong(포트 8000)이 실행 중인지 확인하세요.",
      orderFail: "주문하지 못했습니다.",
      closing: n => `${n}초 후에 닫힙니다.`,
      addAria: (n, p) => `${n} 추가, ${p}`, removeOne: "하나 빼기", addOne: "하나 더하기",
      how: "매장에서 드시겠어요, 포장하시겠어요?", dine: "매장 식사", take: "포장", back: "← 뒤로"
    }
  };
  const t = (k, ...a) => {
    const v = (STR[lang] && STR[lang][k]) ?? STR.en[k];
    return typeof v === "function" ? v(...a) : v;
  };

  // Static texts in index.html are found by their text (in any language) and swapped to the chosen language
  const norm = s => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
  const STATIC_KEYS = ["welcome", "hello", "sub", "statItems", "statCats", "statCart", "start", "yourOrder", "clearAll", "place", "all", "allItems"];
  const REV = {};
  STATIC_KEYS.forEach(k => Object.keys(STR).forEach(l => { REV[norm(STR[l][k])] = k; }));

  function applyLang() {
    document.documentElement.lang = { en: "en", tl: "fil", ceb: "ceb", zh: "zh", ja: "ja", ko: "ko" }[lang] || "en";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement && !n.parentElement.closest("#flow, #flPill, script, style, #grid")
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const raw = n.nodeValue, trimmed = raw.trim();
      if (!trimmed) return;
      const arrow = /\s*→\s*$/.test(trimmed);
      const key = REV[norm(trimmed.replace(/\s*→\s*$/, ""))];
      if (key) n.nodeValue = raw.replace(trimmed, () => t(key) + (arrow ? " →" : ""));
    });
    $("search").placeholder = t("search");
    $("orderMode").textContent = orderType === "dine" ? t("dine") : t("take");
    renderRail(); renderGrid(); renderCart(); renderStats(); updateFeatTag();
    if ($("flHow")) {
      $("flHow").textContent = t("how"); $("flDine").textContent = t("dine");
      $("flTake").textContent = t("take"); $("flBack").textContent = t("back");
      document.querySelectorAll("#flPill [data-plang]").forEach(b => b.classList.toggle("on", b.dataset.plang === lang));
    }
  }

  // Emoji icons chosen from the item name first, then from its group
  const ICONS = [
    [/croissant/, "🥐"], [/bread|pandesal|toast/, "🍞"], [/cake|cupcake|brownie/, "🍰"], [/cookie/, "🍪"],
    [/donut|doughnut/, "🍩"], [/coffee|latte|espresso|cappuccino|americano/, "☕"], [/tea|matcha/, "🍵"],
    [/cola|soda|coke|sprite|drink|juice/, "🥤"], [/burger/, "🍔"], [/fries/, "🍟"], [/pizza/, "🍕"],
    [/pasta|spaghetti|noodle/, "🍝"], [/rice/, "🍚"], [/chicken/, "🍗"], [/salad/, "🥗"],
    [/halo|ice cream|dessert|sundae/, "🍨"], [/pastry|bakery/, "🥐"]
  ];
  function iconFor(text) {
    const t = (text || "").toLowerCase();
    for (const [re, e] of ICONS) if (re.test(t)) return e;
    return "🍽️";
  }
  const itemIcon = i => iconFor(i.item_name) !== "🍽️" ? iconFor(i.item_name) : iconFor(i.item_group);

  // Product photography comes from the actual ERPNext Item image.
  function setArt(el, i) {
    el.textContent = "";
    if (!i.image) { el.textContent = itemIcon(i); return; }
    const src = /^https?:/.test(i.image) ? i.image : FILES_BASE + (i.image.startsWith("/") ? "" : "/") + i.image;
    const img = document.createElement("img");
    img.alt = i.item_name || i.name;
    img.loading = "lazy";
    img.onerror = () => { el.textContent = itemIcon(i); };
    img.src = src;
    el.append(img);
  }

  function cleanError(data, status) {
    try {
      const msgs = JSON.parse(data._server_messages).map(m => JSON.parse(m).message);
      return msgs.join(" ").replace(/<[^>]+>/g, "");
    } catch (_) {}
    return (data.exception || data.message || "").toString().split("\n")[0] || `Request failed (${status})`;
  }
  async function api(path, options = {}) {
    const res = await fetch(API_BASE + path, { headers: { "Content-Type": "application/json" }, ...options });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(cleanError(data, res.status));
    return data;
  }

  async function loadMenu() {
    const q = o => encodeURIComponent(JSON.stringify(o));
    const { data } = await api(`/api/resource/Item?fields=${q(["name", "item_name", "item_group", "image"])}&filters=${q([["disabled", "=", 0], ["is_sales_item", "=", 1]])}&limit_page_length=300`);
    const prices = await api(`/api/resource/Item Price?fields=${q(["item_code", "price_list_rate"])}&filters=${q([["price_list", "=", PRICE_LIST], ["selling", "=", 1]])}&limit_page_length=500`);
    const rateOf = {};
    prices.data.forEach(p => { rateOf[p.item_code] = p.price_list_rate; });
    items = data.map(i => ({ ...i, rate: rateOf[i.name] ?? 0 }));
    groups = [...new Set(items.map(i => i.item_group))];
    await loadSales();
    renderRail(); renderGrid(true); renderStats(); startFeature();
  }

  // Best sellers: counted from the quantities in all Sales Orders (cancelled ones are skipped).
  // If this cannot be read, the kiosk simply shows no best-seller labels.
  let sold = {}, bestIds = new Set(), featBest = false;
  async function loadSales() {
    try {
      const q = o => encodeURIComponent(JSON.stringify(o));
      const r = await api(`/api/method/frappe.client.get_list?doctype=${encodeURIComponent("Sales Order Item")}&parent=${encodeURIComponent("Sales Order")}&fields=${q(["item_code", "qty"])}&filters=${q([["docstatus", "<", 2]])}&limit_page_length=5000`);
      sold = {};
      (r.message || []).forEach(row => { sold[row.item_code] = (sold[row.item_code] || 0) + (Number(row.qty) || 0); });
    } catch (_) { sold = {}; }
    bestIds = new Set();
    groups.forEach(g => {
      const top = items.filter(i => i.item_group === g && (sold[i.name] || 0) > 0).sort((a, b) => sold[b.name] - sold[a.name])[0];
      if (top) bestIds.add(top.name);
    });
  }
  function refreshSales() { loadSales().then(() => { renderGrid(); showFeature(); }); }

  function renderRail() {
    $("rail").replaceChildren(...["All", ...groups].map(g => {
      const b = document.createElement("button");
      b.className = "cat"; b.textContent = g === "All" ? t("all") : g; b.setAttribute("aria-pressed", g === category);
      b.onclick = () => {
        category = g; renderRail(); renderGrid(true);
        const m = document.querySelector(".menu"); if (m) m.scrollTop = 0;
      };
      return b;
    }));
  }

  function renderGrid(animate = false) {
    if (animate) lastAdded = null;
    $("heading").textContent = category === "All" ? t("allItems") : category;
    const shown = items.filter(i =>
      (category === "All" || i.item_group === category) &&
      (i.item_name || i.name).toLowerCase().includes(query)
    );
    // A category (Drinks, Pastry...) opens as its own page: the welcome area and featured panel are hidden
    const onCat = category !== "All";
    document.body.classList.toggle("catpage", onCat);
    let back = $("catBack"), sub = $("catSub");
    if (!back) {
      back = document.createElement("button"); back.id = "catBack"; back.className = "cat-back";
      back.onclick = () => { category = "All"; renderRail(); renderGrid(true); const m = document.querySelector(".menu"); if (m) m.scrollTop = 0; };
      sub = document.createElement("p"); sub.id = "catSub"; sub.className = "cat-sub";
      $("heading").before(back); $("heading").after(sub);
    }
    back.textContent = "← " + t("allItems");
    sub.textContent = onCat ? (shown.length === 1 ? t("item1") : t("items", shown.length)) : "";
    if (!shown.length) {
      const p = document.createElement("p"); p.className = "note";
      p.textContent = items.length ? t("noMatch") : t("menuEmpty");
      $("grid").replaceChildren(p); return;
    }
    $("grid").replaceChildren(...shown.map((i, idx) => {
      const b = document.createElement("button"); b.className = "card" + (animate ? " enter" : "");
      b.style.setProperty("--i", Math.min(idx, 12));
      const tile = document.createElement("div"); tile.className = "tile";
      const emoji = document.createElement("span"); emoji.className = "emoji"; setArt(emoji, i, 130); tile.append(emoji);
      const info = document.createElement("div"); info.className = "info";
      const nm = document.createElement("span"); nm.className = "name"; nm.textContent = i.item_name || i.name;
      const gr = document.createElement("span"); gr.className = "group"; gr.textContent = i.item_group;
      const pr = document.createElement("span"); pr.className = "price"; pr.textContent = peso(i.rate);
      info.append(nm, gr, pr); b.append(tile, info);
      const plus = document.createElement("span"); plus.className = "add-action"; plus.textContent = "+"; plus.setAttribute("aria-hidden", "true"); b.append(plus);
      if (!(Number(i.rate) > 0)) { b.disabled = true; pr.textContent = "No price"; }

      if (bestIds.has(i.name)) { const rb = document.createElement("span"); rb.className = "ribbon"; rb.textContent = "🔥 " + t("best"); b.append(rb); }
      const inCart = cart.get(i.name);
      if (inCart) { const bd = document.createElement("span"); bd.className = "badge" + (i.name === lastAdded ? " pop" : ""); bd.textContent = inCart.qty; b.append(bd); }
      b.setAttribute("aria-label", t("addAria", i.item_name || i.name, peso(i.rate)));
      b.onclick = () => add(i);
      return b;
    }));
  }

  // Numbers count up the first time they appear
  function countTo(el, n) {
    const start = performance.now(), dur = 800;
    const step = t => {
      const k = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function renderStats() {
    if (!statsShown && items.length) {
      countTo($("sItems"), items.length); countTo($("sCats"), groups.length); statsShown = true;
    } else if (statsShown) {
      $("sItems").textContent = items.length; $("sCats").textContent = groups.length;
    }
    $("sCart").textContent = [...cart.values()].reduce((s, { qty }) => s + qty, 0);
  }

  // Featured item: rotates through the menu every few seconds
  let featIdx = 0, featTimer = null, featItem = null;
  // The panel shows the best sellers (top 5 by quantity ordered). Until there are orders, it shows a rotating pick instead.
  function updateFeatTag() {
    const tag = $("featTag"); if (tag) tag.textContent = featBest ? t("best") : t("pick");
  }
  function showFeature() {
    const best = items.filter(i => i.rate > 0 && (sold[i.name] || 0) > 0).sort((a, b) => sold[b.name] - sold[a.name]).slice(0, 5);
    featBest = best.length > 0;
    const pool = featBest ? best : items.filter(i => i.rate > 0);
    $("feature").hidden = !pool.length;
    if (!pool.length) return;
    updateFeatTag();
    featItem = pool[featIdx % pool.length];
    setArt($("featArt"), featItem, 200);
    $("featName").textContent = (featItem.item_name || featItem.name) + "  +";
    $("featPrice").textContent = peso(featItem.rate);
  }
  function startFeature() {
    showFeature();
    clearInterval(featTimer);
    featTimer = setInterval(() => {
      const art = $("featArt"); art.classList.add("fade");
      setTimeout(() => { featIdx++; showFeature(); art.classList.remove("fade"); }, 350);
    }, 4500);
  }

  function add(item) { if (!(Number(item.rate) > 0)) return; const l = cart.get(item.name) || { item, qty: 0 }; l.qty++; cart.set(item.name, l); lastAdded = item.name; refresh(); }
  function change(code, d) { const l = cart.get(code); if (!l) return; l.qty += d; if (l.qty <= 0) cart.delete(code); lastAdded = code; refresh(); }

  function renderCart() {
    const box = $("lines");
    if (!cart.size) {
      const p = document.createElement("p"); p.className = "empty";
      p.textContent = t("empty");
      box.replaceChildren(p);
    } else {
      box.replaceChildren(...[...cart.values()].map(({ item, qty }) => {
        const row = document.createElement("div"); row.className = "line" + (item.name === lastAdded ? " new" : "");
        const n = document.createElement("span"); n.className = "n"; n.textContent = item.item_name || item.name;
        const a = document.createElement("span"); a.className = "amt"; a.textContent = peso(item.rate * qty);
        const st = document.createElement("div"); st.className = "stepper";
        const minus = document.createElement("button"); minus.textContent = "−"; minus.setAttribute("aria-label", t("removeOne"));
        const num = document.createElement("span"); num.textContent = qty;
        const plus = document.createElement("button"); plus.textContent = "+"; plus.setAttribute("aria-label", t("addOne"));
        minus.onclick = () => change(item.name, -1); plus.onclick = () => change(item.name, 1);
        st.append(minus, num, plus); row.append(n, a, st);
        return row;
      }));
    }
    const lines = [...cart.values()];
    const total = lines.reduce((s, { item, qty }) => s + item.rate * qty, 0);
    const count = lines.reduce((s, { qty }) => s + qty, 0);
    $("total").textContent = peso(total);
    $("count").textContent = count === 1 ? t("item1") : t("items", count);
    $("go").disabled = !cart.size;
    $("clear").hidden = !cart.size;
  }
  function refresh() { renderCart(); renderGrid(); renderStats(); }

  // ===== Place order + order slip (payment mode and discounts are handled in the cashier view) =====
  const RECEIPT_SECONDS = 60;   // how long the slip screen stays before the kiosk resets
  const AUTO_PRINT = false;     // true = print the slip by itself (for a kiosk with a receipt printer)
  const STORE_NAME = "LATTE & LOAF";
  const r2 = n => Math.round(n * 100) / 100;
  // Queue number like a fast-food shop: letter + 4 digits (A1000 ... A9999, then B1000 ...), made from the Sales Order number
  const queueCode = OrderFlow.queueCode;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const C39 = Object.fromEntries("0nnnwwnwnn 1wnnwnnnnw 2nnwwnnnnw 3wnwwnnnnn 4nnnwwnnnw 5wnnwwnnnn 6nnwwwnnnn 7nnnwnnwnw 8wnnwnnwnn 9nnwwnnwnn Awnnnnwnnw Bnnwnnwnnw Cwnwnnwnnn Dnnnnwwnnw Ewnnnwwnnn Fnnwnwwnnn Gnnnnnwwnw Hwnnnnwwnn Innwnnwwnn Jnnnnwwwnn Kwnnnnnnww Lnnwnnnnww Mwnwnnnnwn Nnnnnwnnww Ownnnwnnwn Pnnwnwnnwn Qnnnnnnwww Rwnnnnnwwn Snnwnnnwwn Tnnnnwnwwn Uwwnnnnnnw Vnwwnnnnnw Wwwwnnnnnn Xnwnnwnnnw Ywwnnwnnnn Znwwnwnnnn -nwnnnnwnw .wwnnnnwnn *nwnnwnwnn".split(" ").map(s => [s[0], s.slice(1)]));
  function barcode(text) {
    let x = 0, bars = "";
    ("*" + text.toUpperCase() + "*").split("").forEach(ch => {
      const p = C39[ch]; if (!p) return;
      for (let i = 0; i < 9; i++) { const w = p[i] === "w" ? 3 : 1; if (i % 2 === 0) bars += `<rect x="${x}" width="${w}" height="46"/>`; x += w; }
      x += 1;
    });
    return `<svg class="rc-bc" viewBox="0 0 ${x} 46" preserveAspectRatio="none">${bars}</svg>`;
  }

  // Layout: categories on the left side, no counters; plus the slip screen
  function injectSlip() {
    const rc = document.createElement("div"); rc.id = "rc"; rc.className = "pm-ov"; rc.hidden = true;
    rc.innerHTML = `<div class="rc-box"><div class="rc-paper" id="rcPaper"></div><div class="rc-side"><div style="font-size:2.5rem;color:var(--forest);font-weight:800">✓</div><h3>Order placed</h3><p id="rcMsg"></p><button class="go" id="rcPrint">🖨 Print slip</button><button class="pm-back" id="rcNew">Start a new order</button><p id="rcTimer" style="color:var(--muted)"></p></div></div>`;
    const pm = document.createElement("div"); pm.id = "pm"; pm.className = "pm-ov"; pm.hidden = true;
    document.body.append(pm, rc);
    $("rcPrint").onclick = () => window.print();
    $("rcNew").onclick = restart;
  }

  // Cash goes through the cashier. Direct cashless is available only for classroom simulation.
  // Keep the existing GCash/Card values so the cashier reads the same PO metadata.
  const PAYL = { cash: "Cash", gcash: "GCash", card: "Card" };
  const PAYI = {
    cash: "Pay with cash at the cashier.",
    gcash: "Present your order number and pay with GCash at the cashier.",
    card: "Present your order number and pay by card at the cashier."
  };
  let payMethod = "cash", discount = "none", submittingOrder = false;
  let demoPaymentStep = false, directPending = null, demoPollTimer = null, demoPolling = false;
  const directDemoSelected = () => DEMO_CASHLESS_DIRECT && !!DEMO_PAYMENT_MODE[payMethod];
  const discountAmount = () => discount === "none" ? 0 : r2(cartTotal() * 0.20);
  const demoTotal = () => r2(cartTotal() - discountAmount());
  const DISCL = { none: "No discount", pwd: "PWD", senior: "Senior Citizen" };
  const cartTotal = () => r2([...cart.values()].reduce((s, { item, qty }) => s + item.rate * qty, 0));

  function renderPay() {
    if (demoPaymentStep) return renderDemoPayment();
    const cashless = payMethod !== "cash";
    const option = (kind, label, icon, sub, active) =>
      `<button type="button" class="pm-opt pm-method${active ? " on" : ""}" data-kind="${kind}" aria-pressed="${active}"><span class="pm-method-icon" aria-hidden="true">${icon}</span><b>${label}</b><small>${sub}</small></button>`;
    $("pm").innerHTML = `<div class="pm-box pm-checkout" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
      <h3 id="pmTitle">Choose payment method</h3>
      <div class="pm-row pm-primary-row">
        ${option("cash","Cash","₱","Pay at the counter",!cashless)}
        ${option("cashless","Cashless","💳",DEMO_CASHLESS_DIRECT ? "Demo: direct to kitchen" : "GCash or card",cashless)}
      </div>
      ${cashless ? `<div class="pm-cashless">
        <h4 class="pm-h">Select cashless method</h4>
        <div class="pm-row pm-cashless-row">
          <button type="button" class="pm-opt${payMethod === "gcash" ? " on" : ""}" data-m="gcash" aria-pressed="${payMethod === "gcash"}"><span aria-hidden="true">📱</span>GCash</button>
          <button type="button" class="pm-opt${payMethod === "card" ? " on" : ""}" data-m="card" aria-pressed="${payMethod === "card"}"><span aria-hidden="true">💳</span>Card</button>
        </div>
      </div>` : ""}
      <p class="pm-hint">${directDemoSelected() ? "Classroom demo: wait for confirmation from the separate demo payment verifier before the order is sent to the kitchen." : PAYI[payMethod] || "Choose GCash or Card."}</p>
      <h4 class="pm-h">Discount</h4>
      <div class="pm-row pm-discount-row">${Object.keys(DISCL).map(k => `<button type="button" class="pm-opt${k === discount ? " on" : ""}" data-d="${k}" aria-pressed="${k === discount}"><span aria-hidden="true">${k === "none" ? "🧾" : "🪪"}</span>${DISCL[k]}</button>`).join("")}</div>
      ${discount !== "none" ? `<p class="pm-hint">${directDemoSelected() ? "The classroom payment verifier will simulate the ID check. No real discount approval is performed." : "Please bring your valid " + DISCL[discount] + " ID. The cashier will verify it and apply the discount."}</p>` : ""}
      <div class="err" id="pmErr" role="alert"></div>
      <div class="pm-act"><button type="button" class="pm-back" id="pmBack">← Back</button><button type="button" class="go" id="pmGo" ${!PAYL[payMethod] ? "disabled" : ""}>${directDemoSelected() ? "Continue to demo payment · " + peso(demoTotal()) : "Confirm order · " + peso(cartTotal())}</button></div></div>`;
    document.querySelectorAll("#pm [data-kind]").forEach(b => b.onclick = () => {
      if (submittingOrder) return;
      if (b.dataset.kind === "cash") payMethod = "cash";
      else if (payMethod === "cash") payMethod = "";
      renderPay();
    });
    document.querySelectorAll("#pm [data-m]").forEach(b => b.onclick = () => { if (!submittingOrder && PAYL[b.dataset.m]) { payMethod = b.dataset.m; renderPay(); } });
    document.querySelectorAll("#pm [data-d]").forEach(b => b.onclick = () => { if (!submittingOrder) { discount = b.dataset.d; renderPay(); } });
    $("pmBack").onclick = () => { if (!submittingOrder) $("pm").hidden = true; };
    $("pmGo").onclick = payStep;
  }

  function payStep() {
    if (!PAYL[payMethod] || submittingOrder) return;
    if (directDemoSelected()) {
      demoPaymentStep = true;
      renderDemoPayment();
      return;
    }
    submitOrder();
  }

  // Classroom simulation: the kiosk creates an UNPAID order and only polls its status.
  // The separate demo-payment.html view simulates confirmation. No real payment QR or funds.
  function renderDemoPayment() {
    const sub=cartTotal(), off=discountAmount(), total=demoTotal();
    $("pm").innerHTML=`<div class="pm-box pm-checkout" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
      <h3 id="pmTitle">${esc(PAYL[payMethod])} · Demo checkout</h3>
      <p class="pm-hint" style="background:#fff0d7;padding:12px;border-radius:12px;font-weight:700">CLASSROOM DEMO — no money will be transferred.</p>
      <div style="display:flex;justify-content:space-between;padding:12px 0;"><span>Subtotal</span><strong>${peso(sub)}</strong></div>
      ${off?'<div style="display:flex;justify-content:space-between;padding:8px 0;"><span>Demo discount (20%)</span><strong>-'+peso(off)+'</strong></div>':""}
      <div style="display:flex;justify-content:space-between;border-top:1px solid #e4e8dd;padding:18px 0;font-size:1.3rem;color:var(--forest);font-weight:800"><span>Amount due</span><span>${peso(total)}</span></div>
      <p class="pm-hint">A separate demo payment verifier will confirm your transaction. Your order stays hidden from the kitchen until confirmation.</p>
      <div id="pmErr" class="err" role="alert"></div>
      <div class="pm-act"><button type="button" class="pm-back" id="pmBack">← Back</button><button type="button" class="go" id="pmGo">Create demo payment</button></div></div>`;
    $("pmBack").onclick=()=>{if(!submittingOrder){demoPaymentStep=false;renderPay();}};
    $("pmGo").onclick=createDemoPayment;
  }
  function stopDemoPolling(){clearInterval(demoPollTimer);demoPollTimer=null;}
  function showWaitingPayment(p) {
    $("pm").innerHTML=`<div class="pm-box pm-checkout" role="dialog" aria-modal="true" aria-labelledby="pmTitle" style="text-align:center">
      <h3 id="pmTitle">Waiting for demo payment</h3>
      <p class="pm-hint" style="background:#fff0d7;padding:10px;border-radius:12px;font-weight:650">TEST ONLY · No real payment accepted</p>
      <div style="font-size:.8rem;color:var(--muted);margin-top:14px">ORDER NUMBER</div>
      <div style="color:var(--forest);font-size:2.2rem;font-weight:900">${esc(queueCode(p.name))}</div>
      <div style="font-size:1.4rem;font-weight:750;margin:6px 0">${peso(p.snap.total)}</div>
      <div style="background:white;border:1px solid #e2e6de;display:inline-block;border-radius:16px;padding:6px;margin:8px 0">
        <img src="${DEMO_QR}" alt="Non-payment classroom sample QR" style="display:block;width:176px;height:176px;max-width:100%;object-fit:contain">
      </div>
      <p class="pm-hint" style="margin-top:0">Sample QR — this cannot transfer money.</p>
      <p id="demoStatus" role="status" style="padding:12px;background:#e9f2eb;border-radius:12px;color:var(--forest);font-weight:750">● Awaiting demo confirmation</p>
      <p class="pm-hint">The order will automatically reach the kitchen once the test payment is confirmed.</p>
      <div class="pm-act"><button type="button" class="pm-back" id="pmBack">Leave pending</button><button type="button" class="go" id="pmGo">Check status</button></div></div>`;
    $("pmBack").onclick=()=>{
      if(!window.confirm("Leave this unpaid demo order pending? Staff can review it in the demo verifier."))return;
      stopDemoPolling();directPending=null;demoPaymentStep=false;restart();
    };
    $("pmGo").onclick=pollDemoPayment;
  }
  async function createDemoPayment() {
    if(!directDemoSelected()||submittingOrder||directPending||!cart.size)return;
    submittingOrder=true;clearTimeout(idleTimer);$("pmGo").disabled=true;$("pmBack").disabled=true;$("pmGo").textContent="Creating test order…";
    const snap={type:orderType,method:payMethod,disc:discount,subtotal:cartTotal(),discountAmount:discountAmount(),total:demoTotal(),demo:true,
      lines:[...cart.values()].map(({item,qty})=>({name:item.item_name||item.name,item_code:item.name,qty,rate:item.rate}))};
    try {
      const order=await OrderFlow.api("/api/resource/Sales Order",{method:"POST",body:JSON.stringify({
        doctype:"Sales Order",customer:CUSTOMER,company:COMPANY,order_type:"Sales",selling_price_list:PRICE_LIST,
        transaction_date:OrderFlow.today(),delivery_date:OrderFlow.today(),
        po_no:(snap.type==="dine"?"DINE IN":"TAKE OUT")+" | "+PAYL[snap.method].toUpperCase()+" | "+(snap.disc==="none"?"NONE":snap.disc.toUpperCase())+" | DEMO DIRECT",
        [OrderFlow.FIELD.PAYMENT]:OrderFlow.PAYMENT.UNPAID,[OrderFlow.FIELD.KITCHEN]:OrderFlow.KITCHEN.NEW,
        docstatus:SUBMIT_ORDERS?1:0,items:snap.lines.map(l=>({item_code:l.item_code,qty:l.qty,rate:l.rate,delivery_date:OrderFlow.today()}))
      })});
      if(!order?.name)throw new Error("Order not confirmed; review test ERPNext before retrying.");
      // Use the ERPNext order rate and quantity when provided.
      if(Array.isArray(order.items)&&order.items.length){
        snap.lines=order.items.map(l=>({name:l.item_name||l.item_code,item_code:l.item_code,qty:Number(l.qty),rate:Number(l.rate)}));
        snap.subtotal=r2(snap.lines.reduce((n,l)=>n+l.qty*l.rate,0));
        snap.discountAmount=snap.disc==="none"?0:r2(snap.subtotal*.20);
        snap.total=r2(snap.subtotal-snap.discountAmount);
      }
      directPending={name:order.name,snap};
      showWaitingPayment(directPending);
      stopDemoPolling();demoPollTimer=setInterval(pollDemoPayment,Math.max(1500,LATTE_CONFIG.POLL_MS||4000));
    }catch(e){
      $("pmErr").textContent="Test order creation not confirmed. Ask staff to review ERPNext before placing another order: "+e.message;
      $("pmBack").disabled=false;$("pmGo").disabled=true;
    }finally{submittingOrder=false;}
  }
  async function pollDemoPayment(){
    if(demoPolling||!directPending)return;
    const p=directPending;demoPolling=true;
    try {
      const doc=await OrderFlow.api(OrderFlow.orderPath(p.name));
      if(directPending!==p)return;
      if(Number(doc.docstatus)>=2){$("demoStatus").textContent="Test order cancelled. Ask staff.";stopDemoPolling();return;}
      if(OrderFlow.released(doc)){
        // Only the separately confirmed test payment may unlock the receipt.
        stopDemoPolling(); directPending=null;demoPaymentStep=false;
        $("pm").hidden=true;showReceipt(p.name,{...p.snap,paid:true});cart.clear();refresh();refreshSales();
      }else{$("demoStatus").textContent="● Awaiting demo confirmation";}
    }catch(e){if(directPending===p)$("demoStatus").textContent="Connection interrupted. Retrying automatically…";}
    finally{demoPolling=false;}
  }

  function placeOrder() {
    if (!cart.size || submittingOrder) return;
    payMethod = "cash"; discount = "none"; demoPaymentStep=false; directPending=null; renderPay(); $("pm").hidden = false;
  }

  async function submitOrder() {
    const go = $("pmGo"), goLabel = go.textContent; if (submittingOrder || !PAYL[payMethod] || !cart.size || go.disabled) return; submittingOrder = true; go.disabled = true; clearTimeout(idleTimer); $("pmBack").disabled = true; $("pm").querySelectorAll("[data-kind], [data-m], [data-d]").forEach(b => b.disabled = true); $("pmErr").textContent = ""; go.textContent = t("sending");
    const snap = { type: orderType, method: payMethod, disc: discount, total: cartTotal(),
      lines: [...cart.values()].map(({ item, qty }) => ({ name: item.item_name || item.name, qty, rate: item.rate })) };
    const body = {
      customer: CUSTOMER, company: COMPANY, order_type: "Sales",
      po_no: `${orderType === "dine" ? "DINE IN" : "TAKE OUT"} | ${PAYL[payMethod].toUpperCase()}${discount === "none" ? "" : " | " + discount.toUpperCase()}`,
      transaction_date: OrderFlow.today(),
      delivery_date: OrderFlow.today(),
      [OrderFlow.FIELD.PAYMENT]: OrderFlow.PAYMENT.UNPAID,
      [OrderFlow.FIELD.KITCHEN]: OrderFlow.KITCHEN.NEW,
      docstatus: SUBMIT_ORDERS ? 1 : 0,
      items: [...cart.values()].map(({ item, qty }) => ({ item_code: item.name, qty, rate: item.rate }))
    };
    try {
      const { data } = await api("/api/resource/Sales Order", { method: "POST", body: JSON.stringify(body) });
      $("pm").hidden = true; showReceipt(data.name, snap); cart.clear(); refresh(); refreshSales();
    } catch (e) {
      $("pmErr").textContent = t("orderFail") + e.message;
      go.disabled = false; go.textContent = goLabel; armIdle(); $("pmBack").disabled = false; $("pm").querySelectorAll("[data-kind], [data-m], [data-d]").forEach(b => b.disabled = false);
    } finally { submittingOrder = false; }
  }

  function showReceipt(orderNo, s) {
    const q = queueCode(orderNo);
    const row = (a, b, cls = "") => `<div class="rc-r ${cls}"><span>${a}</span><span>${b}</span></div>`;
    const hasDisc = !!s.disc && s.disc !== "none";
    $("rcMsg").textContent = s.paid ? "Demo payment confirmed. Your order is in the kitchen. Keep your queue number and watch the pickup screen." : "Take your slip to the cashier. The cashier will scan your order and confirm your " + PAYL[s.method] + " payment." + (hasDisc ? " Please show your valid discount ID." : "") + " Your order will then appear in the kitchen.";
    $("rcPaper").innerHTML = `
      <div class="rc-c rc-b">${STORE_NAME}</div>
      <div class="rc-c">${s.paid ? "DEMO PAYMENT CONFIRMED" : "ORDER SLIP - PAY AT CASHIER"}</div>
      <div class="rc-line"></div>
      <div class="rc-c">QUEUE NO.</div><div class="rc-q">${q}</div>
      <div class="rc-c">${s.type === "dine" ? "DINE IN" : "TAKE OUT"}</div>
      <div class="rc-line"></div>
      ${row("Order", esc(orderNo))}${row("Date", new Date().toLocaleString("en-PH"))}
      <div class="rc-line"></div>
      ${s.lines.map(l => row(`${l.qty} x ${esc(l.name)}`, peso(l.qty * l.rate))).join("")}
      <div class="rc-line"></div>
      ${s.paid && s.discountAmount ? row("Subtotal",peso(s.subtotal)) + row("Demo discount","-"+peso(s.discountAmount)) : ""}
      ${row("TOTAL", peso(s.total), "rc-tot")}
      ${row("Payment", (s.method === "cash" ? "Cash" : "Cashless / " + PAYL[s.method]) + (s.paid ? " (DEMO PAID)" : " (PENDING)"))}
      ${s.disc && s.disc !== "none" ? row("Discount", DISCL[s.disc]) + (s.paid?"":row("ID no.", "__________")) : ""}
      <div class="rc-line"></div>
      ${barcode(orderNo)}
      <div class="rc-c rc-sm">${s.paid ? "Sent to kitchen. Wait for your number.<br>Classroom simulation; no actual payment received.<br>This is not an official receipt." : "Please present this slip to the cashier.<br>Order is sent to the kitchen only after payment confirmation.<br>This is not an official receipt."}</div>`;
    $("rc").hidden = false;
    let left = RECEIPT_SECONDS;
    const tick = () => { $("rcTimer").textContent = `Resets in ${left} seconds.`; };
    tick(); clearInterval(resetTimer);
    resetTimer = setInterval(() => { left--; if (left <= 0) restart(); else tick(); }, 1000);
    if (AUTO_PRINT) setTimeout(() => window.print(), 300);
  }

  function showDone(orderNo) {
    $("doneNum").textContent = orderNo;
    $("done").classList.add("show");
    let left = RESET_SECONDS;
    const tick = () => { $("doneTimer").textContent = t("closing", left); };
    tick(); clearInterval(resetTimer);
    resetTimer = setInterval(() => { left--; if (left <= 0) closeDone(); else tick(); }, 1000);
    $("doneBtn").focus();
  }
  // After an order (or when idle) the kiosk goes back to the start screen for the next customer
  function closeDone() { restart(); }
  function restart() {
    if (submittingOrder || directPending) { armIdle(); return; }
    demoPaymentStep=false; stopDemoPolling();
    clearInterval(resetTimer); $("done").classList.remove("show"); $("rc").hidden = true; $("pm").hidden = true;
    cart.clear(); category = "All"; query = ""; $("search").value = "";
    refresh(); openFlow(false);
  }

  // ===== Start flow: loading screen -> language -> dine in / take out =====
  function buildFlow() {
    const f = document.createElement("div"); f.id = "flow"; f.className = "flow";
    f.innerHTML = `
<section class="fl-step" data-step="splash">
  <div class="fl-brand" id="flBrand"></div>
  <div class="fl-loader"><i id="flBar"></i></div>
  <p class="fl-load" id="flLoadTxt">LOADING…</p>
  <button type="button" class="fl-touch" id="flTouch" hidden>Touch to start <span aria-hidden="true">→</span><small>Pindutin para magsimula · 点击开始</small></button>
</section>
<section class="fl-step" data-step="lang" hidden>
  <h2>Choose your language<small>Piliin ang wika · 选择语言</small></h2>
  <div class="fl-row">
    <button class="fl-card fl-lang" data-lang="en"><em>EN</em><b>English</b></button>
    <button class="fl-card fl-lang" data-lang="tl"><em>TL</em><b>Tagalog</b></button>
    <button class="fl-card fl-lang" data-lang="ceb"><em>CEB</em><b>Bisaya</b></button>
    <button class="fl-card fl-lang" data-lang="zh"><em>中</em><b>中文</b></button>
    <button class="fl-card fl-lang" data-lang="ja"><em>日</em><b>日本語</b></button>
    <button class="fl-card fl-lang" data-lang="ko"><em>한</em><b>한국어</b></button>
  </div>
</section>
<section class="fl-step" data-step="type" hidden>
  <h2 id="flHow"></h2>
  <div class="fl-row">
    <button class="fl-card" data-type="dine"><em>🍽️</em><b id="flDine"></b></button>
    <button class="fl-card" data-type="take"><em>🥡</em><b id="flTake"></b></button>
  </div>
  <button class="fl-back" id="flBack"></button>
</section>`;
    document.body.append(f);
    $("flBrand").textContent = COMPANY + ".";

    const pill = document.createElement("div"); pill.id = "flPill"; pill.className = "fl-pill"; pill.hidden = true;
    pill.innerHTML = `<button data-plang="en">EN</button><button data-plang="tl">TL</button><button data-plang="ceb">CEB</button><button data-plang="zh">中</button><button data-plang="ja">日</button><button data-plang="ko">한</button><button id="flRestart" aria-label="Start over">↺</button>`;
    $("appbarActions").append(pill);

    f.querySelector('[data-step="splash"]').onclick = () => {
      if (flowReady && !flowTransitioning) showStep("lang");
    };
    f.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => {
      if (flowTransitioning) return;
      lang = b.dataset.lang; applyLang(); showStep("type");
    });
    f.querySelectorAll("[data-type]").forEach(b => b.onclick = () => {
      if (flowTransitioning || f.classList.contains("off")) return;
      orderType = b.dataset.type;
      $("orderMode").textContent = orderType === "dine" ? t("dine") : t("take");
      document.body.classList.add("fl-menu-arriving");
      clearTimeout(menuMotionTimer);
      menuMotionTimer = setTimeout(() => document.body.classList.remove("fl-menu-arriving"), 650);
      f.classList.add("off"); pill.hidden = false;
      window.scrollTo(0, 0); armIdle();
    });
    $("flBack").onclick = () => { if (!flowTransitioning) showStep("lang"); };
    pill.querySelectorAll("[data-plang]").forEach(b => b.onclick = () => { lang = b.dataset.plang; applyLang(); });
    $("flRestart").onclick = restart;
  }
  // Presentation-only transitions; the order/payment flow is unchanged.
  let flowTransitioning = false, flowMotionTimer = null, menuMotionTimer = null;
  function clearFlowMotion() {
    clearTimeout(flowMotionTimer);
    flowMotionTimer = null;
    flowTransitioning = false;
    const flow = $("flow");
    if (!flow) return;
    flow.classList.remove("fl-transitioning");
    flow.querySelectorAll(".fl-step").forEach(step => {
      step.classList.remove("fl-entering", "fl-exiting");
      step.inert = false;
    });
  }
  function showStep(name, instant = false) {
    const flow = $("flow");
    if (!flow) return;
    const steps = [...flow.querySelectorAll(".fl-step")];
    const next = steps.find(step => step.dataset.step === name);
    if (!next || (flowTransitioning && !instant)) return;
    const current = steps.find(step => !step.hidden);
    const reducedMotion = typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (instant || reducedMotion || !current || current === next) {
      clearFlowMotion();
      steps.forEach(step => { step.hidden = step !== next; });
      flow.scrollTop = 0;
      return;
    }

    flowTransitioning = true;
    flow.classList.add("fl-transitioning");
    // The two sections overlap in the same grid cell during the crossfade.
    steps.forEach(step => { step.hidden = step !== current && step !== next; });
    current.classList.add("fl-exiting");
    next.classList.add("fl-entering");
    current.inert = true;
    next.inert = true;
    flow.scrollTop = 0;

    flowMotionTimer = setTimeout(() => {
      steps.forEach(step => { step.hidden = step !== next; });
      clearFlowMotion();
      flow.scrollTop = 0;
    }, 540);
  }
  function setReady() {
    const bar = $("flBar"); bar.style.transition = "width .3s ease"; bar.style.width = "100%";
    $("flLoadTxt").hidden = true; $("flTouch").hidden = false; flowReady = true;
  }
  function runLoader() {
    flowReady = false; $("flTouch").hidden = true; $("flLoadTxt").hidden = false;
    const bar = $("flBar"); bar.style.transition = "none"; bar.style.width = "0";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      bar.style.transition = `width ${LOAD_MS}ms cubic-bezier(.3,.7,.3,1)`; bar.style.width = "90%";
    }));
    Promise.all([menuReady, new Promise(r => setTimeout(r, LOAD_MS))]).then(setReady);
  }
  function openFlow(withLoader) {
    clearTimeout(idleTimer);
    lang = "en"; orderType = "dine"; applyLang();
    $("flow").classList.remove("off"); $("flPill").hidden = true;
    clearTimeout(menuMotionTimer);
    document.body.classList.remove("fl-menu-arriving");
    showStep("splash", true);
    if (withLoader) runLoader(); else setReady();
  }
  function armIdle() {
    clearTimeout(idleTimer);
    if ($("flow") && $("flow").classList.contains("off")) idleTimer = setTimeout(restart, IDLE_SECONDS * 1000);
  }
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(ev => document.addEventListener(ev, armIdle, { passive: true }));

  $("go").onclick = placeOrder;
  $("clear").onclick = () => { cart.clear(); refresh(); };
  $("doneBtn").onclick = closeDone;
  $("featBtn").onclick = () => { if (featItem) add(featItem); };
  $("search").oninput = e => { query = e.target.value.trim().toLowerCase(); renderGrid(true); };

  renderCart();
  const menuReady = loadMenu().catch(e => {
    const p = document.createElement("p"); p.className = "note";
    p.textContent = t("cannotLoad") + e.message;
    $("grid").replaceChildren(p);
    $("feature").hidden = true;
  });
  // The label on the panel is rebuilt here so it can say "Best seller" in every language
  const featChip = document.querySelector(".chip.top");
  if (featChip) featChip.innerHTML = '<span id="featTag"></span>';
  updateFeatTag();
  injectSlip();
  buildFlow();
  openFlow(true);