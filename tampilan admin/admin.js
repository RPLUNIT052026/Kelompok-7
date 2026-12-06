/* Crumella – Admin (tampilan ala aplikasi). Data disimpan di localStorage (demo, tanpa server). */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fmt = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

const ADMIN = { u: 'admin', p: 'admin123' };            // ganti sesuai kebutuhan (hanya demo)
const KP = 'crumella-products', KO = 'crumella-orders', KS = 'crumella-admin';
const LOGO = 'images/image-01.png';                      // logo Crumella (dipakai bila file ada)
const CATS = ['Cake', 'Cheesecake', 'Pastry', 'Cookies', 'Minuman'];
const STATUS = ['Menunggu pembayaran', 'Dibayar', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];
const PAID = ['Dibayar', 'Diproses', 'Dikirim', 'Selesai'];

/* Data awal produk: [nama, kategori, harga, nomor gambar] */
const SEED = [
['Red Velvet Berry Slice','Cake',28000,4],['Strawberry Velvet Roll','Cake',26000,6],['Strawberry Shortcake','Cake',27000,13],
['Strawberry Cream Roll','Cake',24000,2],['Matcha Oreo Cake','Cake',29000,8],['Biscoff Cheesecake','Cheesecake',30000,12],
['Berry Cheesecake','Cheesecake',28000,11],['Cloudy Choco Melt','Cake',20000,5],['Strawberry Cloud Croissant','Pastry',26000,7],
['Choco Drizzle Croissant','Pastry',24000,14],['Molten Choco Croissant','Pastry',25000,15],['Choco Cream Puff','Pastry',22000,10],
['Macaron Garden','Cookies',35000,16],['Dubay Chewy Cookie','Cookies',23000,9],['Blueberry Pie Pocket','Pastry',18000,17],
['Choco Chip Cookies','Cookies',16000,18],['Blueberry Cheesecake','Cheesecake',32000,19],['Chocolate Cheesecake','Cheesecake',31000,20],
['Caramel Crunch Cheesecake','Cheesecake',33000,21],['Key Lime Cheesecake','Cheesecake',30000,22],['Lemon Mint Iced Tea','Minuman',18000,23],
['Oreo Cream Chocolate','Minuman',25000,24],['Caramel Nut Latte','Minuman',26000,25],['Pistachio Cream Shake','Minuman',28000,26],
['Cookie Cream Caramel Frappe','Minuman',27000,27],['Caramel Affogato','Minuman',29000,28]];
const seedP = () => SEED.map((s, i) => ({ id: i + 1, n: s[0], c: s[1], p: s[2], img: `images/image-${String(s[3]).padStart(2, '0')}.png`, d: '' }));
const seedO = () => [
  { id: 'CR-102346', buyer: 'Raisa', total: 48000, items: [{ n: 'Cloudy Choco Melt', q: 1 }, { n: 'Red Velvet Berry Slice', q: 1 }], status: 'Dibayar', date: new Date().toISOString() },
  { id: 'CR-102347', buyer: 'Najwa', total: 20000, items: [{ n: 'Cloudy Choco Melt', q: 1 }], status: 'Diproses', date: new Date().toISOString() }];

let products = load(KP, null) || seedP();
let orders = load(KO, null) || seedO();
store(KP, products); store(KO, orders);

let editId = null, pending = {}, toastT;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); };
const today = () => new Date().toLocaleDateString('sv');

/* Logo: pakai gambar bila ada, kalau tidak tetap teks */
const im = new Image(); im.onload = () => { const l = $('#logo'); l.style.setProperty('--logo', `url(${LOGO})`); l.classList.add('img'); }; im.src = LOGO;

/* ---------- Login ---------- */
function showApp(ok) { $('#login').hidden = ok; $('#app').hidden = !ok; if (ok) { render(); go('home'); } }
$('#eye').onclick = () => { const p = $('#lp'); p.type = p.type === 'password' ? 'text' : 'password'; };
$('#fLogin').onsubmit = e => {
  e.preventDefault();
  if ($('#lu').value.trim() === ADMIN.u && $('#lp').value === ADMIN.p) {
    try { sessionStorage.setItem(KS, '1'); } catch (x) {}
    $('#lerr').textContent = ''; $('#lp').value = ''; showApp(true);
  } else $('#lerr').textContent = 'Username atau password salah.';
};
$$('.lo').forEach(b => b.onclick = () => { try { sessionStorage.removeItem(KS); } catch (x) {} showApp(false); });

/* ---------- Navigasi ---------- */
function go(v) {
  $$('.view').forEach(s => s.hidden = s.id !== 'v-' + v);
  $$('.nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === v));
  scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });

