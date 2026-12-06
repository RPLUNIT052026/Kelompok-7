/* Crumella – Admin (mengikuti desain aplikasi). Data di localStorage (demo, tanpa server). */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fmt = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const KP = 'crumella-products', KO = 'crumella-orders', KA = 'crumella-admin-profile', KS = 'crumella-admin', KB = 'crumella-admin-onb', KT = 'crumella-admin-dark';
const CATS = ['Cake', 'Cheesecake', 'Pastry', 'Cookies', 'Minuman'];
const STATUS = ['Menunggu pembayaran', 'Dibayar', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];
const PAID = ['Dibayar', 'Diproses', 'Dikirim', 'Selesai'];

/* ---- ikon (viewBox 24) ---- */
const I = {
 home:'M12 3 2 12h3v9h5v-6h4v6h5v-9h3z', list:'M3 5h18v3H3zm0 5.5h18v3H3zM3 16h18v3H3z',
 cart:'M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4m10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4M1 2v2h2l3.6 7.6-1.4 2.4A2 2 0 0 0 7 17h12v-2H7.4l1.1-2h7.5a2 2 0 0 0 1.7-1l3.6-6.5A1 1 0 0 0 20.4 4H5.2l-.9-2z',
 user:'M12 2a10 10 0 0 0-7.3 16.8C6 16.7 8.7 15.5 12 15.5s6 1.2 7.3 3.3A10 10 0 0 0 12 2m0 3a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7',
 search:'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9',
 eye:'M12 5C7 5 2.7 8.1 1 12c1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7m0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8m0-6.4a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8',
 back:'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z', trash:'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z',
 pin:'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7m0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5',
 out:'M5 3h8v2H5v14h8v2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2m11 4 5 5-5 5-1.4-1.4L17.2 13H9v-2h8.2l-2.6-2.6z',
 sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10m-1-5h2v3h-2zm0 17h2v3h-2zM2 11h3v2H2zm17 0h3v2h-3zM4.9 6.3l1.4-1.4 2.1 2.1-1.4 1.4zm10.7 10.7 1.4-1.4 2.1 2.1-1.4 1.4zM6.3 19.1l-1.4-1.4 2.1-2.1 1.4 1.4zM17.7 7l-1.4 1.4-2.1-2.1 1.4-1.4z'};
$$('[data-ic]').forEach(e => e.outerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[e.dataset.ic]}"/></svg>`);

/* ---- data awal: [nama, kategori, harga, nomor gambar, deskripsi] ---- */
const SEED = [
['Red Velvet Berry Slice','Cake',28000,4],['Strawberry Velvet Roll','Cake',26000,6],['Strawberry Shortcake','Cake',27000,13],
['Strawberry Cream Roll','Cake',24000,2],['Matcha Oreo Cake','Cake',29000,8],['Biscoff Cheesecake','Cheesecake',30000,12],
['Berry Cheesecake','Cheesecake',28000,11],['Cloudy Choco Melt','Cake',20000,5,'Dessert coklat lembut dengan lelehan cokelat premium yang creamy. Perpaduan manis dan rich-nya cocok untuk menemani waktu santaimu.'],
['Strawberry Cloud Croissant','Pastry',26000,7],['Choco Drizzle Croissant','Pastry',24000,14],['Molten Choco Croissant','Pastry',25000,15],
['Choco Cream Puff','Pastry',22000,10],['Macaron Garden','Cookies',35000,16],['Dubay Chewy Cookie','Cookies',23000,9],
['Blueberry Pie Pocket','Pastry',18000,17],['Choco Chip Cookies','Cookies',16000,18],['Blueberry Cheesecake','Cheesecake',32000,19],
['Chocolate Cheesecake','Cheesecake',31000,20],['Caramel Crunch Cheesecake','Cheesecake',33000,21],['Key Lime Cheesecake','Cheesecake',30000,22],
['Lemon Mint Iced Tea','Minuman',18000,23],['Oreo Cream Chocolate','Minuman',25000,24],['Caramel Nut Latte','Minuman',26000,25],
['Pistachio Cream Shake','Minuman',28000,26],['Cookie Cream Caramel Frappe','Minuman',27000,27],['Caramel Affogato','Minuman',29000,28]];
const seedP = () => SEED.map((s, i) => ({ id: i + 1, n: s[0], c: s[1], p: s[2], img: `images/image-${String(s[3]).padStart(2, '0')}.png`, d: s[4] || '' }));
const seedO = () => [
 { id: 'CR-102346', buyer: 'Raisa', total: 48000, items: [{ n: 'Cloudy Choco Melt', q: 1 }, { n: 'Red Velvet Berry Slice', q: 1 }], status: 'Dibayar', date: new Date().toISOString() },
 { id: 'CR-102347', buyer: 'Najwa', total: 20000, items: [{ n: 'Cloudy Choco Melt', q: 1 }], status: 'Diproses', date: new Date().toISOString() }];
let products = load(KP, null) || seedP(), orders = load(KO, null) || seedO();
let me = load(KA, null) || { name: 'Penjual Crumella', email: '', username: 'admin', pw: 'admin123', phone: '' };
store(KP, products); store(KO, orders);
let cur = null, editId = null, pending = {}, toastT, splashT;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };
const today = () => new Date().toLocaleDateString('sv');
const logged = () => { try { return sessionStorage.getItem(KS) === '1'; } catch (e) { return false; } };

