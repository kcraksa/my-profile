// Isi nomor WhatsApp toko (format 628xxxxxxxxxx). Kosong = pengguna memilih kontak sendiri.
const WA_NUMBER = '';
const waUrl = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

document.querySelectorAll('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

const buttons = document.querySelectorAll('[data-filter]');
buttons.forEach(btn => btn.addEventListener('click', () => {
  buttons.forEach(b => b.setAttribute('aria-pressed', b === btn));
  document.querySelectorAll('.item').forEach(i => { i.hidden = btn.dataset.filter !== 'all' && i.dataset.cat !== btn.dataset.filter; });
}));

const form = document.getElementById('order');
const t = new Date();
form.elements.Tanggal.min = new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
form.addEventListener('submit', e => {
  e.preventDefault();
  const lines = [...new FormData(form)].filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v}`);
  window.open(waUrl(`Halo, saya mau pesan bunga.\n${lines.join('\n')}`), '_blank', 'noopener');
});

document.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', () => document.querySelector(`[data-filter="${a.dataset.go}"]`).click()));
