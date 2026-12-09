{
const T = {
  en: {
    title: 'Office Depot store stock: WD drives',
    lede: 'Stores that showed pickup stock for the three WD drives below. Tap a pin or a store for the address, quantities and Google Maps directions.',
    read: 'Stock read', stale: 'Stock changes during the day: call the store before you drive.',
    state: 'State', search: 'City or ZIP', within: 'Within', exact: 'Name match only', near: (r, w) => `Within ${r} mi of ${w}`, notFound: w => `Could not find "${w}" as a US ZIP or city; showing name matches.`, mi: 'mi', all: 'All drives', allStates: 'All states',
    notesH: 'Before you buy',
    n1: 'Quantities are what officedepot.com showed for store pickup at the time above. They are not reserved.',
    n2: 'The clearance price is on the shelf tag in the store; the website may show a higher price. Check the tag before buying.',
    n3: 'Buy only the exact items listed here (match the Office Depot item number or UPC on the box).',
    n4: 'A pin marked "approximate" sits at the store\'s ZIP area; use the street address for directions.',
    summary: (s, u) => `${s} stores · ${u} units shown`, none: 'No store matches these filters.',
    dir: 'Google Maps', approx: 'approximate', item: 'Item', upc: 'UPC', store: 'Store',
    gateH: 'Enter your access code', gateP: 'Each vendor has a personal code from AMSpirit LLC. Do not share it.', open: 'Open', out: 'Sign out', who: n => `Shared with ${n}`, bad: 'That code did not work. Check it, or ask your AMSpirit contact.', busy: 'Checking…', loadErr: 'Could not load the page data. Please reload.',
    confH: 'Confidential: for invited vendors only',
    conf1: 'This page and its prices, store list and quantities are confidential deal information from AMSpirit LLC. It is shared only with the vendor who received the link, for buying for AMSpirit LLC.',
    conf2: 'Do not forward the link, post it, screenshot it for others, or use this information to buy for anyone else.',
    conf3: 'If we find the information was shared or misused, we will stop buying from you and stop sending you deal information in the future.',
    buyH: 'What we buy and our price', clear: 'Office Depot clearance', ours: 'Our buying price', odPage: 'Office Depot page',
    buyNote: 'Office Depot clearance price is the shelf price in the store. Our buying price is what AMSpirit LLC pays per new, sealed unit.'
  },
  zh: {
    title: 'Office Depot 门店库存：WD 硬盘',
    lede: '以下门店在网上显示可到店自提这三款 WD 硬盘。点击地图上的标记或下方门店，可查看地址、数量和 Google 地图导航。',
    read: '库存读取时间', stale: '库存随时变化，出发前请先打电话给门店确认。',
    state: '州', search: '城市或邮编', within: '范围', exact: '只按名称匹配', near: (r, w) => `${w} 周边 ${r} 英里内`, notFound: w => `找不到“${w}”这个美国邮编或城市，改为按名称匹配。`, mi: '英里', all: '全部型号', allStates: '全部州',
    notesH: '购买前请注意',
    n1: '数量是上面时间 officedepot.com 显示的到店自提库存，不会为你保留。',
    n2: '清仓价以店内货架价签为准，网站价格可能更高。购买前请先看价签。',
    n3: '只买这里列出的型号（核对包装上的 Office Depot 商品号或 UPC）。',
    n4: '标为“大概位置”的标记只在该邮编区域，导航请用街道地址。',
    summary: (s, u) => `${s} 家门店 · 共 ${u} 件`, none: '没有符合筛选条件的门店。',
    dir: 'Google 地图', approx: '大概位置', item: '商品号', upc: 'UPC', store: '门店',
    gateH: '请输入您的访问码', gateP: '每位供应商都有 AMSpirit LLC 提供的个人访问码，请勿外传。', open: '打开', out: '退出', who: n => `本页仅供 ${n} 使用`, bad: '访问码不正确。请检查，或联系您的 AMSpirit 对接人。', busy: '正在验证…', loadErr: '页面数据加载失败，请刷新。',
    confH: '机密信息：仅限受邀供应商使用',
    conf1: '本页面的价格、门店清单和数量均为 AMSpirit LLC 的机密货源信息，只提供给收到此链接的供应商，仅用于为 AMSpirit LLC 采购。',
    conf2: '请勿转发链接、公开发布、截图给他人，或用这些信息为其他人采购。',
    conf3: '如发现信息被外传或滥用，我们将停止向您收货，今后也不再向您提供任何货源信息。',
    buyH: '我们收购的型号和收购价', clear: 'Office Depot 清仓价', ours: '我们的收购价', odPage: 'Office Depot 商品页',
    buyNote: 'Office Depot 清仓价以店内货架价签为准。收购价是 AMSpirit LLC 对每件全新未拆封商品支付的价格。'
  }
};
const COLORS = ['#c8371e', '#1f5fbf', '#7a3fb0'];
const CLS = ['q8', 'q4', 'qp'];
const SHORT = ['8TB', '4TB', 'Passport 5TB'];
let lang = 'en', item = -1, D = null, map = null, layer = null, G = null, gLoading = null, center = null, miss = '';
try { lang = localStorage.getItem('odwd-lang') || 'en'; } catch (e) {}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const gmap = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${s.brand} ${s.addr}, ${s.city}, ${s.st} ${s.zip}`);
const units = s => item < 0 ? s.q[0] + s.q[1] + s.q[2] : s.q[item];
const qtyHtml = s => s.q.map((n, i) => n && (item < 0 || item === i) ? `<span class="q ${CLS[i]}">${SHORT[i]} × ${n}</span>` : '').join('');

let setLang = function (l) {
  lang = l; try { localStorage.setItem('odwd-lang', l); } catch (e) {}
  document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  document.querySelectorAll('[data-t]').forEach(el => { const v = T[l][el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
  if (D) { items(); chips(); states(); render(); }
};

function items() {
  const t = T[lang];
  $('items').innerHTML = D.items.map((it, i) => `<div class="card" style="--c:${COLORS[i]}"><div class="nm">${esc(it.en)}</div><div class="ids">${esc(t.item)} ${esc(it.od)} · ${esc(t.upc)} ${esc(it.upc)}</div><div class="px"><div><span>${esc(t.clear)}</span><b>$${esc(it.clear)}</b></div><div class="ours"><span>${esc(t.ours)}</span><b>$${esc(it.buy)}</b></div></div><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(t.odPage)}</a></div>`).join('');
}

function chips() {
  const c = $('chips');
  c.innerHTML = [`<button type="button" class="chip" data-i="-1" aria-pressed="${item === -1}">${esc(T[lang].all)}</button>`]
    .concat(D.items.map((it, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="${item === i}" title="${esc(T[lang].item)} ${esc(it.od)} · ${esc(T[lang].upc)} ${esc(it.upc)}"><span class="dot" style="background:${COLORS[i]}"></span>${esc(it.en)}</button>`)).join('');
}

