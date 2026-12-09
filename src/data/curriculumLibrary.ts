import { AnnualPlanEntry, ClassroomGame, ClassAssignment, ClassroomRoom } from '../types/curriculum';

export const HERO_IMAGE = '/src/assets/images/hero_classroom_games_1796806657494.jpg';

export const CATEGORY_IMAGES: Record<string, string> = {
  hareketli: '/src/assets/images/cat_movement_games_1796806657425.jpg',
  bilgi: '/src/assets/images/cat_riddles_quiz_1796806658289.jpg',
  takim: '/src/assets/images/cat_team_board_1796806658052.jpg',
  yaratici: '/src/assets/images/hero_classroom_games_1796806657494.jpg',
};

export const GRADES = [
  '1. Sınıf',
  '2. Sınıf',
  '3. Sınıf',
  '4. Sınıf',
  '5. Sınıf',
  '6. Sınıf',
  '7. Sınıf',
  '8. Sınıf',
];

export const SUBJECTS = [
  'Fen Bilimleri',
  'Matematik',
  'Türkçe',
  'Sosyal Bilgiler',
  'İngilizce',
  'Hayat Bilgisi',
];

export const CURATED_GAMES: ClassroomGame[] = [
  {
    id: 'game-gunes-yorunge',
    title: 'Canlı Yörünge Koşusu',
    category: 'hareketli',
    summary:
      'Öğrenciler Güneş, Dünya ve Ay rollerini üstlenerek sınıf içinde kendi ekseni ve yörünge etrafında doğru dönüş yönünü canlandırır.',
    durationMinutes: 25,
    minStudents: 12,
    maxStudents: 40,
    seatingFormat: 'Sınıf ortasında geniş çember',
    zeroPrep: false,
    grade: '5. Sınıf',
    subject: 'Fen Bilimleri',
    topicTags: ['Güneş, Dünya ve Ay', 'Dönme ve Dolanma'],
    imageUrl: CATEGORY_IMAGES.hareketli,
    steps: [
      'Sınıf mevcuduna göre 3’erli veya 6’şarlı takımlar oluşturun; her gruptan birer Güneş, Dünya ve Ay seçin.',
      'Öğretmen komut verdiğinde Dünya kendi etrafında saat yönünün tersine dönerken Güneş etrafında dolanır.',
      'Dünya turunu tamamlamadan Ay’ın da Dünya etrafında eş zamanlı dolanmasını gösterin.',
      'Dünyayı durdurup “Şu an Türkiye’de gece mi gündüz mü?” sorusunu sorarak puanlama yapın.',
    ],
    materials: [
      { item: 'Sarı, mavi ve gri karton şapka/yaka kartı', quantityNote: 'Her 3 öğrenci için 1 set', perGroup: 3 },
      { item: 'El feneri (Güneş ışığı temsili)', quantityNote: '1 veya 2 adet' },
    ],
    teacherTip:
      'Kalabalık sınıflarda aynı anda 2 grup sahneye çıkarıp diğer öğrencileri “hakem gözlemci” yaparsanız düzen bozulmaz.',
  },
  {
    id: 'game-kesir-pazari',
    title: 'Kesir Pazarı Açık Artırması',
    category: 'takim',
    summary:
      'Gruplar ellerindeki birim kesir kartlarını birleştirerek tahtadaki hedef tam ya da bileşik kesri en hızlı oluşturmaya çalışır.',
    durationMinutes: 30,
    minStudents: 10,
    maxStudents: 38,
    seatingFormat: '4-5 kişilik masa kümeleri',
    zeroPrep: false,
    grade: '5. Sınıf',
    subject: 'Matematik',
    topicTags: ['Kesirler', 'Denk Kesirler', 'Toplama'],
    imageUrl: CATEGORY_IMAGES.takim,
    steps: [
      'Sınıfı 4 veya 5 kişilik masalara ayırın ve her masaya kesir kartları dağıtın.',
      'Tahtaya bir hedef kesir yazın (örneğin 3/4 veya 5/8) ve 90 saniyelik süreyi başlatın.',
      'Takımlar ellerindeki kartları takas ederek veya toplayarak hedef kesri oluşturup ellerini kaldırır.',
      'Doğru denk kesri tahtada modelleyen grup 10 yıldız puanı kazanır.',
    ],
    materials: [
      { item: 'Kesir yazılı A5 kağıt kartlar', quantityNote: 'Grup başına 1 deste', perGroup: 1 },
      { item: 'Tahta kalemi ve silgi', quantityNote: '1 adet' },
    ],
    teacherTip:
      'Kart hazırlamaya vaktiniz yoksa her öğrenci kendi defterinden 4 küçük kare kağıt koparıp kesir yazabilir.',
  },
  {
    id: 'game-sessiz-sozcuk',
    title: 'Anlam Dedektifleri ve Sessiz Tabu',
    category: 'bilgi',
    summary:
      'Gerçek, mecaz ve terim anlamlı sözcükleri yasaklı kelimeleri kullanmadan ya da jestlerle takıma anlatma yarışı.',
    durationMinutes: 20,
    minStudents: 8,
    maxStudents: 42,
    seatingFormat: 'İki büyük takım (A ve B sırası)',
    zeroPrep: true,
    grade: '5. Sınıf',
    subject: 'Türkçe',
    topicTags: ['Sözcükte Anlam', 'Mecaz Anlam', 'Deyimler'],
    imageUrl: CATEGORY_IMAGES.bilgi,
    steps: [
      'Sınıfı ortadan iki takıma bölün ve her turda bir gönüllüyü tahtaya davet edin.',
      'Öğrencinin kulağına fısıldanan ya da kartta yazan deyimi/sözcüğü 45 saniyede anlatmasını isteyin.',
      'Takım hem kelimeyi bulmalı hem de cümlede mecaz mı gerçek anlamda mı kullanıldığını söylemelidir.',
      'İki doğru yanıtı birden veren takım ekstra 1 joker puan alır.',
    ],
    materials: [
      { item: 'Ekstra malzeme gerekmez', quantityNote: 'Sadece tahta ve tebeşir/kalem yeterlidir' },
    ],
    teacherTip:
      'Çekingen öğrencileri ilk turlarda ikili eşleştirerek tahtaya çıkarmak katılımı hızla artırır.',
  },
  {
    id: 'game-hucre-kuryesi',
    title: 'Organel Kuryesi İstasyonu',
    category: 'hareketli',
    summary:
      'Sınıfın dört köşesi farklı hücre organellerine dönüşür; öğrenciler görev kartını okuyup doğru organel köşesine koşar.',
    durationMinutes: 25,
    minStudents: 12,
    maxStudents: 36,
    seatingFormat: 'Sınıfın 4 köşesi istasyon düzeni',
    zeroPrep: false,
    grade: '7. Sınıf',
    subject: 'Fen Bilimleri',
    topicTags: ['Hücre ve Organeller', 'Mitokondri', 'Ribozom'],
    imageUrl: CATEGORY_IMAGES.hareketli,
    steps: [
      'Sınıfın 4 köşesine Mitokondri, Ribozom, Kloroplast ve Koful etiketlerini asın.',
      'Öğretmen yüksek sesle bir görev ipucu okur: “Ben hücrenin enerji santraliyim!”',
      'Öğrenciler 5 saniye içinde doğru köşeye geçer; yanlış köşedekiler bir sonraki turda ipucu okuyucusu olur.',
      'Her turun sonunda bitki ve hayvan hücresi farkı kısaca pekiştirilir.',
    ],
    materials: [
      { item: '4 adet A4 kağıt (organel isimleri yazılı)', quantityNote: '4 adet' },
      { item: 'Kağıt bant', quantityNote: '1 rulo' },
    ],
    teacherTip:
      'Dar sınıflarda koşmak yerine ellerindeki renkli kağıtları havaya kaldırma yöntemiyle uyarlayabilirsiniz.',
  },
  {
    id: 'game-harita-avcisi',
    title: '60 Saniyede Bölge Avcısı',
    category: 'takim',
    summary:
      'İklim, yer şekilleri ve ekonomik faaliyet ipuçlarından yola çıkarak Türkiye haritası üzerinde doğru ili/bölgeyi bulma oyunu.',
    durationMinutes: 25,
    minStudents: 10,
    maxStudents: 40,
    seatingFormat: 'İkili veya üçlü sıra eşleşmesi',
    zeroPrep: false,
    grade: '6. Sınıf',
    subject: 'Sosyal Bilgiler',
    topicTags: ['Yeryüzünde Yaşam', 'İklim ve Coğrafya', 'Türkiye Bölgeleri'],
    imageUrl: CATEGORY_IMAGES.takim,
    steps: [
      'Her sıra eşine küçük bir boş kağıt verin ve tahtaya/akıllı tahtaya Türkiye haritasını açın.',
      'Öğretmen 3 ipucu verir (ör. “Kışları ılık ve yağışlı, seracılık yaygın, Torosların güneyinde”).',
      'İkili gruplar 30 saniyede şehri tahmin edip kağıda yazar ve havaya kaldırır.',
      'En az ipucuyla doğru ili bilen gruplar harita kaşifi rozeti puanı alır.',
    ],
    materials: [
      { item: 'Sınıf Türkiye haritası veya akıllı tahta görseli', quantityNote: '1 adet' },
      { item: 'Küçük not kağıdı', quantityNote: 'Her 2 öğrenciye 1 adet', perGroup: 1 },
    ],
    teacherTip:
      'Öğrencilerin kendi memleketlerinden ipuçları hazırlamalarını isterseniz ders çok daha kişisel hale gelir.',
  },
  {
    id: 'game-ritmik-zincir',
    title: 'Bomba Patlamadan Ritmik Say',
    category: 'hareketli',
    summary:
      'Yumuşak bir top elden ele dolaşırken öğrenciler ritmik sayma veya çarpım tablosu zincirini bozmadan devam ettirir.',
    durationMinutes: 15,
    minStudents: 10,
    maxStudents: 35,
    seatingFormat: 'Sıralarda oturarak veya yarım ay',
    zeroPrep: true,
    grade: '3. Sınıf',
    subject: 'Matematik',
    topicTags: ['Ritmik Sayma', 'Çarpım Tablosu', 'Doğal Sayılar'],
    imageUrl: CATEGORY_IMAGES.hareketli,
    steps: [
      'Sayacı 45 saniyelik rastgele bir süreye ayarlayın ve topu ilk öğrenciye verin.',
      'Öğrenciler seçilen kurala göre (ör. 6’şar veya 7’şer) sayıyı söyleyip topu yanındakine geçirir.',
      'Süre dolduğunda top elinde kalan öğrenci, tahtadaki bonus bilmeceyi çözer.',
      'Her turda başlangıç sayısını değiştirerek zihinden işlem hızını artırın.',
    ],
    materials: [
      { item: 'Yumuşak sünger top veya buruşturulmuş kağıt top', quantityNote: '1 adet' },
    ],
    teacherTip:
      'Top atmak yerine sırayla el sıkışarak ya da silgi geçirerek sessiz versiyonunu oynayabilirsiniz.',
  },
  {
    id: 'game-english-bingo',
    title: 'Kelime Avı Tombalası (Daily Routines)',
    category: 'bilgi',
    summary:
      'Öğrenciler defterlerine 3x3 kutu çizip seçtikleri 9 İngilizce fiili yazar; öğretmen Türkçe anlamını ya da cümleyi okudukça üzerini çizerler.',
    durationMinutes: 20,
    minStudents: 8,
    maxStudents: 44,
    seatingFormat: 'Bireysel sıra düzeni',
    zeroPrep: true,
    grade: '5. Sınıf',
    subject: 'İngilizce',
    topicTags: ['Daily Routines', 'Telling the Time', 'Vocabulary'],
    imageUrl: CATEGORY_IMAGES.bilgi,
    steps: [
      'Tahtaya üniteden 15 İngilizce ifade yazın (wake up, brush teeth, get dressed vb.).',
      'Her öğrenci defterine 3x3’lük bir tablo çizip bu kelimelerden 9 tanesini rastgele yerleştirir.',
      'Öğretmen cümleyi okur veya canlandırır (“I do this at 7 a.m. with toothpaste!”).',
      'Yatay, dikey veya çapraz 3’lü yapan ilk öğrenci “Bingo!” diye bağırıp cümleyi İngilizce kurar.',
    ],
    materials: [
      { item: 'Öğrenci defteri ve kalem', quantityNote: 'Her öğrencinin kendi defteri' },
    ],
    teacherTip:
      'Hiç fotokopi çekmeden 2 dakikada hazırlanan, 40 kişilik sınıfta bile harika çalışan bir oyundur.',
  },
  {
    id: 'game-duyu-dedektifi',
    title: 'Kutu İçi Duyu Dedektifi',
    category: 'yaratici',
    summary:
      'Öğrenciler görmeden yalnızca dokunma, koklama veya ses ipuçlarıyla nesneyi tahmin eder ve hangi duyu organının çalıştığını açıklar.',
    durationMinutes: 25,
    minStudents: 10,
    maxStudents: 30,
    seatingFormat: 'U düzeni veya ön masa etrafında sıra',
    zeroPrep: false,
    grade: '2. Sınıf',
    subject: 'Hayat Bilgisi',
    topicTags: ['Duyu Organlarımız', 'Sağlıklı Yaşam', 'Gözlem'],
    imageUrl: CATEGORY_IMAGES.yaratici,
    steps: [
      'Bez torba veya kapalı kutu içine sınıf/ev eşyaları koyun (silgi, tarçın çubuğu, zil, pamuk).',
      'Gönüllü öğrenciler gözleri kapalı şekilde tek bir duyuyla nesneyi inceleyip tahmin yürütür.',
      'Sınıf arkadaşları “Sadece dokundu, deri duyusunu kullandı!” diyerek duyu eşleştirmesini söyler.',
      'Son 5 dakikada duyu organlarımızı koruma kuralları özetlenir.',
    ],
    materials: [
      { item: 'Bez torba veya küçük karton kutu', quantityNote: '1 adet' },
      { item: '4-5 farklı dokulu/kokulu zararsız nesne', quantityNote: 'Sınıf masası için 1 set' },
    ],
    teacherTip:
      'Torba yoksa öğrencinin ellerini arkasına alıp avucuna nesne bırakmak da aynı heyecanı verir.',
  },
  {
    id: 'game-denklem-koprusu',
    title: 'Denklem Köprüsü Bayrak Yarışı',
    category: 'takim',
    summary:
      'Takımlar sırayla tahtaya koşarak bir cebirsel adımı çözer ve kalemi sıradaki arkadaşına devrederek köprüyü tamamlar.',
    durationMinutes: 30,
    minStudents: 12,
    maxStudents: 40,
    seatingFormat: '3-4 paralel takım sırası',
    zeroPrep: true,
    grade: '7. Sınıf',
    subject: 'Matematik',
    topicTags: ['Eşitlik ve Denklem', 'Cebirsel İfadeler'],
    imageUrl: CATEGORY_IMAGES.takim,
    steps: [
      'Tahtayı 3 veya 4 sütuna bölün ve her sütuna eşit zorlukta 5 denklem yazın.',
      'Her sıradan bir öğrenci tahtaya gelip yalnızca 1 denklemin 1 adımını yazar ve döner.',
      'Hatalı adım varsa sıradaki arkadaşının önce düzeltme hakkı vardır.',
      'Tüm denklemleri doğru bitiren ilk takım alkış ve ödev muafiyet jokeri kazanır.',
    ],
    materials: [
      { item: '3-4 adet tahta kalemi', quantityNote: 'Takım sayısı kadar', perGroup: 1 },
    ],
    teacherTip:
      'Koşma yerine hızlı yürüyüş kuralı koyarsanız sınıf güvenliği korunur ve herkes odaklanır.',
  },
  {
    id: 'game-cumle-mimari',
    title: 'Küp Zarla Hikâye Mimarı',
    category: 'yaratici',
    summary:
      'Atılan zarlarda çıkan karakter, mekân ve zaman öğelerini kullanarak anlamlı ve kurallı paragraf oluşturma atölyesi.',
    durationMinutes: 35,
    minStudents: 8,
    maxStudents: 36,
    seatingFormat: '3-4 kişilik yaratıcı yazarlık masaları',
    zeroPrep: false,
    grade: '4. Sınıf',
    subject: 'Türkçe',
    topicTags: ['Hikâye Unsurları', 'Yazma Becerisi', 'Noktalama'],
    imageUrl: CATEGORY_IMAGES.yaratici,
    steps: [
      'Tahtaya 1’den 6’ya kadar Kahraman, Yer ve Olay listesi yazın.',
      'Zar 3 kez atılır; çıkan sayılar tüm sınıfın ortak hikâye unsurlarını belirler.',
      'Gruplar 15 dakikada giriş-gelişme-sonuç bölümlü mini hikâye yazar.',
      'Seçilen 3 hikâye sınıfta okunur, noktalama işaretleri kontrol edilir.',
    ],
    materials: [
      { item: 'Büyük boy oyun zarı (veya ekranda dijital zar)', quantityNote: '1 adet' },
      { item: 'Çizgili A4 kağıt', quantityNote: 'Grup başına 1 yaprak', perGroup: 1 },
    ],
    teacherTip:
      'Zar yoksa 1’den 6’ya kadar numaralı küçük kağıtları kutudan çekmek de çok pratiktir.',
  },
  {
    id: 'game-inkilap-zaman',
    title: 'Kronoloji Şeridi Düellosu',
    category: 'bilgi',
    summary:
      'Tarihi olay kartlarını tahtadaki zaman çizelgesine doğru sırayla yerleştirme ve neden-sonuç bağlantısı kurma oyunu.',
    durationMinutes: 25,
    minStudents: 10,
    maxStudents: 40,
    seatingFormat: 'İki takım karşılıklı',
    zeroPrep: false,
    grade: '8. Sınıf',
    subject: 'Sosyal Bilgiler',
    topicTags: ['Milli Mücadele', 'Kongreler', 'Kronoloji'],
    imageUrl: CATEGORY_IMAGES.bilgi,
    steps: [
      'Tahtaya 1919–1923 arası boş bir zaman şeridi çizin.',
      'Her takıma 5’er olay kartı verin (Havza, Amasya, Erzurum, Sivas, TBMM Açılışı).',
      'Takımlar 2 dakika tartışıp kartları tarih sırasına göre yapıştırır ve bir cümleyle önemini açıklar.',
      'Doğru sıra + doğru açıklama tam puan getirir.',
    ],
    materials: [
      { item: 'Olay ismi yazılı 10 adet kart', quantityNote: '2 takım için 10 kart' },
      { item: 'Mıknatıs veya yapışkan hamur', quantityNote: '1 paket' },
    ],
    teacherTip:
      'LGS hazırlık öğrencileri için kronoloji hatasını sıfıra indiren en hızlı tekrar yöntemidir.',
  },
  {
    id: 'game-toplama-kulesi',
    title: 'Onluk Birlik Bardak Kulesi',
    category: 'takim',
    summary:
      'Öğrenciler tahtadaki iki basamaklı sayıyı onluk ve birlik bardaklarla modelleyip en sağlam kuleyi kurar.',
    durationMinutes: 25,
    minStudents: 8,
    maxStudents: 28,
    seatingFormat: 'İkili sıra çalışma düzeni',
    zeroPrep: false,
    grade: '1. Sınıf',
    subject: 'Matematik',
    topicTags: ['Onluk ve Birlik', 'Toplama İşlemi'],
    imageUrl: CATEGORY_IMAGES.takim,
    steps: [
      'Her ikili gruba 10’ar adet mavi (onluk) ve kırmızı (birlik) karton bardak verin.',
      'Öğretmen bir sayı söyler (ör. 24); öğrenciler 2 mavi, 4 kırmızı bardakla kule kurar.',
      'Doğru kule kuran ikili el çırpar ve toplamı yüksek sesle okur.',
    ],
    materials: [
      { item: 'Renkli kağıt veya plastik bardak', quantityNote: 'Her 2 öğrenciye 10 adet', perGroup: 10 },
    ],
    teacherTip:
      'Bardak yoksa kırmızı ve mavi fasulye/abaküs boncuğu da aynı işlevi görür.',
  },
];

