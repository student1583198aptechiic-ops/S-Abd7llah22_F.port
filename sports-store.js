/* Shared catalog and cart logic for the Sports Store demo pages. */

(() => {
  "use strict";

  const PRODUCTS = [
    {
      id: "velocity-runner",
      name: "Velocity Runner",
      category: "shoes",
      price: 6499,
      tag: "Best seller",
      description: "A responsive everyday trainer with cushioned support for daily miles.",
      detail:
        "Lightweight knit upper, stable heel fit and a responsive midsole. Built for road runs, gym sessions and long days on your feet.",
      mark: "VR",
    },
    {
      id: "court-grip",
      name: "Court Grip",
      category: "shoes",
      price: 5299,
      tag: "Indoor",
      description: "Herringbone sole for dependable grip on indoor courts.",
      detail:
        "A low-profile court shoe with a herringbone outsole, reinforced toe area and a snug midfoot wrap for quick lateral movement.",
      mark: "CG",
    },
    {
      id: "pro-jersey",
      name: "Pro Jersey",
      category: "apparel",
      price: 2899,
      tag: "New in",
      description: "Lightweight, breathable fit for long sessions.",
      detail:
        "Moisture-wicking fabric, flat seams and a relaxed athletic cut. Made for training, matches and everything between.",
      mark: "PJ",
    },
    {
      id: "training-shorts",
      name: "Training Shorts",
      category: "apparel",
      price: 1999,
      tag: "Core kit",
      description: "Four-way stretch fabric with a secure waistband.",
      detail:
        "Four-way stretch, side pockets and a wide waistband that stays put during sprints, squats and court work.",
      mark: "TS",
    },
    {
      id: "match-ball",
      name: "Match Ball",
      category: "equipment",
      price: 1499,
      tag: "Popular",
      description: "All-weather ball with a true, consistent bounce.",
      detail:
        "A durable all-weather ball with a balanced feel and consistent bounce. Suitable for practice and weekend matches.",
      mark: "MB",
    },
    {
      id: "grip-socks",
      name: "Grip Socks",
      category: "equipment",
      price: 899,
      tag: "Essential",
      description: "Extra traction underfoot with a comfortable cuff.",
      detail:
        "Cushioned sole, silicone grip pads and a supportive cuff. A small detail that makes a noticeable difference in training.",
      mark: "GS",
    },
  ];

  const CART_KEY = "sports-store-cart-v1";
  const CATEGORY_LABELS = {
    shoes: "Shoes",
    apparel: "Apparel",
    equipment: "Equipment",
  };

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function formatPrice(value) {
    return `Rs. ${Number(value).toLocaleString("en-PK")}`;
  }

  function getCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
      return Object.fromEntries(
        Object.entries(saved)
          .filter(
            ([id, qty]) =>
              PRODUCTS.some((p) => p.id === id) && Number.isInteger(qty) && qty > 0
          )
          .map(([id, qty]) => [id, Math.min(qty, 99)])
      );
    } catch (_) {
      return {};
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (_) {
      /* Storage may be blocked; the cart still works for this visit. */
    }
    updateCartBadges(cart);
  }

  function cartCount(cart = getCart()) {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  }

  function cartTotal(cart = getCart()) {
    return Object.entries(cart).reduce((sum, [id, qty]) => {
      const product = productById(id);
      return sum + (product ? product.price * qty : 0);
    }, 0);
  }

  function productById(id) {
    return PRODUCTS.find((product) => product.id === id);
  }

  function updateCartBadges(cart = getCart()) {
    const count = cartCount(cart);
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = String(count);
    });
    const legacy = document.getElementById("cart");
    if (legacy) legacy.textContent = `CART ${count}`;
  }

  function addToCart(id, qty = 1) {
    if (!productById(id)) return;
    const cart = getCart();
    cart[id] = Math.min((cart[id] || 0) + qty, 99);
    saveCart(cart);
  }

  function setCartQty(id, qty) {
    const cart = getCart();
    if (qty <= 0) delete cart[id];
    else cart[id] = Math.min(qty, 99);
    saveCart(cart);
    return cart;
  }

  function ensureStoreChrome() {
    const nav = document.querySelector(".demo-nav");
    if (nav && !nav.querySelector("[data-cart-open]")) {
      nav.querySelector("#cart")?.remove();
      const button = createEl("button", "cart-button");
      button.type = "button";
      button.dataset.cartOpen = "";
      const badge = createEl("span", "cart-count", "0");
      badge.dataset.cartCount = "";
      button.append(document.createTextNode("Cart "), badge);
      nav.append(button);
    }

    let drawer = document.getElementById("cartDrawer");
    if (drawer) return;

    drawer = createEl("div", "cart-drawer");
    drawer.id = "cartDrawer";
    drawer.hidden = true;
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Shopping cart");

    const backdrop = createEl("button", "cart-backdrop");
    backdrop.type = "button";
    backdrop.dataset.cartClose = "";
    backdrop.setAttribute("aria-label", "Close cart");

    const panel = createEl("div", "cart-panel");
    panel.append(createEl("h2", "", "Your cart"));

    const items = createEl("div");
    items.id = "cartItems";
    panel.append(items);

    const summary = createEl("div", "cart-summary");
    summary.append(createEl("span", "", "Total"), createEl("strong", "", "Rs. 0"));
    summary.querySelector("strong").id = "cartTotal";
    panel.append(summary);

    const clear = createEl("button", "btn ghost");
    clear.type = "button";
    clear.id = "clearCart";
    clear.textContent = "Clear cart";
    clear.style.width = "100%";
    panel.append(clear);

    const close = createEl("button", "btn");
    close.type = "button";
    close.dataset.cartClose = "";
    close.textContent = "Continue shopping";
    close.style.cssText = "width:100%;margin-top:10px";
    panel.append(close);

    drawer.append(backdrop, panel);
    document.body.append(drawer);
  }

  function initAddButtons() {
    document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
      if (button.dataset.bound === "true") return;
      button.dataset.bound = "true";
      button.addEventListener("click", () => {
        addToCart(button.dataset.addToCart, 1);
        const original = button.dataset.originalText || button.textContent;
        button.dataset.originalText = original;
        button.textContent = "Added ✓";
        window.setTimeout(() => {
          button.textContent = original;
        }, 1100);
      });
    });
  }

  function makeProductCard(product) {
    const card = createEl("article", "card product-card");

    const art = createEl("div", "product-art", product.mark);
    art.setAttribute("aria-hidden", "true");

    const tag = createEl("span", "tag", `${CATEGORY_LABELS[product.category]} · ${product.tag}`);
    const title = createEl("h3", "", product.name);
    const desc = createEl("p", "product-desc muted", product.description);
    const footer = createEl("div", "product-card-footer");
    const price = createEl("strong", "", formatPrice(product.price));

    const actions = createEl("div");
    actions.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";

    const details = createEl("a", "btn ghost", "Details");
    details.href = `sports-product.html?id=${encodeURIComponent(product.id)}`;

    const add = createEl("button", "btn", "Add to cart");
    add.type = "button";
    add.dataset.addToCart = product.id;

    actions.append(details, add);
    footer.append(price, actions);
    card.append(art, tag, title, desc, footer);
    return card;
  }

  function renderProducts(container, category = "all", query = "") {
    if (!container) return;
    const term = query.trim().toLowerCase();
    const products = PRODUCTS.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const haystack = `${product.name} ${product.description} ${product.tag} ${CATEGORY_LABELS[product.category]}`;
      return matchesCategory && (!term || haystack.toLowerCase().includes(term));
    });

    if (products.length) {
      container.replaceChildren(...products.map(makeProductCard));
    } else {
      container.replaceChildren(
        createEl("p", "empty-state", "No products match that filter and search.")
      );
    }

    initAddButtons();
    updateCartBadges();

    const count = document.getElementById("resultCount");
    if (count) {
      count.textContent = `${products.length} product${products.length === 1 ? "" : "s"}`;
    }
  }

  function initShop() {
    const container = document.getElementById("products");
    if (!container) return;

    const search = document.getElementById("productSearch");
    let activeCategory = "all";

    renderProducts(container, activeCategory, search?.value || "");

    document.querySelectorAll("#filters button").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll("#filters button").forEach((b) => b.classList.remove("active"));
        button.classList.add("active");
        activeCategory = button.dataset.category || "all";
        renderProducts(container, activeCategory, search?.value || "");
      });
    });

    search?.addEventListener("input", () => {
      renderProducts(container, activeCategory, search.value);
    });
  }

  function renderCartItems() {
    const wrap = document.getElementById("cartItems");
    if (!wrap) return;

    const cart = getCart();
    const entries = Object.entries(cart);

    if (!entries.length) {
      wrap.replaceChildren(
        createEl("p", "empty-state", "Your cart is empty. Add a product to see it here.")
      );
    } else {
      wrap.replaceChildren(
        ...entries.map(([id, qty]) => {
          const product = productById(id);
          const row = createEl("div", "cart-item");

          const info = createEl("div");
          info.append(
            createEl("strong", "", product.name),
            createEl("small", "", `${formatPrice(product.price)} each`)
          );

          const controls = createEl("div", "cart-qty");

          const minus = createEl("button", "", "−");
          minus.type = "button";
          minus.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
          minus.addEventListener("click", () => renderCartFrom(setCartQty(id, qty - 1)));

          const value = createEl("span", "", String(qty));

          const plus = createEl("button", "", "+");
          plus.type = "button";
          plus.setAttribute("aria-label", `Increase quantity of ${product.name}`);
          plus.addEventListener("click", () => renderCartFrom(setCartQty(id, qty + 1)));

          const remove = createEl("button", "", "×");
          remove.type = "button";
          remove.setAttribute("aria-label", `Remove ${product.name} from cart`);
          remove.addEventListener("click", () => renderCartFrom(setCartQty(id, 0)));

          controls.append(minus, value, plus, remove);
          row.append(info, controls);
          return row;
        })
      );
    }

    const total = document.getElementById("cartTotal");
    if (total) total.textContent = formatPrice(cartTotal(cart));
  }

  function renderCartFrom(cart) {
    updateCartBadges(cart);
    renderCartItems();
  }

  function initCartDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const open = document.querySelector("[data-cart-open]");
    if (!drawer || !open) return;

    open.addEventListener("click", () => {
      renderCartItems();
      drawer.hidden = false;
      drawer.querySelector(".cart-panel button")?.focus();
    });

    drawer.querySelectorAll("[data-cart-close]").forEach((el) => {
      el.addEventListener("click", () => {
        drawer.hidden = true;
        open.focus();
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        drawer.hidden = true;
        open.focus();
      }
    });

    document.getElementById("clearCart")?.addEventListener("click", () => {
      saveCart({});
      renderCartItems();
    });

    updateCartBadges();
  }

  function initProductDetail() {
    const stage = document.getElementById("productDetail");
    if (!stage) return;

    const id = new URLSearchParams(window.location.search).get("id");
    const product = productById(id);

    if (!product) {
      const notice = createEl("div", "notice");
      notice.append(
        createEl("div", "mark", "!"),
        createEl("h3", "", "Product not found"),
        createEl("p", "muted", "Choose a product from the shop page.")
      );
      stage.replaceChildren(notice);
      return;
    }

    const art = createEl("div", "product-detail-art", product.mark);
    art.setAttribute("aria-hidden", "true");

    const info = createEl("div");
    const kicker = createEl("p", "kicker", `${CATEGORY_LABELS[product.category]} / ${product.tag}`);
    const title = createEl("h1", "", product.name);
    const desc = createEl("p", "muted", product.detail);
    desc.style.marginTop = "14px";
    const price = createEl("p", "", formatPrice(product.price));
    price.style.cssText = "margin:22px 0;font:700 20px 'Space Mono',monospace;color:var(--accent)";

    const actions = createEl("div", "toolbar");
    const add = createEl("button", "btn", "Add to cart");
    add.type = "button";
    add.dataset.addToCart = product.id;
    const back = createEl("a", "btn ghost", "Back to shop");
    back.href = "sports-shop.html";
    actions.append(add, back);

    info.append(kicker, title, desc, price, actions);
    stage.replaceChildren(art, info);
    initAddButtons();
    updateCartBadges();
  }

  function init() {
    ensureStoreChrome();
    initShop();
    initProductDetail();
    initAddButtons();
    initCartDrawer();
    updateCartBadges();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