function states() {
  const sel = $('state'), cur = sel.value;
  const list = [...new Set(D.stores.map(s => s.st))].sort();
  sel.innerHTML = `<option value="">${esc(T[lang].allStates)}</option>` + list.map(s => `<option>${esc(s)}</option>`).join('');
  sel.value = cur;
}

const miles = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 7917.5 * Math.asin(Math.sqrt(x)); };
const loadGeo = () => gLoading || (gLoading = fetch('./geo.json').then(r => r.json()).then(g => (G = g)));

// Resolve the search box to a point: 5-digit ZIP, "City, ST", or "City" (state filter, then a store city, then any US city).
function locate(raw) {
  const q = raw.trim(); if (!q || !G) return null;
  if (/^\d{5}$/.test(q)) {
    // PO-box and business ZIPs have no Census area: use the numerically nearest ZIP with the same first 3 digits.
    let z = G.z[q];
    if (!z) { const near = Object.keys(G.z).filter(k => k.slice(0, 3) === q.slice(0, 3)).sort((a, b) => Math.abs(a - q) - Math.abs(b - q))[0]; z = near && G.z[near]; }
    return z ? { lat: z[0], lon: z[1], label: q } : null;
  }
  const m = q.match(/^(.+?)[,\s]+([A-Za-z]{2})$/);
  if (m) { const v = G.p[m[1].trim().toLowerCase() + '|' + m[2].toUpperCase()]; if (v) return { lat: v[0], lon: v[1], label: `${m[1].trim()}, ${m[2].toUpperCase()}` }; }
  const name = q.toLowerCase(), st = $('state').value;
  const tries = [st, G.b && G.b[name]].filter(Boolean);
  for (const s of tries) { const v = G.p[name + '|' + s]; if (v) return { lat: v[0], lon: v[1], label: `${q}, ${s}` }; }
  const k = Object.keys(G.p).find(k => k.startsWith(name + '|'));
  return k ? { lat: G.p[k][0], lon: G.p[k][1], label: `${q}, ${k.split('|')[1]}` } : null;
}