export const ANNUAL_PLANS: AnnualPlanEntry[] = [
  {
    id: 'plan-fen-5-w3',
    grade: '5. Sınıf',
    subject: 'Fen Bilimleri',
    weekLabel: '3. Hafta · Eylül',
    annualUnit: '1. Ünite: Güneş, Dünya ve Ay',
    dailyTopic: 'Ay’ın Hareketleri ve Evreleri',
    objective:
      'Ay’ın kendi ekseni etrafında dönme ve Dünya etrafında dolanma sürelerinin eşit olduğunu kavrar, ana ve ara evreleri açıklar.',
    recommendedGameIds: ['game-gunes-yorunge'],
    questions: [
      {
        id: 'q-fen5-1',
        question: 'Dünya’dan bakıldığında Ay’ın hep aynı yüzünü görmemizin temel nedeni nedir?',
        options: [
          'Ay’ın kendi etrafında dönmemesi',
          'Ay’ın kendi etrafında dönme süresi ile Dünya etrafında dolanma süresinin eşit olması',
          'Güneş’in yalnızca tek tarafı aydınlatması',
          'Ay’ın Dünya ile aynı hızda büyümesi',
        ],
        correctAnswer: 'Ay’ın kendi etrafında dönme süresi ile Dünya etrafında dolanma süresinin eşit olması',
        explanation: 'Her iki hareket de yaklaşık 27,3 gün sürdüğü için Dünya’dan hep aynı yüzü görürüz.',
        difficulty: 'Orta',
      },
      {
        id: 'q-fen5-2',
        question: 'Yeni Ay evresinden yaklaşık 1 hafta sonra gökyüzünde hangi ana evre görülür?',
        options: ['Dolunay', 'Son Dördün', 'İlk Dördün', 'Hilal'],
        correctAnswer: 'İlk Dördün',
        explanation: 'Ana evreler yaklaşık 7’şer gün arayla Yeni Ay → İlk Dördün → Dolunay → Son Dördün sırasıyla oluşur.',
        difficulty: 'Kolay',
      },
      {
        id: 'q-fen5-3',
        question: 'Ay’ın Dünya etrafındaki iki ana evresi arasında geçen süre yaklaşık kaç gündür?',
        options: ['3 gün', '7 gün', '15 gün', '29 gün'],
        correctAnswer: '7 gün',
        explanation: 'Bir tam ay döngüsü ~29 gün sürer; 4 ana evre arasında yaklaşık 1 hafta vardır.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-fen5-1',
        riddle: 'Işığım yoktur ama geceleri parlarım, bazen ince bir yay bazen yuvarlak bir tepsi olurum. Ben kimim?',
        hint: 'Dünya’nın tek doğal uydusu.',
        answer: 'Ay',
      },
      {
        id: 'r-fen5-2',
        riddle: 'Gökyüzünde ters D harfine benzerim, 1 hafta sonra yerimi Dolunay’a veririm. Hangi evreyim?',
        hint: 'Sonlara yaklaşan ana evre.',
        answer: 'Son Dördün',
      },
    ],
    homeworkSuggestion: {
      title: '7 Günlük Ay Gözlem Günlüğü',
      instructions:
        'Bu hafta akşamları gökyüzüne bakıp Ay’ın şeklini çiz ve aşağıdaki mini soruları cevapla.',
      durationMinutes: 15,
    },
  },
  {
    id: 'plan-mat-5-w14',
    grade: '5. Sınıf',
    subject: 'Matematik',
    weekLabel: '14. Hafta · Aralık',
    annualUnit: '2. Ünite: Kesirler',
    dailyTopic: 'Denk Kesirler ve Sadeleştirme',
    objective:
      'Bir bütünü farklı eşit parçalara bölerek denk kesirler oluşturur; genişletme ve sadeleştirme işlemlerini uygular.',
    recommendedGameIds: ['game-kesir-pazari'],
    questions: [
      {
        id: 'q-mat5-1',
        question: 'Aşağıdaki kesirlerden hangisi 2/3 kesrine denktir?',
        options: ['4/9', '6/9', '3/6', '5/6'],
        correctAnswer: '6/9',
        explanation: '2/3 kesrinin pay ve paydası 3 ile genişletilirse (2×3)/(3×3) = 6/9 elde edilir.',
        difficulty: 'Kolay',
      },
      {
        id: 'q-mat5-2',
        question: '18/24 kesrinin en sade hali aşağıdakilerden hangisidir?',
        options: ['9/12', '6/8', '3/4', '2/3'],
        correctAnswer: '3/4',
        explanation: 'Pay ve payda 6 ile bölünürse 18÷6 = 3 ve 24÷6 = 4 bulunur.',
        difficulty: 'Orta',
      },
    ],
    riddles: [
      {
        id: 'r-mat5-1',
        riddle: 'Payım 1’dir her zaman, bütünü eş parçalara böler beni yazan. Ben nasıl kesirim?',
        hint: 'Bir bütünün tek bir parçasını gösterir.',
        answer: 'Birim Kesir',
      },
      {
        id: 'r-mat5-2',
        riddle: 'Sayılarım büyür ya da küçülür ama pastadan yediğim miktar hiç değişmez. Ben hangi kesirlerim?',
        hint: 'Aynı büyüklüğü gösteren farklı yazılışlar.',
        answer: 'Denk Kesirler',
      },
    ],
    homeworkSuggestion: {
      title: 'Mutfakta Kesir Avı Tekrarı',
      instructions:
        'Evdeki bir ekmeği veya meyveyi 8 eşit parçaya bölüp 2/8 ile 1/4’ün aynı miktar olduğunu test et ve soruları çöz.',
      durationMinutes: 15,
    },
  },
  {
    id: 'plan-tur-5-w6',
    grade: '5. Sınıf',
    subject: 'Türkçe',
    weekLabel: '6. Hafta · Ekim',
    annualUnit: '2. Tema: Milli Kültürümüz',
    dailyTopic: 'Sözcükte Gerçek, Mecaz ve Terim Anlam',
    objective:
      'Bağlamdan hareketle sözcüğün gerçek, mecaz veya terim anlamda kullanıldığını ayırt eder.',
    recommendedGameIds: ['game-sessiz-sozcuk'],
    questions: [
      {
        id: 'q-tur5-1',
        question: '“Öğretmenimizin tatlı sözleri sınıftaki gerginliği hemen dağıttı.” cümlesindeki “tatlı” sözcüğü hangi anlamdadır?',
        options: ['Gerçek anlam', 'Mecaz anlam', 'Terim anlam', 'Zıt anlam'],
        correctAnswer: 'Mecaz anlam',
        explanation: 'Burada şeker tadı değil, “hoş, yumuşak ve gönül alıcı” anlamı kastedilmiştir.',
        difficulty: 'Kolay',
      },
      {
        id: 'q-tur5-2',
        question: 'Hangi cümlede altı çizili sayılabilecek bir terim anlamlı sözcük vardır?',
        options: [
          'Kış gelince kalın kazaklar giydik.',
          'Oyunun ikinci perdesinde ışıklar söndü.',
          'Büyük başarılar sabırla gelir.',
          'Sıcak çorba içimizi ısıttı.',
        ],
        correctAnswer: 'Oyunun ikinci perdesinde ışıklar söndü.',
        explanation: '“Perde” sözcüğü burada tiyatro sanatına özgü bir terim anlamında kullanılmıştır.',
        difficulty: 'Orta',
      },
    ],
    riddles: [
      {
        id: 'r-tur5-1',
        riddle: 'Ağızdan çıkarım ama şekerim yoktur; kulağa tatlı gelirim, kalpleri yumuşatırım. Ne tür anlamım?',
        hint: 'Sözlükteki ilk anlamından uzaklaşmış anlam.',
        answer: 'Mecaz Anlam',
      },
      {
        id: 'r-tur5-2',
        riddle: 'Matematikte “açı”, müzikte “nota”, futbolda “ofsayt” olurum; her mesleğin özel sözüyüm. Ben kimim?',
        hint: 'Bilim, sanat veya spor dalına ait kelime.',
        answer: 'Terim Anlam',
      },
    ],
    homeworkSuggestion: {
      title: 'Deyim & Mecaz Avcısı Kartları',
      instructions:
        'Günlük konuşmalarda duyduğun 3 mecaz ifadeyi not et ve aşağıdaki kısa testi tamamla.',
      durationMinutes: 10,
    },
  },
  {
    id: 'plan-ing-5-w10',
    grade: '5. Sınıf',
    subject: 'İngilizce',
    weekLabel: '10. Hafta · Kasım',
    annualUnit: 'Unit 4: My Daily Routine',
    dailyTopic: 'Describing Daily Activities & Telling Time',
    objective:
      'Öğrenciler günlük rutinlerini İngilizce basit cümlelerle ifade eder ve saatleri söyler.',
    recommendedGameIds: ['game-english-bingo'],
    questions: [
      {
        id: 'q-ing5-1',
        question: '“I brush my teeth at quarter past seven.” cümlesindeki saat kaçtır?',
        options: ['06:45', '07:15', '07:30', '07:45'],
        correctAnswer: '07:15',
        explanation: '“Quarter past seven” yediyi çeyrek geçe (07:15) anlamına gelir.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-ing5-1',
        riddle: 'I have two hands and a face, I tell you when it is time to wake up. What am I?',
        hint: 'It ticks on the wall!',
        answer: 'A clock (Saat)',
      },
    ],
    homeworkSuggestion: {
      title: 'My Sunday Routine Mini Quiz',
      instructions: 'Sabah uyandığından uyuyana kadar yaptığın 4 rutini İngilizce eşleştir.',
      durationMinutes: 10,
    },
  },
  {
    id: 'plan-fen-7-w5',
    grade: '7. Sınıf',
    subject: 'Fen Bilimleri',
    weekLabel: '5. Hafta · Ekim',
    annualUnit: '2. Ünite: Hücre ve Bölünmeler',
    dailyTopic: 'Hücre Organelleri ve Görevleri',
    objective:
      'Bitki ve hayvan hücrelerindeki temel organellerin görevlerini karşılaştırır.',
    recommendedGameIds: ['game-hucre-kuryesi'],
    questions: [
      {
        id: 'q-fen7-1',
        question: 'Hücrede enerji üretiminden sorumlu olan organel hangisidir?',
        options: ['Ribozom', 'Mitokondri', 'Golgi Cisimciği', 'Sentrozom'],
        correctAnswer: 'Mitokondri',
        explanation: 'Mitokondri, oksijenli solunum ile hücrenin enerji santrali görevini yapar.',
        difficulty: 'Kolay',
      },
      {
        id: 'q-fen7-2',
        question: 'Aşağıdakilerden hangisi yalnızca bitki hücresinde bulunur?',
        options: ['Hücre Zarı', 'Kloroplast', 'Ribozom', 'Çekirdek'],
        correctAnswer: 'Kloroplast',
        explanation: 'Kloroplast fotosentez yaparak bitkiye yeşil rengini ve besinini kazandırır.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-fen7-1',
        riddle: 'Bitkilerde güneş ışığını yakalar, şeker üretir, yeşil rengi dağıtırım. Ben hangi organelim?',
        hint: 'Hayvan hücresinde bulunmaz.',
        answer: 'Kloroplast',
      },
    ],
    homeworkSuggestion: {
      title: 'Organel Eşleştirme Tekrarı',
      instructions: 'Hücre organellerinin görevlerini test soruları ve bilmecelerle pekiştir.',
      durationMinutes: 15,
    },
  },
  {
    id: 'plan-mat-7-w15',
    grade: '7. Sınıf',
    subject: 'Matematik',
    weekLabel: '15. Hafta · Aralık',
    annualUnit: '3. Ünite: Eşitlik ve Denklem',
    dailyTopic: 'Birinci Dereceden Bir Bilinmeyenli Denklemler',
    objective:
      'Birinci dereceden bir bilinmeyenli denklemleri çözer ve günlük yaşam problemlerine uygular.',
    recommendedGameIds: ['game-denklem-koprusu'],
    questions: [
      {
        id: 'q-mat7-1',
        question: '3x - 5 = 16 denkleminde x değeri kaçtır?',
        options: ['5', '6', '7', '8'],
        correctAnswer: '7',
        explanation: '3x = 16 + 5 → 3x = 21 → x = 7 bulunur.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-mat7-1',
        riddle: 'İki kefem daima dengededir; bir tarafa ne eklersen diğerine de eklemelisin. Ben neyim?',
        hint: 'Matematikte “=” işaretiyle kurulur.',
        answer: 'Eşitlik / Denklem',
      },
    ],
    homeworkSuggestion: {
      title: 'Terazi Dengesi Denklem Ödevi',
      instructions: 'Verilen kısa denklemleri zihninden ya da kağıtta çözerek kontrol et.',
      durationMinutes: 15,
    },
  },
  {
    id: 'plan-sos-6-w8',
    grade: '6. Sınıf',
    subject: 'Sosyal Bilgiler',
    weekLabel: '8. Hafta · Kasım',
    annualUnit: '3. Öğrenme Alanı: İnsanlar, Yerler ve Çevreler',
    dailyTopic: 'Ülkemizde İklim Tipleri ve Bitki Örtüsü',
    objective:
      'Türkiye’de görülen iklim tiplerinin insan yaşamı ve ekonomik faaliyetler üzerindeki etkilerini analiz eder.',
    recommendedGameIds: ['game-harita-avcisi'],
    questions: [
      {
        id: 'q-sos6-1',
        question: 'Yazları sıcak ve kurak, kışları ılık ve yağışlı geçen; doğal bitki örtüsü maki olan iklim hangisidir?',
        options: ['Karasal İklim', 'Karadeniz İklimi', 'Akdeniz İklimi', 'Sert Karasal İklim'],
        correctAnswer: 'Akdeniz İklimi',
        explanation: 'Maki bitki örtüsü ve seracılık faaliyetleri Akdeniz ikliminin ayırt edici özelliğidir.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-sos6-1',
        riddle: 'Her mevsim yağmurum boldur, çay ve fındık bahçelerim yemyeşil olur. Hangi iklimim?',
        hint: 'Ülkemizin kuzey kıyılarında görülür.',
        answer: 'Karadeniz İklimi',
      },
    ],
    homeworkSuggestion: {
      title: 'İklim & Şehir Eşleştirme Tekrarı',
      instructions: 'Üç büyük iklim tipimizin özelliklerini kısa sorularla tekrar et.',
      durationMinutes: 12,
    },
  },
  {
    id: 'plan-mat-3-w4',
    grade: '3. Sınıf',
    subject: 'Matematik',
    weekLabel: '4. Hafta · Ekim',
    annualUnit: '1. Ünite: Doğal Sayılar',
    dailyTopic: 'Altışar, Yedişer ve Sekizer Ritmik Sayma',
    objective:
      '100 içinde altışar, yedişer ve sekizer ileriye doğru ritmik sayar.',
    recommendedGameIds: ['game-ritmik-zincir'],
    questions: [
      {
        id: 'q-mat3-1',
        question: '7, 14, 21, ___, 35 sayı örüntüsünde boşluğa hangi sayı gelmelidir?',
        options: ['26', '27', '28', '29'],
        correctAnswer: '28',
        explanation: 'Sayılar yedişer artmaktadır: 21 + 7 = 28.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-mat3-1',
        riddle: 'Bir haftada kaç gün varsa her adımda o kadar büyürüm: 7, 14, 21... Ben neyim?',
        hint: 'Düzenli artan sayılar.',
        answer: 'Yedişer Ritmik Sayma',
      },
    ],
    homeworkSuggestion: {
      title: 'Hızlı Ritmik Sayma Alıştırması',
      instructions: 'Merdiven çıkarken 6’şar ve 7’şer saymayı dene, aşağıdaki soruyu çöz.',
      durationMinutes: 10,
    },
  },
  {
    id: 'plan-tur-4-w7',
    grade: '4. Sınıf',
    subject: 'Türkçe',
    weekLabel: '7. Hafta · Ekim',
    annualUnit: '2. Tema: Millî Mücadele ve Atatürk',
    dailyTopic: 'Hikâye Unsurları (Olay, Yer, Zaman, Kişiler)',
    objective: 'Okuduğu veya dinlediği hikâyedeki temel unsurları belirler ve kendi hikâyesini kurgular.',
    recommendedGameIds: ['game-cumle-mimari'],
    questions: [
      {
        id: 'q-tur4-1',
        question: '“Geçen yaz köydeki dedemin bahçesinde kayıp kaplumbağayı aradık.” cümlesinde ZAMAN unsuru hangisidir?',
        options: ['Köydeki bahçe', 'Geçen yaz', 'Dedem', 'Kaplumbağa'],
        correctAnswer: 'Geçen yaz',
        explanation: 'Olayın ne zaman gerçekleştiğini “Geçen yaz” ifadesi belirtir.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-tur4-1',
        riddle: 'Kim, nerede, ne zaman, ne oldu sorularını yanıtlamazsan beni eksik kurarsın. Ben neyim?',
        hint: 'Masal ve öykülerin 4 temel direği.',
        answer: 'Hikâye Unsurları',
      },
    ],
    homeworkSuggestion: {
      title: 'Mini Hikâye Planlama Ödevi',
      instructions: 'Sevdiğin bir kitabın 4 hikâye unsurunu defterine yaz ve soruyu yanıtla.',
      durationMinutes: 15,
    },
  },
  {
    id: 'plan-hay-2-w3',
    grade: '2. Sınıf',
    subject: 'Hayat Bilgisi',
    weekLabel: '3. Hafta · Eylül',
    annualUnit: '1. Ünite: Okulumuzda Hayat',
    dailyTopic: 'Duyu Organlarımız ve Sağlığımız',
    objective: 'Duyu organlarımızın görevlerini tanır ve korumak için gereken alışkanlıkları açıklar.',
    recommendedGameIds: ['game-duyu-dedektifi'],
    questions: [
      {
        id: 'q-hay2-1',
        question: 'Bir çiçeğin kokusunu ve bir çorbanın tadını sırasıyla hangi duyu organlarımızla algılarız?',
        options: ['Göz - Kulak', 'Burun - Dil', 'Deri - Burun', 'Kulak - Dil'],
        correctAnswer: 'Burun - Dil',
        explanation: 'Koku alma organımız burun, tat alma organımız dildir.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-hay2-1',
        riddle: 'İki küçük pencereden dünyayı görürüm, çok ekrana bakarsam hemen yorulurum. Ben kimim?',
        hint: 'Görme duyu organımız.',
        answer: 'Göz',
      },
    ],
    homeworkSuggestion: {
      title: 'Evde 5 Duyu Keşfi',
      instructions: 'Akşam yemeğinde 5 duyunla fark ettiğin 1 şeyi ailene anlat.',
      durationMinutes: 10,
    },
  },
  {
    id: 'plan-mat-1-w5',
    grade: '1. Sınıf',
    subject: 'Matematik',
    weekLabel: '5. Hafta · Ekim',
    annualUnit: '1. Ünite: Sayılar ve İşlemler',
    dailyTopic: 'Onluk ve Birlikleri Kavrama',
    objective: '20’ye kadar olan sayıları onluk ve birlik gruplarına ayırır.',
    recommendedGameIds: ['game-toplama-kulesi'],
    questions: [
      {
        id: 'q-mat1-1',
        question: '1 onluk ve 6 birlikten oluşan sayı kaçtır?',
        options: ['7', '15', '16', '61'],
        correctAnswer: '16',
        explanation: '1 onluk (10) + 6 birlik (6) = 16 eder.',
        difficulty: 'Kolay',
      },
    ],
    riddles: [
      {
        id: 'r-mat1-1',
        riddle: 'On tane birliğin el ele tutuşup kurduğu büyük takımın adı nedir?',
        hint: 'İki basamaklı sayıların sol tarafındaki basamak.',
        answer: 'Onluk',
      },
    ],
    homeworkSuggestion: {
      title: 'Kalemlerle Onluk Yapma',
      instructions: 'Evdeki 14 kalem veya kaşığı 10’lu bir demet ve 4 tek olarak grupla.',
      durationMinutes: 10,
    },
  },
  {
    id: 'plan-sos-8-w9',
    grade: '8. Sınıf',
    subject: 'Sosyal Bilgiler',
    weekLabel: '9. Hafta · Kasım',
    annualUnit: '2. Ünite: Millî Uyanış',
    dailyTopic: 'Kongreler ve Genelgeler Dönemi',
    objective: 'Millî Mücadele’nin hazırlık döneminde yapılan genelge ve kongrelerin amaçlarını sıralar.',
    recommendedGameIds: ['game-inkilap-zaman'],
    questions: [
      {
        id: 'q-sos8-1',
        question: '“Vatanın bütünlüğü, milletin bağımsızlığı tehlikededir.” maddesi ilk kez hangi belgede yer almıştır?',
        options: ['Havza Genelgesi', 'Amasya Genelgesi', 'Erzurum Kongresi', 'Sivas Kongresi'],
        correctAnswer: 'Amasya Genelgesi',
        explanation: 'Kurtuluş Savaşı’nın gerekçesi, amacı ve yöntemi ilk kez Amasya Genelgesi’nde açıklanmıştır.',
        difficulty: 'Orta',
      },
    ],
    riddles: [
      {
        id: 'r-sos8-1',
        riddle: 'Bölgesel toplandım ama aldığım kararlar tüm yurdu kapsadı; manda ve himayeyi ilk kez ben reddettim. Hangisiyim?',
        hint: 'Doğu Anadolu’da toplanan kongre.',
        answer: 'Erzurum Kongresi',
      },
    ],
    homeworkSuggestion: {
      title: 'LGS Kronoloji Tekrar Kartları',
      instructions: '1919 yılındaki 4 temel gelişmeyi sırasıyla tekrar et ve mini testi çöz.',
      durationMinutes: 15,
    },
  },
];

