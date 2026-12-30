---
name: icinigor-3d-video
description: İçini Gör için 3D "parçalara ayrılan nesne" formatında (three.js, 1080x1920) "X nasıl çalışır" videosu üret. Batu 3D video, bu format, "matkap gibi" ya da oto video istediğinde kullan.
---

# İçini Gör 3D video formatı (Batu, 19 Aralık 2026)

Batu bu formatı "harika olmuş" diye onayladı ve kalıcı yaptı: "Bu formatı kaydet, asla unutma, her videoda daha da geliştir." 19 Aralık 2026'dan itibaren İçini Gör videolarının varsayılan görsel formatı bu. `oto video` komutu da görseli bu becerinin kurallarıyla üretir. Eski piksel motoru (`icinigor-video-studio`) yalnızca Batu özellikle isterse kullanılır.

Kaynak her zaman GitHub: `repon1010/icinigor-motor`, klasör `motor3d/`. Bu becerinin `motor/` ve `konular/` klasörleri o klasörün kopyası. Repo daha yeniyse repodakini kullan.

## DETAY ÇITASI (Batu, 19 Aralık 2026 10:40) — en önemli kural
İlk matkap "güzel ama fazla düz" bulundu: "Bataryadan tek kablo çıkıyor… soketi, üstündeki yazılar, tetik, girintiler çıkıntılar, plastiğin şekilleri… 1 dakikada üretiyorsan 2 dakikada üret ki detaylı olsun." Her nesne en az şu seviyede modellenir:
- **Gövde:** Düz silindir ya da kutu yok. Torna profili (`LatheGeometry`) ile bel, kubbe ve burun; eğrili sap profili (`Shape.splineThru` + `ExtrudeGeometry` + bevel); kauçuk kaplama bölgeleri ve kaymaz çizgiler; havalandırma yarıkları; vidalar (`screw`); renkli şerit ve aksanlar; küçük düğme ve sürgüler; çalışma ışığı gibi LED'ler.
- **Bağlantılar gerçekçi:** Güç nereden nereye gidiyor, tek tek göster: soket + raylar + dişi kontak klipsleri ↔ batarya dili + bıçak kontaklar; kablo demeti (kırmızı/siyah, çift); ara elektronik (devre kartı: çip, kondansatör, MOSFET + soğutucu, yol çizgileri, LED).
- **Yazılar ve işaretler:** `textTexture` + `decal` ile parçaların üstüne yaz (18V, Li-ION 4.0Ah, ayar halkası rakamları, ok işaretleri). Marka adı yok.
- **İç yapı:** Kabuk saydamlaşınca içi görünsün (hücreler + nikel şerit, armatür + kolektör dilimleri + fırça yuvası + yaylar, dişli kutusu kapağı, bilyeli kavrama).
- **Göstergeler:** Anlatılan bir büyüklük varsa `drawMeter` ile ekranda değer + çubuk (GÜÇ %, MOTOR/UÇ devri, TORK AYARI).
- **Hareket anlatıma bağlı:** "Raylara kayarak oturur" deniyorsa batarya raylarda kayar ve tık sesiyle oturur. "Ne kadar basarsan" deniyorsa tetik değişken basılır, akım parçacıkları ve motor hızı buna uyar. "Kavramayı kaydırır" deniyorsa uç durur, çember dişli döner, bilyeler zıplar ve tık tık sesi gelir.
- Süre bütçesi: detaylı model + önizleme turları için ilk sürümün yaklaşık iki katı zaman ayır. Hızlı ama düz video teslim etme.

## Referans görseller (Batu, 22 Aralık 2026)
- Batu "ihtiyacın olan görüntü olursa söyle" dedi ve enjektör için 5 referans gönderdi: dış görünüş, patlatma sırası, kesit + akış renkleri, koklaşmış meme. Bunlar `referanslar/` klasöründe.
- Yeni konuda mekanizma karmaşıksa, başlamadan önce ya da ilk önizlemeden sonra Batu'dan dış görünüş + kesit + patlatma referansı iste. Neyin işe yarayacağını tek tek yaz.
- Referansı videoya YAPIŞTIRMA; ondan oran, parça sırası, renk dili (yüksek basınç turuncu, düşük basınç/dönüş mavi) ve arıza görünümünü al, 3D'de modelle.
- Akış: önce seslendirmesiz 20-25 sn örnek, Batu onaylarsa seslendirmeli ana video.

