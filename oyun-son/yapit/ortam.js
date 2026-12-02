/* Korant Online — Yapıt (Claude Artifact) derlemesinin ortam betiği. KAYNAK: tools/yapit/ortam.js; yapit_cikti/yapit/ortam.js bu dosyadan
 * tools/yapit/uret.mjs ile üretilir (veri yer tutucusu doldurulur). Ana yayında (oyun-son/index.html) YÜKLENMEZ.
 * Oyunun modüllerinden ÖNCE, eşzamanlı klasik betik olarak çalışır:
 *  1) window.__KORANT_ORTAM = 'yapit' derleme sabiti.
 *  2) Güvenli depolama: localStorage/sessionStorage yoksa ya da erişim/yazma hata veriyorsa bellek içi Storage ile değiştirilir
 *     (oyun yine açılır; kayıt o oturumda bellekte kalır). Depo çalışıyorsa hiç dokunulmaz.
 *  3) window.__KORANT_YAPIT: oyunun bayraklı kancaları (ui-acilis, ui-ayarlar, ui-core, ui-kayit) bunu çağırır; ana yayında tanımsızdır.
 *     satir() derleme kimliği satırı · sunucuSatiri()/sunucuNotu() giriş ekranı · pencere() yerel kip notu · kayitAktar() · hakkinda() paneli.
 * Bağımlılık yok; ağ isteği yalnız yapıtın kendi MANIFEST_SHA256.json dosyasına (panel açılınca). */
