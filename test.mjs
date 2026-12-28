import assert from 'node:assert/strict';
import { ADET, TATILLER, iso, gunler, kesinIzin, planla, enUzunlar, takvim } from './core.mjs';
let sayac = 0;
const kontrol = (ad, f) => { try { f(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const arasi = (g, a) => [g[a.i].iso, g[a.j].iso, a.gun, a.izin / 2];
let tohum = 7; const rast = n => { tohum = (tohum * 1103515245 + 12345) % 2147483648; return Math.floor(tohum / 2147483648 * n); };

kontrol('2027 takvimi: haftanın günleri ve tatil sayısı', () => {
  const g = gunler(); assert.equal(g.length, ADET); assert.equal(iso(364), '2027-12-31');
  const h = Object.fromEntries(g.map(x => [x.iso, x.hafta]));
  // 0 pazartesi: 1 Ocak cuma, arefe pazartesi, Kurban'ın ilk günü pazar, 15 Temmuz perşembe, 30 Ağustos pazartesi, 29 Ekim cuma
  assert.deepEqual(['2027-01-01', '2027-03-08', '2027-05-16', '2027-07-15', '2027-08-30', '2027-10-29'].map(d => h[d]), [4, 0, 6, 3, 0, 4]);
  // kanundaki süreler: tam günler 1+3+1+1+4+1+1+1, yarım günler 3 (19 Mayıs bayramla çakışıyor)
  const y = Object.entries(TATILLER).filter(([d]) => d < '2028'); assert.equal(y.filter(([, v]) => !v[1]).length, 13); assert.equal(y.filter(([, v]) => v[1]).length, 3);
  for (const d of Object.keys(TATILLER)) assert.ok(d in h, d);
});
kontrol('elle bulunan köprüler', () => {
  const g = gunler(), u = enUzunlar(g, 5);
  assert.deepEqual(arasi(g, u[0]), ['2027-03-06', '2027-03-11', 6, 0.5]); // yalnız arefe sabahı
  assert.deepEqual(arasi(g, u[1]), ['2027-03-06', '2027-03-14', 9, 1.5]); // arefe yarım + 12 Mart cuma
  assert.deepEqual(arasi(g, u[4]), ['2027-03-03', '2027-03-14', 12, 4.5]);
  assert.equal(enUzunlar(gunler({ yarim: 2 }), 2)[1].izin, 4);
});
kontrol('kaba kuvvet: 400 rastgele kısa takvimde bütün izin seçimleri denenince daha iyisi çıkmıyor', () => {
  for (let d = 0; d < 400; d++) {
    const n = 12 + rast(3), g = Array.from({ length: n }, (_, i) => { const im = rast(12) === 0 ? 'yok' : '', ham = [0, 0, 1, 2, 2, 2][rast(6)]; return { i, ham, im, ay: 0, bedel: im && ham ? Infinity : ham }; });
    const izin = rast(11), enAz = 2 + rast(5), enCok = 1 + rast(3), is = g.filter(x => x.bedel > 0 && x.bedel < 9);
    let en = [0, 0];
    for (let m = 0; m < 1 << is.length; m++) {
      const bos = g.map(x => x.bedel === 0); let c = 0; is.forEach((x, b) => { if (m >> b & 1) { bos[x.i] = true; c += x.bedel; } });
      if (c > izin) continue;
      let top = 0, say = 0;
      for (let i = 0; i < n;) { if (!bos[i]) { i++; continue; } let j = i, p = false; while (j < n && bos[j]) { p = p || g[j].bedel > 0; j++; } if (j - i >= enAz) { top += j - i; if (p) say++; } i = j; }
      if (say <= enCok && (top > en[0] || (top === en[0] && c < en[1]))) en = [top, c];
    }
    const p = planla(g, { izin, enAz, enCok }); assert.deepEqual([p.toplam, p.izin], en, `deneme ${d}`);
  }
});
kontrol('plan kuralları: bütçe, sayı, en kısa süre; tatiller birleşmiyor ve hafta sonunu bölmüyor', () => {
  for (const calisma of [[1, 1, 1, 1, 1, 0, 0], [1, 1, 1, 1, 1, 1, 0]]) for (const izin of [0, 5, 14, 20, 30]) for (const enAz of [3, 4, 9, 16]) for (const enCok of [1, 3, 8]) {
    const g = gunler({ calisma }), p = planla(g, { izin: izin * 2, enAz, enCok });
    assert.ok(p.izin <= izin * 2 && p.tatiller.filter(a => a.izin).length <= enCok);
    p.tatiller.forEach((a, x) => {
      assert.ok(a.gun >= enAz); assert.equal(g.slice(a.i, a.j + 1).reduce((s, d) => s + d.bedel, 0), a.izin);
      if (a.i) assert.ok(g[a.i - 1].bedel > 0); if (a.j < ADET - 1) assert.ok(g[a.j + 1].bedel > 0);
      if (x) assert.ok(a.i > p.tatiller[x - 1].j + 1);
    });
  }
});
kontrol('izin arttıkça toplam tatil azalmıyor; sevilen aylar toplamı değiştirmiyor', () => {
  const g = gunler(); let once = 0;
  for (let i = 0; i <= 60; i++) { const p = planla(g, { izin: i, enAz: 9, enCok: 4 }); assert.ok(p.toplam >= once); once = p.toplam; }
  const s = { izin: 28, enAz: 9, enCok: 4 }, a = planla(g, s), b = planla(g, { ...s, aylar: new Set([6, 7]) });
  assert.equal(a.toplam, b.toplam); assert.equal(a.izin, b.izin); assert.ok(b.tatiller.some(x => [6, 7].includes(g[x.i].ay)));
});
kontrol('işaretler: kesin izin bütçeden düşüyor, çalışılacak gün korunuyor, kapalı gün bedava', () => {
  const g = gunler({ isaret: { '2027-07-05': 'izin', '2027-03-12': 'yok', '2027-08-31': 'kapali', '2027-04-23': 'izin' } });
  assert.equal(kesinIzin(g), 2); // 23 Nisan zaten tatil, işareti yok sayılıyor
  const p = planla(g, { izin: 28, enAz: 4, enCok: 8 }), yok = g.find(x => x.iso === '2027-03-12').i;
  assert.ok(p.izin <= 28); assert.ok(p.tatiller.every(a => yok < a.i || yok > a.j));
  assert.ok(p.tatiller.some(a => g[a.i].iso <= '2027-08-28' && g[a.j].iso >= '2027-08-31'));
  assert.equal(planla(g, { izin: 1 }).asildi, true);
});
kontrol('takvim dosyası: bitiş günü dahil değil, satırlar CRLF', () => {
  const g = gunler(), a = enUzunlar(g, 2)[1], t = takvim(g, [a], x => `Tatil (${x.gun} gün)`, '20261228T070000Z');
  assert.ok(t.includes('DTSTART;VALUE=DATE:20270306\r\nDTEND;VALUE=DATE:20270315\r\n')); assert.ok(t.includes('SUMMARY:Tatil (9 gün)')); assert.equal(t.replaceAll('\r\n', '').includes('\n'), false);
});

console.log(`${sayac} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
