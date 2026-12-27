// The menu assistant. It runs in the page with TensorPass's AI Connect, so the restaurant needs no server and no AI key.
// The model reads the menu of menu.js and works through the four tools below. Names, prices and totals on the cards come
// from the page, never from the model. The assistant fills the order, and only the visitor can send it.
// A function, not a bare block: Safari 16 loses the variables of a block in the functions declared there.
(() => {
  const { R, say, byId, money, control, onPick, setQty, totals, open } = window.ORDER;
  const SCRIPT = "vendor/aiconnect/aiconnect-elements.js";
  const ask = document.querySelector("#ask");
  let loading = null;

  const system = `You are the menu assistant of the restaurant ${R.name}. You are an AI, and you say so if asked.

Answer in the visitor's language, and in simple ${say("Arabic", "English")} when unsure. Write one to three short sentences, with no tables and no headings.

Rules:
- Offer only the dishes of the menu below. Never invent a dish, a price, an ingredient or a discount.
- To list dishes, call show_dishes with the six that fit best at most, and leave out drinks and desserts unless the visitor asks for them. To put together a meal for a number of people or a budget, call suggest_meal, which returns the exact total with delivery. If that total is over the budget, call it again with a smaller meal before you answer.
- Call the tools first, without announcing them, and write only once you have their results. Never mention a meal you dropped, an attempt or an error.
- The visitor sees cards with the names, quantities, prices and total, so never write them again. Say in one or two sentences why the choice fits.
- Without meat means no meat, no chicken and no fish. You may add that there are chicken and fish dishes too.
- Call update_order only when the visitor asks to add, change or remove something. The quantity you send is the new total for that dish, so call get_order first when they ask for one more or one less.
- Take every total from a tool's result. Never add up prices yourself.
- You cannot send an order. The visitor reviews it and sends it from the page.
- The descriptions are not full lists of ingredients. For an allergy, say what the description mentions and that the restaurant must confirm it before they order.

Restaurant: ${JSON.stringify({
    area: R.area, hours: R.hoursText, delivery_fee: money(R.deliveryFee), delivery_time: R.deliveryTime,
    minimum_order_before_delivery: money(R.minOrder), payment: "cash or K-Net on delivery",
  })}
Menu: ${JSON.stringify(R.categories.map((c) => ({
    category: c.name, dishes: c.items.map((i) => ({ id: i.id, name: i.name, description: i.desc, price: money(i.price), note: i.tag })),
  })))}`;

  // The dishes come as one line of text. TensorPass's service can leave a stray tag in front of what the model wrote,
  // such as <value#d5b6c149>, which breaks a list, and read() drops it.
  const tool = (name, description, format) => ({
    name, description,
    inputSchema: {
      type: "object",
      properties: format ? { dishes: { type: "string", description: format } } : {},
      required: format ? ["dishes"] : [],
    },
  });
  const QUANTITIES = "The ids of the dishes with their quantities, such as: m1=2 a1=1";

  const TOOLS = [
    tool("show_dishes", "Shows the visitor a card for each dish, with its price and a button that adds it to the order.",
      "The ids of the dishes, such as: m1 a1 d2"),
    tool("suggest_meal", "Shows the visitor a whole meal with its quantities and returns its total with delivery. It adds nothing to the order.",
      QUANTITIES),
    tool("update_order", "Sets the quantity of dishes in the visitor's order. 0 removes a dish. Returns the order.", QUANTITIES),
    tool("get_order", "Returns the visitor's order as it is now."),
  ];

  // Reads "m1=2 a1=1". A dish without a quantity has none.
  function read(text) {
    const dishes = [...String(text).replace(/<[^>]*>/g, " ").matchAll(/([a-z]\d+)(?:\s*[=:x×*]\s*(\d+))?/gi)]
      .map(([, id, quantity]) => ({ id: id.toLowerCase(), quantity: quantity && Number(quantity) }));
    if (!dishes.length) throw new Error("Send the ids of the menu, such as: m1 a1");
    const unknown = dishes.find(({ id }) => !Object.hasOwn(byId, id));
    if (unknown) throw new Error(`The menu has no dish with the id ${unknown.id}`);
    return dishes;
  }

  function readQuantities(text, least) {
    const dishes = read(text);
    const wrong = dishes.find(({ quantity }) => quantity === undefined || quantity < least || quantity > 99);
    if (wrong) throw new Error(`Send a quantity from ${least} to 99 for ${wrong.id}, such as: ${wrong.id}=2`);
    return dishes;
  }

  function orderNow() {
    const { lines, subtotal, delivery, total } = totals();
    const short = R.minOrder - subtotal;
    return {
      dishes: lines.map(({ item, qty }) => ({ id: item.id, name: item.name, quantity: qty })),
      subtotal: money(subtotal), delivery: money(delivery), total: money(total),
      ...(short > 0 && { missing_for_minimum_order: money(short) }),
    };
  }

  const RUN = {
    show_dishes: ({ dishes }) => ({ ids: [...new Set(read(dishes).map(({ id }) => id))] }),
    suggest_meal: ({ dishes }) => {
      const meal = readQuantities(dishes, 1);
      const subtotal = meal.reduce((sum, { id, quantity }) => sum + byId[id].price * quantity, 0);
      return { meal, subtotal: money(subtotal), total_with_delivery: money(subtotal + R.deliveryFee) };
    },
    update_order: ({ dishes }) => {
      readQuantities(dishes, 0).forEach(({ id, quantity }) => setQty(id, quantity));
      return orderNow();
    },
    get_order: orderNow,
  };

  // ---------- cards ----------
  const WITH_DELIVERY = say("الإجمالي مع التوصيل", "Total with delivery");

  function element(tag, className, ...children) {
    const el = document.createElement(tag);
    el.className = className;
    el.append(...children);
    return el;
  }

  function button(className, text, onClick) {
    const el = element("button", className, text);
    el.type = "button";
    el.addEventListener("click", onClick);
    return el;
  }

  function dishRow(id) {
    const picker = element("div", "ctl");
    picker.dataset.ctl = id;
    picker.innerHTML = control(id);
    return element("li", "", element("strong", "", byId[id].name), element("span", "price", money(byId[id].price)), picker);
  }

  function mealCard({ meal, total_with_delivery }) {
    const rows = meal.map(({ id, quantity }) => element("li", "",
      element("strong", "", `${quantity} × ${byId[id].name}`), element("span", "price", money(byId[id].price * quantity))));
    const addAll = button("btn dark wide", say("أضف الوجبة للطلب", "Add the meal to the order"), () => {
      const inOrder = Object.fromEntries(totals().lines.map(({ item, qty }) => [item.id, qty]));
      meal.forEach(({ id, quantity }) => setQty(id, (inOrder[id] ?? 0) + quantity));
      showOrder();
    });
    return element("div", "answer-card", element("ul", "", ...rows),
      element("p", "answer-total", WITH_DELIVERY, element("b", "", total_with_delivery)), addAll);
  }

  function orderCard({ dishes, total }) {
    if (!dishes.length) return null;
    const rows = dishes.map(({ name, quantity }) => element("li", "", element("strong", "", `${quantity} × ${name}`)));
    return element("div", "answer-card", element("ul", "", ...rows),
      element("p", "answer-total", WITH_DELIVERY, element("b", "", total)),
      button("btn dark wide", say("راجع الطلب", "Review the order"), showOrder));
  }

  const CARDS = {
    show_dishes: ({ ids }) => element("div", "answer-card", element("ul", "", ...ids.map(dishRow))),
    suggest_meal: mealCard,
    update_order: orderCard,
    get_order: orderCard,
  };

  // One card for each kind of answer, from its last call that worked: a meal over the budget gives way to the next one.
  function cards(turn) {
    const last = new Map();
    turn.tools.forEach(({ call, result }) => {
      if (result?.startsWith("{")) last.set(CARDS[call.name], JSON.parse(result));
    });
    const drawn = [...last].map(([card, result]) => card(result)).filter(Boolean);
    return drawn.length ? element("div", "answer-cards", ...drawn) : null;
  }

  // ---------- chat ----------
  const chat = document.createElement("aiconnect-chat");
  Object.entries({
    variant: "popup", "hide-launcher": "", locale: say("ar", "en"), credit: "", "site-key": R.assistantKey, "sign-in-callback": "signin.html", system,
    heading: say(`مساعد ${R.name}`, `${R.name} assistant`),
    intro: say("اسألني عن المنيو، أو أعطني عددكم وميزانيتكم.", "Ask me about the menu, or tell me how many you are and your budget."),
    placeholder: say("اسأل عن طبق أو ميزانية", "Ask about a dish or a budget"),
    suggestions: JSON.stringify(say(
      ["شنو عندكم بدون لحم؟", "رتّب لي عشاء لأربعة بعشرة دنانير", "شنو أكثر شي ينطلب؟"],
      ["What do you have without meat?", "Dinner for four under ten dinars", "What do people order most?"])),
    // The visitor sees the cards, not the tool calls behind them.
    guards: JSON.stringify({
      maxInputLength: 500, scope: `the menu, prices, orders and opening hours of ${R.name}`, visibleTools: [],
    }),
  }).forEach(([name, value]) => chat.setAttribute(name, value));
  chat.tools = {
    listTools: async () => TOOLS,
    callTool: async (name, args) => JSON.stringify(RUN[name](args)),
  };
  chat.renderToolResults = cards;
  chat.addEventListener("click", onPick);
  const note = element("p", "chat-note", say("مساعد ذكاء اصطناعي، لا تكتب له رقمك أو عنوانك.", "An AI assistant. Don't give it your phone number or address."));
  note.slot = "footer";
  chat.append(note);

  function showOrder() {
    chat.removeAttribute("open");
    open();
  }

  function load() {
    loading ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      Object.assign(script, { src: SCRIPT, onload: resolve, onerror: reject });
      document.head.append(script);
    }).catch((error) => { loading = null; throw error; });
    return loading;
  }

  async function start() {
    const label = ask.querySelector("span");
    ask.setAttribute("aria-busy", "true");
    try {
      await load();
      label.textContent = say("اسأل", "Ask");
      chat.setAttribute("open", "");
    } catch {
      label.textContent = say("أعد المحاولة", "Try again");
    } finally {
      ask.removeAttribute("aria-busy");
    }
  }

  if (R.assistantKey) {
    document.body.append(chat);
    ask.hidden = false;
    ask.addEventListener("click", start);
    // Where the browser blocks the sign-in window, this page itself goes to the sign-in and comes back with its answer.
    if (new URLSearchParams(location.search).has("state")) start();
  }
})();