// Ready-to-try demo classroom code for instant student testing before teacher creates live Firestore rooms
export const SAMPLE_STUDENT_CLASSROOM: ClassroomRoom = {
  classCode: 'ORNEK5',
  ownerId: 'demo-teacher',
  teacherTitle: 'Serap Öğretmen',
  className: '5-A Fen & Matematik Örnek Sınıfı',
  grade: '5. Sınıf',
  subject: 'Fen Bilimleri',
  studentCount: 24,
  activeTopic: 'Ay’ın Hareketleri ve Evreleri',
};

export const SAMPLE_STUDENT_ASSIGNMENTS: ClassAssignment[] = [
  {
    id: 'sample-tekrar-1',
    classCode: 'ORNEK5',
    ownerId: 'demo-teacher',
    title: 'Ay’ın Evreleri Hızlı Tekrar Testi',
    assignmentType: 'tekrar',
    topic: 'Ay’ın Hareketleri ve Evreleri',
    instructions: 'Derste oynadığımız Canlı Yörünge Koşusu oyununu pekiştirmek için 3 soruyu çözün.',
    dueLabel: 'Cuma 17:00',
    durationMinutes: 10,
    items: ANNUAL_PLANS[0].questions.map((q) => ({
      prompt: q.question,
      options: q.options,
      answer: q.correctAnswer,
      hintOrExplanation: q.explanation,
    })),
  },
  {
    id: 'sample-bilmece-2',
    classCode: 'ORNEK5',
    ownerId: 'demo-teacher',
    title: 'Gökyüzü Bilmeceleri Kartları',
    assignmentType: 'bilmece',
    topic: 'Güneş, Dünya ve Ay',
    instructions: 'Önce ipucunu oku, tahminini yap, sonra cevabı açarak kendini sına!',
    dueLabel: 'Hafta Sonu',
    durationMinutes: 8,
    items: ANNUAL_PLANS[0].riddles.map((r) => ({
      prompt: r.riddle,
      answer: r.answer,
      hintOrExplanation: r.hint,
    })),
  },
  {
    id: 'sample-odev-3',
    classCode: 'ORNEK5',
    ownerId: 'demo-teacher',
    title: '7 Günlük Ay Gözlem Ödevi',
    assignmentType: 'odev',
    topic: 'Ay’ın Evreleri',
    instructions:
      'Her akşam gökyüzüne bakıp Ay’ın hangi evrede olduğunu defterine çiz. Bir sonraki derste sınıfta karşılaştıracağız!',
    dueLabel: 'Pazartesi',
    durationMinutes: 15,
    items: [
      {
        prompt: 'Gözlem 1: Bugün Ay gökyüzünde ince bir hilal mi, yarım daire mi, yoksa tam yuvarlak mı görünüyor?',
        answer: 'Defterine tarihiyle birlikte şeklini çiz ve evrenin adını yaz.',
        hintOrExplanation: 'Hava bulutluysa ertesi akşam tekrar gözlem yapabilirsin.',
      },
    ],
  },
];
