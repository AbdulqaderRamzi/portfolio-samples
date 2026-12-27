// A function, not a bare block: Safari 16 loses the variables of a block in the functions declared there.
(() => {
  const english = document.documentElement.lang === "en";
  const say = (arabic, inEnglish) => (english ? inEnglish : arabic);
  const local = ({ en, ...arabic }) => (english ? { ...arabic, ...en } : arabic);
  const R = local(window.RESTAURANT);
  R.categories = R.categories.map((c) => ({ ...local(c), items: c.items.map(local) }));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => n.toFixed(3) + " " + R.currency;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  const items = R.categories.flatMap((c) => c.items);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const KEY = "sufrat-alsadu-demo-cart";
  let cart = load();

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY)) || {};
      return Object.fromEntries(Object.entries(saved).filter(([id, q]) => byId[id] && q > 0));
    } catch {
      return {};
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage may be blocked */ }
  }

  function totals() {
    const lines = Object.entries(cart).map(([id, qty]) => ({ item: byId[id], qty, sum: byId[id].price * qty }));
    const subtotal = lines.reduce((s, l) => s + l.sum, 0);
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const delivery = count ? R.deliveryFee : 0;
    return { lines, subtotal, count, delivery, total: subtotal + delivery };
  }

  // ---------- texts ----------
  function fillTexts() {
    $$("[data-r]").forEach((el) => {
      const k = el.dataset.r;
      el.textContent = k === "deliveryFee" || k === "minOrder" ? money(R[k]) : R[k];
    });
    const h = new Date().getHours();
    const open = h >= R.openHour && h < R.closeHour;
    const status = $("#status");
    status.classList.toggle("closed", !open);
    $("span", status).textContent = open ? say("مفتوح الآن", "Open now") : say(`مغلق الآن، نفتح ${R.openHour} صباحًا`, `Closed, opens at ${R.openHour} am`);
  }

  // ---------- menu ----------
  function control(id) {
    const q = cart[id] || 0;
    if (!q) return `<button class="add" type="button" data-act="add" data-id="${id}" aria-label="${say("أضف", "Add")} ${esc(byId[id].name)}">${PLUS}</button>`;
    return `<div class="stepper" role="group" aria-label="${say("الكمية", "Quantity")}">
      <button type="button" data-act="inc" data-id="${id}" aria-label="${say("زيادة", "One more")}">+</button>
      <span aria-live="polite">${q}</span>
      <button type="button" data-act="dec" data-id="${id}" aria-label="${say("إنقاص", "One less")}">−</button>
    </div>`;
  }

  function renderMenu() {
    $("#tabs").insertAdjacentHTML("beforeend", R.categories
      .map((c) => `<button class="tab" type="button" data-cat="${c.id}">${esc(c.name)}</button>`).join(""));

    $("#menu-list").innerHTML = R.categories.map((c) => `
      <section class="cat" id="cat-${c.id}" data-cat="${c.id}">
        <h2>${esc(c.name)} <small>${c.items.length} ${say("أصناف", "items")}</small></h2>
        ${c.items.map((i) => `
        <article class="item" data-find="${esc((i.name + " " + i.desc).toLowerCase())}">
          <div>
            <div class="row"><h3>${esc(i.name)}</h3><i class="dots" aria-hidden="true"></i><span class="price">${i.price.toFixed(3)}<small>${R.currency}</small></span></div>
            <p>${esc(i.desc)}</p>
            ${i.tag ? `<span class="tag">${esc(i.tag)}</span>` : ""}
          </div>
          <div class="ctl" data-ctl="${i.id}">${control(i.id)}</div>
        </article>`).join("")}
      </section>`).join("");
  }

  function refreshControl(id) {
    $$(`[data-ctl="${id}"]`).forEach((box) => {
      const span = $(".stepper span", box);
      if (span && cart[id]) span.textContent = cart[id];
      else box.innerHTML = control(id);
    });
  }

  function setQty(id, qty, from) {
    const wasEmpty = totals().count === 0;
    if (qty > 0) cart[id] = Math.min(qty, 99);
    else delete cart[id];
    save();
    refreshControl(id);
    renderCart();
    if (from && !wasEmpty) fly(from);
  }

  function onPick(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = btn.dataset.id;
    const q = cart[id] || 0;
    const act = btn.dataset.act;
    if (act === "add" || act === "inc") setQty(id, q + 1, e.currentTarget.id === "menu-list" ? btn : null);
    else setQty(id, q - 1);
  }

  // ---------- motion ----------
  function bump() {
    const bar = $("#bar");
    bar.classList.remove("bump");
    void bar.offsetWidth;
    bar.classList.add("bump");
  }

  function fly(from) {
    if (reduce) return bump();
    const a = from.getBoundingClientRect();
    const b = $("#bar .count").getBoundingClientRect();
    const dot = document.createElement("div");
    dot.className = "fly";
    dot.style.left = a.left + a.width / 2 - 8 + "px";
    dot.style.top = a.top + a.height / 2 - 8 + "px";
    document.body.append(dot);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = dot.animate([
      { transform: "translate(0, 0) scale(1)" },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) scale(1.25)`, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0.7 }
    ], { duration: 650, easing: "cubic-bezier(.45,0,.3,1)" });
    anim.onfinish = () => { dot.remove(); bump(); };
  }

  // ---------- search and tabs ----------
  function setupSearch() {
    $("#search").addEventListener("input", (e) => {
      const term = e.target.value.trim().toLowerCase();
      let shown = 0;
      $$(".item").forEach((el) => {
        el.hidden = term !== "" && !el.dataset.find.includes(term);
        if (!el.hidden) shown++;
      });
      $$(".cat").forEach((sec) => { sec.hidden = !$$(".item", sec).some((el) => !el.hidden); });
      $("#none").hidden = shown > 0;
    });
  }

  function moveInk(tab) {
    const ink = $("#tabs .ink");
    ink.style.width = tab.offsetWidth + "px";
    ink.style.transform = `translateX(${tab.offsetLeft}px)`;
  }

  function activate(cat) {
    const tab = $(`.tab[data-cat="${cat}"]`);
    if (!tab || tab.classList.contains("on")) return;
    $$(".tab").forEach((t) => t.classList.toggle("on", t === tab));
    moveInk(tab);
    const strip = $("#tabs");
    strip.scrollTo({ left: tab.offsetLeft - strip.clientWidth / 2 + tab.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }

  function setupTabs() {
    $("#tabs").addEventListener("click", (e) => {
      const tab = e.target.closest(".tab");
      if (!tab) return;
      activate(tab.dataset.cat);
      $(`#cat-${tab.dataset.cat}`).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    const seen = new Set();
    const order = R.categories.map((c) => c.id);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => { en.isIntersecting ? seen.add(en.target.dataset.cat) : seen.delete(en.target.dataset.cat); });
      const first = order.find((id) => seen.has(id));
      if (first) activate(first);
    }, { rootMargin: "-35% 0px -60% 0px" });
    $$(".cat").forEach((sec) => spy.observe(sec));
    activate(R.categories[0].id);
    const sizer = new ResizeObserver(() => { const on = $(".tab.on"); if (on) moveInk(on); });
    sizer.observe($("#tabs"));
  }

  // ---------- cart ----------
  function renderCart() {
    const t = totals();
    const bar = $("#bar");
    bar.classList.toggle("show", t.count > 0);
    bar.tabIndex = t.count > 0 ? 0 : -1;
    $("#bar-count").textContent = t.count;
    $("#bar-total").textContent = money(t.total);

    $("#lines").innerHTML = t.count
      ? t.lines.map((l) => `
        <li>
          <div><strong>${esc(l.item.name)}</strong><small>${money(l.item.price)} ${say("للواحد", "each")}</small></div>
          ${control(l.item.id)}
          <span class="sum">${money(l.sum)}</span>
        </li>`).join("")
      : `<li class="empty">${say("الطلب فارغ. أضف أطباقك من المنيو.", "Your order is empty. Add dishes from the menu.")}</li>`;

    $("#sum-sub").textContent = money(t.subtotal);
    $("#sum-del").textContent = money(t.delivery);
    $("#sum-total").textContent = money(t.total);

    const short = R.minOrder - t.subtotal;
    const warn = $("#min-warn");
    warn.hidden = t.count === 0 || short <= 0;
    warn.textContent = short > 0 ? say(`الحد الأدنى للطلب ${money(R.minOrder)}. أضف ${money(short)} لإكمال الطلب.`,
      `The minimum order is ${money(R.minOrder)}. Add ${money(short)} more to order.`) : "";
    $("#send").disabled = t.count === 0 || short > 0;
    if (t.count === 0 && !$("#sheet").hidden) close();
  }

  function step(name) {
    $("#step-cart").hidden = name !== "cart";
    $("#step-preview").hidden = name !== "preview";
  }

  function open() {
    $("#sheet").hidden = false;
    $("#shade").hidden = false;
    document.body.classList.add("locked");
    step("cart");
    $("#sheet").focus();
  }

  function close() {
    $("#sheet").hidden = true;
    $("#shade").hidden = true;
    document.body.classList.remove("locked");
  }

  function message(form) {
    const t = totals();
    const d = new FormData(form);
    return [
      say(`طلب جديد من موقع ${R.name}`, `New order from the ${R.name} website`),
      "",
      ...t.lines.map((l) => `${l.qty} × ${l.item.name}  ${money(l.sum)}`),
      "",
      `${say("المجموع", "Subtotal")}: ${money(t.subtotal)}`,
      `${say("التوصيل", "Delivery")}: ${money(t.delivery)}`,
      `${say("الإجمالي", "Total")}: ${money(t.total)}`,
      "",
      `${say("الاسم", "Name")}: ${d.get("name")}`,
      `${say("المنطقة", "Area")}: ${d.get("area")}`,
      `${say("العنوان", "Address")}: ${d.get("address") || "-"}`,
      `${say("الدفع", "Payment")}: ${d.get("pay")}`,
      `${say("ملاحظات", "Notes")}: ${d.get("notes") || "-"}`
    ].join("\n");
  }

  function submit(e) {
    e.preventDefault();
    const form = e.target;
    if (!form.reportValidity()) return;
    const text = message(form);
    $("#preview").textContent = text;
    $("#wa").href = `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(text)}`;
    step("preview");
  }

  // ---------- for assistant.js ----------
  window.ORDER = { R, say, byId, money, control, onPick, setQty, totals, open };

  // ---------- start ----------
  fillTexts();
  renderMenu();
  renderCart();
  setupSearch();
  setupTabs();
  $("#menu-list").addEventListener("click", onPick);
  $("#lines").addEventListener("click", onPick);
  $("#bar").addEventListener("click", open);
  $("#shade").addEventListener("click", close);
  $("#close").addEventListener("click", close);
  $("#back").addEventListener("click", () => step("cart"));
  $("#order").addEventListener("submit", submit);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#sheet").hidden) close(); });
})();