function filtered() {
  const st = $('state').value, q = $('q').value.trim().toLowerCase(), rad = +$('rad').value;
  if (center && rad) {
    return D.stores.map(s => Object.assign({}, s, { d: miles(center.lat, center.lon, s.lat, s.lon) }))
      .filter(s => units(s) > 0 && s.d <= rad).sort((a, b) => a.d - b.d);
  }
  return D.stores.filter(s => units(s) > 0 && (!st || s.st === st) &&
    (!q || s.city.toLowerCase().includes(q) || s.zip.startsWith(q) || s.id === q));
}

let timer = null;
function search() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const q = $('q').value.trim(), rad = +$('rad').value;
    center = null; miss = '';
    if (q.length >= 3 && rad) {
      try { await loadGeo(); } catch (e) {}
      center = locate(q);
      if (!center && (/^\d{5}$/.test(q) || q.length >= 4)) miss = q;
    }
    render(true);
  }, 350);
}

function popup(s) {
  return `<div class="popup"><b>${esc(s.brand)} #${esc(s.id)}</b>${esc(s.addr)}<br>${esc(s.city)}, ${esc(s.st)} ${esc(s.zip)}<br>${esc(s.tel)}<br>${qtyHtml(s)}<br><a href="${gmap(s)}" target="_blank" rel="noopener">${esc(T[lang].dir)}</a>${s.approx ? ` <span class="approx">${esc(T[lang].approx)}</span>` : ''}</div>`;
}

let ring = null;
function render(moved) {
  const rows = filtered(), rad = +$('rad').value, near = center && rad;
  const u = rows.reduce((a, s) => a + units(s), 0);
  $('summary').textContent = (near ? T[lang].near(rad, center.label) + ' · ' : '') + (rows.length ? T[lang].summary(rows.length, u) : T[lang].none) + (miss && !near ? ' ' + T[lang].notFound(miss) : '');
  if (map && layer) {
    layer.clearLayers();
    rows.forEach(s => {
      const n = units(s), i = item < 0 ? (s.q[0] ? 0 : s.q[1] ? 1 : 2) : item;
      L.circleMarker([s.lat, s.lon], { radius: 5 + Math.min(n, 6) * 1.6, color: '#fff', weight: 1.5, fillColor: COLORS[i], fillOpacity: .85 })
        .bindPopup(popup(s)).bindTooltip(`${s.city} ${s.st}: ${n}`).addTo(layer);
    });
    if (ring) { map.removeLayer(ring); ring = null; }
    if (near) {
      ring = L.circle([center.lat, center.lon], { radius: rad * 1609.34, color: '#1b1b1b', weight: 1.5, dashArray: '6 6', fill: false, interactive: false }).addTo(map);
      if (moved) map.fitBounds(ring.getBounds().pad(0.05));
    } else if ($('state').value && rows.length) map.fitBounds(L.latLngBounds(rows.map(s => [s.lat, s.lon])).pad(0.2), { maxZoom: 10 });
  }
  let html = '', last = '';
  if (near && rows.length) html += `<h3>${esc(T[lang].near(rad, center.label))}</h3>`;
  rows.forEach(s => {
    if (!near && s.st !== last) { html += `<h3>${esc(s.st)}</h3>`; last = s.st; }
    html += `<div class="store"><div><div class="name">${esc(s.city)} · ${esc(s.brand)} #${esc(s.id)}${s.approx ? `<span class="approx">${esc(T[lang].approx)}</span>` : ''}</div><div class="meta">${near ? `<b>${Math.round(s.d)} ${esc(T[lang].mi)}</b> · ` : ''}${esc(s.addr)}, ${near ? `${esc(s.city)}, ${esc(s.st)} ` : ''}${esc(s.zip)} · ${esc(s.tel)}</div></div><div class="qty">${qtyHtml(s)}<a href="${gmap(s)}" target="_blank" rel="noopener">${esc(T[lang].dir)}</a></div></div>`;
  });
  $('list').innerHTML = html;
}

