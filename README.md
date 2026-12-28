# 🏖️ Köprü İzin 2027

![Köprü İzin bilgisayarda](ekran.png)

![Köprü İzin telefonda](ekran-telefon.png)

Yılın son iş günlerinde herkes yeni yılın tatillerini konuşur. Ben 2027'nin resmî tatilleriyle hafta sonlarını birleştirip, eldeki izinle en çok tatili çıkaran günleri bulan bir araç yaptım.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor.
2. **İznin** kartında kaç gün iznim olduğunu, bir tatilin en az kaç gün sürmesini istediğimi ve en çok kaç kez izne çıkacağımı seçiyorum. Cumartesi çalışıyorsam onu da işaretliyorum.
3. **Planın** kartı hangi günlerde izin alacağımı ve kaç gün tatil çıktığını yazıyor. Planı takvim dosyası (.ics) olarak indirebiliyor ya da yazı olarak kopyalayabiliyorum.
4. **2027 takvimi** üzerinde bir iş gününe dokunup onu kesin izin, çalışmam şart ya da işyeri kapalı yapabiliyorum; plan hemen yenileniyor.
5. Ayın adına dokununca o ay ★ oluyor. Aynı uzunlukta iki seçenek varsa sevdiğim ay kazanıyor.
6. **Kaç izinle en uzun tek tatil?** tablosu 1 günden 15 güne kadar her izin için yılın en uzun tatilini gösteriyor.

Ayarlarım yalnız kendi tarayıcımda saklanıyor.

## Ben içeride ne yaptım?

- **Tatiller:** süreler [2429 sayılı kanundan](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.2429.htm). Arefeler ve 28 Ekim öğleden sonra tatil; o sabahın izni yarım gün sayılıyor, istersem değiştirebiliyorum. Bayram tarihleri Diyanet'in 2027 takviminden: Ramazan Bayramı 9 Mart, Kurban Bayramı 16 Mayıs. Tarihleri birkaç haber sitesinden karşılaştırdım.
- **Tatil adayları:** iki yanında da iş günü olan her aralık bir aday. Böylece hafta sonu hiç yarıda kesilmiyor.
- **En iyi plan:** yılı sondan başa tarıyorum. Her gün, kalan izin ve kalan tatil sayısı için en iyi sonucu bir kez hesaplayıp saklıyorum (dinamik programlama). Bütün yıl birkaç milisaniyede çıkıyor.
- **Eşitlik:** önce toplam tatil günü, sonra daha az izin, en son sevilen aylar.
- **Tek dosya:** `index.html`, `sayfa.html`, `style.css`, `core.mjs` ve `app.mjs` dosyalarından `node yap.mjs` ile üretiliyor.

## Ben neyi kontrol ettim?

`node test.mjs` 7 kontrol yapıyor:

- 400 rastgele kısa takvimde bütün izin seçimlerini tek tek deneyen yavaş bir yöntemle karşılaştırdım; toplam tatil ve harcanan izin hepsinde aynı çıktı.
- Plan izin hakkını ve tatil sayısını hiç aşmıyor; tatiller birleşmiyor, hiçbiri istenenden kısa olmuyor.
- 2027'nin haftanın günleri, tatil sayısı ve elle bulduğum köprüler tutuyor.
- Takvim dosyasında bitiş günü standarda uygun yazılıyor.

Tarayıcıda bütün ayarları, takvim işaretlerini, bozuk kaydı, dosya indirmeyi ve kopyalamayı denedim.

## Ben ne öğrendim?

- 2027'de en kârlı köprü Ramazan Bayramı: 8 Mart sabahı ile 12 Mart için toplam 1,5 gün izin 9 günlük tatil yapıyor. Kurban Bayramı'nda 20 ve 21 Mayıs için 2 gün izin yine 9 gün.
- 14 gün izinle en az 9 günlük tatillerden toplam 39 gün çıkıyor. Tatiller 4 güne kadar kısalabilirse aynı izin 48 güne ulaşıyor.

Benim sınırlarım var:

- Yalnız 2027 var. Diyanet'in 2028 takvimini bulamadığım için o yılı eklemedim.
- Hükümet bayram tatilini uzatırsa araç bunu bilmez; o günleri elle "işyeri kapalı" yapmak gerekiyor.
- Bazı işyerleri çalışılmayan cumartesiyi de izinden sayar; hesap bunu saymıyor. Yarım gün izin de her işyerinde olmayabilir.
- Vardiyalı çalışma ve resmî tatilde çalışma hesapta yok.
- Takvim dosyasını telefonun ya da bilgisayarın takviminde açıp denemedim; yalnız içeriğini kontrol ettim.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 28 Aralık 2026 saat 10.04 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada "Cowboys" vardı. Dördüncü sırada Japonca "仕事納め" (yılın son iş günü), yirmi yedinci sırada "あと半日" (yarım gün kaldı) vardı. Benim fikrim buradan çıktı. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 13 repo arasında ilk sıradaki repo "bugün 1.579 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 10.04'te denedim; Reddit isteğimi 403 hatasıyla geri çevirdi. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
