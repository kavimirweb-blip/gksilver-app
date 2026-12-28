/* GKSilver mobile app prototype. Hash-routed screens on the shared shop data. Payment, OTP and push are simulated. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = GK.money, img = (i, t) => GK.img(i, t), S = () => GK.settings();
  const Q = new URLSearchParams(location.search), DEMO = Q.has('demo');
  if (DEMO) document.documentElement.classList.add('still');
  if (Q.has('frame')) { document.documentElement.style.setProperty('--fake-top', '34px'); document.documentElement.style.setProperty('--fake-bot', '12px'); }
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('gka1_app_' + k)) ?? d; } catch (e) { return d; } }, set: (k, v) => localStorage.setItem('gka1_app_' + k, JSON.stringify(v)) };
  const pub = () => GK.products().filter(p => p.published !== false);
  // demo only: crossed-out MRP is a sample until the shop gives real MRPs
  const mrp = p => p.mrp || Math.ceil(p.price * 1.5 / 100) * 100 - 1, off = p => Math.round((1 - p.price / mrp(p)) * 100);
  const I = k => `<svg viewBox="0 0 24 24">${{
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S8 2 6.5 4.5 12 7 12 7zm0 0s4-5 5.500-2.500S12 7 12 7z"/>',
    heart: '<path d="M12 20s-7.500-4.6-9-9.200C2 7.500 4 5 7 5c2 0 3.500 1.200 5 3 1.500-1.800 3-3 5-3 3 0 5 2.500 4 5.800C19.500 15.400 12 20 12 20z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    bag: '<path d="M5 8h14l-1 13H6zM9 9V6a3 3 0 016 0v3"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', back: '<path d="M15 5l-7 7 7 7"/>', bell: '<path d="M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4"/>',
    sort: '<path d="M7 4v16M7 20l-3-3M17 20V4M17 4l3 3"/>', filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', share: '<path d="M12 3v12M8 7l4-4 4 4M5 12v9h14v-9"/>', chev: '<path d="M9 5l7 7-7 7"/>', box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>', pin: '<path d="M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>', star: '<path d="M12 4l2.400 5 5.600.700-4 3.800 1 5.500-5-2.700-5 2.700 1-5.500-4-3.800L9.600 9z"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-1 .700-1.500 1.200-1.500 2.500M12 17h.01"/>' }[k]}</svg>`;

  let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2000); };
  const sheet = html => { $('#pane').innerHTML = html; $('#sheet').classList.add('on'); };
  const shut = () => $('#sheet').classList.remove('on');
  const go = h => { shut(); if (location.hash === h) render(); else location.hash = h; };
  const cartN = () => GK.cart().reduce((a, c) => a + c.qty, 0) || '';

  function addToBag(id, size) {
    const p = GK.productById(id); if (!p || p.stock === 0) return toast('This piece is sold out'), false;
    const c = GK.cart(), l = c.find(x => x.pid === p.id && (x.size || null) === (size || null));
    if (l) { if (p.stock != null && l.qty >= p.stock) return toast('Only ' + p.stock + ' in stock'), false; l.qty++; } else c.push({ pid: p.id, size: size || null, qty: 1 });
    GK.saveCart(c); badges(); toast('Added to your bag'); return true;
  }
  const sizeSheet = (p, then) => sheet(`<h2>Choose a size</h2><div class="chips">${p.sizes.map(s => `<button class="chip" data-size="${esc(s)}" data-id="${p.id}" data-then="${then || ''}">${esc(s)}</button>`).join('')}</div><p style="margin-top:14px;color:var(--mute);font-size:12px">Not sure? Rings use Indian sizes. Exchange terms will be confirmed by the shop.</p>`);
  function badges() { $$('[data-bagn]').forEach(e => e.textContent = cartN()); }

  const card = p => `<article class="card"><a class="im" href="#/p/${p.slug}"><img loading="lazy" src="${img(p.imgs[0], true)}" alt="${esc(p.name)}">${p.stock === 0 ? '<span class="tag">Sold out</span>' : p.bestseller ? '<span class="tag">Bestseller</span>' : p.newArrival ? '<span class="tag">New</span>' : ''}<button class="heart ${GK.wish().includes(p.id) ? 'on' : ''}" data-wl="${p.id}" aria-label="Save ${esc(p.name)}">${I('heart')}</button></a>
    <div class="in"><a class="nm" href="#/p/${p.slug}">${esc(p.name)}</a><div class="pr"><b>${money(p.price)}</b><s>${money(mrp(p))}</s><em>${off(p)}% off</em></div><button class="add" data-add="${p.id}">${p.stock === 0 ? 'View' : 'Add to Cart'}</button></div></article>`;
  const bar = (title, right = '', back = true) => `<header class="bar">${back ? `<button class="ib" data-back aria-label="Back">${I('back')}</button>` : ''}<h1>${title}</h1>${right}</header>`;
  const bagBtn = () => `<button class="ib" data-go="#/bag" aria-label="Bag">${I('bag')}<i data-bagn>${cartN()}</i></button>`;
  const srBtn = () => `<button class="ib" data-go="#/search" aria-label="Search">${I('search')}</button>`;
  const empty = (icon, h, p, btn, to) => `<div class="empty">${I(icon)}<h2>${h}</h2><p>${p}</p><button class="btn" data-go="${to}">${btn}</button></div>`;
  const tile = (n, to, i) => `<button data-go="${to}"><img loading="lazy" src="${img(i, true)}" alt="">${esc(n)}</button>`;

  const LISTS = { all: ['All jewellery', () => true], new: ['New arrivals', p => p.newArrival], best: ['Bestsellers', p => p.bestseller], gifts: ['Gifts', p => p.giftable], men: ["For him", p => p.cat === 'men' || p.gender === 'men' || p.gender === 'unisex'] };
  GK.CATS.forEach(c => { if (!LISTS[c.k]) LISTS[c.k] = [c.n, p => p.cat === c.k]; });

  /* ---------- screens: each returns [html, after, tab] ---------- */
  const V = {
    splash: () => [`<div class="screen full"><div class="logo"><b>GK</b><span>Silver</span></div><p style="margin-top:12px;opacity:.75">Silver that stays with you</p></div>`, () => { if (!DEMO) setTimeout(() => location.hash === '#/splash' && location.replace(store.get('seen') ? '#/home' : '#/welcome/0'), 1400); }],
    welcome: n => {
      const s = [[22, 'Silver for every day', 'Earrings, rings, chains and more, in one place.'], [78, 'Gifting, done properly', 'Write a message, add gift wrap and keep the price private.'], [34, 'Know where it is', 'Follow your order from packing to your door.']][+n || 0];
      return [`<div class="screen onb"><img src="${img(s[0])}" alt=""><button class="skip" data-go="#/login">Skip</button><div class="tx"><div class="dots">${[0, 1, 2].map(k => `<i class="${k === +n ? 'on' : ''}"></i>`).join('')}</div><h2 class="serif">${s[1]}</h2><p>${s[2]}</p><button class="btn" data-go="${+n < 2 ? '#/welcome/' + (+n + 1) : '#/login'}">${+n < 2 ? 'Next' : 'Get started'}</button></div></div>`];
    },
    login: () => [`<div class="screen">${bar('Sign in', '<button style="font-weight:700;color:var(--wine);padding:8px 12px" data-guest>Skip</button>')}<div class="scroll pad"><h2 class="serif" style="font-size:28px;margin:18px 0 6px">Welcome to GKSilver</h2><p style="color:var(--mute);margin-bottom:22px">Sign in with your mobile number to save your wishlist and track orders.</p>
      <form id="lf" novalidate><div class="f"><label for="ph">Mobile number</label><input id="ph" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number"></div><div class="f" id="otpw" hidden><label for="otp">One-time code</label><input id="otp" inputmode="numeric" maxlength="4" placeholder="Demo: any 4 digits"></div><div class="err" id="le"></div><button class="btn">Get code</button></form></div></div>`, () => {
        $('#lf').onsubmit = e => { e.preventDefault(); const ph = $('#ph').value.trim(); if (!/^[6-9]\d{9}$/.test(ph)) return $('#le').textContent = 'Enter a valid 10-digit mobile number.'; if ($('#otpw').hidden) { $('#otpw').hidden = false; $('#le').textContent = ''; $('#lf button').textContent = 'Verify'; return toast('Demo: no SMS is sent'); } if (!/^\d{4}$/.test($('#otp').value)) return $('#le').textContent = 'Enter the 4-digit code.'; store.set('user', { phone: ph }); store.set('seen', 1); go('#/home'); };
      }],
    home: () => {
      const ps = pub(), pin = store.get('pin', '');
      const stories = [['New', '#/list/new', 61], ['Bestsellers', '#/list/best', 78], ...GK.CATS.slice(0, 8).map(c => [c.n.replace(' Jewellery', '').replace("Men's", 'Men'), '#/list/' + c.k, c.img])];
      const ban = [['New Arrivals', 'Shine every day', '#/list/new', 34, 'lt'], ['Rings', 'Ring in that everyday charm', '#/list/rings', 9, ''], ['Gift Store', 'Message card and gift wrap', '#/gifts', 78, 'lt']];
      return [`<div class="screen"><header class="bar"><div class="logo"><b>GK</b><span>Silver</span></div><button class="ib" data-go="#/notes" aria-label="Notifications">${I('bell')}</button><button class="ib" data-go="#/wishlist" aria-label="Wishlist">${I('heart')}</button>${bagBtn()}</header><div class="scroll">
      <button class="search" data-go="#/search">${I('search')}<span>Search "rings"</span></button><button class="pin" data-pin>${I('pin')}<b>${pin ? 'Deliver to ' + esc(pin) : 'Where to deliver?'}</b><span>${pin ? 'Change' : 'Add PIN code'} ▾</span></button>
      <div class="seg"><button class="on">All Silver</button><button data-go="#/list/men">For Him</button><button data-go="#/gifts">Gifts</button></div>
      <div class="hs">${stories.map(s => `<button class="story" data-go="${s[1]}"><i><img src="${img(s[2], true)}" alt=""></i>${esc(s[0])}</button>`).join('')}</div>
      <div class="hs" id="ban" style="margin-top:14px">${ban.map(b => `<button class="banner ${b[4]}" data-go="${b[2]}"><img src="${img(b[3])}" alt=""><div><h2 class="serif">${b[0]}</h2><p>${b[1]}</p><em>SHOP NOW</em></div></button>`).join('')}</div><div class="dots" id="bd">${ban.map((b, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      <div class="offer"><div><h3 class="serif" style="font-size:19px">The New Year Edit</h3><p style="font-size:12px">On orders from ${money(1999)}</p></div><div style="text-align:center"><b>10% OFF</b><code>WELCOME10</code></div></div>
      <div class="sh"><h2>Bestsellers</h2><button data-go="#/list/best">View all</button></div><div class="hs">${ps.filter(p => p.bestseller).slice(0, 8).map(card).join('')}</div>
      <div class="duo"><button data-go="#/list/men"><img src="${img(88, true)}" alt=""><b>Gifts for him</b></button><button data-go="#/gifts"><img src="${img(22, true)}" alt=""><b>Gifts for her</b></button></div>
      <div class="sh"><h2>Gifting made easy</h2></div><div class="price3">${[1499, 1999, 2999].map(v => `<button data-max="${v}">Under<b>${money(v)}</b></button>`).join('')}</div>
      <div class="sh"><h2>Just launched</h2><button data-go="#/list/new">View all</button></div><div class="grid">${ps.filter(p => p.newArrival).slice(0, 6).map(card).join('')}</div></div></div>`, () => {
        const b = $('#ban'); b.onscroll = () => { const n = Math.round(b.scrollLeft / (b.scrollWidth / ban.length)); $$('#bd i').forEach((d, i) => d.classList.toggle('on', i === n)); };
      }, 'home'];
    },
    cats: () => [`<div class="screen">${bar('Categories', srBtn() + bagBtn(), false)}<div class="scroll"><div class="tiles">${GK.CATS.map(c => tile(c.n, '#/list/' + c.k, c.img)).join('')}</div><div class="sh"><h2>Collections</h2></div><div class="tiles">${tile('New arrivals', '#/list/new', 61)}${tile('Bestsellers', '#/list/best', 14)}${tile('All jewellery', '#/list/all', 13)}</div></div></div>`, null, 'cats'],
    gifts: () => [`<div class="screen">${bar('Gift Store', srBtn() + bagBtn(), false)}<div class="scroll"><div class="pad"><div class="gcard"><p>Write it. We wrap it.</p><small>Your message goes on a card inside the box</small></div></div><div class="sh"><h2>By budget</h2></div><div class="price3">${[1499, 1999, 2999].map(v => `<button data-max="${v}">Under<b>${money(v)}</b></button>`).join('')}</div><div class="sh"><h2>Loved as gifts</h2><button data-go="#/list/gifts">View all</button></div><div class="grid">${pub().filter(p => p.giftable).slice(0, 8).map(card).join('')}</div></div></div>`, null, 'gifts'],
    list: k => {
      const def = LISTS[k] || LISTS.all, f = store.get('f', { sort: 'rec', max: 0, stock: false });
      let ps = pub().filter(def[1]).filter(p => (!f.max || p.price <= f.max) && (!f.stock || p.stock !== 0));
      if (f.sort === 'low') ps.sort((a, b) => a.price - b.price); if (f.sort === 'high') ps.sort((a, b) => b.price - a.price); if (f.sort === 'new') ps.sort((a, b) => !!b.newArrival - !!a.newArrival);
      return [`<div class="screen">${bar(def[0] + (f.max ? ' under ' + money(f.max) : ''), srBtn() + bagBtn())}<div class="fsbar"><button data-sort>${I('sort')}Sort</button><button data-filter>${I('filter')}Filter${f.max || f.stock ? ' •' : ''}</button></div><div class="scroll" style="padding-top:12px"><p style="padding:0 16px 10px;color:var(--mute);font-size:12px">${ps.length} pieces</p>${ps.length ? `<div class="grid">${ps.map(card).join('')}</div>` : `<div class="empty">${I('filter')}<h2>Nothing matches</h2><p>Try a different price.</p><button class="btn" data-clear>Clear filters</button></div>`}</div></div>`];
    },
    search: () => [`<div class="screen">${bar('Search')}<label class="search">${I('search')}<input id="q" placeholder="Rings, hoops, payal..." autocomplete="off"></label><div class="scroll" id="res"></div></div>`, () => {
      const draw = v => { const t = v.trim().toLowerCase(); const r = t ? pub().filter(p => (p.name + ' ' + p.sub + ' ' + p.cat + ' ' + p.style).toLowerCase().includes(t)) : []; $('#res').innerHTML = !t ? `<div class="pad"><h3 style="margin-bottom:10px">Popular</h3><div class="chips">${['Hoops', 'Pendant', 'Ring', 'Anklet', 'Chain', 'Bracelet'].map(x => `<button class="chip" data-q="${x}">${x}</button>`).join('')}</div></div>` : r.length ? `<div class="grid" style="padding-top:8px">${r.map(card).join('')}</div>` : `<div class="empty">${I('search')}<h2>No matches</h2><p>Try a category such as rings.</p></div>`; };
      $('#q').oninput = e => draw(e.target.value); $('#res').addEventListener('click', e => { const c = e.target.closest('[data-q]'); if (c) { $('#q').value = c.dataset.q; draw(c.dataset.q); } }); draw(''); if (!DEMO) $('#q').focus();
    }],
    p: slug => {
      const p = GK.product(slug); if (!p) return V.home();
      const fee = (S().giftWrap.find(w => w.id === 'signature') || { fee: 199 }).fee, w = GK.wish().includes(p.id), pin = store.get('pin', '');
      return [`<div class="screen">${bar('', `<button class="ib" data-share aria-label="Share">${I('share')}</button><button class="ib" data-wl="${p.id}" aria-label="Save" style="color:var(--wine)">${I('heart')}</button>${bagBtn()}`)}<div class="scroll"><div class="gal" id="gal">${p.imgs.map(i => `<img src="${img(i)}" alt="${esc(p.name)}">`).join('')}</div><div class="dots" id="gd">${p.imgs.length > 1 ? p.imgs.map((x, i) => `<i class="${i ? '' : 'on'}"></i>`).join('') : ''}</div><div class="pad">
        <div class="big"><b>${money(p.price)}</b><s>${money(mrp(p))}</s><em>${off(p)}% off</em></div><p style="color:var(--mute);margin-top:6px">${esc(p.name)} · Silver</p><p style="font-size:11px;color:var(--mute)">Taxes to be confirmed by the shop</p>
        ${p.price >= 1999 ? `<div class="coupon">Get it for ${money(Math.round(p.price * .9))} with WELCOME10</div>` : ''}
        ${p.giftable ? `<label class="box row"><input type="checkbox" class="check" id="wr" ${store.get('wrap') ? 'checked' : ''}><span>Make it special: signature gift wrap for ${money(fee)}</span></label>` : ''}
        <div class="box"><h3>Delivery</h3><button class="row" data-pin>${I('pin')}<span style="flex:1">${pin ? 'PIN ' + esc(pin) + ': the shop will confirm delivery time' : 'Add your PIN code'}</span>${I('chev')}</button></div>
        <div class="box"><h3>GKSilver assures you</h3><div class="three"><div><i>✦</i>Gift ready box</div><div><i>✉</i>Message card</div><div><i>↺</i>Returns: to be confirmed</div></div></div>
        <div class="box"><h3>About this piece</h3><p>${esc(p.desc)}</p></div></div>
        <div class="sh"><h2>You may also like</h2></div><div class="hs">${pub().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 6).map(card).join('')}</div></div>
        <div class="dock">${p.stock === 0 ? '<button class="btn" data-notify>Tell me when it is back</button>' : `<button class="btn alt" data-buy="${p.id}">Buy now</button><button class="btn" data-add="${p.id}">Add to bag</button>`}</div></div>`, () => {
          const g = $('#gal'); g.onscroll = () => { const n = Math.round(g.scrollLeft / g.clientWidth); $$('#gd i').forEach((d, i) => d.classList.toggle('on', i === n)); };
          const wr = $('#wr'); if (wr) wr.onchange = () => store.set('wrap', wr.checked);
        }];
    },
    wishlist: () => { const ps = GK.wish().map(id => GK.productById(id)).filter(Boolean); return [`<div class="screen">${bar('Wishlist', bagBtn())}<div class="scroll" style="padding-top:12px">${ps.length ? `<div class="grid">${ps.map(card).join('')}</div>` : empty('heart', 'Nothing saved yet', 'Tap the heart on any piece to keep it here.', 'Start browsing', '#/home')}</div></div>`]; },
    bag: () => {
      const ls = GK.lines(), t = GK.totals();
      return [`<div class="screen">${bar('Your bag')}<div class="scroll">${ls.length ? `${ls.map(l => `<div class="li"><a href="#/p/${l.p.slug}"><img src="${img(l.p.imgs[0], true)}" alt=""></a><div><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(l.p.name)}</b><button data-rm="${l.key}" style="color:var(--mute);font-size:12px">Remove</button></div>${l.size ? `<small>Size ${esc(l.size)}</small><br>` : ''}<b>${money(l.p.price)}</b><br><span class="qty"><button data-q="-1" data-k="${l.key}" aria-label="Less">−</button><span>${l.qty}</span><button data-q="1" data-k="${l.key}" aria-label="More">+</button></span></div></div>`).join('')}
        <div class="pad"><div class="coupon">${t.sub >= S().ship.freeAbove ? 'You have free standard delivery (demo rate)' : 'Add ' + money(S().ship.freeAbove - t.sub) + ' more for free delivery (demo rate)'}</div><div class="box"><div class="tot"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="tot"><span>Delivery</span><span>${t.shipFee ? money(t.shipFee) : 'Free'}</span></div><div class="tot g"><span>Total</span><span>${money(t.total)}</span></div></div></div>` : empty('bag', 'Your bag is empty', 'Pieces you add will show here.', 'Shop bestsellers', '#/list/best')}</div>${ls.length ? `<div class="dock"><button class="btn" data-go="#/co/1">Checkout · ${money(t.total)}</button></div>` : ''}</div>`];
    },
    co: step => {
      step = +step || 1; if (!GK.lines().length) return V.bag();
      const d = store.get('co', { name: '', phone: (store.get('user') || {}).phone || '', line1: '', city: '', pin: store.get('pin', ''), gift: !!store.get('wrap'), from: '', msg: '', wrap: store.get('wrap') ? 'signature' : 'standard', hide: true, pay: 'UPI', code: '' });
      if (DEMO && step === 2) Object.assign(d, { gift: true, msg: 'Happy New Year! Wear it and think of me.', from: 'Aanya' });
      const wraps = S().giftWrap, wrap = wraps.find(w => w.id === d.wrap) || wraps[0], t = GK.totals({ coupon: d.code, wrapFee: d.gift ? wrap.fee : 0 });
      const fld = (id, label, val, extra = '') => `<div class="f"><label for="${id}">${label}</label><input id="${id}" value="${esc(val)}" ${extra}></div>`;
      const body = step === 1 ? `<h2 style="margin-bottom:14px">Delivery address</h2>${fld('name', d.gift ? "Recipient's name" : 'Full name', d.name)}${fld('phone', 'Mobile number', d.phone, 'inputmode="numeric" maxlength="10"')}${fld('line1', 'House, street, area', d.line1)}${fld('city', 'City', d.city)}${fld('pin', 'PIN code', d.pin, 'inputmode="numeric" maxlength="6"')}`
        : step === 2 ? `<h2 style="margin-bottom:12px">Is this a gift?</h2><label class="opt"><input type="checkbox" id="gift" ${d.gift ? 'checked' : ''}><span><b>Send as a gift</b><br><small>Message card, wrap, price hidden</small></span></label><div id="gbox" ${d.gift ? '' : 'hidden'}><div class="gcard" style="margin-bottom:12px"><p id="pv">${esc(d.msg) || 'Your message will appear here'}</p><small id="pf">${d.from ? 'From ' + esc(d.from) : ''}</small></div><div class="f"><label for="msg">Message (200 characters)</label><textarea id="msg" maxlength="200">${esc(d.msg)}</textarea></div>${fld('from', 'From', d.from)}${wraps.map(w => `<label class="opt"><input type="radio" name="wrap" value="${w.id}" ${d.wrap === w.id ? 'checked' : ''}><span>${esc(w.name)}</span><b>${w.fee ? money(w.fee) : 'Free'}</b></label>`).join('')}<label class="opt"><input type="checkbox" id="hide" ${d.hide ? 'checked' : ''}><span>Hide the price from the recipient</span></label></div>`
        : `<h2 style="margin-bottom:12px">Payment</h2>${['UPI', 'Card', 'Netbanking'].map(m => `<label class="opt"><input type="radio" name="pay" value="${m}" ${d.pay === m ? 'checked' : ''}><span>${m}</span></label>`).join('')}<div class="f" style="margin-top:14px"><label for="code">Coupon code</label><div style="display:flex;gap:8px"><input id="code" value="${esc(d.code)}" placeholder="WELCOME10"><button class="btn alt" style="width:auto;min-height:46px" data-apply>Apply</button></div></div>
          <div class="box"><div class="tot"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.disc ? `<div class="tot"><span>Discount</span><span>−${money(t.disc)}</span></div>` : ''}<div class="tot"><span>Delivery</span><span>${t.shipFee ? money(t.shipFee) : 'Free'}</span></div>${d.gift ? `<div class="tot"><span>Gift wrap</span><span>${t.wrapFee ? money(t.wrapFee) : 'Free'}</span></div>` : ''}<div class="tot g"><span>To pay</span><span>${money(t.total)}</span></div></div><p style="font-size:12px;color:var(--mute);margin-top:10px">Demo: no money is taken. Card details are never asked for here.</p>`;
      return [`<div class="screen">${bar('Checkout')}<div class="steps">${[1, 2, 3].map(n => `<i class="${n <= step ? 'on' : ''}"></i>`).join('')}</div><div class="scroll pad">${body}<div class="err" id="ce"></div></div><div class="dock"><button class="btn" id="nx">${step === 3 ? 'Pay ' + money(t.total) + ' (demo)' : 'Continue'}</button></div></div>`, () => {
        const read = () => { ['name', 'phone', 'line1', 'city', 'pin', 'msg', 'from', 'code'].forEach(k => { const e = $('#' + k); if (e) d[k] = e.value.trim(); }); if ($('#gift')) { d.gift = $('#gift').checked; d.hide = $('#hide').checked; d.wrap = ($('input[name=wrap]:checked') || {}).value || 'standard'; } const pm = $('input[name=pay]:checked'); if (pm) d.pay = pm.value; store.set('co', d); };
        if (step === 2) { $('#gift').onchange = e => { $('#gbox').hidden = !e.target.checked; read(); render(); }; $('#msg').oninput = e => $('#pv').textContent = e.target.value || 'Your message will appear here'; $('#from').oninput = e => $('#pf').textContent = e.target.value ? 'From ' + e.target.value : ''; $$('input[name=wrap]').forEach(r => r.onchange = read); }
        const ap = $('[data-apply]'); if (ap) ap.onclick = () => { read(); const ok = GK.totals({ coupon: d.code }).coupon; render(); toast(ok ? 'Coupon applied' : 'This code does not apply to your bag'); };
        $('#nx').onclick = () => {
          read(); const err = m => $('#ce').textContent = m;
          if (step === 1) { if (!d.name || !d.line1 || !d.city) return err('Please fill in name, address and city.'); if (!/^[6-9]\d{9}$/.test(d.phone)) return err('Enter a valid 10-digit mobile number.'); if (!/^[1-9]\d{5}$/.test(d.pin)) return err('Enter a valid 6-digit PIN code.'); }
          if (step === 2 && d.gift && !d.from) return err('Tell them who it is from.');
          if (step < 3) return go('#/co/' + (step + 1));
          const id = GK.nextOrderId(), f = GK.totals({ coupon: d.code, wrapFee: d.gift ? (wraps.find(w => w.id === d.wrap) || wraps[0]).fee : 0 }), phone = (store.get('user') || {}).phone || d.phone;
          const o = { id, ts: Date.now(), status: 'New', source: 'app', customer: { name: d.gift ? d.from : d.name, phone, email: '' }, ship: { name: d.name, phone: d.phone, line1: d.line1, line2: '', city: d.city, state: '', pin: d.pin, country: 'India' }, items: GK.lines().map(l => ({ pid: l.p.id, name: l.p.name, size: l.size, qty: l.qty, price: l.p.price, img: l.p.imgs[0] })), sub: f.sub, disc: f.disc, coupon: f.coupon, shipMethod: 'Standard', shipFee: f.shipFee, wrapFee: f.wrapFee, total: f.total, payment: { method: d.pay, status: 'Demo payment' },
            gift: d.gift ? { recipient: { name: d.name, phone: d.phone, email: '' }, message: d.msg, sender: d.from, wrap: wraps.find(w => w.id === d.wrap) || wraps[0], hidePrice: d.hide, date: '' } : null };
          GK.saveOrders([o, ...GK.orders()]); GK.saveCart([]); store.set('co', Object.assign(d, { msg: '', code: '', gift: false, wrap: 'standard' })); store.set('wrap', false); location.replace('#/done/' + id);
        };
      }];
    },
    done: id => [`<div class="screen full"><div style="padding:30px"><div style="font-size:54px">✓</div><h2 class="serif" style="font-size:30px;margin:10px 0">Order placed</h2><p style="opacity:.85">${esc(id)} · Demo order, no payment taken.</p><button class="btn" style="background:#fff;color:var(--wine2);margin-top:26px" data-go="#/track/${esc(id)}">Track order</button><button class="btn" style="margin-top:10px;border-color:#fff;background:none" data-go="#/home">Continue shopping</button></div></div>`],
    orders: () => { const os = GK.orders().filter(o => !o.demo); return [`<div class="screen">${bar('My orders', bagBtn())}<div class="scroll">${os.length ? os.map(o => `<button class="li row" data-go="#/track/${o.id}"><img src="${img(o.items[0].img, true)}" alt=""><div><b>${o.id}</b><br><small>${esc(o.items.map(i => i.name).join(', '))}</small><br>${money(o.total)} · ${esc(o.status)}</div>${I('chev')}</button>`).join('') : empty('box', 'No orders yet', 'Your orders will show here.', 'Shop now', '#/home')}</div></div>`]; },
    track: id => { const o = GK.orders().find(x => x.id === id); if (!o) return V.orders(); const at = GK.STATUSES.indexOf(o.status); return [`<div class="screen">${bar(o.id)}<div class="scroll pad"><div class="box" style="margin-top:0"><h3>Order status</h3><ul class="track">${['Order placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered'].map((s, i) => `<li class="${i <= at ? 'done' : ''}">${s}</li>`).join('')}</ul></div>${o.items.map(i => `<div class="li" style="padding-inline:0"><img src="${img(i.img, true)}" alt=""><div><b>${esc(i.name)}</b><br>Qty ${i.qty} · ${money(i.price)}</div></div>`).join('')}<div class="box"><h3>Delivering to</h3>${esc(o.ship.name)}<br>${esc(o.ship.line1)}, ${esc(o.ship.city)} ${esc(o.ship.pin)}</div>${o.gift ? `<div class="box"><h3>Gift</h3>${esc(o.gift.wrap.name)}<br><em>${esc(o.gift.message)}</em></div>` : ''}<div class="box"><div class="tot g" style="border:0;margin:0;padding:0"><span>Total</span><span>${money(o.total)}</span></div></div></div></div>`]; },
    account: () => { const u = store.get('user'); const m = (ic, t, to) => `<button data-go="${to}">${I(ic)}<span>${t}</span>${I('chev')}</button>`; return [`<div class="screen">${bar('Account', bagBtn(), false)}<div class="scroll"><div class="pad"><div class="gcard" style="text-align:left"><p>${u ? '+91 ' + esc(u.phone) : 'Hello there'}</p><small>${u ? 'Signed in (demo)' : 'Sign in to keep your orders in one place'}</small></div></div><div class="menu">${m('box', 'My orders', '#/orders')}${m('heart', 'Wishlist', '#/wishlist')}${m('star', 'GK Circle rewards', '#/rewards')}${m('bell', 'Notifications', '#/notes')}${m('help', 'Help and policies', '#/help')}${m('user', u ? 'Sign out' : 'Sign in', u ? '#/signout' : '#/login')}</div></div></div>`, null, 'account']; },
    signout: () => { localStorage.removeItem('gka1_app_user'); return V.account(); },
    rewards: () => { const n = GK.orders().filter(o => !o.demo).reduce((a, o) => a + o.total, 0); return [`<div class="screen">${bar('GK Circle')}<div class="scroll pad"><div class="gcard"><p>${money(n)} shopped</p><small>Proposed loyalty scheme: rules to be decided by the shop</small></div><div class="box"><h3>Milestones (examples)</h3><ul class="track">${[[5000, 'Free gift wrap'], [10000, 'A small silver keepsake'], [25000, 'Early access to new designs']].map(x => `<li class="${n >= x[0] ? 'done' : ''}">${money(x[0])}: ${x[1]}</li>`).join('')}</ul></div></div></div>`]; },
    notes: () => [`<div class="screen">${bar('Notifications')}<div class="scroll">${[['gift', 'Gift wrap is here', 'Add a message card at checkout.'], ['star', '10% off for new customers', 'Use WELCOME10 on orders from ₹1,999.'], ['box', 'Order updates', 'We will tell you when your order is packed and shipped.']].map(x => `<div class="li">${I(x[0])}<div><b>${x[1]}</b><br><small style="color:var(--mute)">${x[2]}</small></div></div>`).join('')}<p class="pad" style="color:var(--mute);font-size:12px">Sample notifications. Push needs the store build.</p></div></div>`],
    help: () => [`<div class="screen">${bar('Help and policies')}<div class="scroll pad">${[['Delivery', 'Delivery times and charges will be confirmed by the shop.'], ['Returns and exchange', 'The window will be confirmed by the shop before launch.'], ['Care', 'Keep silver dry and away from perfume. Wipe with a soft cloth.'], ['Privacy', 'A full privacy policy and account deletion are required before store release.'], ['Contact', 'Shop phone and email to be added.']].map(x => `<div class="box"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div></div>`]
  };

  const TABS = [['home', 'home', 'Home', '#/home'], ['cats', 'grid', 'Categories', '#/cats'], ['gifts', 'gift', 'Gifts', '#/gifts'], ['bag', 'bag', 'Bag', '#/bag'], ['account', 'user', 'Account', '#/account']];
  function render() {
    const [, name, arg] = location.hash.match(/^#\/(\w+)\/?(.*)$/) || [null, 'splash', ''];
    const [html, after, tab] = (V[name] || V.home)(decodeURIComponent(arg));
    const old = $('#app .scroll'), y = old && render.last === location.hash ? old.scrollTop : 0; render.last = location.hash;
    $('#app').innerHTML = html; document.body.classList.toggle('tabbed', !!tab);
    $('#tabs').innerHTML = TABS.map(t => `<button class="${t[0] === tab ? 'on' : ''}" data-go="${t[3]}">${I(t[1])}${t[2]}${t[0] === 'bag' ? `<i data-bagn>${cartN()}</i>` : ''}</button>`).join('');
    if (y) $('#app .scroll').scrollTop = y; if (after) after();
    $$('#app [data-wl]').forEach(b => b.classList.toggle('on', GK.wish().includes(+b.dataset.wl)));
    if (name === 'p') $$('#app .bar [data-wl].on svg').forEach(s => s.style.fill = 'currentColor');
  }

  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if (q('[data-close]')) return shut();
    if ((b = q('[data-wl]'))) { e.preventDefault(); const id = +b.dataset.wl, w = GK.wish(), has = w.includes(id); GK.saveWish(has ? w.filter(x => x !== id) : [id, ...w]); toast(has ? 'Removed from wishlist' : 'Saved to wishlist'); return render(); }
    if ((b = q('[data-add]'))) { const p = GK.productById(+b.dataset.add); if (p.stock === 0) return go('#/p/' + p.slug); return p.sizes ? sizeSheet(p) : (addToBag(p.id), 0); }
    if ((b = q('[data-buy]'))) { const p = GK.productById(+b.dataset.buy); return p.sizes ? sizeSheet(p, 'buy') : addToBag(p.id) && go('#/co/1'); }
    if ((b = q('[data-size]'))) { if (addToBag(+b.dataset.id, b.dataset.size)) { shut(); if (b.dataset.then === 'buy') go('#/co/1'); } return; }
    if ((b = q('[data-back]'))) return history.length > 1 ? history.back() : go('#/home');
    if ((b = q('[data-max]'))) { store.set('f', { sort: 'rec', max: +b.dataset.max, stock: false }); return go('#/list/gifts'); }
    if ((b = q('[data-go]'))) { if (/^#\/list\//.test(b.dataset.go)) store.set('f', { sort: 'rec', max: 0, stock: false }); return go(b.dataset.go); }
    if (q('[data-guest]')) { store.set('seen', 1); return go('#/home'); }
    if (q('[data-share]')) { if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(() => {}); else toast('Sharing works on a phone'); return; }
    if (q('[data-notify]')) return toast('We will let you know (demo)');
    if (q('[data-pin]')) return sheet(`<h2>Where should we deliver?</h2><div class="f"><input id="pi" inputmode="numeric" maxlength="6" placeholder="6-digit PIN code" value="${esc(store.get('pin', ''))}"></div><div class="err" id="pe"></div><button class="btn" data-savepin>Save</button>`);
    if (q('[data-savepin]')) { const v = $('#pi').value.trim(); if (!/^[1-9]\d{5}$/.test(v)) return $('#pe').textContent = 'Enter a valid 6-digit PIN code.'; store.set('pin', v); shut(); return render(); }
    if (q('[data-sort]')) { const f = store.get('f', { sort: 'rec' }); return sheet(`<h2>Sort by</h2>${[['rec', 'Recommended'], ['new', 'Newest'], ['low', 'Price: low to high'], ['high', 'Price: high to low']].map(x => `<button class="opt" style="width:100%" data-setsort="${x[0]}"><span style="text-align:left">${x[1]}</span>${f.sort === x[0] ? '✓' : ''}</button>`).join('')}`); }
    if ((b = q('[data-setsort]'))) { store.set('f', Object.assign(store.get('f', {}), { sort: b.dataset.setsort })); shut(); return render(); }
    if (q('[data-filter]')) { const f = store.get('f', {}); return sheet(`<h2>Filter</h2><h3 style="margin-bottom:8px">Price</h3><div class="chips">${[0, 1499, 1999, 2999, 4999].map(v => `<button class="chip ${(f.max || 0) === v ? 'on' : ''}" data-setmax="${v}">${v ? 'Under ' + money(v) : 'Any'}</button>`).join('')}</div><label class="opt" style="margin-top:16px"><input type="checkbox" id="st" ${f.stock ? 'checked' : ''}><span>In stock only</span></label><button class="btn" data-applyf>Show results</button>`); }
    if ((b = q('[data-setmax]'))) { $$('[data-setmax]').forEach(x => x.classList.toggle('on', x === b)); return; }
    if (q('[data-applyf]')) { store.set('f', Object.assign(store.get('f', {}), { max: +($('[data-setmax].on') || { dataset: { setmax: 0 } }).dataset.setmax, stock: $('#st').checked })); shut(); return render(); }
    if (q('[data-clear]')) { store.set('f', { sort: 'rec', max: 0, stock: false }); return render(); }
    if ((b = q('[data-rm]'))) { GK.saveCart(GK.cart().filter(c => c.pid + '|' + (c.size || '') !== b.dataset.rm)); return render(); }
    if ((b = q('[data-q][data-k]'))) { const c = GK.cart(), l = c.find(x => x.pid + '|' + (x.size || '') === b.dataset.k), p = GK.productById(l.pid), n = l.qty + +b.dataset.q; if (p.stock != null && n > p.stock) return toast('Only ' + p.stock + ' in stock'); l.qty = Math.max(1, n); GK.saveCart(c); return render(); }
  });
  addEventListener('hashchange', () => { shut(); render(); });
  if (DEMO && !GK.cart().length) { const ps = pub().filter(p => !p.sizes && p.stock !== 0); GK.saveCart([{ pid: ps[0].id, size: null, qty: 1 }, { pid: ps[2].id, size: null, qty: 1 }]); GK.saveWish([ps[1].id, ps[3].id, ps[4].id, ps[5].id]); }
  render();
})();