(function () {
  'use strict';
  var V = {"kimlik":{"tur":"Yapıt derlemesi","surum":"V51 · motor 91","commit":"3a070cd","commit_tam":"3a070cd4a05a554b57648dc18035d46169951b74","kaynak_sha256":"3e83c33f67de9a7b00374162773dd944ba39588ebfca6fe130a599c8b2895849","kaynak_kisa":"3e83c33f67de","kaynak_dosya":445},"sinif":{"tam":{"tr":"Tam çalışıyor","en":"Fully working"},"yerel":{"tr":"Yerel kipte çalışıyor","en":"Works in local mode"},"yok":{"tr":"Artifact ortamında desteklenmiyor","en":"Not supported in the Artifact environment"}},"ozellikler":[{"k":"halklar","durum":"tam","ad":"İki halk (Elentha, Kragmir)","not":"İki halkın başkenti, görselleri, müziği ve hikâyesi tam yüklenir.","ad_en":"Two peoples (Elentha, Kragmir)","not_en":"Both capitals, art, music and story load in full."},{"k":"karakter","durum":"tam","ad":"Karakter oluşturma ve karakterler","not":"Dört sınıf, iki cinsiyet, 3 karakter yuvası; karakterler bu tarayıcıda saklanır (bkz. kayıt kalıcılığı).","ad_en":"Character creation and characters","not_en":"Four classes, two genders, 3 slots; characters are stored in this browser (see save persistence)."},{"k":"sehir","durum":"tam","ad":"Şehirler ve iç mekânlar","not":"Başkent sahnesi, binalar, iç mekân sahneleri, Diyar haritası.","ad_en":"Cities and interiors","not_en":"Capital scene, buildings, interior scenes, realm map."},{"k":"menu","durum":"tam","ad":"Menüler","not":"Çanta, Karakter, Yetenek, Görev, Rehber, Ansiklopedi, Takvim, Ayarlar, Erişilebilirlik.","ad_en":"Menus","not_en":"Bag, Character, Skills, Quests, Guide, Codex, Calendar, Settings, Accessibility."},{"k":"hud","durum":"tam","ad":"HUD","not":"Kaynaklar, enerji, hızlı erişim, sohbet şeridi (şeritteki adlar yapay oyunculardır).","ad_en":"HUD","not_en":"Resources, energy, shortcuts, chat strip (names in the strip are AI players)."},{"k":"gorev","durum":"tam","ad":"Görevler ve hikâye (Destan)","not":"Ana görev zinciri, günlük/haftalık görevler, Destan bölümleri, NPC diyalogları; kurallar sunuculu oyunla aynı kod (shared/).","ad_en":"Quests and story (Saga)","not_en":"Main quest chain, daily/weekly quests, Saga chapters, NPC dialogue; same rule code as the server game (shared/)."},{"k":"pve_asama","durum":"tam","ad":"PvE: bölge aşamaları ve Boss'lar (Kapı)","not":"4 bölge × 25 aşama, tur kademeleri, günlük Boss'lar.","ad_en":"PvE: zone stages and bosses (Gate)","not_en":"4 zones × 25 stages, tiers, daily bosses."},{"k":"pve_avci","durum":"tam","ad":"PvE: Avcı Seferi","not":"Dalgalı zindan, günlük hak.","ad_en":"PvE: Hunter Expedition","not_en":"Wave dungeon, daily tries."},{"k":"pve_ocak","durum":"tam","ad":"PvE: Yeraltı Ocağı","not":"Katlı aylık tırmanış.","ad_en":"PvE: Underground Forge","not_en":"Monthly floor climb."},{"k":"pve_kule","durum":"tam","ad":"PvE: Kül Kulesi","not":"Katlı tırmanış.","ad_en":"PvE: Ash Tower","not_en":"Floor climb."},{"k":"pve_yarik","durum":"tam","ad":"PvE: Gök Yarığı","not":"Yalnız cumartesi/pazar (cihaz saati); günlük hak.","ad_en":"PvE: Sky Rift","not_en":"Weekends only (device clock); daily tries."},{"k":"pve_muhur","durum":"tam","ad":"PvE: Mühürlü Oda","not":"Mühür Taşı ile giriş.","ad_en":"PvE: Sealed Chamber","not_en":"Entry with Seal Stones."},{"k":"pve_akin","durum":"tam","ad":"PvE: Akın","not":"4 saatte bir açılan dalga kipi (cihaz saatiyle).","ad_en":"PvE: Raid waves (Akın)","not_en":"Wave mode opening every 4 hours (device clock)."},{"k":"pve_diger","durum":"tam","ad":"PvE: Maden, Balık Tutma, Usta Sınavı","not":"Tek oyunculu yan kipler.","ad_en":"PvE: Mine, Fishing, Master Trial","not_en":"Single-player side modes."},{"k":"baskin","durum":"yerel","ad":"Dünya Baskını ve Oba Avı","not":"Oynanır; ortak hasar havuzuna yalnız bu cihazdaki oyuncu ve yapay oyuncular yazar, başka gerçek oyuncu yoktur.","ad_en":"World Raid and Camp Hunt","not_en":"Playable; only you and the AI players on this device add to the shared damage pool, no other real players."},{"k":"meydan","durum":"yerel","ad":"Meydan (PvP)","not":"Savaş motoru aynı; rakipler oyunun yapay oyuncularıdır (gerçek oyuncu değil). Puan ve sezon bu cihazdaki yerel dünyadadır.","ad_en":"Arena (PvP)","not_en":"Same battle engine; opponents are the game's AI players (not real people). Rating and season live in this device's local world."},{"k":"canli_meydan","durum":"yerel","ad":"Canlı Meydan","not":"Sunucuda saatli canlı eşleşmedir; yerel kipte saat penceresi beklenmez ve rakip yapay oyuncudur, yani \"canlı\" değildir.","ad_en":"Live Arena","not_en":"On the server it is timed live matchmaking; in local mode there is no time window and the opponent is an AI player, so it is not \"live\"."},{"k":"ortak_oda","durum":"yerel","ad":"Sancak Savaşı, Anıt, Hisar Kuşatması, Kristal Nöbeti (ortak oda)","not":"Müttefik ve rakipler yapay oyunculardır; ortak oda/çok oyunculu eşleşme yoktur.","ad_en":"Banner War, Monument, Fortress Siege, Crystal Watch (shared room)","not_en":"Allies and enemies are AI players; there is no shared room or multiplayer matchmaking."},{"k":"pazar","durum":"yerel","ad":"Pazar, Karaborsa, yapay pazar, Tüccar","not":"Alım/satım yerel kurallarla çalışır; ilanlar yapay pazarın ve bu cihazın ilanlarıdır, başka oyuncuya ulaşmaz.","ad_en":"Market, Black Market, AI market, Merchant","not_en":"Trading works with local rules; listings come from the AI market and this device, they reach no other player."},{"k":"klan","durum":"yerel","ad":"Klan ve Klan Karargâhı","not":"Kurma/katılma, bağış, karargâh yerel dünyada; üyeler yapay oyunculardır.","ad_en":"Clan and Clan HQ","not_en":"Founding/joining, donations, HQ in the local world; members are AI players."},{"k":"sohbet","durum":"yerel","ad":"Sohbet","not":"Yazdığın mesaj kimseye gönderilmez; kanallarda görünen adlar ve yanıtlar yapay oyunculardır.","ad_en":"Chat","not_en":"Your messages are sent to nobody; names and replies in channels are AI players."},{"k":"arkadas","durum":"yerel","ad":"Arkadaşlar","not":"Arkadaş listesi ve istekler yapay oyuncularladır; \"çevrimiçi\" işareti gerçek bir kişiyi göstermez.","ad_en":"Friends","not_en":"Friend list and requests involve AI players; the \"online\" marker does not indicate a real person."},{"k":"posta","durum":"yerel","ad":"Posta","not":"Oyun içi posta ve ödül mektupları yerel dünyada; gerçek kişilere gönderilmez.","ad_en":"Mail","not_en":"In-game mail and reward letters in the local world; nothing is sent to real people."},{"k":"siralama","durum":"yerel","ad":"Sıralama ve Şan Divanı","not":"Bu cihazdaki yerel dünyanın sıralamasıdır (sen ve yapay oyuncular).","ad_en":"Rankings and Hall of Glory","not_en":"Rankings of this device's local world (you and AI players)."},{"k":"premium","durum":"yerel","ad":"Premium ve Yakut","not":"Yakutla alınan kademeler ve ödüller yerel kipte çalışır; gerçek parayla satın alma yoktur (\"Yakında\").","ad_en":"Premium and Rubies","not_en":"Ruby-priced tiers and rewards work in local mode; there is no real-money purchase (\"Coming soon\")."},{"k":"ors","durum":"tam","ad":"Örs (artı basma, parçalama)","not":"Kurallar ve animasyon tam.","ad_en":"Anvil (upgrading, salvage)","not_en":"Rules and animation in full."},{"k":"animasyon","durum":"tam","ad":"Animasyonlar","not":"Savaş birimleri, yaratıklar, sahne katmanları (özgün dosyalar, yeniden kodlama yok).","ad_en":"Animations","not_en":"Battle units, creatures, scene layers (original files, no re-encoding)."},{"k":"efekt","durum":"tam","ad":"Efektler","not":"Savaş efektleri, parçacıklar, ışık.","ad_en":"Effects","not_en":"Battle effects, particles, lighting."},{"k":"muzik","durum":"tam","ad":"Müzikler","not":"Bütün müzik ve ortam sesleri (mp3/ogg/m4a ikisi de durur); çalma ilk dokunuşla başlar (tarayıcı kuralı).","ad_en":"Music","not_en":"All music and ambience (both mp3/ogg/m4a kept); playback starts on first tap (browser rule)."},{"k":"npc_ses","durum":"tam","ad":"NPC sesleri ve SFX","not":"Karşılama/veda replikleri (Türkçe), savaş ve arayüz sesleri.","ad_en":"NPC voices and SFX","not_en":"Greeting/farewell lines (Turkish), battle and UI sounds."},{"k":"ingilizce","durum":"tam","ad":"İngilizce","not":"Dil seçimi Ayarlar'da; NPC replikleri yalnız Türkçe çalar (ana oyunla aynı).","ad_en":"English","not_en":"Language in Settings; NPC voice lines play only in Turkish (same as the main game)."},{"k":"kayit","durum":"yerel","ad":"Kayıt kalıcılığı","not":"Kayıt bu tarayıcının yerel deposundadır (yalnız bu izleyici, bu cihaz). Depo yoksa ya da hata verirse oyun yine açılır, kayıt yalnız bu oturumun belleğinde kalır.","ad_en":"Save persistence","not_en":"Saves live in this browser's local storage (this viewer, this device only). If storage is missing or throws, the game still runs and the save stays in this session's memory only."},{"k":"kayit_aktar","durum":"yok","ad":"Kaydı dosya olarak dışa aktarma","not":"Sayfanın başlattığı indirme bu ortamda reddedilir; kurtarma kartı kaydı yalnız panoya kopyalamayı dener.","ad_en":"Exporting the save as a file","not_en":"Page-initiated downloads are refused here; the recovery card only tries to copy the save to the clipboard."},{"k":"hesap","durum":"yok","ad":"Hesap girişi/kayıt, sunucu seçimi","not":"Yetkili sunucu (sunucu/) yapıta girmez; giriş ekranı sunucu yerine \"Yerel kip\" gösterir.","ad_en":"Account login/registration, server selection","not_en":"The authoritative server (sunucu/) is not part of the artifact; the start screen shows \"Local mode\" instead of a server."},{"k":"cok_oyunculu","durum":"yok","ad":"Gerçek çok oyunculu (başka gerçek oyuncular)","not":"Başka ana makineye ağ isteği bu ortamda engellidir.","ad_en":"Real multiplayer (other real players)","not_en":"Network requests to other hosts are blocked here."},{"k":"odeme","durum":"yok","ad":"Gerçek parayla ödeme","not":"Oyunun hiçbir derlemesinde gerçek ödeme yoktur; yapıtta da yok.","ad_en":"Real-money payment","not_en":"No build of the game has real payment; neither does the artifact."},{"k":"bildirim","durum":"yok","ad":"Cihaz bildirimleri","not":"Gömülü çerçevede Notification API kullanılamaz; Bildirimler penceresi desteklenmediğini gösterir.","ad_en":"Device notifications","not_en":"The Notification API is unavailable in the embedded frame; the Notifications window says so."},{"k":"cevrimdisi","durum":"yok","ad":"Çevrimdışı kurulum (servis çalışanı, ana ekrana ekleme)","not":"Servis çalışanı bu ortamda reddedilir; yapıt derlemesi kaydı hiç denemez (sw.js yapıtta yok).","ad_en":"Offline install (service worker, add to home screen)","not_en":"Service workers are refused here; the artifact build never registers one (sw.js not included)."},{"k":"tam_ekran","durum":"yerel","ad":"Tam ekran","not":"Yalnız dokunuş/tıklamayla istenir; izleyici reddederse oyun kısa bir uyarı verir ve pencerede sürer.","ad_en":"Fullscreen","not_en":"Only requested from a tap/click; if the viewer refuses, the game shows a short notice and continues in the frame."},{"k":"minidizi","durum":"yok","ad":"Mini Dizi videoları","not":"Video dosyaları ana yayında da yok (bilinçli eksik); pencere \"yakında\" der.","ad_en":"Mini Series videos","not_en":"Video files are absent from the main publication too (deliberate); the window says \"coming soon\"."},{"k":"destek","durum":"yerel","ad":"Sorun / Teknik Destek","not":"Bildirim bu cihazdaki yerel dünyaya yazılır; kimseye ulaşmaz.","ad_en":"Report / Support","not_en":"Reports are written to this device's local world; they reach nobody."}],"pencere_notlari":[{"b":["Sohbet"],"tr":"Yerel kip: mesajın kimseye gitmez; buradaki adlar ve yanıtlar oyunun yapay oyuncularıdır.","en":"Local mode: your message goes to nobody; names and replies here are the game's AI players."},{"b":["Arkadaşlar"],"tr":"Yerel kip: arkadaşlar ve \"çevrimiçi\" işaretleri yapay oyunculardır, gerçek kişi değil.","en":"Local mode: friends and \"online\" markers are AI players, not real people."},{"b":["Sıralama","Şan Divanı"],"tr":"Yerel kip: bu cihazdaki yerel dünyanın sıralaması (sen ve yapay oyuncular).","en":"Local mode: rankings of this device's local world (you and AI players)."},{"b":["Canlı Meydan"],"tr":"Yerel kip: rakip yapay oyuncudur; bu savaş canlı eşleşme değildir.","en":"Local mode: the opponent is an AI player; this is not live matchmaking."},{"b":["Meydan"],"tr":"Yerel kip: Meydan rakipleri yapay oyunculardır; puan bu cihazda tutulur.","en":"Local mode: Arena opponents are AI players; rating is kept on this device."},{"b":["Klan"],"tr":"Yerel kip: klan üyeleri yapay oyunculardır.","en":"Local mode: clan members are AI players."},{"b":["Otağ"],"tr":"Yerel kip: Başbuğ seçimi, ırk hazinesi ve bölge hâkimiyeti bu cihazdaki yerel dünyada yapay oyuncularla işler.","en":"Local mode: chieftain elections, race treasury and territory control run in this device's local world with AI players."},{"b":["Sancak Savaşı","Hisar","Kristal Nöbeti","Taş Yemini"],"tr":"Yerel kip: müttefik ve rakipler yapay oyunculardır; ortak oda yoktur.","en":"Local mode: allies and enemies are AI players; there is no shared room."},{"b":["Oba Avı","Dünya Baskını"],"tr":"Yerel kip: ortak havuza yalnız sen ve yapay oyuncular yazarsınız.","en":"Local mode: only you and AI players add to the shared pool."},{"b":["Pazar","Karaborsa"],"tr":"Yerel kip: ilanlar yapay pazarın ve bu cihazındır; başka oyuncuya ulaşmaz.","en":"Local mode: listings belong to the AI market and this device; they reach no other player."},{"b":["Posta"],"tr":"Yerel kip: posta bu cihazdaki yerel dünyadadır; gerçek kişilere gitmez.","en":"Local mode: mail lives in this device's local world; it goes to no real person."},{"b":["Premium","Yakut Al","Kervan"],"tr":"Yapıt derlemesi: gerçek parayla satın alma yoktur; yakutla alınanlar yerel kipte çalışır.","en":"Artifact build: no real-money purchase; ruby purchases work in local mode."},{"b":["Bildirimler"],"tr":"Artifact ortamında cihaz bildirimleri desteklenmiyor; oyun içi bildirimler çalışır.","en":"Device notifications are not supported in the Artifact environment; in-game notifications work."},{"b":["Sorun / Teknik Destek"],"tr":"Yerel kip: bildirimin bu cihaza yazılır, kimseye ulaşmaz.","en":"Local mode: your report is stored on this device and reaches nobody."}],"haric":[{"ne":"sunucu/ (yetkili Node sunucusu, PostgreSQL, hesap/oturum, sunucu-otoriteli savaş)","neden":"Artifact yalnız statik dosya sunar; başka ana makineye istek engelli. Yapıta hiçbir sunucu dosyası girmez.","en":"Artifact serves static files only; requests to other hosts are blocked. No server file is included."},{"ne":"sw.js (servis çalışanı)","neden":"Servis çalışanı ortamca reddedilir; yapıt derlemesi dosyayı ve kaydı çıkarır.","en":"Service workers are refused; the artifact build removes the file and the registration."},{"ne":"kaynak.html ve paketlere girmiş ~190 kaynak modül/45 stil (tools/paket/durum.json kaynak_yalniz)","neden":"Ana yayında da yok; yerlerine paketler (js/pk-*, css/pk-*) sunulur.","en":"Not in the main publication either; bundles (js/pk-*, css/pk-*) are served instead."},{"ne":"oyun-son/_tasarim/ (tasarım araçları, arşiv)","neden":"Çalışma zamanı kullanmaz; ana yayında da yok.","en":"Unused at runtime; not in the main publication either."},{"ne":"masters/ (özgün ses master'ları)","neden":"Çalışma zamanı yüklemez; oyun yayındaki mp3/ogg/m4a dosyalarını kullanır (hepsi yapıtta).","en":"Not loaded at runtime; the game uses the published mp3/ogg/m4a files (all included)."},{"ne":"Mini Dizi videoları (video/bolum-*.mp4)","neden":"Depoda yok (ana yayında da bilinçli eksik başvuru).","en":"Not in the repository (deliberately missing in the main publication too)."},{"ne":"Gerçek ödeme, cihaz bildirimi, kayıt dosyası indirme, pano okuma","neden":"Artifact ortamı reddeder (ödeme hiçbir derlemede yok).","en":"Refused by the Artifact environment (payment exists in no build)."}],"farklar":["Kurallar: sunuculu oyunda shared/ kuralları yetkili sunucuda (sunucu/sunucu.mjs) çalışır ve istemci yalnız işlem gönderir; yapıtta aynı shared/ kodu tarayıcıda çalışır (api.js yerel arka uç, window.DD_LOCAL = true). Sonuçlar aynı koddan gelir ama sunucu doğrulaması (hile koruması, kör tohum nonce'u sunucudan) yoktur; nonce tarayıcıda üretilir.","Savaş: sunucu-otoriteli savaş (DD_KOR, battle.act hamle kaydı) yerine yerel kipte aynı motor (ENGINE_V) ve aynı hamle kaydı yolu tarayıcıda koşar.","Dünya: sunucuda tek ortak dünya ve gerçek oyuncular; yapıtta her izleyicinin tarayıcısında ayrı bir yerel dünya ve yapay oyuncular (shared/bots.js, ctx.bots = true).","Hesap: sunucuda kullanıcı adı/şifre, jeton, çoklu cihaz, oturum devri; yapıtta tek yerel hesap ('local'), en çok 3 karakter, yalnız bu tarayıcı.","Kalıcılık: sunucuda dosya deposu ya da PostgreSQL; yapıtta localStorage (dd_local_world_v2 + yedek). Depo yoksa ya da hata verirse güvenli sarmalayıcı bellek içi depoya geçer ve kayıt oturumla biter.","Saat: sunucu saati yerine cihaz saati (günlük/haftalık sıfırlamalar, Akın, hafta sonu kipleri cihaz saatine göre).","Geliştirici kipi: yerel kipte dev.* işlemleri açıktır ve test paneli görünür (24 Kas kullanıcı kararı; web derlemesiyle aynı). Sunucuda reddedilir.","Ağ: yapıt hiçbir dış ana makineye istek atmaz; bütün varlıklar yapıtın kendi dosyalarıdır (göreli yollar, alt yoldan sunulabilir).","Önbellek/çevrimdışı: servis çalışanı yok; tarayıcının normal HTTP önbelleği geçerlidir. Paket adlarındaki içerik karması korunur, kaynak URL'lerindeki ?v= sürüm sorgusu yapıt derlemesinde atılır (dosya adı zaten karmalı ya da sürüm yapıt sürümüyle değişir).","İçe aktarma haritası: ana yayındaki data: URL köprü modülleri (11 adet) yapıtta js/yk/ altında gerçek dosyalardır (script-src data: izni gerektirmesin diye); içerikleri aynı.","Bildirim, tam ekran, pano, indirme: izleyicinin kum havuzu kurallarına tabidir (yukarıdaki tablo).","URL: yapıt query string almaz; oyunun ?gfx=, ?lang=, ?dev= gibi isteğe bağlı geliştirici anahtarları yapıtta kullanılamaz, varsayılanlar ve Ayarlar'daki karşılıkları (localStorage dd_*) geçerlidir."],"farklar_en":["Rules: in the server game the shared/ rules run on the authoritative server and the client only sends actions; in the artifact the same shared/ code runs in the browser (local backend, window.DD_LOCAL = true). Results come from the same code but without server validation (anti-cheat); the battle nonce is generated in the browser.","Battles: instead of server-authoritative battles (DD_KOR, battle.act move log) the same engine (ENGINE_V) and move-log path run locally.","World: the server has one shared world with real players; the artifact gives each viewer a separate local world with AI players (shared/bots.js).","Account: server = username/password, token, multiple devices; artifact = one local account, up to 3 characters, this browser only.","Persistence: server = file store or PostgreSQL; artifact = localStorage (with backup). If storage is missing or throws, a safe wrapper switches to in-memory storage and the save ends with the session.","Clock: device clock instead of server clock (daily/weekly resets, timed modes).","Developer mode: dev.* actions and the test panel are available in local mode (same as the web build); the server refuses them.","Network: the artifact makes no request to any other host; every asset is the artifact's own file (relative paths, works from a sub-path).","Cache/offline: no service worker; normal HTTP caching. ?v= version queries on resource URLs are removed in the artifact build.","Import map: the main publication's data: URL bridge modules are real files under js/yk/ in the artifact (no script-src data: needed); same content.","Notifications, fullscreen, clipboard, downloads follow the viewer sandbox rules (table above).","URL: the artifact receives no query string; optional developer switches (?gfx=, ?lang=, ?dev= …) are unavailable, defaults and Settings apply."]};
  window.__KORANT_ORTAM = 'yapit';

  // ---------- 2) Güvenli depolama ----------
  function bellekDepo() {
    var m = new Map();
    return {
      get length() { return m.size; },
      key: function (i) { var k = Array.from(m.keys())[i]; return k === undefined ? null : k; },
      getItem: function (k) { k = String(k); return m.has(k) ? m.get(k) : null; },
      setItem: function (k, v) { m.set(String(k), String(v)); },
      removeItem: function (k) { m.delete(String(k)); },
      clear: function () { m.clear(); }
    };
  }
  function dene(ad) {
    try {
      var s = window[ad]; if (!s) return 'yok';
      var k = '__korant_yapit_deneme__'; s.setItem(k, '1'); var ok = s.getItem(k) === '1'; s.removeItem(k);
      return ok ? 'kalici' : 'bozuk';
    } catch (e) { return 'hata'; }
  }
  var DEPO = {};
  ['localStorage', 'sessionStorage'].forEach(function (ad) {
    var d = dene(ad); DEPO[ad] = { durum: d, bellek: false };
    if (d === 'kalici') return;
    var mem = bellekDepo();
    try { Object.defineProperty(window, ad, { configurable: true, enumerable: true, get: function () { return mem; } }); DEPO[ad].bellek = window[ad] === mem; }
    catch (e) { DEPO[ad].bellek = false; }
  });

  // Çerçevede (izleyicinin kum havuzu) kullanıcı etkileşimi olmadan yapılan odak çağrısı izin politikasınca reddedilir ve konsola hata
  // düşer (focus-without-user-activation). Oyun açılışta düğmeye odak verir; ilk dokunuştan önce bu çağrılar atlanır, sonra aynen çalışır.
  try {
    var cerceve = true; try { cerceve = window.top !== window; } catch (e) { }
    if (cerceve && navigator.userActivation) { var odak = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function () { if (!navigator.userActivation.hasBeenActive) return; return odak.apply(this, arguments); }; }
  } catch (e) { }

  // ---------- Dil ----------
  var dil = function () { var l = (document.documentElement.getAttribute('lang') || '').toLowerCase(); return l.indexOf('en') === 0 ? 'en' : 'tr'; };
  var M = {
    tr: { yapit: 'Yapıt derlemesi', hakkinda: 'Bu derleme hakkında', yerel: 'Yerel kip', sunucuYok: 'Sunucu yok', kapat: 'Kapat',
      sunucuNotu: 'Artifact ortamında sunucu desteklenmiyor: oyun bu cihazda yerel kipte çalışır, kayıt bu tarayıcıda tutulur.',
      surum: 'Sürüm', commit: 'Kaynak commit', kaynak: 'Kaynak SHA-256 (yayın kümesi)', manifest: 'MANIFEST_SHA256.json özeti', dosya: 'dosya', hesaplaniyor: 'hesaplanıyor…', okunamadi: 'okunamadı',
      depo: 'Kayıt deposu', depoKalici: 'Tarayıcının yerel deposu (yalnız bu izleyici ve bu cihaz; sunucuya gitmez).', depoBellek: 'Yerel depo bu ortamda kullanılamıyor: kayıt yalnız bu oturumun belleğinde, sayfa kapanınca kaybolur.',
      durumlar: 'Özellik durumları', haric: 'Yapıta dahil edilemeyenler', farklar: 'Tam sunuculu oyundan teknik farklar', ozellik: 'Özellik', durum: 'Durum', not: 'Not',
      aktarPano: function (kb) { return 'Bu ortamda dosya indirme desteklenmiyor. Kayıt panoya kopyalandı (' + kb + ' KB); bir metin dosyasına yapıştırarak sakla.'; },
      aktarYok: 'Bu ortamda dosya indirme desteklenmiyor ve panoya yazma reddedildi; kayıt dışa aktarılamadı. Okunamayan kayıt bu tarayıcıda ayrı yedek olarak duruyor.' },
    en: { yapit: 'Artifact build', hakkinda: 'About this build', yerel: 'Local mode', sunucuYok: 'No server', kapat: 'Close',
      sunucuNotu: 'Servers are not supported in the Artifact environment: the game runs in local mode on this device and saves in this browser.',
      surum: 'Version', commit: 'Source commit', kaynak: 'Source SHA-256 (publication set)', manifest: 'MANIFEST_SHA256.json digest', dosya: 'files', hesaplaniyor: 'computing…', okunamadi: 'unavailable',
      depo: 'Save storage', depoKalici: 'This browser\'s local storage (this viewer and device only; never sent to a server).', depoBellek: 'Local storage is unavailable here: the save lives only in this session\'s memory and is lost when the page closes.',
      durumlar: 'Feature status', haric: 'Not included in the artifact', farklar: 'Technical differences from the full server game', ozellik: 'Feature', durum: 'Status', not: 'Note',
      aktarPano: function (kb) { return 'File downloads are not supported here. The save was copied to the clipboard (' + kb + ' KB); paste it into a text file to keep it.'; },
      aktarYok: 'File downloads are not supported here and clipboard writing was refused; the save could not be exported. The unreadable save remains as a separate backup in this browser.' }
  };
  var t = function (k) { return M[dil()][k]; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var K = (V && V.kimlik) || {};
  var kimlikMetni = function () { return 'Korant Online ' + (K.surum || '?') + ' · ' + (K.commit || '?') + ' · SHA-256 ' + (K.kaynak_kisa || '?') + ' · ' + t('yapit'); };
  var bellekte = function () { return DEPO.localStorage.bellek || DEPO.localStorage.durum !== 'kalici'; };

  // ---------- Stil (bir kez) ----------
  var CSS = '.yapit-satir{margin:6px 0 0;font:11px/1.35 system-ui,-apple-system,sans-serif;color:#e9dcc0;opacity:.88;text-align:center;letter-spacing:0;text-shadow:0 1px 2px #000}' +
    '.yapit-satir button{font:inherit;color:#ffd98a;background:none;border:0;border-bottom:1px dotted #ffd98a;padding:2px 0;margin-left:6px;cursor:pointer;min-height:24px}' +
    // Giriş ekranında sol üst köşe: alt kenarda "Oyuna gir" düğmesinin üstüne biniyordu (667×375'te tıklamayı yutuyordu)
    '#loading .yapit-satir{position:absolute;left:calc(var(--sal,0px) + 8px);top:calc(var(--sat,0px) + 4px);max-width:34%;margin:0;z-index:3;text-align:left;font-size:10px;pointer-events:none}' +
    '#loading .yapit-satir span{display:block}#loading .yapit-satir button{margin-left:0;pointer-events:auto}' +
    '.aypage .yapit-satir{text-align:left;margin:14px 2px 2px;opacity:.8}' +
    '.yapit-not{margin:0 12px 4px;padding:5px 10px;border-radius:8px;background:#2a1d0bcc;border:1px solid #b9893d88;color:#f3e3c3;font:12px/1.35 system-ui,-apple-system,sans-serif}' +
    '.yapit-not b{color:#ffd98a}' +
    '#yapit-panel{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:#000a;font:13px/1.45 system-ui,-apple-system,sans-serif;color:#f1e6cf}' +
    '#yapit-panel .yp-kutu{position:relative;width:min(920px,94%);max-height:92%;overflow:auto;background:#1b140d;border:1px solid #8a6a37;border-radius:12px;padding:14px 16px 18px;box-shadow:0 10px 40px #000c}' +
    '#yapit-panel h2{margin:0 40px 8px 0;font-size:18px;color:#ffd98a}#yapit-panel h3{margin:14px 0 6px;font-size:14px;color:#ffd98a}' +
    '#yapit-panel .yp-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:22px;border:1px solid #8a6a37;background:#2a2016;color:#fff;font-size:18px;cursor:pointer}' +
    '#yapit-panel dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:3px 12px;margin:0}#yapit-panel dt{color:#cdb98f}#yapit-panel dd{margin:0;word-break:break-all;font-family:ui-monospace,monospace;font-size:12px}' +
    '#yapit-panel table{width:100%;border-collapse:collapse;font-size:12px}#yapit-panel td,#yapit-panel th{border-top:1px solid #3a2c1c;padding:4px 6px;text-align:left;vertical-align:top}#yapit-panel th{color:#cdb98f;font-weight:600}' +
    '#yapit-panel .yp-c{display:inline-block;white-space:nowrap;padding:1px 7px;border-radius:9px;font-size:11px;font-weight:700}' +
    '#yapit-panel .yp-tam{background:#1f4d2a;color:#bff0c8}#yapit-panel .yp-yerel{background:#4d3a12;color:#ffe2a0}#yapit-panel .yp-yok{background:#4d1b1b;color:#ffc4c4}' +
    '#yapit-panel ul{margin:0;padding-left:18px}#yapit-panel li{margin:2px 0}#yapit-panel .yp-uyari{color:#ffb4a0}';
  var stilKur = function () { if (document.getElementById('yapit-stil')) return; var s = document.createElement('style'); s.id = 'yapit-stil'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); };
  if (document.head) stilKur(); else document.addEventListener('DOMContentLoaded', stilKur);

  // ---------- Panel ----------
  var MAN = null; // { ozet, dosya, bayt } ya da { hata }
  function manifestOzet() {
    if (MAN) return Promise.resolve(MAN);
    return fetch('MANIFEST_SHA256.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (buf) {
      var j = JSON.parse(new TextDecoder().decode(buf));
      var bitti = function (oz) { MAN = { ozet: oz, dosya: j.toplam && j.toplam.dosya, bayt: j.toplam ? j.toplam.bayt_manifest_haric + buf.byteLength : 0 }; return MAN; };
      if (window.crypto && crypto.subtle) return crypto.subtle.digest('SHA-256', buf).then(function (h) { return bitti(Array.from(new Uint8Array(h), function (b) { return b.toString(16).padStart(2, '0'); }).join('')); });
      return bitti(null);
    }).catch(function (e) { MAN = { hata: String(e && e.message || e) }; return MAN; });
  }
  function panelHtml() {
    var L = dil(), S = (V && V.sinif) || {};
    var ad = function (o) { return L === 'en' ? (o.ad_en || o.ad) : o.ad; }, nt = function (o) { return L === 'en' ? (o.not_en || o.not) : o.not; };
    var rows = ((V && V.ozellikler) || []).map(function (o) {
      return '<tr><td>' + esc(ad(o)) + '</td><td><span class="yp-c yp-' + o.durum + '">' + esc((S[o.durum] || {})[L] || o.durum) + '</span></td><td>' + esc(nt(o)) + '</td></tr>';
    }).join('');
    var haric = ((V && V.haric) || []).map(function (h) { return '<li><b>' + esc(h.ne) + '</b> — ' + esc(L === 'en' ? (h.en || h.neden) : h.neden) + '</li>'; }).join('');
    var farklar = ((V && (L === 'en' ? V.farklar_en || V.farklar : V.farklar)) || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    return '<div class="yp-kutu" role="dialog" aria-modal="true" aria-labelledby="yp-bas"><button type="button" class="yp-x" data-yapit="kapat" aria-label="' + esc(t('kapat')) + '">✕</button>' +
      '<h2 id="yp-bas">' + esc(t('hakkinda')) + '</h2>' +
      '<dl><dt>' + esc(t('surum')) + '</dt><dd>' + esc('Korant Online ' + (K.surum || '?') + ' · ' + t('yapit')) + '</dd>' +
      '<dt>' + esc(t('commit')) + '</dt><dd>' + esc(K.commit_tam || K.commit || '?') + '</dd>' +
      '<dt>' + esc(t('kaynak')) + '</dt><dd>' + esc(K.kaynak_sha256 || '?') + '</dd>' +
      '<dt>' + esc(t('manifest')) + '</dt><dd id="yp-man">' + esc(t('hesaplaniyor')) + '</dd>' +
      '<dt>' + esc(t('depo')) + '</dt><dd style="font-family:inherit;word-break:normal" class="' + (bellekte() ? 'yp-uyari' : '') + '">' + esc(bellekte() ? t('depoBellek') : t('depoKalici')) + '</dd></dl>' +
      '<h3>' + esc(t('durumlar')) + '</h3><table><thead><tr><th>' + esc(t('ozellik')) + '</th><th>' + esc(t('durum')) + '</th><th>' + esc(t('not')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<h3>' + esc(t('haric')) + '</h3><ul>' + haric + '</ul>' +
      '<h3>' + esc(t('farklar')) + '</h3><ul>' + farklar + '</ul></div>';
  }
  var oncekiOdak = null;
  function hakkinda() {
    stilKur(); kapat();
    var p = document.createElement('div'); p.id = 'yapit-panel'; p.setAttribute('translate', 'no'); p.innerHTML = panelHtml();
    (document.getElementById('game') || document.body).appendChild(p);
    oncekiOdak = document.activeElement; var x = p.querySelector('.yp-x'); if (x) x.focus();
    manifestOzet().then(function (m) { var d = document.getElementById('yp-man'); if (!d) return; d.textContent = m.hata ? t('okunamadi') + ' (' + m.hata + ')' : (m.ozet || t('okunamadi')) + (m.dosya ? ' · ' + m.dosya + ' ' + t('dosya') + ' · ' + (m.bayt / 1048576).toFixed(1) + ' MiB' : ''); });
    return p;
  }
  function kapat() { var p = document.getElementById('yapit-panel'); if (p) { p.remove(); if (oncekiOdak && oncekiOdak.focus) try { oncekiOdak.focus(); } catch (e) { } } }
  // Tıklama yetkisi: data-yapit="hakkinda" (kimlik satırı, oyunun kancalarıyla çizilir) ve panel içi kapatma. Yakalama evresinde: oyunun
  // kendi data-a yönlendiricisi bu düğmeleri tanımaz; olay oyuna gitmesin diye durdurulur.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-yapit]'); if (!b) { if (e.target && e.target.id === 'yapit-panel') { kapat(); e.stopPropagation(); } return; }
    e.preventDefault(); e.stopPropagation();
    if (b.getAttribute('data-yapit') === 'hakkinda') hakkinda(); else kapat();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('yapit-panel')) { kapat(); e.stopPropagation(); } }, true);

  // ---------- 3) Oyunun kancaları ----------
  function satir() { return '<p class="yapit-satir" translate="no"><span>' + esc(kimlikMetni()) + '</span><button type="button" data-yapit="hakkinda">' + esc(t('hakkinda')) + '</button></p>'; }
  function notBul(baslik) {
    var b = String(baslik || '');
    var N = (V && V.pencere_notlari) || [];
    for (var i = 0; i < N.length; i++) for (var j = 0; j < N[i].b.length; j++) { var o = N[i].b[j]; if (b === o || b.indexOf(o + ' ') === 0 || b.indexOf(o + '·') === 0) return N[i]; }
    return null;
  }
  function pencere(win, baslik) {
    try {
      var fr = win && win.querySelector('.frame'); if (!fr) return;
      var eski = fr.querySelector(':scope > .yapit-not'); if (eski) eski.remove();
      var n = notBul(baslik); if (!n) return;
      var d = document.createElement('div'); d.className = 'yapit-not'; d.setAttribute('translate', 'no'); d.setAttribute('role', 'note');
      d.textContent = n[dil()] || n.tr;
      var h = fr.querySelector(':scope > header'); if (h && h.nextSibling) fr.insertBefore(d, h.nextSibling); else fr.appendChild(d);
    } catch (e) { }
  }
  function kayitAktar(ham) {
    var kb = Math.round(String(ham || '').length / 1024);
    try { if (!navigator.clipboard || !navigator.clipboard.writeText) return Promise.resolve(t('aktarYok')); return navigator.clipboard.writeText(String(ham || '')).then(function () { return M[dil()].aktarPano(kb); }, function () { return t('aktarYok'); }); }
    catch (e) { return Promise.resolve(t('aktarYok')); }
  }
  window.__KORANT_YAPIT = Object.freeze({
    ortam: 'yapit', kimlik: K, depo: DEPO, satir: satir, hakkinda: hakkinda, kapat: kapat, pencere: pencere, kayitAktar: kayitAktar,
    sunucuSatiri: function () { return '<span class="sv-st" translate="no" style="font-size:.86em;white-space:nowrap">' + esc(t('yerel')) + '</span><span class="sv-pop yok" translate="no" title="' + esc(t('sunucuYok')) + '" aria-label="' + esc(t('sunucuYok')) + '">–</span>'; },
    sunucuNotu: function () { return t('sunucuNotu'); },
    manifestOzet: manifestOzet
  });
})();

