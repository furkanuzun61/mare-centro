/* Eklentiler: mevcut 3D satış planının üstüne daire listesi, favori, karşılaştırma ve tıklanabilir kat planı ekler.
   Sayfanın kendi kodu window.SP ile birkaç fonksiyon verir; 3D sahneye dokunulmaz. */
(function wait() {
  if (!window.SP) return setTimeout(wait, 150);
  const SP = window.SP, VM = SP.id === 'vm', base = VM ? '' : '';
  const $ = s => document.querySelector(s), E = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STL = { av: 'Müsait', res: 'Opsiyonlu', sold: 'Satıldı' }, KIND = { Garden: 'Bahçe katı', Penthouse: 'Penthouse', Villa: 'Villa' };
  const gbp = p => p == null ? null : '£' + Math.round(p).toLocaleString('tr-TR');
  const m2 = v => v == null ? '–' : String(v).replace('.', ',') + ' m²';
  const FL = f => SP.FLN ? SP.FLN[f] : f;
  const PLANP = { 'Carob': 2, 'Almond Plus': 4, 'Almond': 6, 'Laurel': 8, 'Mulberry': 11 };
  const name = u => VM ? u.no : 'Daire ' + u.no;
  const priceTxt = u => u.st === 'sold' ? 'Satıldı' : u.st === 'res' ? 'Opsiyonlu' : gbp(u.p) || 'Fiyat için sorunuz';
  const mobile = () => innerWidth <= 700;
  const byNo = no => SP.units.find(u => String(u.no) === String(no));
  let MCP = null; // Mare Centro: dairelerin kat planı görseli üzerindeki sınırları
  const KW = 2151, KH = 1521;

  // ---- kalıcı favoriler ----
  const KEY = 'cariaFav_' + SP.id; let fav = new Set();
  try { fav = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) {}
  const saveFav = () => { try { localStorage.setItem(KEY, JSON.stringify([...fav])); } catch (e) {} };
  let cmp = [], onlyFav = false, sort = 'no';

  function thumb(u, w, h) {
    if (VM) return `background-image:url(plan-${String(PLANP[u.fam]).padStart(2, '0')}.jpg)`;
    const g = MCP && MCP[u.no]; if (!g) return '';
    const xs = g.p.map(p => p[0] * KW), ys = g.p.map(p => p[1] * KH), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min(w / (x1 - x0), h / (y1 - y0)) * .94;
    return `background-image:url(kat${g.f}_s.jpg);background-size:${(KW * s).toFixed(0)}px ${(KH * s).toFixed(0)}px;background-position:${(w / 2 - (x0 + x1) / 2 * s).toFixed(0)}px ${(h / 2 - (y0 + y1) / 2 * s).toFixed(0)}px`;
  }

  // ---- çekmece: daire kartları ----
  const dr = E('aside', 'xd'); dr.setAttribute('aria-label', 'Daire listesi');
  dr.innerHTML = `<div class="xh"><h2><span id="xT">Daireler</span><small id="xN"></small></h2>
    <button class="xi" id="xF" aria-pressed="false" aria-label="Sadece favoriler" title="Favoriler">♥</button>
    <button class="xi" id="xC" aria-label="Karşılaştır" title="Karşılaştır">⇄<sup hidden></sup></button>
    <button class="xi" id="xX" aria-label="Kapat">×</button></div>
    <div class="xs">Sırala <select id="xS"><option value="no">Daire no</option><option value="pa">Fiyat (artan)</option><option value="pd">Fiyat (azalan)</option><option value="m">m² (büyükten)</option></select></div>
    <div class="xl" id="xL"></div>`;
  document.body.appendChild(dr);
  const open = on => { dr.style.bottom = mobile() ? '' : (document.querySelector('.rail').offsetHeight + 24) + 'px'; dr.classList.toggle('on', on); if (on) render(); };
  $('#xX').onclick = () => open(false);
  $('#xF').onclick = () => { onlyFav = !onlyFav; $('#xF').setAttribute('aria-pressed', onlyFav); render(); };
  $('#xS').onchange = e => { sort = e.target.value; render(); };

  function render() {
    if (!dr.classList.contains('on')) return;
    let us = SP.units.filter(u => onlyFav ? fav.has(String(u.no)) : SP.match(u));
    const cmpf = { no: () => 0, pa: (a, b) => (a.p ?? 1e12) - (b.p ?? 1e12), pd: (a, b) => (b.p ?? -1) - (a.p ?? -1), m: (a, b) => b.tot - a.tot }[sort];
    us = [...us].sort((a, b) => (a.st !== 'av') - (b.st !== 'av') || cmpf(a, b));
    $('#xT').textContent = onlyFav ? 'Favorilerim' : 'Daireler';
    $('#xN').textContent = `${us.length} daire · ${us.filter(u => u.st === 'av').length} müsait` + (onlyFav ? '' : ' · alttaki filtrelere göre');
    const L = $('#xL'); L.innerHTML = ''; const w = mobile() ? (innerWidth - 38) / 2 : 165, sel = SP.sel();
    us.slice(0, 120).forEach(u => {
      const c = E('button', 'xc' + (u.st === 'sold' ? ' soldc' : '') + (String(sel) === String(u.no) ? ' sel' : ''));
      const meta = VM ? `${u.t} ${esc(u.fam)} · ${KIND[u.kind] || u.kind}` : `${u.t} · ${esc(FL(u.fl))}`;
      c.innerHTML = `<span class="im" style="${thumb(u, w, 88)}"><span class="st ${u.st}">${STL[u.st]}</span>${u.st === 'sold' ? '<span class="stamp">SATILDI</span>' : ''}</span>
        <span class="fv ${fav.has(String(u.no)) ? 'on' : ''}" role="button" aria-label="Favori">♥</span>
        <span class="bd"><h3>${esc(name(u))}</h3><span class="mt">${meta}<br>Toplam ${m2(u.tot)}</span><span class="pr ${u.st === 'av' && u.p ? '' : 'ask'}">${priceTxt(u)}</span></span>`;
      c.querySelector('.fv').onclick = e => { e.stopPropagation(); togFav(u); };
      c.onclick = () => { goUnit(u); if (mobile()) open(false); else render(); };
      L.appendChild(c);
    });
    if (!us.length) L.appendChild(E('div', 'xe', onlyFav ? 'Henüz favori yok. Kartlardaki ♥ işaretine dokunun.' : 'Bu filtreye uyan daire yok.'));
    if (us.length > 120) L.appendChild(E('div', 'xe', `+${us.length - 120} daire daha. Alttaki tip filtresiyle daraltın.`));
  }
  function goUnit(u) {
    if (!VM) { const b = document.querySelector(`#rowFloor .chip[data-v="${u.fl}"]`), cur = document.querySelector('#rowFloor .chip[aria-pressed=true]'); if (b && cur && +cur.dataset.v >= 0 && cur !== b) b.click(); }
    SP.go(u);
  }
  function togFav(u) { const k = String(u.no); fav.has(k) ? fav.delete(k) : fav.add(k); saveFav(); render(); decorate(); }
  function togCmp(u) { const k = String(u.no), i = cmp.indexOf(k); if (i >= 0) cmp.splice(i, 1); else { if (cmp.length >= 3) cmp.shift(); cmp.push(k); } badge(); decorate(); }
  function badge() { const s = $('#xC sup'); s.hidden = !cmp.length; s.textContent = cmp.length; }

  // ---- filtre satırına giriş düğmeleri ----
  const rv = $('#rowView'), lb = rv.querySelector('.lb');
  const bList = E('button', 'chip xb', 'Daire listesi'); bList.onclick = () => open(!dr.classList.contains('on')); lb.after(bList);
  // mevcut filtreler değişince listeyi yenile
  document.querySelector('.rail').addEventListener('click', () => setTimeout(render, 30));

  // ---- mevcut daire kartına favori + karşılaştır düğmeleri ----
  const card = $('#card');
  function decorate() {
    const no = SP.sel(); card.querySelectorAll('.xa,.xo').forEach(e => e.remove()); if (no == null) return;
    const u = byNo(no), acts = card.querySelector('.grid') || card.querySelector('.acts'); if (!u || !acts) return;
    const k = String(u.no), a = E('div', 'xa');
    const f = E('button', 'fav' + (fav.has(k) ? ' on' : ''), fav.has(k) ? '♥ Favorilerde' : '♡ Favoriye ekle'); f.onclick = () => togFav(u);
    const c = E('button', cmp.includes(k) ? 'on' : '', cmp.includes(k) ? '✓ Karşılaştırmada' : '⇄ Karşılaştır'); c.onclick = () => togCmp(u);
    a.append(f, c); acts.before(a);
    if (cmp.length >= 2) { const o = E('button', 'xo', `Karşılaştırmayı aç (${cmp.length} daire)`); o.onclick = showCmp; acts.before(o); }
  }
  new MutationObserver(() => { if (!card.querySelector('.xa')) decorate(); if (dr.classList.contains('on') && !mobile()) render(); }).observe(card, { childList: true });

  // ---- karşılaştırma ----
  const xm = E('div', 'xm', '<div id="xMB"></div>'); document.body.appendChild(xm);
  xm.onclick = e => { if (e.target === xm) xm.classList.remove('on'); };
  function showCmp() {
    const us = cmp.map(byNo).filter(Boolean), B = $('#xMB');
    if (us.length < 2) B.innerHTML = `<h2>Karşılaştırma<button class="xi" id="xMX">×</button></h2><p style="font-size:14px;line-height:1.6">En az 2 daire ekleyin (en fazla 3). Bir daireyi açıp <b>⇄ Karşılaştır</b> düğmesine dokunun.</p>`;
    else {
      const ppm = u => u.st === 'av' && u.p ? u.p / u.tot : null;
      const rows = [['Tip', u => u.t + (u.fam ? ' ' + esc(u.fam) : '')], VM ? ['Konum', u => (KIND[u.kind] || u.kind) + ' · Blok ' + esc(u.blk)] : ['Kat', u => esc(FL(u.fl)) + (u.fl >= 4 ? ' · deniz manzaralı' : '')],
        ['İç alan', u => m2(u.net), u => u.net, 1], [VM ? 'Teras toplam' : 'Balkon / teras', u => m2(u.ter), u => u.ter, 1], ['Toplam alan', u => m2(u.tot), u => u.tot, 1],
        ['Fiyat', priceTxt, u => u.st === 'av' && u.p ? u.p : null, -1], ['£ / m²', u => ppm(u) ? gbp(ppm(u)) : '–', ppm, -1], ['Durum', u => STL[u.st]]];
      B.innerHTML = `<h2>Karşılaştırma<button class="xi" id="xMX">×</button></h2><table><tr><th></th>${us.map(u => `<td><div class="mini" style="${thumb(u, 190, 84)}"></div><b>${esc(name(u))}</b><button class="rm" data-no="${esc(u.no)}">Çıkar</button></td>`).join('')}</tr>
        ${rows.map(([n, f, v, dir]) => { let best = null; if (v) { const vs = us.map(v).filter(x => x != null); if (vs.length > 1 && new Set(vs).size > 1) best = dir > 0 ? Math.max(...vs) : Math.min(...vs); }
          return `<tr><th>${n}</th>${us.map(u => `<td class="${v && best != null && v(u) === best ? 'best' : ''}">${f(u)}</td>`).join('')}</tr>`; }).join('')}</table>
        <p>Yeşil değer o satırdaki en avantajlı olandır.</p>`;
      B.querySelectorAll('.rm').forEach(b => b.onclick = () => { togCmp(byNo(b.dataset.no)); showCmp(); });
    }
    xm.classList.add('on'); $('#xMX').onclick = () => xm.classList.remove('on');
  }
  $('#xC').onclick = showCmp;

  // ---- Mare Centro: kat planında daireye dokunarak seçim ----
  if (!VM) fetch('mcplan.json').then(r => r.json()).then(d => {
    MCP = d; render();
    const modal = $('#modal'), mimg = $('#mimg'), pw = mimg.parentElement, mk = $('#mk'), NS = 'http://www.w3.org/2000/svg';
    const layer = E('div'); layer.style.cssText = 'position:absolute;inset:0'; pw.insertBefore(layer, mk);
    function draw() {
      const m = /kat(\d)\.jpg/.exec(mimg.getAttribute('src') || ''); layer.innerHTML = ''; if (!m) return; const fl = +m[1], sel = SP.sel();
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 1 1'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'xp'); layer.appendChild(svg);
      SP.units.filter(u => u.fl === fl).forEach(u => {
        const g = MCP[u.no]; if (!g) return;
        const p = document.createElementNS(NS, 'polygon'); p.setAttribute('points', g.p.map(q => q.join(',')).join(' ')); p.setAttribute('class', (u.st === 'av' ? '' : u.st) + (String(sel) === String(u.no) ? ' cur' : ''));
        p.onclick = () => { modal.classList.remove('on'); goUnit(u); }; svg.appendChild(p);
        const cx = g.p.reduce((a, q) => a + q[0], 0) / g.p.length, cy = g.p.reduce((a, q) => a + q[1], 0) / g.p.length;
        const t = E('div', 'xt ' + (u.st === 'av' ? '' : u.st), u.st === 'sold' ? 'SATILDI' : u.st === 'res' ? 'OPSİYON' : `DAİRE ${u.no}<small>${u.t} · ${m2(u.tot)}${u.p && !mobile() ? ' · ' + gbp(u.p) : ''}</small>`);
        t.style.left = cx * 100 + '%'; t.style.top = cy * 100 + '%'; layer.appendChild(t);
      });
      layer.appendChild(E('div', 'xhint', 'Daireye dokunun'));
    }
    new MutationObserver(draw).observe(mimg, { attributes: true, attributeFilter: ['src'] });
    new MutationObserver(() => { if (modal.classList.contains('on')) draw(); }).observe(modal, { attributes: true, attributeFilter: ['class'] });
    // "Kat planı" düğmesi: seçili katın planını açar
    const bp = E('button', 'chip', 'Kat planı'); bList.after(bp);
    bp.onclick = e => { e.stopPropagation(); const cur = document.querySelector('#rowFloor .chip[aria-pressed=true]'); const fl = cur && +cur.dataset.v >= 0 ? +cur.dataset.v : 1;
      $('#mt').textContent = `${FL(fl)} · kat planı`; mimg.onload = null; mimg.src = `kat${fl}.jpg`; modal.classList.add('on'); };
  });
  // ---- plan penceresi: sayfanın tamamı büyümesin, sadece plan yakınlaşsın ----
  document.addEventListener('gesturestart', e => e.preventDefault());
  const mb = document.querySelector('#modal .mb'), pw0 = mb && mb.querySelector('.pw');
  if (pw0) {
    let d0 = 0, w0 = 0, fx = 0, fy = 0;
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    mb.addEventListener('touchstart', e => { if (e.touches.length === 2) { d0 = dist(e.touches); w0 = pw0.offsetWidth; const r = pw0.getBoundingClientRect();
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2; fx = (mx - r.left) / r.width; fy = (my - r.top) / r.height; } }, { passive: true });
    mb.addEventListener('touchmove', e => { if (e.touches.length !== 2 || !d0) return; e.preventDefault();
      const w = Math.max(mb.clientWidth - 24, Math.min(w0 * dist(e.touches) / d0, 3600)); pw0.style.width = w + 'px';
      const r0 = mb.getBoundingClientRect(), mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      mb.scrollLeft = fx * pw0.offsetWidth - (mx - r0.left) + 12; mb.scrollTop = fy * pw0.offsetHeight - (my - r0.top); }, { passive: false });
    mb.addEventListener('touchend', e => { if (e.touches.length < 2) d0 = 0; });
  }
  badge();
})();
