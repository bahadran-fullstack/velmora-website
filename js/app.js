/* ============================================================
   VELMORA — منطق فرانت‌اند (نسخه نمایشی، بدون بک‌اند)
   سبد خرید و علاقه‌مندی در localStorage نگه‌داری می‌شوند.
   ============================================================ */
(() => {
  'use strict';

  const DATA = window.VELMORA;
  if (!DATA) return;

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const fa = n => Number(n).toLocaleString('fa-IR');
  const money = n => fa(n) + ' تومان';
  const RTL = document.documentElement.dir === 'rtl';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ذخیره‌سازی ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* بی‌اهمیت در نسخه نمایشی */ } },
  };
  let cart = store.get('velmora_cart', {});   // { "id|size": {id, size, qty, color} }
  let wish = store.get('velmora_wish', []);   // [id]
  const saveCart = () => { store.set('velmora_cart', cart); updateBadges(); };
  const saveWish = () => { store.set('velmora_wish', wish); updateBadges(); };
  const findP = id => DATA.products.find(p => p.id === id);

  /* ---------- توست ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* ---------- شمارنده‌های هدر ---------- */
  function updateBadges() {
    const c = $('#cartCount'), w = $('#wishCount');
    const cartQty = Object.values(cart).reduce((s, i) => s + i.qty, 0);
    if (c) { c.textContent = fa(cartQty); c.hidden = cartQty === 0; }
    if (w) { w.textContent = fa(wish.length); w.hidden = wish.length === 0; }
  }

  /* ---------- قالب کارت محصول ---------- */
  const HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.7 4.3 13a4.8 4.8 0 0 1 0-6.8 4.8 4.8 0 0 1 6.8 0l.9.9.9-.9a4.8 4.8 0 0 1 6.8 0 4.8 4.8 0 0 1 0 6.8Z"/></svg>';
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m6-6-6 6 6 6"/></svg>';

  function cardHTML(p) {
    const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
    const flag = p.badge === 'new' ? '<span class="card-flag">جدید</span>'
      : p.badge === 'sale' ? `<span class="card-flag sale">٪${fa(off)} تخفیف</span>` : '';
    const active = wish.includes(p.id) ? ' active' : '';
    return `<article class="card reveal">
      <div class="card-media">
        <a href="product-${p.id}.html" aria-label="${p.title}"><img src="images/${p.img}.webp" alt="${p.title}" loading="lazy" width="819" height="1024"></a>
        ${flag}
        <button class="card-wish${active}" data-wish="${p.id}" aria-label="افزودن «${p.title}» به علاقه‌مندی‌ها">${HEART}</button>
      </div>
      <div class="card-body">
        <p class="card-cat">${p.catTitle}</p>
        <h3 class="card-title"><a href="product-${p.id}.html">${p.title}</a></h3>
        <p class="card-rating">★★★★★ <span>${fa(p.rating)}</span></p>
        <div class="card-price"><span class="price-now">${money(p.price)}</span>${p.old ? `<span class="price-old">${money(p.old)}</span>` : ''}</div>
        <button class="btn-add" data-add="${p.id}">افزودن به سبد</button>
      </div>
    </article>`;
  }

  function renderGrid(sel, list) {
    const el = $(sel);
    if (!el) return;
    el.innerHTML = list.map(cardHTML).join('');
    observeReveals(el);
  }

  /* ---------- ظاهرشدن هنگام اسکرول ---------- */
  let io;
  function observeReveals(root) {
    const targets = $$('.reveal', root || document);
    if (REDUCED || !('IntersectionObserver' in window)) { targets.forEach(t => t.classList.add('in')); return; }
    if (!io) {
      io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    }
    targets.forEach(t => { if (!t.classList.contains('in')) io.observe(t); });
  }

  /* ---------- اسلایدر اصلی ---------- */
  function initHero() {
    const track = $('#heroTrack');
    if (!track) return;
    const slides = $$('.hero-slide', track);
    const dotsWrap = $('#heroDots');
    let idx = 0, timer;

    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.className = 'hero-dot' + (i === 0 ? ' active' : '');
      b.setAttribute('aria-label', 'نمایش اسلاید ' + fa(i + 1));
      b.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$('.hero-dot', dotsWrap);

    function go(i) {
      idx = (i + slides.length) % slides.length;
      /* در RTL اسلایدها از راست به چپ می‌نشینند؛ حرکت مثبت اسلاید بعدی را می‌آورد */
      const sign = RTL ? 1 : -1;
      track.style.transform = `translateX(${sign * idx * 100}%)`;
      dots.forEach((d, j) => d.classList.toggle('active', j === idx));
    }
    function restart() { clearInterval(timer); if (!REDUCED) timer = setInterval(() => go(idx + 1), 5500); }

    $('#heroNext')?.addEventListener('click', () => { go(idx + 1); restart(); });
    $('#heroPrev')?.addEventListener('click', () => { go(idx - 1); restart(); });
    const hero = $('#hero') || track.parentElement;
    hero.addEventListener('pointerenter', () => clearInterval(timer));
    hero.addEventListener('pointerleave', restart);

    /* کشیدن با انگشت/ماوس */
    let x0 = null;
    track.addEventListener('pointerdown', e => { x0 = e.clientX; clearInterval(timer); });
    window.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const delta = e.clientX - x0;
      const sign = RTL ? 1 : -1;
      if (delta * sign > 40) go(idx + 1);
      else if (delta * sign < -40) go(idx - 1);
      x0 = null; restart();
    });

    go(0); restart();
  }

  /* ---------- کاروسل‌های ردیفی ---------- */
  function initRows() {
    $$('.row-scroll').forEach(row => {
      const step = () => {
        const first = row.firstElementChild;
        return first ? first.getBoundingClientRect().width + 20 : 300;
      };
      const dir = RTL ? -1 : 1;
      $$(`[data-row-next="${row.id}"]`).forEach(b => b.addEventListener('click', () => row.scrollBy({ left: dir * step(), behavior: 'smooth' })));
      $$(`[data-row-prev="${row.id}"]`).forEach(b => b.addEventListener('click', () => row.scrollBy({ left: -dir * step(), behavior: 'smooth' })));
    });
  }

  /* ---------- منوی موبایل ---------- */
  function initDrawer() {
    const drawer = $('#drawer'), toggle = $('#navToggle');
    if (!drawer || !toggle) return;
    const open = () => { drawer.hidden = false; toggle.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('[data-close-drawer].icon-btn', drawer)?.focus(); };
    const close = () => { drawer.hidden = true; toggle.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; toggle.focus(); };
    toggle.addEventListener('click', open);
    $$('[data-close-drawer]', drawer).forEach(el => el.addEventListener('click', close));
    drawer.dataset.bound = '1';
    drawer.closeDrawer = close;
  }

  /* ---------- جستجو ---------- */
  function initSearch() {
    const modal = $('#searchModal'), toggle = $('#searchToggle'), input = $('#searchInput'), out = $('#searchResults');
    if (!modal) return;
    const open = () => { modal.hidden = false; document.body.style.overflow = 'hidden'; input.focus(); };
    const close = () => { modal.hidden = true; document.body.style.overflow = ''; toggle?.focus(); };
    toggle?.addEventListener('click', open);
    $$('[data-close-search]', modal).forEach(el => el.addEventListener('click', close));
    modal.closeSearch = close;

    input.addEventListener('input', () => {
      const q = input.value.trim();
      if (q.length < 1) {
        out.innerHTML = '<p class="sr-hint">نام محصول یا دسته‌بندی را بنویسید؛ نتیجه‌ها همین‌جا نمایش داده می‌شوند.</p>';
        return;
      }
      const hits = DATA.products.filter(p => (p.title + ' ' + p.catTitle).includes(q)).slice(0, 6);
      if (!hits.length) { out.innerHTML = '<p class="sr-empty">نتیجه‌ای یافت نشد؛ عبارت دیگری را امتحان کنید.</p>'; return; }
      out.innerHTML = hits.map(p => `<a class="sr-item" href="product-${p.id}.html">
          <img src="images/${p.img}.webp" alt="" width="56" height="68">
          <span><span class="sr-title">${p.title}</span><br><span class="sr-cat">${p.catTitle}</span></span>
          <span class="sr-price">${money(p.price)}</span>
        </a>`).join('') +
        `<p class="sr-hint">نمایش ${fa(hits.length)} نتیجه — <a href="shop.html?q=${encodeURIComponent(q)}" style="color:var(--accent)">مشاهده در فروشگاه</a></p>`;
    });
  }

  /* ---------- فروشگاه: فیلتر و مرتب‌سازی ---------- */
  function initShop() {
    const grid = $('#shopGrid');
    if (!grid) return;
    const state = { cats: [], max: null, sort: 'new', q: '' };
    const params = new URLSearchParams(location.search);
    const catParam = params.get('cat'), qParam = params.get('q');
    if (catParam) state.cats = [catParam];
    if (qParam) state.q = qParam;

    const applyFromUI = () => {
      state.cats = $$('input[name="fcat"]:checked').map(i => i.value);
      render();
    };

    function currentList() {
      let list = DATA.products.filter(p =>
        (!state.cats.length || state.cats.includes(p.cat)) &&
        (state.max === null || p.price <= state.max) &&
        (!state.q || (p.title + ' ' + p.catTitle).includes(state.q))
      );
      if (state.sort === 'cheap') list.sort((a, b) => a.price - b.price);
      if (state.sort === 'expensive') list.sort((a, b) => b.price - a.price);
      if (state.sort === 'popular') list.sort((a, b) => b.rating - a.rating);
      if (state.sort === 'new') list.sort((a, b) => (b.badge === 'new') - (a.badge === 'new'));
      return list;
    }

    function render() {
      const list = currentList();
      renderGrid('#shopGrid', list);
      $('#resultCount').textContent = `${fa(list.length)} محصول` + (state.q ? ` برای «${state.q}»` : '');
      $('#shopEmpty').hidden = list.length > 0;
    }

    $$('input[name="fcat"]').forEach(i => i.addEventListener('change', applyFromUI));
    if (state.cats.length) $$('input[name="fcat"]').forEach(i => { i.checked = state.cats.includes(i.value); });

    $$('.price-chips .chip').forEach(chip => chip.addEventListener('click', () => {
      $$('.price-chips .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.max = chip.dataset.max ? Number(chip.dataset.max) : null;
      render();
    }));

    $('#sortSelect')?.addEventListener('change', e => { state.sort = e.target.value; render(); });

    const clear = () => {
      state.cats = []; state.max = null; state.q = '';
      $$('input[name="fcat"]').forEach(i => { i.checked = false; });
      $$('.price-chips .chip').forEach(c => c.classList.remove('active'));
      history.replaceState(null, '', 'shop.html');
      render();
    };
    $('#clearFilters')?.addEventListener('click', clear);
    $('#emptyClear')?.addEventListener('click', clear);

    const ft = $('#filtersToggle'), fp = $('#filtersPanel');
    ft?.addEventListener('click', () => {
      const openNow = fp.dataset.open === 'true';
      fp.dataset.open = String(!openNow);
      ft.setAttribute('aria-expanded', String(!openNow));
    });

    /* اگر از سربرگ با دسته‌بندی آمده‌ایم، چیپ‌ها را نشان بده */
    if (state.cats.length) { fp?.setAttribute('data-open', 'true'); ft?.setAttribute('aria-expanded', 'true'); }
    render();
  }

  /* ---------- سبد خرید ---------- */
  function addToCart(p, size, qty, color) {
    const key = p.id + '|' + (size || '');
    const row = cart[key];
    if (row) row.qty = Math.min(9, row.qty + qty);
    else cart[key] = { id: p.id, size: size || '', qty, color: color || '' };
    saveCart();
  }

  function initCards() {
    document.addEventListener('click', e => {
      const add = e.target.closest('[data-add]');
      if (add) {
        const p = findP(add.dataset.add);
        if (!p) return;
        addToCart(p, p.sizes[0], 1, p.colors[0]?.name || '');
        toast(`«${p.title}» به سبد خرید اضافه شد`);
        return;
      }
      const wbtn = e.target.closest('[data-wish]');
      if (wbtn) {
        const id = wbtn.dataset.wish;
        const on = !wish.includes(id);
        wish = on ? [...wish, id] : wish.filter(x => x !== id);
        saveWish();
        $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('active', on));
        toast(on ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد');
      }
    });
  }

  function initCartPage() {
    const wrap = $('#cartWrap');
    if (!wrap) return;
    const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13"/></svg>';
    const BAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l1 13H5Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

    function render() {
      const rows = Object.entries(cart);
      if (!rows.length) {
        wrap.innerHTML = `<div class="state-empty">${BAG}
          <h2>سبد خرید شما خالی است</h2><p>از کالکشن تازه‌های ولمورا شروع کنید.</p>
          <a class="btn" href="shop.html">رفتن به فروشگاه</a></div>`;
        return;
      }
      let subtotal = 0;
      const body = rows.map(([key, it]) => {
        const p = findP(it.id);
        if (!p) return '';
        const line = p.price * it.qty;
        subtotal += line;
        return `<div class="cart-row">
          <a href="product-${p.id}.html"><img class="cart-thumb" src="images/${p.img}.webp" alt="${p.title}" loading="lazy"></a>
          <div>
            <p class="cart-title">${p.title}</p>
            <p class="cart-variant">${it.size ? p.optLabel + ': ' + it.size : ''}${it.color ? (it.size ? ' · ' : '') + 'رنگ: ' + it.color : ''}</p>
            <p class="cart-unit">${money(p.price)} × ${fa(it.qty)}</p>
            <div class="stepper" style="margin-top:.5rem;width:fit-content">
              <button type="button" data-cart-qty="${key}|1" aria-label="افزایش تعداد">+</button>
              <input value="${fa(it.qty)}" aria-label="تعداد" readonly>
              <button type="button" data-cart-qty="${key}|-1" aria-label="کاهش تعداد">−</button>
            </div>
          </div>
          <div class="cart-side">
            <span class="cart-line-price">${money(line)}</span>
            <button class="cart-remove" data-cart-remove="${key}">${TRASH} حذف</button>
          </div>
        </div>`;
      }).join('');

      const shipping = subtotal >= 1500000 ? 0 : 89000;
      wrap.innerHTML = `<div class="cart-layout">
        <div class="cart-box">${body}</div>
        <aside class="summary" aria-label="خلاصه سفارش">
          <h3>خلاصه سفارش</h3>
          <p class="sum-row"><span>جمع کالاها</span><span>${money(subtotal)}</span></p>
          <p class="sum-row"><span>هزینه ارسال</span><span>${shipping === 0 ? '<span class="free">رایگان</span>' : money(shipping)}</span></p>
          <p class="sum-row total"><span>مبلغ نهایی</span><span>${money(subtotal + shipping)}</span></p>
          <button class="btn btn-accent btn-block" id="checkoutBtn">ادامه فرایند خرید</button>
          <p class="sum-note">این یک نسخه نمایشی است؛ در مرحله پرداخت به درگاه واقعی متصل نمی‌شوید.</p>
        </aside>
      </div>`;

      $('#checkoutBtn')?.addEventListener('click', () => toast('نسخه نمایشی: درگاه پرداخت متصل نیست'));
      $$('[data-cart-remove]', wrap).forEach(b => b.addEventListener('click', () => { delete cart[b.dataset.cartRemove]; saveCart(); render(); }));
      $$('[data-cart-qty]', wrap).forEach(b => b.addEventListener('click', () => {
        const [key, d] = [b.dataset.cartQty.split('|').slice(0, -1).join('|'), Number(b.dataset.cartQty.split('|').pop())];
        const row = cart[key];
        if (!row) return;
        row.qty = Math.min(9, Math.max(1, row.qty + d));
        saveCart(); render();
      }));
    }
    render();
  }

  /* ---------- علاقه‌مندی‌ها ---------- */
  function initWishPage() {
    const grid = $('#wishGrid');
    if (!grid) return;
    const HEART_BIG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.7 4.3 13a4.8 4.8 0 0 1 0-6.8 4.8 4.8 0 0 1 6.8 0l.9.9.9-.9a4.8 4.8 0 0 1 6.8 0 4.8 4.8 0 0 1 0 6.8Z"/></svg>';

    function render() {
      const list = wish.map(findP).filter(Boolean);
      if (!list.length) {
        grid.innerHTML = '';
        $('#wishEmpty').hidden = false;
        return;
      }
      $('#wishEmpty').hidden = true;
      renderGrid('#wishGrid', list);
    }
    render();
  }

  /* ---------- صفحه محصول ---------- */
  function initPDP() {
    const info = $('[data-product]');
    if (!info) return;
    const p = findP(info.dataset.product);
    if (!p) return;

    let size = p.sizes[0], color = p.colors[0]?.name || '', qty = 1;

    $$('#sizeChips .size-chip').forEach(c => c.addEventListener('click', () => {
      $$('#sizeChips .size-chip').forEach(x => x.setAttribute('aria-pressed', 'false'));
      c.setAttribute('aria-pressed', 'true');
      size = c.dataset.size;
      $('[data-size-name]').textContent = size;
    }));

    $$('#colorDots .color-dot').forEach(d => d.addEventListener('click', () => {
      $$('#colorDots .color-dot').forEach(x => x.setAttribute('aria-pressed', 'false'));
      d.setAttribute('aria-pressed', 'true');
      color = d.dataset.color;
      $('[data-color-name]').textContent = color;
    }));

    const qtyInput = $('#pdpQty');
    $$('[data-qty]').forEach(b => b.addEventListener('click', () => {
      qty = Math.min(9, Math.max(1, qty + Number(b.dataset.qty)));
      qtyInput.value = fa(qty);
    }));

    $('#pdpAdd')?.addEventListener('click', () => {
      addToCart(p, size, qty, color);
      toast(`«${p.title}» (${size}) به سبد خرید اضافه شد`);
    });

    const wbtn = $('#pdpWish');
    const syncWish = () => wbtn.classList.toggle('active', wish.includes(p.id));
    wbtn?.addEventListener('click', () => {
      const on = !wish.includes(p.id);
      wish = on ? [...wish, p.id] : wish.filter(x => x !== p.id);
      saveWish(); syncWish();
      toast(on ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد');
    });
    syncWish();

    /* تب‌ها */
    $$('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
      $$('.tab-btn').forEach(b => b.setAttribute('aria-selected', 'false'));
      btn.setAttribute('aria-selected', 'true');
      $$('.tab-panel').forEach(pn => { pn.hidden = pn.dataset.panel !== btn.dataset.tab; });
    }));

    /* پیشنهادهای هم‌خانواده */
    const rel = $('[data-related]');
    if (rel) {
      const others = DATA.products.filter(x => x.cat === p.cat && x.id !== p.id);
      const rest = DATA.products.filter(x => x.cat !== p.cat && x.id !== p.id);
      renderGrid('[data-related]', [...others, ...rest].slice(0, 3));
    }
  }

  /* ---------- فرم‌های نمایشی ---------- */
  function initForms() {
    $('#newsForm')?.addEventListener('submit', e => { e.preventDefault(); toast('عضویت شما ثبت شد (نسخه نمایشی)'); e.target.reset(); });
    $('#contactForm')?.addEventListener('submit', e => { e.preventDefault(); toast('پیام شما ثبت شد (نسخه نمایشی)'); e.target.reset(); });
  }

  /* ---------- جزئیات عمومی ---------- */
  function initHeaderExtras() {
    const headerEl = $('#siteHeader');
    const onScroll = () => headerEl.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      $('#drawer')?.closeDrawer?.();
      $('#searchModal')?.closeSearch?.();
    });

    const ft = $('#filtersToggle');
    /* فیلترها در موبایل با دکمه باز/بسته می‌شوند — در initShop مدیریت شده است */
    void ft;
  }

  /* ---------- اجرا ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    updateBadges();

    /* شبکه‌های محصول در صفحه اصلی */
    const isNew = p => p.badge === 'new';
    const newList = [...DATA.products.filter(isNew), ...DATA.products.filter(p => !isNew(p))].slice(0, 8);
    renderGrid('[data-grid="new"]', newList);
    renderGrid('[data-grid="best"]', DATA.products.filter(p => p.best).slice(0, 6));

    initHero();
    initRows();
    initDrawer();
    initSearch();
    initCards();
    initShop();
    initCartPage();
    initWishPage();
    initPDP();
    initForms();
    initHeaderExtras();
    observeReveals();
  });
})();
