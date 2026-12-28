import { gunler, kesinIzin, planla, enUzunlar, takvim } from './core.mjs';

const $ = id => document.getElementById(id);
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], HAFTA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const SIRA = { '': 'izin', izin: 'yok', yok: 'kapali', kapali: '' }, IM = { izin: 'kesin izin', yok: 'çalışman şart', kapali: 'işyeri kapalı' };
const say = n => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 }), gunYaz = c => `${say(c / 2)} gün`;
const VARSAYILAN = { izin: 14, enAz: 9, enCok: 4, yarim: 1, calisma: [1, 1, 1, 1, 1, 0, 0], isaret: {}, aylar: [6, 7] };

// ---------- Saklama: yalnız bu tarayıcıda ----------
const AD = 'kopru-izin-2027';
function oku() {
  const a = structuredClone(VARSAYILAN);
  try {
    const k = JSON.parse(localStorage.getItem(AD)); if (!k || typeof k !== 'object') return a;
    const sayi = (v, en, cok, adim) => typeof v === 'number' && v >= en && v <= cok && v % adim === 0;
    if (sayi(k.izin, 0, 30, 0.5)) a.izin = k.izin; if (sayi(k.enAz, 3, 23, 1)) a.enAz = k.enAz; if (sayi(k.enCok, 1, 8, 1)) a.enCok = k.enCok; if (sayi(k.yarim, 0, 2, 1)) a.yarim = k.yarim;
    if (Array.isArray(k.calisma) && k.calisma.length === 7 && k.calisma.some(Boolean)) a.calisma = k.calisma.map(x => (x ? 1 : 0));
    if (Array.isArray(k.aylar)) a.aylar = k.aylar.filter(x => sayi(x, 0, 11, 1));
    for (const [d, v] of Object.entries(k.isaret || {})) if (/^2027-\d\d-\d\d$/.test(d) && Object.hasOwn(IM, v)) a.isaret[d] = v;
  } catch { /* bozuk ya da kapalı kayıt */ }
  return a;
}
const a = oku();
let g, p;

const tarih = d => `${new Date(d.t).getUTCDate()} ${AYLAR[d.ay % 12]}`;
const aralik = x => `${tarih(g[x.i])} ${HAFTA[g[x.i].hafta]} – ${tarih(g[x.j])}${g[x.j].ay > 11 ? ' 2028' : ''} ${HAFTA[g[x.j].hafta]}`;
const izinGunu = d => d.bedel > 0 || d.im === 'izin', izinTop = x => g.slice(x.i, x.j + 1).reduce((s, d) => s + (izinGunu(d) ? d.ham : 0), 0);
// Bir tatilde izin alınacak günler: "8 Mart (yarım), 12 Mart" ya da "12–16 Temmuz"
function izinler(x) {
  const l = g.slice(x.i, x.j + 1).filter(izinGunu), par = [];
  for (const d of l) { const s = par.at(-1), y = d.ham === 1; if (s && !y && !s.y && s.son.i + 1 === d.i && s.son.ay === d.ay) s.son = d; else par.push({ ilk: d, son: d, y }); }
  return par.map(s => (s.ilk === s.son ? tarih(s.ilk) : `${new Date(s.ilk.t).getUTCDate()}–${tarih(s.son)}`) + (s.y ? ' (yarım gün)' : '')).join(', ');
}
const bayram = x => [...new Set(g.slice(x.i, x.j + 1).filter(d => d.tatil && !d.yari).flatMap(d => d.tatil.split(', ')))].join(', ');