## Format (Batu'nun gönderdiği referans Reel'den)
- Gerçek 3D render, 1080x1920, 30 fps. Yumuşak kenarlar, metalde yansıma. "Daha net" istendi: piksel motorundaki 720x1280 çözünürlüğe dönme.
- Koyu yeşil-siyah zemin (#0b1311), uzakta sönük yıldız noktaları, kenarlarda vinyet, dört köşede ince beyaz köşe çerçeveleri.
- Sol üstte yeşil rozet, daktilo efektiyle yazılır: `ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...`
- Açılış: nesne tam hızda çalışırken görünür (talaş, titreşim, hız yazısı). Sonra yavaş çekime geçilir ("YAVAŞ ÇEKİM ×20" + ilerleme çubuğu).
- Nesne parçalarına ayrılır (exploded view). Gövde yarıları açılıp saydamlaşır, parçalar eksen boyunca kayar.
- Kamera sırayla her parçaya gider, parça kendi hareketini yapar: dişli döner, kablodan akım akar, çene sıkar.
- Etiket: beyaz çerçeveli koyu kutu, beyaz BÜYÜK HARF Türkçe yazı (daktilo), kutudan parçaya giden yeşil (#5fe0b0) çizgi ve uçta küçük yeşil kare.
- Sonda parçalar tık tık geri birleşir, nesne tekrar tam hızda çalışır. Üstte başlık kutusu belirir: "KONU" + yeşil "NASIL ÇALIŞIR?". Sağ altta soluk @icinigor8bit.
- Kompozisyon çapraz: nesne `rig.rotation.z = -0.78` ile sol üstten sağ alta uzanır.

## Dosyalar
- `motor/engine3d.js`: sahne, ışık, malzemeler, geometri yardımcıları, parça/patlatma sistemi, kamera, etiket, kaplama, kare döngüsü. Konuya bağlı değil.
- `motor/scene3d.html`: `?konu=<dosya>.js` ile konu modülünü yükler.
- `motor/cap.js`: puppeteer + Chrome ile kare yakalar.
  - Önizleme: `node cap.js prev konu_x.js 0 1.5 ...`
  - Tam render: `node cap.js full konu_x.js video.mp4`
- `motor/audio3d.py`: ses efektleri kütüphanesi. Fonksiyonlar:
  - `click`, `pop`, `label_pop`, `thud`, `whoosh`, `zap`, `tapestop`, `riser`, `badge_typing`
  - `motor_whine`, `grind`, `hum`, `pad_and_pulse`
  - `finish(path, vo=...)`: seslendirme verilirse onu ekler ve fonu altında kısar.
- `motor/package.json`: three@0.170.0, puppeteer-core@23.
- `konular/konu_matkap.js` + `konular/konu_matkap_ses.py`: çalışan tam örnek (şarjlı matkap). Yeni konu bunun kopyasıyla başlar.

## Kurulum (her oturumda)
```bash
cd /home/claude && git clone --depth 1 https://github.com/repon1010/icinigor-motor.git   # yoksa (add_repo access push)
mkdir -p v3d_<konu> && cd v3d_<konu> && cp ../icinigor-motor/motor3d/motor/* . && cp ../icinigor-motor/motor3d/konular/konu_matkap*.* .
npm i >/dev/null 2>&1
(python3 -m http.server 8765 >/dev/null 2>&1 &)
```
Chrome yolu `/usr/bin/google-chrome`, WebGL2 SwiftShader ile çalışır. Hız: kare başına 0,15-0,45 sn. 16 sn video yaklaşık 2 dk, 60 sn video yaklaşık 8 dk sürer; uzun videoyu `timeout 600000` ile çalıştır. Sayfadaki "404" (favicon) uyarısı zararsız.

## Yeni konu: adımlar
1. **Mekanizmayı araştır** (web araması) ve 6-9 parçalık bir hikâye kur: güç kaynağı → kumanda → ana mekanizma → çıkış. Her parçanın bir hareketi olsun.
2. **`konu_<x>.js` yaz.** `konu_matkap.js`'yi kopyala, dört bölümü doldur:
   - (1) **`T` zaman çizelgesi:** slow, explode, her bölümün başı, back, fast, end.
   - (2) **Parçalar:** Ana eksen +x (ön uç). `part(ad, mesh, V(x,y,z))` ile kaydet.
     - Silindirik parçalar: `cyl(r_arka, r_ön, uzunluk, mat)` ve `xAxis(geo)`.
     - Dişliler: `gearGeo(Z, modül, kalınlık, iç?, dışR)`. Merkez mesafesi = modül·(Z1+Z2)/2.
     - Yuvarlatılmış kutu: `rbox(w,h,d,r,mat)`. Burgu ya da vida: `twisted(...)`.
     - Gövde: iki yarım (`thetaStart` ile yarım silindir), `fadeable()` ile saydamlaşabilir yap.
     - Malzemeler `mats` içinde: body, steel, copper, brass, orange, dark, rubber, led, spark…
     - Marka logosu ve yazısı yok; renkler jenerik.
   - (3) **Patlatma, dönüş, kamera, etiket:**
     - `EXP` (parça → ayrılma vektörü) ve `ORDER` (ayrılma sırası).
     - Dönüş: `angleFrom(w(t))`. Yavaşlama ve hızlanma bu açısal hız fonksiyonunda yapılır.
     - Kamera: `makeCam([[t, hedef, mesafe, yön, 'L'?], ...])`. Zamanları T'ye bağla.
     - Etiket listesi `LAB`: `[metin, ()=>P.x.localToWorld(V(..)), t0, t1, dx, dy]`.
     - Kaplama `O`: badge, slow, fast, title, subtitle.
   - (4) **`update(t)`:** `placeParts` + bölüme özel hareketler (kayma, saydamlaşma, akım parçacıkları, talaş).
3. **Önizle:** 10-14 kare (t=0, 1.5, patlama, her bölümün ortası, geri toplanma, son), kontak sayfası yap, bak. Kontrol listesi:
   - Kancada ve patlama genel planında nesnenin tamamı kadrajda. FOV 40'ta kanca için mesafe yaklaşık 13, genel plan için yaklaşık 15.
   - Parça yakın planı 3-6 birim. Önde başka parça görüşü kapatmıyor; kapatıyorsa o parçayı kaydır ya da yön vektörünü değiştir.
   - Etiketler kesilmiyor. Kutu y=170 ile H-260 arasında kalmalı; Instagram'ın alt arayüzü en alttaki yaklaşık 260 pikseli kapatır.
   - t=0'da hareket var: dönme, talaş, titreşim.
4. **Ses:** `konu_<x>_ses.py` (audio3d), sonra birleştir:
   `ffmpeg -i video.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -af "volume=-1.5dB,alimiter=limit=0.8:level=false" -c:a aac -b:a 192k -shortest out.mp4`
   Limiter olmadan AAC tepe değeri 0 dB'ye çıktı.
5. **Doğrula:** ffprobe (1080x1920, süre), volumedetect (ortalama -16…-19 dB, tepe -1,5 dB'den düşük), çıktıdan 6-16 karelik kontak sayfası.

## Seslendirmeli (oto video)
- Seslendirme metni ve ElevenLabs adımları `icinigor-oto-video` becerisinde (tek v3 kaydı, Arman Kurt, "Euro Enkap" gibi okunuşlar).
- ElevenLabs `creative_get_flow_run_status` artık `words` (kelime başı/sonu) döndürüyor (19 Aralık'ta geldi). Varsa `T` değerlerini doğrudan kelime zamanlarından yaz; yoksa boşluk analizine dön.
- 3D'de zaman haritası (warp) GEREKMEZ. Sahne tamamen `T`'ye bağlı. Ses boşluk analiziyle cümle başlarını bul, `T`'nin her değerini o cümlenin başladığı ana yaz. `T.end` = ses süresi + 0,5 sn. Etiket t0'larını ilgili kelimeye denk getir.
- Uzun videoda (60-70 sn) her bölüme 6-10 sn düşer. Bölüm içinde kamera yavaşça yaklaşsın, parça hareketi sürsün; hiçbir an donuk kalmasın.
- Oto video sahne sırası:
  1. Kanca: tam hız, rozet, soru.
  2. Patlama.
  3. 2-4 sebep ya da parça bölümü.
  4. "Ne yapmalı": `subtitle` ya da etiket dizisi.
  5. Soru kartı: `O.subtitle` ya da ek kaplama ile A/B/C, "SIRADAKİ: …".
  6. Geri birleşme + başlık.
- Ses: `finish('audio.wav', vo='vo.wav')`. Seslendirme -17 dBFS, fon altında kısılır.

## Sürekli gelişim (Batu'nun kuralı: her videoda daha iyi)
Her 3D videodan sonra:
1. **Motor:** Yeni yazdığın ve başka konuda da işe yarayacak her parçayı `engine3d.js`'ye taşı (örnek: piston-krank, yay, pompa çarkı, devre kartı, sıvı akışı, alev, buhar, kablo demeti) ve aşağıdaki kütüphane listesine ekle.
2. **Repo:** Konu dosyalarını `motor3d/konular/` altına koy. Motoru, konuyu ve videoyu aynı commit'le `repon1010/icinigor-motor`'a push'la; commit mesajında neyin geliştiğini yaz.
3. **Öğrenilenler:** Karşılaştığın sorunu ve çözümünü aşağıdaki "Öğrenilenler" listesine ekle. SKILL.md değişikliğini `propose_skills` (edits) ile Batu'ya kart olarak sun. Motor dosyaları değiştiyse güncel `.skill` paketini de gönder.
4. **Görsel çıta:** Her videoda en az bir yeni görsel zenginlik ekle. Örnekler: kesit (clipping plane), akış parçacıkları, ısı rengi, cam/sıvı malzemesi, alan derinliği, hafif piksel/halftone doku seçeneği, sayısal gösterge animasyonu. Neyi eklediğini rapora yaz.

## Parça ve efekt kütüphanesi (engine3d.js)
- `cyl`, `xAxis`, `rbox`, `gearGeo` (dış/iç dişli), `twisted` (burgu), `woodTexture`, `tube`
- `fadeable` + `setOpacity` (saydamlaşan gövde)
- `part` / `EXP` / `ORDER` / `placeParts` / `explodeAmt` (sıralı patlama ve geri birleşme)
- `angleFrom` (hız eğrisinden açı)
- `makeCam` (T'ye bağlı kamera; 'L' ile nesne yerel bakış yönü)
- `makeChips` (talaş/parçacık saçılması)
- `drawLabel` (etiket), `overlay` (vinyet, köşe çerçevesi, rozet, yavaş çekim, alt yazı, başlık, @hesap; `O.extra(ctx,t)` ile ek çizim)
- `drawMeter` (sayısal gösterge kutusu), `textTexture` + `decal` (parça üstü yazı), `spring` (helezon yay), `screw` (yıldız başlı vida)
- `rod(r, mat).set(a, b)` (iki nokta arası kol: servo, hatve çubuğu, biyel), `arcArrow` (tork/dönüş yay oku), `arrow` (itme oku), `makeFlow` (hava/sıvı akış parçacıkları)
- `drawChecklist(c, t, başlık, [[metin, t0]...], y, t1)` ("NE YAPMALI?" listesi, ✓ ile kayarak gelir), `drawQuestion(c, t, t0, satırlar, [A,B,C], [sıradaki, t], t1)` (A/B/C soru kartı + "CEVABINI YORUMA YAZ ↓" + SIRADAKİ). Oto videonun soru ve ne-yapmalı bölümleri bunlarla yapılır.
- `sectionShell([[y0,y1,dışR,delikR,mat,hex?],...], capMat)` → {back, front}: GERÇEK KESİT. Ön yarı (`front`) saydamlaşıp kalkar; arka yarı + iç delik + z=0'daki fırçalanmış kesit yüzleri kalır (Batu'nun kesit referanslarındaki görünüm). `brushedTexture()` kesit yüzü, `noiseTexture()` döküm pürüzü (`bumpMap`).
- `drawChecklist` maddesi `'✗ '` ile başlarsa kırmızı çarpıyla "YAPMA" maddesi olur (ör. `'✗ DEPOYA BENZİN KOYMA'`).
- `studioLights`, `enableShadows`, `helicalGear`, `meshPhase`, `energyCable`, `clashCheck`: gerçekçilik paketi (yukarıda).
- `fluidPipe(eğri, r)`: yarı saydam boru + içinde akan sıvı (çekirdek + parçacık), `set(t, hız, yön, basınç)`; basınç arttıkça sarıdan kırmızıya. Hidrolik, yakıt, yağ, soğutma suyu hatları için.
- `drawGraph(c, t, x, y, w, h, t0, süre, [[ad, renk, f(t)→0..1]], başlık)`: zamanla akan çizgi grafik (hız/basınç/sinyal).
- `pullOut(part, merkez, hedef, k, rotY)`: inceleme çekimi. Parça montajdan çıkıp yüzünü kameraya çevirir (sandviç içindeki disk, balata, conta gibi yüzü görünmeyen parçalar). k'yı `seg` ile bölüm başında 0→1, sonunda 1→0 yap.
- `makeFlow(n, mat, boyut)`: boyut dizi ise kutu, sayı ise küre (yakıt damlası, kar tanesi için küre daha iyi görünüyor).
- `motor/vo_align.py vo.txt vo.wav`: seslendirmede cümle/ibare başlarını yazdırır (hece + konuşma bölütleri + dinamik programlama). `T` değerlerini buradan al.
- audio3d: `wind(t0, t1)` soğuk rüzgâr, `crackle(t0, t1)` donma/buz çıtırtısı, `drip(t0)` damla.
- `konu_donma.js`: mikro zoom örneği (InstancedMesh ile 30 parafin zinciri; sıcakta serbest dönen, soğukta tabaka halinde dizilen moleküller), yukarıdan kesit görünümü (kapak ve üst uç kapak saydamlaşır), pliseli kâğıt (`ExtrudeGeometry` yıldız profil), termometre karşılaştırma kaplaması.
- `drawSection(c, t, no, başlık, t0, t1)`: sebep bölümü başlığı (turuncu numara kutusu + daktilo başlık, soldan kayar). Oto videoda "1 · KİRLİ YAKIT" gibi her sebebin başında.
- `motor/sprite.js`: kapak için nesneyi şeffaf arka planla render eder (siyah/beyaz zemin farkı). Kapak İçini Gör standart şablonunda kalır (kapak.py: arka plan, çizgiler, halka, turuncu bant); ortaya bu sprite `paste_sprite` ile konur (Batu, 19 Aralık: "formatı koru, sadece ortada matkap olsun").
- `konu_heli.js`: döner kanatlı örnek (rotor bulanıklık diski, kolektif/siklik salınım plakası, servo + hatve çubukları, açılı + planet dişli, türbin diskleri, kuyruk rotoru, tork okları, iniş pisti, hava akışı).
- `frame` (tek kare)
- `konu_matkap2.js` (detaylı örnek, ÖNCE BUNA BAK): torna profilli gövde, eğrili sap + kauçuk, havalandırma, vida, soket + raylar + kontaklar, batarya (dil, bıçaklar, gösterge, yazı, saydam kabuk + 10 hücre), tetik profili, kontrol kartı, yön düğmesi, motor arka kapağı (fırça yuvası + yay), kolektör dilimleri, dişli kutusu kapağı, bilyeli kavrama, rakamlı tork halkası, kayma anında çember dişli dönüşü (aR = (aC·(Zs+Zr) − aS·Zs)/Zr).
- Konu dosyasında örnek: kablo + akım parçacıkları (CatmullRom tüp + kayan küreler), planet dişli (güneş/planet/çember, taşıyıcı), DC motor (armatür, bobin, mıknatıs, fırça), mandren çeneleri.

## GERÇEKÇİLİK ÇITASI (Batu, 26 Aralık 2026) — her videoda uygula
Batu: "Her şeyi daha fazla detaylandır, daha gerçekçi olsun. Kablolar birbirinin içine girmesin. Akıntıların borudan gittiği belli olsun. Işıklandırmayı güzel yap. Bloklar birbirine girmesin. Çarkların dişleri belli olsun. Konunun fotoğraflarını bul, ona göre tasarla."
- **Referans:** Önce konunun gerçek parçalarını araştır (görsel arama + teknik doküman: diş sayıları, yerleşim, bağlantılar). Çalışma alanı görsel sitelerine erişemiyor; görselleri kendin göremiyorsan ölçü/yerleşimi teknik metinden al ve raporda söyle, Batu'dan fotoğraf iste.
- **Işık:** `studioLights({ box, env })` (yumuşak gölgeli ana ışık + sıcak dolgu + soğuk arka ışık + güçlü ortam yansıması), model kurulunca `enableShadows(rig)`. Gölge render süresini ~%30 artırır; değer.
- **Dişliler:** Gerçek diş sayısı ve modül; kavrama için `meshPhase.planet/ring/pair` (dişler iç içe girmez). Planetlerde (Zs+Zr)/N tam sayı olmalı. Dış eşlerde helisel `helicalGear` (eşinde ters ve yarıçap oranıyla ölçekli helis).
- **Kablolar/borular:** `energyCable(eğri, r)` (yarı saydam kılıf + içinde akan ışık darbeleri; yön +1/-1/0). Kabloları ölçüyle döşe, `clashCheck` ile kontrol et (konsolda "çakışma yok" görmelisin).
- **Bloklar:** İç parçalar gövdeden taşmasın (dişli yarıçapı + diş yüksekliği < gövde iç ölçüsü). Önizlemede her bölümde iç içe geçen parça var mı bak.
- **Detay:** vida/cıvata sırası, kaburga, sargı uçları, laminasyon, mıknatıs, rulman bilyeleri, körük, lastik diş blokları, yazılar.

## Öğrenilenler
- **Matkap (19 Aralık 2026):**
  - İlk denemede kamera çok yakındı; kancada nesnenin tamamı görünmedi. Çapraz rig, FOV 40, kanca mesafesi 13 ve genel plan 15 ile düzeldi.
  - Planet dişlide taşıyıcı plaka ve kavrama halkası dişlileri kapattı. Taşıyıcıyı öne kaydırıp nesneye göre yan-önden ('L', yön [.62,.5,.9]) bakmak çözdü.
  - Başlık nesnenin üstüne bindi. `camera.setViewOffset` ile sonda görüntüyü 170 piksel aşağı kaydırdım.
  - Henüz harf yazılmamış etiket boş kutu çiziyordu; artık kutu ilk harfle çiziliyor.
  - Etiketin alt sınırı H-260; bunun altı kesiliyordu.

- **Detaylı matkap, seslendirmeli (19 Aralık 2026):**
  - İlk sürüm "düz" bulundu; DETAY ÇITASI bölümü bu geri bildirimle yazıldı.
  - Batarya patlamada 0,9 aşağı + 0,6 öne gidiyor; kamera hedefi bataryanın patlamış konumuna (y≈-3,3) konmazsa batarya kadrajın altında kalıyor.
  - Tork halkası patlamada +0,6 öne kayıyor; kamera hedefi patlamış konuma göre seçilmeli (x≈1,15).
  - 43 sn seslendirmeli video: yaklaşık 1300 kare, render 6-8 dk. Arka planda çalıştır, bitmesini bekle.
  - Değişken tetik, motor hızını ve akım parçacıklarının sayısını/hızını aynı `press(t)` fonksiyonundan alıyor; tek fonksiyon her şeyi senkron tutuyor.

- **Helikopter rotoru (19 Aralık 2026, seslendirmesiz örnek):**
  - `part()` mesh'i bir gruba sarar: malzemeye `P.x.children[0].material` ile eriş (`P.x.material` undefined hatası verdi).
  - Dönen kanatlar yakın planı kapatıyordu. Kamerayı rotor düzleminin biraz altına alınca (yön y≈0,06) kanatlar ince çizgi gibi kaldı, plaka göründü.
  - Hızlı dönen pervane 30 fps'de takılıyor gibi görünür. Yarı saydam bulanıklık diski + yavaş çekimde gerçek kanatlar kullan.
  - 21 sn video ≈ 630 kare, render ≈ 3 dk.
- **Turbo (21 Aralık 2026, oto video, 69 sn):**
  - ElevenLabs bu sefer `words` döndürmedi; boşluk analizi + karakter oranıyla cümle başları bulundu. `words` her zaman gelmeyebilir, iki yolu da hazır tut.
  - Patlamış görünümde gövdeler ayrılınca hava/egzoz parçacıkları boşlukta kaldı. Patlama sırasında akışları çarkların etrafına (eksenel giriş + radyal çıkış) bağlayan ikinci bir yol kullan.
  - Çark arka plakası (R) kanatları kapattı; arka plaka R×0,72 olmalı.
  - Tam render arka planda çalışırken aynı anda ikinci Chrome (sprite) açmak render'ı belirgin yavaşlatıyor; 2080 kare yaklaşık 13 dk sürdü. Sprite'ı render'dan önce ya da sonra al.
  - Kapak sprite'ında karter, filtre gibi yan parçaları `window.spriteHide` ile gizle; nesne kesik çıkarsa mesafeyi artır (turbo için 13,5).
- **Enjektör (22 Aralık 2026, örnek):**
  - Etiket anchor'ı `P.x.localToWorld(V(...))` parçanın yerel koordinatıdır. Mutlak koordinat yazarsan `base` iki kez eklenir ve etiket ekran dışına kaçar. Yardımcı kullan: `at = (k, v) => () => P[k].localToWorld(v.clone().sub(P[k].userData.base))`.
  - Kesitte tam çember oluk/halka ve conta torusları havada kalır; bunları `front` grubuna koy.
  - Dikey patlatmada parçaların sırası ve aralığı referanstaki gibi olmalı; iç parçalar kapağın içinde kalırsa ofsetleri aç.
  - Koklaşma birikintisini sadece görünen (arka) yarıya ve meme yüzeyine yapıştır; küçük, basık küreler.
- **Enjektör ana video (22 Aralık 2026, oto video, 71 sn):**
  - Cümle başlarını hece hizalamasıyla bul: her cümlenin ünlü sayısı (Türkçede hece sayısı) ile konuşma bölütlerinin sürelerini dinamik programlamayla eşle. Karakter oranından çok daha isabetli; sondan geriye yapılan kontrolle aynı sonucu verdi.
  - Kancaya t=0'dan tam görünen soru kutusu ("DİZEL ZOR MU ÇALIŞIYOR?") ve hafif titreme (`rig.position.x` sinüs) eklendi.
  - Arıza görselleri: aşınan yuva (kırmızı yanan halka + etrafında dönen toz), su (hat içinde mavi damlalar + iğnede pas lekeleri + iğne rengi kararır), koklaşma (büyüyen kabuk + kısa/eğri jetler + duman). Her biri kendi göstergesiyle (GERİ KAÇAK, YAĞLAMA, PÜSKÜRTME).
  - Yakın planda pas lekeleri iri göründü; küre yarıçapını 0,008-0,016'da tut. Meme altına konan ısı parlaması (büyük alev küresi) kahverengi leke gibi durdu; kullanma.
  - Bu sahne kare başına ~0,55 sn: 2140 kare ~20 dk. Arka planda çalıştır.
- **Dizel donma (23 Aralık 2026, oto video, 65 sn):**
  - `RingGeometry` yarım halkasını `rotateX(-π/2)` ile yatırınca y>0 yarısı z<0'a (arkaya) gider. Açıyı ters verince "arka" yarım diskler önde kaldı ve kesitte koca siyah disk göründü. Yarım parçaların hangi tarafta olduğunu önizlemede mutlaka kontrol et.
  - Saydamlık 0 olan ama `depthWrite` açık bir yüzey (buzlanma katmanı) arkasındaki yazıyı (decal) şerit şeklinde gizledi. Görünmez başlayan saydam katmanlarda `depthWrite: false`.
  - Kesitte kâğıdın kirli (dış) yüzü arka yarıda kaldığı için önden görünmedi. Çözüm: o bölümde kapağı ve üst uç kapağı saydamlaştırıp yukarıdan (yön [.15,1.7,.75]) bakmak; pliseler yıldız gibi, mum kristalleri uçlarda görünüyor.
  - Dikey video dar: yan yana dizilen parçalar (depo, filtre, pompa) kadraja sığmıyor. Depoyu sol alta, pompayı sağ üste koyunca 13-14 mesafede hepsi göründü.
  - Kaplama (termometre, kontrol listesi) alt yarıdayken nesneyi üst yarıya almak için kamera hedefini nesnenin ALTINA koy (hedef y ≈ nesne y - 2,5).
  - `at(k, v)` içinde v, parçanın taban (base) konumunu da içeren mutlak koordinattır; base'i sıfır olmayan parçada (pompa, depo) yerel koordinat yazınca etiket boşluğu gösterdi.
- **LPG (25 Aralık 2026, oto video, 76 sn):**
  - Kameraya doğru (z) patlatılan parçalar (regülatör kapağı, yay, zar) içeriyi kapattı. Kameraya bakan yüzü olan parçada patlatmayı yukarı-öne yap (y ×1,7, z ×0,45); kamera önce yığını, sonra açılan gövdeyi göstersin.
  - Kesitte kutu biçimli kapakta (silindir kapağı) kanallar: düzleştirilmiş koyu `TubeGeometry` (`scale.z = .02`) kesit yüzünün 4 mm önüne. Oyulmuş kanal gibi görünüyor.
  - Kapalı boru (emme manifoldu) içindeki damlacıklar görünmüyor; o bölümde boruyu yarı saydam yap ya da parçacıkları kesit yüzünün önünden geçir.
  - Yakın planda büyük parçacıklar (0,05) top gibi duruyor; supap yakın planında 0,02-0,03 kullan.
  - Sol üstteki etiketler `drawSection` başlığının altına girdi; bölüm başlığı varken etiketleri sağa/aşağı aç.
  - Kesitte önde kalan eksantrikler yakın planı kapattı; gerekirse z'de arkaya al.
- **Hibrit (26 Aralık 2026, oto video, 72 sn):**
  - gearGeo dişlisinin `rotation.x = psi + π/2` (şekil açısı A, eksen etrafında β = A - π/2'ye düşer). meshPhase bu çerçevede çalışır.
  - Kameraya dönük dişli yüzünü (planet seti) göstermek için önündeki parçaları (MG1, motor) o bölümde eksen boyunca uzaklaştır ("mini patlatma" exB); yoksa emme manifoldu gibi öndeki parçalar kadrajı kapatır.
  - Gövdeyi sectionShell ile x eksenine çevirirken yarıları döndürülmemiş bir gruba koy; döndürülmüş gruba eklenen kaburga/cıvata yanlış yere gider.
  - Ortak malzemeye (alu) setOpacity uygulamak her yerde saydamlaştırır; saydamlaşacak grubu `fadeable` ile klonla.
  - makeCam anahtar zamanı varış zamanıdır; kısa çekimde aynı hedefle ikinci anahtar ekleyip beklet.
- **ABS (29 Aralık 2026, oto video, 73 sn):**
  - Blok içi hidrolik devre: kesit yüzüne düzleştirilmiş koyu kanallar + her kanalda ayrı makeFlow; faz fonksiyonu (artar/sabit/düşer/pompa) hangi kanalda akış olduğunu, valf konumlarını ve grafiği birlikte sürer. Tek bir `phase(t)` + `pressure(t)` kaynağından türet; her şey senkron kalır.
  - Teker iç taraftan (kameraya bakan yüz) kurulunca porya halkası dişli halkayı ve sensörü kapattı; o çekimlerde örten parçaları %20 opaklığa indir (`fadeL`).
  - Kaliper, jant iç çapına (1,06) çarpmasın diye köprü yarıçapı hesaplandı; balatalar disk yüzeylerinin dışında başlamalı. Ölçüleri yazmadan önce yarıçap/derinlik bütçesini çıkar.
  - clashCheck uçtan uca bağlanan iki eğriyi (boru → hortum) 0 mesafe raporlar; bu normal.
- **Debriyaj (30 Aralık 2026, oto video, 72 sn):**
  - Disk, volan ile baskı plakası arasında sıkıştığı için kesitte bile yüzü (balata, perçinler) görünmedi. Aşınma ve yağ bölümünde diski montajdan çıkarıp kameraya çevirmek (`pullOut`) çözdü; yağ bölümünde araya geniş keçe çekimi girdiği için disk bir kez içeri girip tekrar çıkıyor.
  - Keçe çekiminde motor bloğunu -x'e 0,7 kaydırmak (mini patlatma) krank keçesini ve oradan damlayan yağı görünür yaptı. Koyu yağ rengi koyu zeminde kayboldu; amber (0x9a6410 + hafif emissive) okunuyor.
  - Isı rengini (emissive) bütün kayma anlarında tam verince 1. ve 2. sebep de "ısı" gibi göründü. Isıyı yalnızca kanca ve ısı bölümünde tam ver, diğerlerinde %18'e düşür; her sebebin kendi görsel imzası olsun (incelme+perçin, koyulaşma+damla, kızarma+duman+mavi yay, yarım basılı rulman).
  - Balata aşınması: balata grubunu x'te ölçekle ve iç yüzü sabit tutacak şekilde kaydır (pos = iç_yüz·(1−s)); perçin başları balata yüzünün hemen altında olsun ki incelince ortaya çıksın.
  - Patlatmada hidrolik boru uçları ayrıldı; boruyu bağlı olduğu parçalarla aynı x kadar kaydır.
  - Kapakta tek parça (disk) için `spriteHide`'da diğer tüm parçaları gizle ve diski z=0'a çek; sprite kamerası (.32,.3,1) yönünden bakar.
- **Kapak:** 3D video da olsa kapak standart şablonda kalır; ortaya `sprite.js` ile şeffaf 3D render konur.
- **Yazım:** Matkap Reel açıklamasında "Tetiğe" yerine "Teteğe" yazıldı ve API'yle düzeltilemedi. Paylaşmadan önce açıklamayı kelime kelime oku.

## Yapma
- Gerçek marka logosu, yazısı ya da tanınır ürün tasarımı kopyalama; jenerik model yap.
- Batu açıkça istemedikçe ya da `oto video` komutu vermedikçe Instagram'da paylaşma ve ElevenLabs kredisi harcama. Örnek/deneme videosunu SendUserFile ile gönder.
- Videoyu izleyemediğini ve kontrolü karelerle ve ses seviyesiyle yaptığını raporda söyle.
