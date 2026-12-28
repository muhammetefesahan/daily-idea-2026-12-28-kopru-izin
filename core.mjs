// 2027 izin planı: resmî tatil, hafta sonu ve izin günlerinden en çok tatili çıkarır. İzin bedelleri yarım gün birimiyle tutulur (2 = tam gün).
export const YIL = 2027, GUN = 86400000, ILK = Date.UTC(YIL, 0, 1), ADET = 367; // 1 Ocak 2027 – 2 Ocak 2028 (yılbaşı hafta sonu bitsin diye)
// 2429 sayılı kanundaki tatiller; bayram günleri Diyanet'in 2027 takviminden. true: öğleden sonra tatil
export const TATILLER = {
  '2027-01-01': ['Yılbaşı'], '2027-03-08': ['Ramazan Bayramı arefesi', true], '2027-03-09': ['Ramazan Bayramı'], '2027-03-10': ['Ramazan Bayramı'], '2027-03-11': ['Ramazan Bayramı'],
  '2027-04-23': ['Ulusal Egemenlik ve Çocuk Bayramı'], '2027-05-01': ['Emek ve Dayanışma Günü'], '2027-05-15': ['Kurban Bayramı arefesi', true], '2027-05-16': ['Kurban Bayramı'], '2027-05-17': ['Kurban Bayramı'], '2027-05-18': ['Kurban Bayramı'], '2027-05-19': ['Kurban Bayramı, Gençlik ve Spor Bayramı'],
  '2027-07-15': ['Demokrasi ve Millî Birlik Günü'], '2027-08-30': ['Zafer Bayramı'], '2027-10-28': ['Cumhuriyet Bayramı (öğleden sonra)', true], '2027-10-29': ['Cumhuriyet Bayramı'], '2028-01-01': ['Yılbaşı'],
};
export const iso = i => new Date(ILK + i * GUN).toISOString().slice(0, 10);

// calisma: pazartesiden pazara 7 doğru/yanlış; yarim: yarım tatil gününün izin bedeli (0, 1, 2); isaret: {tarih: 'izin' | 'yok' | 'kapali'}
export function gunler({ calisma = [1, 1, 1, 1, 1, 0, 0], yarim = 1, isaret = {} } = {}) {
  return Array.from({ length: ADET }, (_, i) => {
    const t = ILK + i * GUN, ad = iso(i), hafta = (new Date(t).getUTCDay() + 6) % 7, [tatil = null, yari = false] = TATILLER[ad] || [];
    const ham = !calisma[hafta] ? 0 : tatil ? (yari ? yarim : 0) : 2, im = ham ? isaret[ad] || '' : '';
    return { i, t, iso: ad, hafta, ay: new Date(t).getUTCMonth() + (t >= Date.UTC(YIL + 1, 0, 1) ? 12 : 0), tatil, yari, ham, im, bedel: im === 'yok' ? Infinity : im ? 0 : ham };
  });
}
export const kesinIzin = g => g.reduce((s, x) => s + (x.im === 'izin' ? x.ham : 0), 0);

// i gününde başlayıp butce'yi aşmayan bütün tatiller. Bir tatilin iki yanında da çalışılan gün vardır; hafta sonu yarıda kesilmez
function adaylar(g, i, butce, enAz) {
  if (i > 0 && g[i - 1].bedel === 0) return [];
  const l = []; let c = 0;
  for (let j = i; j < g.length; j++) {
    c += g[j].bedel; if (c > butce) break;
    if ((j === g.length - 1 || g[j + 1].bedel > 0) && j - i + 1 >= enAz) l.push({ i, j, gun: j - i + 1, izin: c });
  }
  return l;
}

// En çok "enCok" izinli tatille, her biri en az "enAz" gün olacak biçimde toplam tatil gününü en çoğa çıkarır.
// Eşitlikte daha az izin harcayanı, sonra "aylar"daki ayları seçer. İzinsiz uzun hafta sonları sayıya katılmaz ama toplama eklenir.
export function planla(g, { izin, enAz = 9, enCok = 4, aylar = new Set() }) {
  const kesin = kesinIzin(g), B = izin - kesin;
  if (B < 0) return { tatiller: [], izin: kesin, toplam: 0, asildi: true };
  const n = g.length, C = B + 1, K = enCok + 1, yer = (p, k, c) => (p * K + k) * C + c, sev = [0];
  for (const x of g) sev.push(sev.at(-1) + (aylar.has(x.ay) ? 1 : 0));
  const en = new Float64Array((n + 2) * K * C), sec = new Array((n + 2) * K * C);
  for (let p = n - 1; p >= 0; p--) {
    const l = adaylar(g, p, B, enAz);
    for (let k = 0; k < K; k++) for (let c = 0; c < C; c++) {
      const o = yer(p, k, c); en[o] = en[yer(p + 1, k, c)];
      for (const a of l) {
        const k2 = a.izin ? k - 1 : k; if (a.izin > c || k2 < 0) continue;
        const v = a.gun * 1e6 - a.izin * 1e3 + sev[a.j + 1] - sev[a.i] + en[yer(Math.min(n, a.j + 2), k2, c - a.izin)];
        if (v > en[o]) { en[o] = v; sec[o] = a; }
      }
    }
  }
  const tatiller = []; let p = 0, k = enCok, c = B;
  while (p < n) { const a = sec[yer(p, k, c)]; if (!a) { p++; continue; } tatiller.push(a); p = a.j + 2; if (a.izin) k--; c -= a.izin; }
  return { tatiller, izin: kesin + tatiller.reduce((s, a) => s + a.izin, 0), toplam: tatiller.reduce((s, a) => s + a.gun, 0), asildi: false };
}

// 1…enCok gün izinle yılın en uzun tek tatili
export function enUzunlar(g, enCok) {
  const l = g.flatMap(x => adaylar(g, x.i, enCok * 2, 1));
  return Array.from({ length: enCok }, (_, x) => l.filter(a => a.izin <= (x + 1) * 2).reduce((m, a) => (!m || a.gun > m.gun || (a.gun === m.gun && a.izin < m.izin) ? a : m), null));
}

// Takvim dosyası (iCalendar): her tatil tam günlük tek etkinlik; bitiş günü standartta dahil değildir
export function takvim(g, tatiller, ad, damga) {
  const d = i => iso(i).replaceAll('-', '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kopru Izin//TR', 'CALSCALE:GREGORIAN', ...tatiller.flatMap(a => ['BEGIN:VEVENT', `UID:kopru-izin-${d(a.i)}-${a.gun}@localhost`, `DTSTAMP:${damga}`, `DTSTART;VALUE=DATE:${d(a.i)}`, `DTEND;VALUE=DATE:${d(a.j + 1)}`, `SUMMARY:${ad(a)}`, 'TRANSP:OPAQUE', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n');
}