function yaz() {
  g = gunler(a); p = planla(g, { izin: a.izin * 2, enAz: a.enAz, enCok: a.enCok, aylar: new Set(a.aylar) });
  $('izinY').textContent = `${say(a.izin)} gün`; $('enAzY').textContent = `${a.enAz} gün`; $('enCokY').textContent = a.enCok;
  const kesin = kesinIzin(g);
  $('toplam').textContent = p.asildi ? 'İzin yetmiyor' : `${p.toplam} gün tatil`;
  $('toplamNot').textContent = p.asildi ? `takvimde ${gunYaz(kesin)} kesin izin işaretledin, hakkın ${say(a.izin)} gün` : `${gunYaz(p.izin)} izinle` + (p.izin < a.izin * 2 ? ` · ${gunYaz(a.izin * 2 - p.izin)} izin artıyor` : '') + (kesin ? ` · ${gunYaz(kesin)} senin işaretlediğin` : '');
  $('plan').innerHTML = p.tatiller.map(x => `<li${izinTop(x) ? '' : ' class="bedava"'}><strong>${x.gun}<small>gün</small></strong><div><b>${aralik(x)}</b><span>${izinTop(x) ? `İzin al: ${izinler(x)} · ${gunYaz(izinTop(x))}` : 'İzin gerekmiyor'}${bayram(x) ? `<br>${bayram(x)}` : ''}</span></div></li>`).join('') || (p.asildi ? '' : `<li><strong>0</strong><div><b>Bu izinle ${a.enAz} günlük tatil çıkmıyor.</b><span>"Bir tatil en az" süresini kısalt ya da izni artır.</span></div></li>`);
  $('indir').disabled = $('kopyala').disabled = !p.tatiller.length; $('durum').textContent = '';
  const tek = enUzunlar(g, 15), en = Math.max(...tek.map(x => x?.gun || 0));
  $('tek').innerHTML = tek.map((x, n) => (x ? `<tr><td>${n + 1} gün</td><td><i style="width:${x.gun / en * 62}%"></i>${x.gun} gün</td><td>${tarih(g[x.i])} – ${tarih(g[x.j])}</td></tr>` : '')).join('');
  takvimYaz();
  for (const b of $('gunSec').children) b.setAttribute('aria-pressed', !!a.calisma[b.dataset.g]);
  try { localStorage.setItem(AD, JSON.stringify(a)); } catch { /* saklama kapalı olabilir */ }
}
function takvimYaz() {
  const odak = document.activeElement?.dataset?.d, odakAy = document.activeElement?.dataset?.ay, ic = new Map(); for (const x of p.tatiller) for (let i = x.i; i <= x.j; i++) ic.set(i, x);
  $('aylar').innerHTML = AYLAR.map((ad, m) => {
    const l = g.filter(d => d.ay === m), sev = a.aylar.includes(m);
    return `<div class="ay"><h3><button data-ay="${m}" aria-pressed="${sev}">${ad}${sev ? ' ★' : ''}</button></h3><div class="izgara">${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(h => `<span>${h}</span>`).join('')}${l.map((d, k) => {
      const x = ic.get(d.i), s = ['g'];
      if (x) { s.push('ic'); if (d.i === x.i) s.push('bas'); if (d.i === x.j) s.push('son'); } else if (!d.ham) s.push('bos');
      if (d.im === 'izin') s.push('kesin'); else if (d.im) s.push(d.im); else if (d.tatil) s.push(...(d.yari ? ['yari', x && d.ham ? 'yariIzin' : ''] : ['tatil'])); else if (x && d.ham) s.push('harca');
      const yazi = [tarih(d), HAFTA[d.hafta], d.tatil, IM[d.im], !d.im && x && d.ham ? 'izin al' : x ? 'tatildesin' : ''].filter(Boolean).join(', '), ek = k ? '' : ` style="grid-column-start:${d.hafta + 1}"`, gun = new Date(d.t).getUTCDate();
      return d.ham ? `<button class="${s.join(' ')}" data-d="${d.iso}" title="${yazi}" aria-label="${yazi}"${ek}>${gun}</button>` : `<div class="${s.join(' ')}" title="${yazi}"${ek}>${gun}</div>`;
    }).join('')}</div></div>`;
  }).join('');
  if (odak) document.querySelector(`[data-d="${odak}"]`)?.focus({ preventScroll: true }); else if (odakAy) document.querySelector(`[data-ay="${odakAy}"]`)?.focus({ preventScroll: true });
}

// ---------- Düğmeler ----------
HAFTA.forEach((h, i) => { const b = document.createElement('button'); b.textContent = h; b.dataset.g = i; $('gunSec').append(b); });
$('gunSec').addEventListener('click', e => { const i = e.target.dataset?.g; if (i === undefined) return; const y = a.calisma.map((x, k) => (k === +i ? 1 - x : x)); if (y.some(Boolean)) { a.calisma = y; yaz(); } });
for (const id of ['izin', 'enAz', 'enCok', 'yarim']) { $(id).value = a[id]; $(id).addEventListener('input', () => { a[id] = +$(id).value; yaz(); }); }
$('aylar').addEventListener('click', e => {
  const { d, ay } = e.target.closest('button')?.dataset || {};
  if (d) { const y = SIRA[a.isaret[d] || '']; if (y) a.isaret[d] = y; else delete a.isaret[d]; yaz(); }
  else if (ay !== undefined) { a.aylar = a.aylar.includes(+ay) ? a.aylar.filter(x => x !== +ay) : [...a.aylar, +ay]; yaz(); }
});
$('temizle').addEventListener('click', () => { a.isaret = {}; yaz(); });
$('indir').addEventListener('click', () => {
  const damga = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), u = URL.createObjectURL(new Blob([takvim(g, p.tatiller, x => `Tatil (${x.gun} gün)`, damga)], { type: 'text/calendar' }));
  const l = document.createElement('a'); l.href = u; l.download = 'izin-plani-2027.ics'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  $('durum').textContent = 'izin-plani-2027.ics indi. Açınca tatiller takvimine eklenir.';
});
$('kopyala').addEventListener('click', async () => {
  const y = [`2027 izin planım: ${gunYaz(p.izin)} izinle ${p.toplam} gün tatil`, ...p.tatiller.map(x => `• ${aralik(x)}: ${x.gun} gün${izinTop(x) ? ` (izin: ${izinler(x)})` : ''}`)].join('\n');
  try { await navigator.clipboard.writeText(y); $('durum').textContent = 'Kopyalandı.'; } catch { $('durum').textContent = 'Tarayıcı kopyalamaya izin vermedi.'; }
});
yaz();
