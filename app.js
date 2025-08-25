/* =========================================================
  app.js — Single-file JS bundle for Nexus Gaming Portal
  - Contains games database (140 entries)
  - Renders Games / Free Games / Store
  - Search, sort, simple filters
  - Cart system (localStorage) with add/remove/change qty
  - Smooth same-page nav, mobile menu toggle
  - Community / Contact / Newsletter form handlers (demo)
  - Toast notifications + minimal UX helpers
  Drop this file into your project and include it after the page HTML.
========================================================= */

(() => {
  "use strict";

  /* ---------------- Utilities ---------------- */
  const $ = (sel, root = document) => root && root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from((root || document).querySelectorAll(sel));
  const on = (el, ev, fn) => el && el.addEventListener(ev, fn);
  const formatPrice = n => (Number(n) === 0 ? "FREE" : `$${Number(n).toFixed(2)}`);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* ---------------- Games Data (140 entries) ----------------
     - images assume paths you will provide in /images/ or use placeholders
     - some entries are real famous titles, remainder are seeded filler
  ------------------------------------------------------------- */
  const gamesData = [
    { id: 1, title: "Minecraft", price: 26.00, image: "images/minecraft.jpg", link: "https://www.minecraft.net/", tags: ["sandbox"], description: "Build, explore and survive in a blocky world." },
    { id: 2, title: "Fortnite", price: 0, image: "images/fortnite.jpg", link: "https://www.epicgames.com/fortnite/", tags: ["battle-royale"], description: "Battle Royale with constant updates and live events." },
    { id: 3, title: "Among Us", price: 4.99, image: "images/amongus.jpg", link: "https://www.innersloth.com/gameAmongUs.php", tags: ["party"], description: "Social deduction multiplayer party game." },
    { id: 4, title: "Valorant", price: 0, image: "images/valorant.jpg", link: "https://playvalorant.com/", tags: ["tactical"], description: "5v5 tactical hero shooter." },
    { id: 5, title: "GTA V (Premium)", price: 19.99, image: "images/gtav.jpg", link: "https://www.rockstargames.com/V/", tags: ["open-world"], description: "Open-world action, GTA Online included." },
    { id: 6, title: "Elden Ring", price: 59.99, image: "images/eldenring.jpg", link: "https://en.bandainamcoent.eu/elden-ring/elden-ring", tags: ["RPG","soulslike"], description: "FromSoftware open-world action RPG." },
    { id: 7, title: "Cyberpunk 2077", price: 29.99, image: "images/cyberpunk2077.jpg", link: "https://www.cyberpunk.net/", tags: ["RPG"], description: "Futuristic open world RPG." },
    { id: 8, title: "The Witcher 3", price: 14.99, image: "images/witcher3.jpg", link: "https://thewitcher.com/en/witcher3", tags: ["RPG"], description: "Story-driven fantasy RPG." },
    { id: 9, title: "Overwatch 2", price: 0, image: "images/overwatch2.jpg", link: "https://playoverwatch.com/", tags: ["hero-shooter"], description: "Team-based hero shooter." },
    { id: 10, title: "League of Legends", price: 0, image: "images/lol.jpg", link: "https://www.leagueoflegends.com/", tags: ["MOBA"], description: "Competitive MOBA with deep roster." },
    { id: 11, title: "Dota 2", price: 0, image: "images/dota2.jpg", link: "https://www.dota2.com/", tags: ["MOBA"], description: "Complex strategic MOBA." },
    { id: 12, title: "PUBG: Battlegrounds", price: 0, image: "images/pubg.jpg", link: "https://pubg.com/", tags: ["battle-royale"], description: "Realistic battle royale." },
    { id: 13, title: "Apex Legends", price: 0, image: "images/apex.jpg", link: "https://www.ea.com/games/apex-legends", tags: ["battle-royale"], description: "Squad-based hero shooter." },
    { id: 14, title: "Roblox", price: 0, image: "images/roblox.jpg", link: "https://www.roblox.com/", tags: ["ugc"], description: "User-generated worlds & games." },
    { id: 15, title: "Stardew Valley", price: 14.99, image: "images/stardew.jpg", link: "https://www.stardewvalley.net/", tags: ["cozy","farming"], description: "Relaxing farming and life sim." },
    { id: 16, title: "Hades", price: 24.99, image: "images/hades.jpg", link: "https://www.supergiantgames.com/games/hades/", tags: ["roguelike"], description: "Story-driven roguelike action." },
    { id: 17, title: "Cuphead", price: 19.99, image: "images/cuphead.jpg", link: "https://cupheadgame.com/", tags: ["platformer"], description: "Challenging boss-run shooter with hand-drawn art." },
    { id: 18, title: "Terraria", price: 9.99, image: "images/terraria.jpg", link: "https://terraria.org/", tags: ["sandbox"], description: "2D crafting and exploration sandbox." },
    { id: 19, title: "Hollow Knight", price: 14.99, image: "images/hollowknight.jpg", link: "https://hollowknight.com/", tags: ["metroidvania"], description: "Beautiful, challenging adventure." },
    { id: 20, title: "Monster Hunter: World", price: 19.99, image: "images/mhw.jpg", link: "https://www.monsterhunter.com/world/", tags: ["co-op"], description: "Hunt huge monsters solo or with friends." },
    { id: 21, title: "Rocket League", price: 0, image: "images/rocketleague.jpg", link: "https://www.rocketleague.com/", tags: ["sports"], description: "Soccer with rocket-powered cars." },
    { id: 22, title: "Sea of Thieves", price: 19.99, image: "images/seaofthieves.jpg", link: "https://www.seaofthieves.com/", tags: ["adventure"], description: "Pirate co-op and exploration." },
    { id: 23, title: "Destiny 2", price: 0, image: "images/destiny2.jpg", link: "https://www.bungie.net/", tags: ["looter-shooter"], description: "Co-op looter-shooter with raids." },
    { id: 24, title: "Forza Horizon 5", price: 39.99, image: "images/forza5.jpg", link: "https://forza.net/horizon", tags: ["racing"], description: "Open-world racing festival." },
    { id: 25, title: "FIFA (EA FC)", price: 49.99, image: "images/fc.jpg", link: "https://www.ea.com/games/fifa", tags: ["sports"], description: "Top football simulator." },
    { id: 26, title: "NBA 2K", price: 49.99, image: "images/nba2k.jpg", link: "https://nba.2k.com/", tags: ["sports"], description: "Basketball sim with MyCareer." },
    { id: 27, title: "Red Dead Redemption 2", price: 39.99, image: "images/rdr2.jpg", link: "https://www.rockstargames.com/reddeadredemption2", tags: ["open-world"], description: "Epic western single-player story." },
    { id: 28, title: "Persona 5 Royal", price: 39.99, image: "images/persona5.jpg", link: "https://atlus.com/persona5", tags: ["JRPG"], description: "Stylish JRPG with social sim elements." },
    { id: 29, title: "Sekiro: Shadows Die Twice", price: 39.99, image: "images/sekiro.jpg", link: "https://www.sekirothegame.com/", tags: ["soulslike"], description: "Punishing precision combat." },
    { id: 30, title: "Dark Souls III", price: 29.99, image: "images/ds3.jpg", link: "https://www.darksouls.jp/ds3/", tags: ["soulslike"], description: "Challenging action RPG from FromSoftware." },
    { id: 31, title: "Baldur's Gate 3", price: 59.99, image: "images/bg3.jpg", link: "https://baldursgate3.game/", tags: ["CRPG"], description: "Deep D&D inspired RPG." },
    { id: 32, title: "Diablo IV", price: 59.99, image: "images/diablo4.jpg", link: "https://diablo4.blizzard.com/", tags: ["ARPG"], description: "Dark looter ARPG." },
    { id: 33, title: "Starfield", price: 69.99, image: "images/starfield.jpg", link: "https://bethesda.net/game/starfield", tags: ["RPG","space"], description: "Bethesda space exploration RPG." },
    { id: 34, title: "Sims 4", price: 19.99, image: "images/sims4.jpg", link: "https://www.ea.com/games/the-sims/the-sims-4", tags: ["life-sim"], description: "Create lives, build homes." },
    { id: 35, title: "Chess.com (App)", price: 0, image: "images/chess.jpg", link: "https://www.chess.com/", tags: ["strategy"], description: "Play chess online with millions." },
    { id: 36, title: " Ori and the Will of the Wisps", price: 29.99, image: "images/ori.jpg", link: "https://www.orithegame.com/", tags: ["platformer"], description: "Beautiful platform-adventure." },
    { id: 37, title: "Metroid Dread", price: 59.99, image: "images/metroiddread.jpg", link: "https://metroid.nintendo.com/", tags: ["action"], description: "Modern Metroidvania action." },
    { id: 38, title: "Animal Crossing: New Horizons", price: 59.99, image: "images/animalcrossing.jpg", link: "https://www.animal-crossing.com/new-horizons/", tags: ["cozy"], description: "Island life and customization." },
    { id: 39, title: "Mario Kart 8 Deluxe", price: 59.99, image: "images/mariokart8.jpg", link: "https://www.nintendo.com/games/detail/mario-kart-8-deluxe-switch/", tags: ["racing"], description: "Arcade racing fun for all ages." },
    { id: 40, title: "The Last of Us Part I", price: 69.99, image: "images/tlou.jpg", link: "https://www.playstation.com/en-us/games/the-last-of-us-part-i/", tags: ["story"], description: "Remake of the story-driven masterpiece." },
    { id: 41, title: "God of War", price: 39.99, image: "images/godofwar.jpg", link: "https://www.playstation.com/en-us/games/god-of-war/", tags: ["action"], description: "Cinematic action-adventure." },
    { id: 42, title: "Horizon Forbidden West", price: 49.99, image: "images/horizon.jpg", link: "https://www.playstation.com/en-us/games/horizon-forbidden-west/", tags: ["open-world"], description: "Robotic beasts and lush landscapes." },
    { id: 43, title: "Minecraft Dungeons", price: 19.99, image: "images/minecraftd.jpg", link: "https://www.minecraft.net/en-us/about-dungeons", tags: ["dungeon-crawler"], description: "Action-adventure set in the Minecraft universe." },
    { id: 44, title: "MAFIA: Definitive Edition", price: 19.99, image: "images/mafia.jpg", link: "https://mafiagame.com/", tags: ["story"], description: "Remake of the classic crime epic." },
    { id: 45, title: "Persona 4 Golden", price: 29.99, image: "images/p4g.jpg", link: "https://atlus.com/p4g", tags: ["JRPG"], description: "Beloved JRPG with social links." },
    { id: 46, title: "Slay the Spire", price: 24.99, image: "images/slaythespire.jpg", link: "https://www.megacrit.com/", tags: ["deckbuilder"], description: "Deckbuilding roguelike." },
    { id: 47, title: "FTL: Faster Than Light", price: 9.99, image: "images/ftl.jpg", link: "http://www.subsetgames.com/ftl.html", tags: ["roguelike"], description: "Space ship rogue-lite strategy." },
    { id: 48, title: "Don't Starve Together", price: 9.99, image: "images/dontstarve.jpg", link: "https://www.kleientertainment.com/games/dont-starve-together", tags: ["survival"], description: "Co-op survival with dark charm." },
    { id: 49, title: "Rainbow Six Siege", price: 7.99, image: "images/r6s.jpg", link: "https://www.ubisoft.com/game/rainbow-six/siege", tags: ["tactical"], description: "Operator-based destructible maps." },
    { id: 50, title: "Dead by Daylight", price: 19.99, image: "images/deadbydaylight.jpg", link: "https://deadbydaylight.com/", tags: ["horror"], description: "Asymmetric horror multiplayer." },
    // ... we will add filler entries up to 140 to avoid manually writing each famous title
  ];

  // fill up to 140 entries (unique ids & placeholder images) -- adjust path to your placeholders
  const START_ID = gamesData.length + 1;
  const TARGET = 140;
  for (let i = START_ID; i <= TARGET; i++) {
    gamesData.push({
      id: i,
      title: `Arcade Legends ${i}`,
      price: (i % 7 === 0) ? 0 : Number((Math.random() * 45 + 4.99).toFixed(2)),
      image: `images/placeholders/placeholder_${(i % 12) + 1}.png`,
      link: `https://example.com/game/${i}`,
      tags: ["arcade"],
      description: `Fast-paced action & arcade fun in Arcade Legends ${i}.`
    });
  }

  /* ---------------- Cart (localStorage) ---------------- */
  const CART_KEY = "nexus_cart_v1";
  let cart = [];

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      cart = raw ? JSON.parse(raw) : [];
    } catch (e) {
      cart = [];
    }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function cartCount() { return cart.reduce((s, it) => s + (it.qty || 1), 0); }
  function cartTotal() { return cart.reduce((s, it) => s + ((it.price || 0) * (it.qty || 1)), 0); }

  /* ---------------- Tiny Toast ---------------- */
  let toastTimer = null;
  function doToast(msg, ms = 1400) {
    let el = document.getElementById("nexus_toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "nexus_toast";
      el.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:rgba(10,10,18,0.9);color:#fff;padding:10px 14px;border-radius:10px;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.4);opacity:0;transition:opacity .18s;";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.style.opacity = "0", ms);
  }

  /* ---------------- Rendering Helpers ---------------- */
  function cardHTML(g, showBuy = true) {
    const isFree = Number(g.price) === 0;
    const priceBadge = isFree ? `<span class="pill free">FREE</span>` : `<span class="pill price">${formatPrice(g.price)}</span>`;
    const actions = isFree
      ? `<button class="btn play-btn" data-play="${encodeURI(g.link)}">Play</button>`
      : (showBuy ? `<button class="btn buy-btn" data-add="${g.id}">Buy ${formatPrice(g.price)}</button>` : "");

    return `
      <div class="card game-card" data-id="${g.id}">
        <div class="media" style="position:relative">
          <img src="${g.image}" alt="${g.title}" loading="lazy" style="width:100%;height:140px;object-fit:cover;border-radius:10px;" onerror="this.onerror=null;this.src='images/placeholders/placeholder_1.png'">
          <div style="position:absolute;left:10px;bottom:10px">${priceBadge}</div>
        </div>
        <div class="body" style="padding:10px 6px">
          <h3 style="font-size:16px;margin:6px 0">${g.title}</h3>
          <p style="font-size:13px;color:#cfcfff;height:36px;overflow:hidden">${(g.description||"").slice(0,120)}</p>
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
            ${actions}
            <a class="btn btn-light" href="${g.link}" target="_blank" rel="noopener">Details</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderListTo(containerIds, list, opts = {}) {
    const html = list.map(g => cardHTML(g, opts.showBuy !== false)).join("");
    (Array.isArray(containerIds) ? containerIds : [containerIds]).forEach(cid => {
      const root = document.getElementById(cid);
      if (root) root.innerHTML = html;
    });

    // wire buttons
    $$("[data-add]").forEach(btn => {
      on(btn, "click", (e) => {
        const id = btn.getAttribute("data-add");
        addToCart(id);
      });
    });
    $$("[data-play]").forEach(btn => {
      on(btn, "click", () => {
        const link = btn.getAttribute("data-play");
        window.open(link, "_blank");
      });
    });
  }

  /* ---------------- Load specific areas ---------------- */
  function loadAllGames() {
    const gridCandidates = ["games-grid", "games-list", "games-container"];
    const target = gridCandidates.map(id => document.getElementById(id)).find(Boolean);
    if (!target) return;
    // default: show all games sorted by popularity-ish (free first)
    const list = [...gamesData].sort((a,b) => (Number(a.price) === 0 ? -1 : 1) - (Number(b.price) === 0 ? -1 : 1));
    renderListTo(target.id, list, { showBuy: true });
  }

  function loadFreeGames() {
    const gridCandidates = ["free-games-grid", "free-games-list", "free-games-container"];
    const target = gridCandidates.map(id => document.getElementById(id)).find(Boolean);
    if (!target) return;
    const list = gamesData.filter(g => Number(g.price) === 0);
    renderListTo(target.id, list, { showBuy: false });
  }

  function loadStore() {
    const gridCandidates = ["store-items", "store-grid", "store-list"];
    const target = gridCandidates.map(id => document.getElementById(id)).find(Boolean);
    if (!target) return;
    const list = gamesData.filter(g => Number(g.price) > 0);
    renderListTo(target.id, list, { showBuy: true });
  }

  /* ---------------- Cart API ---------------- */
  function findCartIndex(id) {
    return cart.findIndex(c => Number(c.id) === Number(id));
  }

  function addToCart(id) {
    const gid = Number(id);
    const game = gamesData.find(g => Number(g.id) === gid);
    if (!game) { doToastSafe("Game not found"); return; }
    const idx = findCartIndex(gid);
    if (idx === -1) cart.push({ ...game, qty: 1 });
    else cart[idx].qty = (cart[idx].qty || 1) + 1;
    saveCart();
    renderCart();
    doToastSafe(`${game.title} added to cart`);
  }

  function removeFromCart(id) {
    const idx = findCartIndex(id);
    if (idx > -1) { cart.splice(idx,1); saveCart(); renderCart(); doToastSafe("Removed from cart"); }
  }

  function changeQty(id, delta) {
    const idx = findCartIndex(id);
    if (idx === -1) return;
    cart[idx].qty = clamp((cart[idx].qty || 1) + delta, 1, 999);
    saveCart();
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveCart();
    renderCart();
  }

  /* ---------------- Render Cart ----------------
     - Looks for elements: #cart, #cartItems, #cartDrawer, #cartSubtotal
  ------------------------------------------------- */
  function renderCart() {
    const rootCandidates = ["cart", "cartItems", "cartItemsContainer", "cart-container"];
    const root = rootCandidates.map(id => document.getElementById(id)).find(Boolean);
    const cartCountEls = [...$$("#cartCount"), ...$$(".cart-count"), document.querySelector("#cartCount")].filter(Boolean);
    const subtotalEls = [document.getElementById("cartSubtotal"), document.getElementById("cart-total"), ...$$(".cart-subtotal")].filter(Boolean);

    cartCountEls.forEach(el => { el.textContent = String(cartCount()); });
    subtotalEls.forEach(el => { el.textContent = formatPrice(cartTotal()); });

    if (!root) return;
    if (cart.length === 0) {
      root.innerHTML = `<div class="empty" style="padding:18px;color:#b9b9d9">Your cart is empty.</div>`;
      return;
    }
    root.innerHTML = cart.map(item => `
      <div class="cart-row" style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px dashed rgba(255,255,255,.04)">
        <img src="${item.image}" alt="${item.title}" style="width:64px;height:44px;object-fit:cover;border-radius:6px" onerror="this.onerror=null;this.src='images/placeholders/placeholder_1.png'">
        <div style="flex:1">
          <div style="font-weight:700">${item.title}</div>
          <div style="color:#cfcfff;font-size:13px">${formatPrice(item.price)} • qty: ${item.qty || 1}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          <div>
            <button data-inc="${item.id}" style="padding:6px;border-radius:6px">+1</button>
            <button data-dec="${item.id}" style="padding:6px;border-radius:6px">−1</button>
          </div>
          <button data-rem="${item.id}" style="padding:6px;border-radius:6px;background:transparent;color:#ff88c9;border:1px solid rgba(255,255,255,.04)">Remove</button>
        </div>
      </div>
    `).join("") + `
      <div style="padding:12px 0;display:flex;justify-content:space-between;align-items:center">
        <div><strong>Total</strong></div>
        <div><strong>${formatPrice(cartTotal())}</strong></div>
      </div>
      <div style="display:flex;gap:8px">
        <button id="checkoutBtn" style="flex:1;padding:10px;border-radius:8px;background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff;border:none">Checkout</button>
        <button id="clearCartBtn" style="padding:10px;border-radius:8px;background:transparent;border:1px solid rgba(255,255,255,.06);color:#fff">Clear</button>
      </div>
    `;

    // wire cart buttons
    root.querySelectorAll("[data-rem]").forEach(b => on(b, "click", () => removeFromCart(b.getAttribute("data-rem"))));
    root.querySelectorAll("[data-inc]").forEach(b => on(b, "click", () => changeQty(b.getAttribute("data-inc"), +1)));
    root.querySelectorAll("[data-dec]").forEach(b => on(b, "click", () => changeQty(b.getAttribute("data-dec"), -1)));
    on(document.getElementById("clearCartBtn"), "click", () => { if (confirm("Empty cart?")) clearCart(); });
    on(document.getElementById("checkoutBtn"), "click", () => {
      if (!cart.length) { doToastSafe("Cart is empty"); return; }
      // Demo checkout
      doToastSafe("Checkout flow is a demo — integrate payment here");
    });
  }

  /* ---------------- Small UX helpers ---------------- */
  function doToastSafe(msg) { try { doToast(msg); } catch (e) { alert(msg); } }
  function doToast(msg) { doToast(msg, 1400); } // wrapper (keeps API simple)

  /* Because doToast was defined earlier under doToast & doToastSafe naming differences, ensure single function */
  function doToast(msg, ms = 1400) { doToastInternal(msg, ms); }
  function doToastInternal(msg, ms = 1400) {
    // minimal toast (re-use previously created el if any)
    let el = document.getElementById("nexus_toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "nexus_toast";
      el.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:rgba(10,10,18,0.92);color:#fff;padding:10px 14px;border-radius:10px;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.4);opacity:0;transition:opacity .18s;";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.style.opacity = "0", ms);
  }

  /* ---------------- Forms (demo handlers) ---------------- */
  function initForms() {
    const communityForm = document.getElementById("postForm") || document.getElementById("community-form");
    if (communityForm) {
      on(communityForm, "submit", (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(communityForm).entries());
        doToastSafe("Post submitted to community (demo)");
        communityForm.reset();
        // optionally render in a local feed area if present
        const feed = document.getElementById("community-feed");
        if (feed) {
          const el = document.createElement("div");
          el.className = "glass rounded-2xl p-4";
          el.innerHTML = `<div style="font-weight:700">${data.postTitle || 'Untitled'}</div><div style="color:#cfcfff">${data.postBody || ''}</div>`;
          feed.prepend(el);
        }
      });
    }

    const contactForm = document.getElementById("contactForm") || document.getElementById("contact-form");
    if (contactForm) {
      on(contactForm, "submit", (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(contactForm).entries());
        doToastSafe("Thanks — message sent (demo)");
        contactForm.reset();
      });
    }

    const newsletter = document.getElementById("newsletterForm") || document.getElementById("newsletter-form");
    if (newsletter) {
      on(newsletter, "submit", (e) => {
        e.preventDefault();
        doToastSafe("Subscribed to newsletter (demo)");
        newsletter.reset();
      });
    }
  }

  /* ---------------- Mobile menu & smooth anchors ---------------- */
  function initNavUX() {
    // mobile menu
    const mobileBtn = document.getElementById("mobileMenuBtn") || document.getElementById("menu-button");
    const mobileMenu = document.getElementById("mobileMenu") || document.getElementById("mobile-menu");
    if (mobileBtn && mobileMenu) {
      on(mobileBtn, "click", () => mobileMenu.classList.toggle("hidden"));
    }
    // smooth anchor handling
    $$("a[href^='#']").forEach(a => {
      on(a, "click", (e) => {
        const href = a.getAttribute("href");
        if (!href || href === "#" || href === "#!") return;
        const el = document.querySelector(href);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          if (mobileMenu) mobileMenu.classList.add("hidden");
        }
      });
    });
  }

  /* ---------------- Search/Sort UI (if present) ---------------- */
  function initSearchSort() {
    // Games search fields could be named searchAll, searchAllGames, game-search, etc.
    const searchIds = ["searchAll", "searchAllGames", "game-search", "gamesSearch", "searchGames"];
    const sortIds = ["sortAll", "sortAllGames", "sort-select", "gamesSort", "sortGames"];
    const filterIds = ["filterAll", "filterAllGames", "tag-filter", "gamesFilter"];

    const searchEl = searchIds.map(id => document.getElementById(id)).find(Boolean);
    const sortEl = sortIds.map(id => document.getElementById(id)).find(Boolean);
    const filterEl = filterIds.map(id => document.getElementById(id)).find(Boolean);
    const gamesGridEl = document.getElementById("games-grid") || document.getElementById("games-list") || document.getElementById("games-container");

    if (!gamesGridEl) return;

    function apply() {
      let q = searchEl ? (searchEl.value || "").trim().toLowerCase() : "";
      let sort = sortEl ? (sortEl.value || "") : "";
      let tag = filterEl ? (filterEl.value || "all") : "all";

      let list = [...gamesData];
      if (q) list = list.filter(g => (g.title + " " + (g.description||"")).toLowerCase().includes(q));
      if (tag && tag !== "all") list = list.filter(g => (g.tags || []).includes(tag));
      switch (sort) {
        case "price-asc": list.sort((a,b) => a.price - b.price); break;
        case "price-desc": list.sort((a,b) => b.price - a.price); break;
        case "az": list.sort((a,b) => a.title.localeCompare(b.title)); break;
        case "za": list.sort((a,b) => b.title.localeCompare(a.title)); break;
        default: list.sort((a,b) => (Number(a.price) === 0 ? -1 : 1) - (Number(b.price) === 0 ? -1 : 1));
      }
      renderListTo(gamesGridEl.id, list, { showBuy: true });
    }

    if (searchEl) on(searchEl, "input", debounce(apply, 200));
    if (sortEl) on(sortEl, "change", apply);
    if (filterEl) on(filterEl, "change", apply);

    // initial apply
    apply();
  }

  /* ---------------- init + boot ---------------- */
  function boot() {
    loadCart();
    initNavUX();
    initForms();
    initSearchSort();

    // Render main sections (if present)
    loadAllGames();
    loadFreeGames();
    loadStore();
    renderCart();

    // Expose API
    window.addToCart = addToCart;
    window.removeFromCart = removeFromCart;
    window.changeQty = changeQty;
    window.clearCart = clearCart;
    window.gamesData = gamesData;
  }

  // Run when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})();