/* ---- logo: pakai gambar bila ada, kalau tidak teks ---- */
$$('.lg').forEach(img => {
  const fb = () => { img.replaceWith(Object.assign(document.createElement('b'), { className: 'lgt', textContent: 'Crumella' })); };
  img.onerror = fb; if (img.complete && !img.naturalWidth) fb();
});
$('#lgm').style.setProperty('--logo', 'url(images/image-01.png)');
{ const t = new Image(); t.onload = () => $('#lgm').classList.add('img'); t.src = 'images/image-01.png'; }

/* ---- navigasi ---- */
const NAV = { home: 'home', menu: 'menu', prod: 'menu', pedit: 'menu', orders: 'orders', me: 'me', edit: 'me' };
function go(id) {
  $$('.scr').forEach(s => s.hidden = s.id !== 's-' + id);
  $('#nav').hidden = !NAV[id];
  $$('.nav button').forEach(b => b.classList.toggle('cur', b.dataset.go === NAV[id]));
  if (id === 'edit') fillEdit();
  scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
const start = () => go(logged() ? 'home' : 'login');

/* ---- splash & onboarding ---- */
const OB = [['Manage your dessert!', 'Tambah, ubah, dan atur menu Crumella cukup dengan beberapa ketukan.', 4],
  ['Get new orders!', 'Terima pesanan pembeli dan pantau semuanya dari satu tempat.', 6],
  ['Update the status!', 'Ubah status pesanan dari dapur sampai ke depan pintu pembeli.', 8]];
let ob = 0;
function showOb() {
  const o = OB[ob]; $('#obT').textContent = o[0]; $('#obD').textContent = o[1];
  $('#obImg').style.backgroundImage = `url(images/image-0${o[2]}.png)`;
  $('#dots').innerHTML = OB.map((_, i) => `<i class="${i === ob ? 'on' : ''}"></i>`).join('');
  $('#obNext').textContent = ob === OB.length - 1 ? 'Start' : 'Next';
}
const endOb = () => { try { localStorage.setItem(KB, '1'); } catch (e) {} start(); };
$('#obSkip').onclick = endOb;
$('#obNext').onclick = () => { if (ob < OB.length - 1) { ob++; showOb(); } else endOb(); };
function afterSplash() { clearTimeout(splashT); let seen = false; try { seen = localStorage.getItem(KB); } catch (e) {} if (seen) start(); else { showOb(); go('onb'); } }
$('#s-splash').onclick = afterSplash; splashT = setTimeout(afterSplash, 2000);

/* ---- login ---- */
$$('[data-eye]').forEach(b => b.onclick = () => { const p = $('#' + b.dataset.eye); p.type = p.type === 'password' ? 'text' : 'password'; });
$('#fLogin').onsubmit = e => {
  e.preventDefault(); const u = $('#lu').value.trim().toLowerCase();
  if ((u === me.username.toLowerCase() || (me.email && u === me.email.toLowerCase())) && $('#lp').value === me.pw) {
    try { sessionStorage.setItem(KS, '1'); } catch (x) {}
    $('#lerr').textContent = ''; $('#lp').value = ''; render(); go('home');
  } else $('#lerr').textContent = 'Username/email atau password salah.';
};
$$('.lo').forEach(b => b.onclick = () => { try { sessionStorage.removeItem(KS); } catch (x) {} go('login'); });

/* ---- tampilan produk ---- */
const thumb = p => `<div class="ph">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>`;
const sold = p => orders.reduce((s, o) => s + (o.status === 'Dibatalkan' ? 0 : (o.items || []).filter(i => i.n === p.n).reduce((a, i) => a + i.q, 0)), 0);
const card = p => `<button class="pc" data-open="${p.id}">${thumb(p)}<div class="t"><b>${esc(p.n)}</b><em>${fmt(p.p)}</em></div></button>`;

function renderMenu() {
  const q = $('#qMenu').value.trim().toLowerCase(), l = products.filter(p => p.n.toLowerCase().includes(q));
  $('#gProd').innerHTML = l.length ? l.map(card).join('') : '<p style="grid-column:1/-1;text-align:center;color:var(--mut)">Produk tidak ditemukan.</p>';
}
$('#qMenu').oninput = renderMenu;
$('#qHome').onfocus = () => { go('menu'); $('#qMenu').focus(); };
document.addEventListener('click', e => { const c = e.target.closest('[data-open]'); if (c) openProd(+c.dataset.open); });

function openProd(id) {
  const p = products.find(x => x.id === id); if (!p) return; cur = id;
  $('#pdImg').style.backgroundImage = p.img ? `url(${p.img})` : '';
  $('#pdN').textContent = p.n; $('#pdP').textContent = 'RP ' + p.p.toLocaleString('id-ID');
  $('#pdM').textContent = `${sold(p)} terjual`; $('#pdD').textContent = p.d || 'Belum ada deskripsi.';
  $('#pdC').innerHTML = CATS.map(c => `<span class="${c === p.c ? 'on' : ''}">${c}</span>`).join('');
  go('prod');
}
$('#pdDel').onclick = () => {
  const p = products.find(x => x.id === cur);
  if (p && confirm(`Hapus "${p.n}"?`)) { products = products.filter(x => x.id !== cur); store(KP, products); render(); go('menu'); toast('Produk dihapus'); }
};
$('#pdEdit').onclick = () => openEdit(cur);
$('#btnAdd').onclick = () => openEdit(null);

/* ---- form produk ---- */
$('#pc').innerHTML = CATS.map(c => `<option>${c}</option>`).join('');
const preview = () => { const v = $('#pi').value.trim(); $('#pvImg').style.backgroundImage = v ? `url(${v})` : ''; };
$('#pi').oninput = preview;
function openEdit(id) {
  editId = id; const p = id ? products.find(x => x.id === id) : null; $('#fProd').reset();
  if (p) { $('#pn').value = p.n; $('#pc').value = p.c; $('#pp').value = p.p; $('#pi').value = p.img || ''; $('#pd').value = p.d || ''; }
  $('#fTitle').textContent = p ? 'Edit Produk' : 'Tambah Produk'; preview(); go('pedit');
}
$('#fProd').onsubmit = e => {
  e.preventDefault();
  const d = { n: $('#pn').value.trim(), c: $('#pc').value, p: Math.round(+$('#pp').value), img: $('#pi').value.trim(), d: $('#pd').value.trim() };
  if (!d.n || !(d.p > 0)) return toast('Nama dan harga wajib diisi dengan benar');
  if (editId) { Object.assign(products.find(x => x.id === editId), d); toast('Produk diperbarui'); }
  else { products.unshift({ id: Math.max(0, ...products.map(x => x.id)) + 1, ...d }); toast('Produk ditambahkan'); }
  store(KP, products); render(); go('menu');
};

/* ---- pesanan ---- */
const OS = o => o.status;
function renderOrders() {
  $('#lOrd').innerHTML = orders.map(o => {
    const p = products.find(x => x.n === (o.items || [])[0]?.n);
    return `<div class="ord"><div class="ph" data-i="${esc(o.buyer[0] || '?').toUpperCase()}">${p && p.img ? `<img src="${esc(p.img)}" alt="" onerror="this.remove()">` : ''}</div>
    <div class="c"><b>${esc(o.id)}</b><small>${esc(o.buyer)} · ${(o.items || []).map(i => `${i.q}× ${esc(i.n)}`).join(', ')}</small><div class="tot">${fmt(o.total)}</div>
    <select data-o="${esc(o.id)}" aria-label="Status ${esc(o.id)}">${STATUS.map(s => `<option${(pending[o.id] || OS(o)) === s ? ' selected' : ''}>${s}</option>`).join('')}</select></div></div>`;
  }).join('') || '<p style="text-align:center;color:var(--mut)">Belum ada pesanan masuk.</p>';
  const rev = orders.filter(o => PAID.includes(o.status)).reduce((s, o) => s + o.total, 0);
  $('#mAll').textContent = orders.length; $('#mNew').textContent = newCount(); $('#mRev').textContent = fmt(rev);
}
const newCount = () => orders.filter(o => ['Menunggu pembayaran', 'Dibayar'].includes(o.status)).length;
$('#lOrd').onchange = e => { if (e.target.dataset.o) pending[e.target.dataset.o] = e.target.value; };
$('#upd').onclick = () => {
  let n = 0;
  Object.keys(pending).forEach(id => { const o = orders.find(x => x.id === id); if (o && o.status !== pending[id]) { o.status = pending[id]; n++; } });
  pending = {}; store(KO, orders); render(); toast(n ? `${n} status pesanan diperbarui` : 'Tidak ada perubahan status');
};

/* ---- home ---- */
function renderHome() {
  const rev = orders.filter(o => PAID.includes(o.status) && new Date(o.date).toLocaleDateString('sv') === today()).reduce((s, o) => s + o.total, 0);
  $('#sRev').textContent = fmt(rev); $('#sNote').textContent = `${newCount()} pesanan menunggu diproses`;
  $('#sNew').textContent = newCount(); $('#sProd').textContent = products.length;
  $('#sBuy').textContent = new Set(orders.map(o => o.buyer.toLowerCase())).size;
  $('#sDone').textContent = orders.filter(o => o.status === 'Selesai').length;
  $('#pop').innerHTML = [...products].sort((a, b) => sold(b) - sold(a)).slice(0, 3).map(card).join('');
  $('#avH').textContent = (me.username || 'A')[0].toUpperCase();
}

/* ---- profil ---- */
$('#loc').onclick = () => toast('Sekitar Lapangan Merdeka, Kota Langsa, Aceh');
$('#reset').onclick = () => { if (confirm('Kembalikan produk & pesanan ke data demo?')) { products = seedP(); orders = seedO(); pending = {}; store(KP, products); store(KO, orders); render(); toast('Data demo dikembalikan'); } };
const setDark = d => { document.documentElement.classList.toggle('dark', d); try { localStorage.setItem(KT, d ? '1' : ''); } catch (e) {} };
$('#theme').onclick = () => setDark(!document.documentElement.classList.contains('dark'));
try { setDark(!!localStorage.getItem(KT)); } catch (e) {}

function fillEdit() { $('#en').value = me.name; $('#ee').value = me.email; $('#eu').value = me.username; $('#ep').value = me.pw; $('#eh').value = me.phone; }
$('#fEdit').onsubmit = e => {
  e.preventDefault();
  me = { name: $('#en').value.trim() || 'Penjual Crumella', email: $('#ee').value.trim(), username: $('#eu').value.trim(), pw: $('#ep').value, phone: $('#eh').value.trim() };
  store(KA, me); render(); go('me'); toast('Profil disimpan');
};

addEventListener('storage', e => { if (e.key === KO) { orders = load(KO, orders); render(); } });
function render() { renderHome(); renderMenu(); renderOrders(); $('#meName').textContent = me.name; }
render();