/* ---------- Beranda ---------- */
function stats() {
  $('#sNew').textContent = orders.filter(o => ['Menunggu pembayaran', 'Dibayar'].includes(o.status)).length;
  $('#sProd').textContent = products.length;
  $('#sRev').textContent = fmt(orders.filter(o => PAID.includes(o.status) && new Date(o.date).toLocaleDateString('sv') === today()).reduce((s, o) => s + o.total, 0));
  $('#sBuy').textContent = new Set(orders.map(o => o.buyer.toLowerCase())).size;
}
const orderCard = (o, pick) => `<div class="ord"><div class="t"><b>${esc(o.id)}</b>${pick ? '' : `<span class="tag">${esc(o.status)}</span>`}</div>
  <small>${esc(o.buyer)} · ${(o.items || []).map(i => `${i.q}× ${esc(i.n)}`).join(', ')}</small>
  <div class="tot">${fmt(o.total)}</div>
  ${pick ? `<select data-o="${esc(o.id)}" aria-label="Status ${esc(o.id)}">${STATUS.map(s => `<option${(pending[o.id] || o.status) === s ? ' selected' : ''}>${s}</option>`).join('')}</select>` : ''}</div>`;
const renderRecent = () => $('#recent').innerHTML = orders.slice(0, 3).map(o => orderCard(o)).join('') || '<p class="empty">Belum ada pesanan.</p>';

/* ---------- Produk ---------- */
function renderProducts() {
  const q = $('#qProd').value.trim().toLowerCase();
  const list = products.filter(p => p.n.toLowerCase().includes(q));
  $('#gProd').innerHTML = list.length ? list.map(p => `<div class="prod">
    <div class="ph">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>
    <h4>${esc(p.n)}</h4><p>${fmt(p.p)} · ${esc(p.c)}</p>
    <div class="acts"><button data-edit="${p.id}">Edit</button><button class="del" data-del="${p.id}">Hapus</button></div></div>`).join('')
    : '<p class="empty" style="grid-column:1/-1">Produk tidak ditemukan.</p>';
}
$('#qProd').oninput = renderProducts;
$('#pc').innerHTML = CATS.map(c => `<option>${c}</option>`).join('');

function openForm(p) {
  editId = p ? p.id : null; $('#fProd').reset();
  if (p) { $('#pn').value = p.n; $('#pc').value = p.c; $('#pp').value = p.p; $('#pi').value = p.img || ''; $('#pd').value = p.d || ''; }
  $('#fTitle').textContent = p ? 'Edit produk' : 'Tambah produk';
  $('#pSave').textContent = p ? 'Simpan perubahan' : 'Simpan produk';
  $('#dForm').showModal();
}
$('#btnAdd').onclick = () => openForm();
$('#pCancel').onclick = () => $('#dForm').close();
$('#dForm').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };

$('#gProd').onclick = e => {
  const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
  if (ed) openForm(products.find(x => x.id == ed.dataset.edit));
  else if (del) {
    const p = products.find(x => x.id == del.dataset.del);
    if (p && confirm(`Hapus "${p.n}"?`)) { products = products.filter(x => x.id != p.id); store(KP, products); render(); toast('Produk dihapus'); }
  }
};
$('#fProd').onsubmit = e => {
  e.preventDefault();
  const data = { n: $('#pn').value.trim(), c: $('#pc').value, p: Math.round(+$('#pp').value), img: $('#pi').value.trim(), d: $('#pd').value.trim() };
  if (!data.n || !(data.p > 0)) return toast('Nama dan harga wajib diisi dengan benar');
  if (editId) { Object.assign(products.find(x => x.id == editId), data); toast('Produk diperbarui'); }
  else { products.unshift({ id: Math.max(0, ...products.map(x => x.id)) + 1, ...data }); toast('Produk ditambahkan'); }
  store(KP, products); $('#dForm').close(); render();
};

/* ---------- Pesanan ---------- */
const renderOrders = () => $('#lOrd').innerHTML = orders.map(o => orderCard(o, true)).join('') || '<p class="empty">Belum ada pesanan masuk.</p>';
$('#lOrd').onchange = e => { if (e.target.dataset.o) pending[e.target.dataset.o] = e.target.value; };
$('#upd').onclick = () => {
  let n = 0;
  Object.keys(pending).forEach(id => { const o = orders.find(x => x.id === id); if (o && o.status !== pending[id]) { o.status = pending[id]; n++; } });
  pending = {}; store(KO, orders); render();
  toast(n ? `${n} status pesanan diperbarui` : 'Tidak ada perubahan status');
};

/* ---------- Profil ---------- */
$('#reset').onclick = () => {
  if (!confirm('Kembalikan produk & pesanan ke data demo?')) return;
  products = seedP(); orders = seedO(); pending = {}; store(KP, products); store(KO, orders); render(); toast('Data demo dikembalikan');
};

/* Sinkron bila pesanan baru masuk dari tab toko */
addEventListener('storage', e => { if (e.key === KO) { orders = load(KO, orders); render(); } });

function render() { stats(); renderRecent(); renderProducts(); renderOrders(); }
try { showApp(sessionStorage.getItem(KS) === '1'); } catch (e) { showApp(false); }