;(function(){ // Yapit: ikili gorsel paketleri (.bin) betik olarak sunulur; fetch bunlari ayni baytlarla karsilar.
  var asil = window.fetch && window.fetch.bind(window); if (!asil) return; var bek = {};
  function yukle(yol){ return bek[yol] || (bek[yol] = new Promise(function(ok, no){
    var s = document.createElement('script'); s.src = yol + '.js';
    s.onload = function(){ var v = (window.__KORANT_IKILI||{})[yol]; if (!v) return no(new Error('ikili yok: ' + yol));
      var c = atob(v), u = new Uint8Array(c.length); for (var i = 0; i < c.length; i++) u[i] = c.charCodeAt(i); delete window.__KORANT_IKILI[yol]; ok(u); };
    s.onerror = function(){ delete bek[yol]; no(new Error('yuklenemedi: ' + yol)); }; document.head.appendChild(s); })); }
  window.fetch = function(g, a){ var u = typeof g === 'string' ? g : (g && g.url) || '';
    var m = /^(?:\.\/)?(img\/ik\/[^?#]+\.bin)(?:[?#].*)?$/.exec(u);
    if (!m) return asil(g, a);
    return yukle(m[1]).then(function(b){ return new Response(b.slice().buffer, { status: 200, headers: { 'Content-Type': 'application/octet-stream' } }); }); };
})();