document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; item = +b.dataset.i; chips(); render(); });
$('state').addEventListener('change', () => { if (!$('state').value && map && !center) map.setView([38.5, -96], 4); render(); });
$('q').addEventListener('input', search);
$('rad').addEventListener('change', search);

// ---- Access code gate: the store data is only in vault.json, encrypted; each vendor code unwraps the key.
const ub = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const norm = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
let V = null, who = '';
async function unlock(code) {
  V = V || await fetch('./vault.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('load'); return r.json(); });
  const S = crypto.subtle, enc = new TextEncoder();
  const base = await S.importKey('raw', enc.encode(norm(code)), 'PBKDF2', false, ['deriveKey']);
  const kek = await S.deriveKey({ name: 'PBKDF2', salt: ub(V.salt), iterations: V.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  for (const slot of V.slots) {
    let inner;
    try { inner = JSON.parse(new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: ub(slot.iv) }, kek, ub(slot.c)))); } catch (e) { continue; }
    const k = await S.importKey('raw', ub(inner.k), 'AES-GCM', false, ['decrypt']);
    const d = JSON.parse(new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: ub(V.iv) }, k, ub(V.ct))));
    return { d, name: inner.n };
  }
  return null;
}

function watermark(name) {
  const day = new Date().toISOString().slice(0, 10);
  const t = `${name} · ${day}`.replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200"><text x="20" y="120" transform="rotate(-24 180 100)" font-family="sans-serif" font-size="18" fill="#16181c">${t}</text></svg>`;
  $('wm').style.backgroundImage = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
}

function show(res) {
  D = res.d; who = res.name;
  $('gate').hidden = true; $('app').hidden = false; $('stamp').hidden = false;
  $('read').textContent = D.read; watermark(who);
  if (window.L && !map) {
    map = L.map('map', { scrollWheelZoom: false }).setView([38.5, -96], 4);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Tiles © Esri' }).addTo(map);
    layer = L.layerGroup().addTo(map);
  } else if (!window.L) { $('map').style.display = 'none'; }
  setLang(lang);
}

const origSetLang = setLang;
setLang = l => { origSetLang(l); if (who) $('who').textContent = T[l].who(who); };

$('gateForm').addEventListener('submit', async e => {
  e.preventDefault();
  const code = $('code').value; if (norm(code).length < 12) { $('err').textContent = T[lang].bad; return; }
  $('go').disabled = true; $('err').textContent = T[lang].busy;
  try {
    const res = await unlock(code);
    if (!res) { $('err').textContent = T[lang].bad; return; }
    try { localStorage.setItem('odwd-code', norm(code)); } catch (x) {}
    $('err').textContent = ''; show(res);
  } catch (x) { $('err').textContent = T[lang].loadErr; }
  finally { $('go').disabled = false; }
});
$('out').addEventListener('click', () => { try { localStorage.removeItem('odwd-code'); } catch (x) {} location.reload(); });

setLang(lang);
(async () => {
  let saved = null; try { saved = localStorage.getItem('odwd-code'); } catch (x) {}
  if (!saved) return;
  try { const res = await unlock(saved); if (res) show(res); else localStorage.removeItem('odwd-code'); } catch (x) {}
})();
}
