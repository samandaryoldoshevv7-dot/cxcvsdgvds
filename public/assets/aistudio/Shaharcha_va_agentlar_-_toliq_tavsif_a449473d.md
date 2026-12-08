# Lal Anaar: Shaharcha 3D va AI agentlar — to'liq tavsif va maslahat so'rovi

Hujjat holati: 08.12.2026. Kimga: tashqi AI maslahatchi (masalan, Google AI Studio). Hujjatda maxfiy ma'lumot yo'q: parol, token, IP manzil va server yo'llari ataylab yozilmagan.

**Maslahatchiga iltimos.** Avval 1–9 bo'limlarni o'qing: ularda hozir nima qurilgani yozilgan. Keyin 10-bo'limdagi savollarga javob bering. Har savolga quyidagilarni yozing:

- aniq taklif;
- nega shunday;
- qaysi bosqichda qilish kerak;
- xavfi.

Bizda bitta kichik server va kichik jamoa bor. Murakkab, qimmat yechim emas, sodda va ishonchli yechim kerak.

---

## 1. Korxona va tizim haqida qisqacha

**Lal Anaar** — Surxondaryoda ichimlik ishlab chiqaruvchi zavod. U mahsulotini do'konlarga yetkazib beradi. Maqsad: do'konchi buyurtmani telefondan beradi, zavod uni tasdiqlaydi, haydovchi yetkazadi, pul hisobga tushadi. Hammasi bitta tizimda.

**Muddatlar:**

| Sana | Nima bo'ladi |
|---|---|
| 10.12.2026 | Rahbarga namoyish |
| 15.12.2026 | Pilot: Surxondaryo, 10–20 do'kon |
| 31.12.2026 gacha | Ilova Play Market'da |

**Tizimning qismlari:**

| Qism | Kim ishlatadi | Vazifasi |
|---|---|---|
| Telegram bot + veb-ilova (TWA) | Do'konchi | Katalog, savat, buyurtma, buyurtma holati |
| Ish paneli (veb, «Admin V2») | Admin, rahbar, operator, diler, haydovchi | Buyurtmalarni tasdiqlash, haydovchi biriktirish, yetkazish, kassa, ombor qoldig'i, do'konlar, xodimlar, vazifalar |
| Baza | — | Bitta SQLite fayl (WAL rejimi). Bot va panel shu bitta bazaga yozadi |
| Server | — | Bitta Ubuntu server: bot, panel (4 nusxa), staging, kunlik zaxira, 5 daqiqalik nazorat |
| **Shaharcha 3D** | Admin, rahbar | Butun tizim 3D shahar maketida ko'rinadi. Agentlar topgan muammolar shu yerda chiqadi |
| **Navbatchi agentlar** | Avtomatik, har 5 daqiqada | Bazani o'qiydi, muammo topadi, mas'ul xodimga vazifa beradi, bajarilganini o'zi tekshiradi |

**Panel rollari:**

- **admin** — hamma narsa;
- **rahbar** — hamma narsani ko'radi;
- **operator** — buyurtma tasdiqlash, do'konchiga qo'ng'iroq, ombor qoldig'i;
- **diler** — haydovchilar, yetkazish, naqd pul;
- **haydovchi** — o'z yo'li va o'z puli.

**Buyurtma holatlari:**

1. yangi (new);
2. tasdiqlangan (confirmed / accepted);
3. haydovchi biriktirilgan;
4. yo'lda (on_way);
5. yetkazilgan (delivered);
6. bekor qilingan (cancelled).

Holat faqat ruxsat etilgan tartibda o'zgaradi. Buni bazadagi trigger tekshiradi.

**Ish tartibi:**

- Har o'zgarish avval **staging**'da sinaladi. Staging — prod bazasining nusxasi bilan ishlaydigan alohida sinov nusxa.
- Keyin u rahbar ruxsati bilan **prod**'ga chiqadi. Prod — haqiqiy ishlayotgan tizim.
- Prod'ga chiqishdan oldin zaxira olinadi va rollback (orqaga qaytarish) yo'li tayyorlanadi.

---

## 2. Shaharcha 3D: nima va nega

**G'oya:** dasturchi bo'lmagan rahbar ham butun tizimni bir qarashda ko'rishi kerak: nima ishlayapti, qayerda muammo bor, kim nima qilyapti.

**Asosiy tamoyillar:**

- **Xarita kabi zoom.** Shahar → Bino (dastur qismi) → Qavat (qatlam) → Xona (jadval yoki fayl).
- **Binoning 4 qavati:**
  1. odamlar ko'radigan qism;
  2. mantiq (kod);
  3. ma'lumot (baza);
  4. qayerda ishlaydi (server).
- **Ranglar:**
  - yashil — ishlayapti;
  - sariq — e'tibor kerak;
  - qizil — muammo;
  - kulrang — o'lchov yo'q yoki kelajakdagi qism.
- **3D umumiy rasm beradi, aniq raqam 2D kartada chiqadi.** Binoni bossangiz karta ochiladi.
- **Mashinalar faqat haqiqiy voqeadan harakatlanadi**, ya'ni buyurtma holati o'zgarganda. Soxta animatsiya yo'q.

**Hozirgi binolar:**

| Bino | Tizimdagi qismi |
|---|---|
| Bot | Do'konchi buyurtmasi qabul qilinadigan joy |
| Panel | Ish paneli |
| Operator | Tasdiqlash va qo'ng'iroqlar |
| Zavod / Ombor | Ombor qoldig'i |
| Garaj | Haydovchilar |
| Kassa | Pul |
| Do'konlar | Mijozlar |
| Server | Serverning o'zi |
| Baza | Ombor ko'rinishida: jadval = javon |
| Zaxira | Kunlik zaxira nusxalari |

**Versiyalar tarixi:**

| Versiya | Nima qo'shildi | Holat |
|---|---|---|
| v7 | Sahifaning o'zida login, xarita kamerasi | prod |
| v8 | Namoyish rejimi, kun/tun, jonli ma'lumot (`/api/shahar`), 5 navbatchi agent, «Qabul/Rad» | prod |
| v9 | Baza, Zaxira, Server binolarida jonli karta | prod |
| v10 | Har binoda 4 chiroq; doimiy izoh (legend); disk %; zaxirani tiklash sinovi natijasi | prod |
| v11–v12 | 8 navbatchi agent (har binoda bittadan), agentlar orasidagi xabarlar, admin STOP tugmasi, markazda Bosh agent va «Hisobot» | prod (08.12) |
| Vazifa halqasi | Agent topgan muammo avtomatik xodimga vazifa bo'ladi (3-bo'limga qarang) | prod: 2 agent; staging va demo: 6 agent |
| v13 | Ko'rinishni qayta qurish (9-bo'lim) | reja, qurilmagan |

**v10 dagi har binoning 4 chirog'i:**

1. **tezlik** — javob vaqti;
2. **so'rovlar** — yuklama;
3. **xatolar**;
4. **to'lish** — disk yoki navbat.

O'lchov bo'lmasa, chiroq kulrang turadi. «Baza band» (locked) hisoblagichi hali ulanmagan.

**Ekrandagi boshqaruvlar:**

- Hisobot (Bosh agent);
- Takliflar paneli;
- Navbatchilar paneli;
- STOP (faqat admin);
- Rentgen: binolar shaffof bo'ladi, ichki qavatlar ko'rinadi;
- Buyurtma oqimi;
- Faqat muammolar;
- kun/tun;
- namoyish.

---

## 3. Navbatchi agentlar: qanday ishlaydi

**Muhim: hozir bu AI emas, qoidali dastur.** Har 5 daqiqada cron (vaqt bo'yicha avtomatik ishga tushirish) bitta Python skriptini yurgizadi. Skript bazani **faqat o'qish** rejimida tekshiradi va oldindan yozilgan qoidalar bo'yicha muammo qidiradi.

**Agent hech narsani o'zi o'zgartirmaydi.** U buyurtmaga, pulga va qoldiqqa tegmaydi. U faqat uch narsa yozadi:

1. `agent_proposals` — topilgan muammo (taklif);
2. `agent_messages` — agentlar orasidagi xabar;
3. `panel_tasks` — xodimga vazifa.

**9 agent: 1 Bosh agent va 8 ishchi.** Har ishchi o'z binosida turadi.

| Agent | Bino | Nimani tekshiradi (qoidalar) |
|---|---|---|
| **Qabulchi** | Bot | Yangi buyurtma 30 daqiqadan ko'p qabul qilinmagan; dublikat buyurtma (bir do'kon, bir xil mahsulotlar, 10 daqiqa ichida); summa qatorlar yig'indisiga mos emas; buyurtmada faol bo'lmagan mahsulot |
| **Dispetcher** | Garaj | Tasdiqlangan buyurtma 60 daqiqadan ko'p haydovchisiz; haydovchi biriktirilgan, lekin 2 soatdan ko'p yo'lga chiqmagan; 8 soatdan ko'p yo'lda; haydovchi uzoq bir joyda turibdi |
| **Kassir** | Kassa | Yetkazilgan, lekin pul olinmagan; naqd pul haydovchida 2 kundan ko'p; kechagi kassa yopilmagan; topshiriqda farq bor |
| **Operator yordamchisi** | Operator | Do'konchi 3 marta javob bermagan; murojaat 24 soatdan ko'p javobsiz |
| **Omborchi** | Zavod/Ombor | Qoldiq kam (≤10); qoldiq manfiy; qoldiq sababsiz o'zgargan; tasdiqlangan buyurtmalarga qoldiq yetmaydi |
| **Xavfsizlik qorovuli** | Server | Sutkada 30 dan ko'p xato login; 1 soatda bir loginga 5 dan ko'p urinish; tungi kirish; bir IP'dan ko'p urinish; huquqdan tashqari harakat |
| **Do'kon kuzatuvchisi** | Do'konlar | Do'kon 14–60 kun buyurtma bermagan; past baho (1–3 yulduz); tasdiqlanmagan do'konlar |
| **Arxivchi** | Baza | Kunlik zaxira yo'q yoki o'qib bo'lmaydi; yuborilmagan xabarlar navbati; baza hajmi; bazaning butunligi |
| **Bosh agent** | Markaziy minora | O'zi muammo qidirmaydi. 8 agentning natijasini yig'adi va har agentga bitta qator yozadi: rang, nechta muammo, nechtasi jiddiy, nechtasi vazifada, nechtasi kechikkan. Ostida eng muhim 3 muammo turadi |

**Agentlar orasidagi xabar** (`agent_messages`, 7 aloqa qoidasi). Misol: Omborchi «qoldiq yetmaydi» desa, Dispetcherga «bu buyurtmani yuklamang» degan xabar boradi. Shaharchada bu xabarlar binolar orasidagi quvur sifatida ko'rinadi (oxirgi 24 soati).

**STOP.** Admin bitta tugma bilan barcha agentlarni to'xtatadi. Bu sozlama sifatida saqlanadi va har bosish jurnalga yoziladi.

---

## 4. Vazifa halqasi

Muammo topilsa, rahbar har taklifga «Qabul» bosishi shart emas. Muammo o'zi mas'ul odamga yetib boradi.

**Halqa qadamlari:**

1. **Topadi.** Agent muammoni topadi va taklif yozadi.
2. **Topshiradi.** Taklif avtomatik ravishda panelning «Vazifalar» bo'limiga vazifa bo'lib tushadi. Unda mas'ul xodim va muddat bor.
   - Mas'ul shunday tanlanadi: sozlamada aniq odam ko'rsatilgan bo'lsa, o'sha odam; aks holda shu roldagi eng kam band faol xodim.
3. **Bajaradi.** Xodim ishni qiladi, «Bajarildi» bosadi va izoh yozadi.
4. **Tekshiradi.** Agent 5 daqiqa ichida o'zi qayta tekshiradi:
   - muammo yo'qolgan bo'lsa, vazifani yopadi («Agent tekshirdi: muammo hal bo'ldi»);
   - muammo hali bor bo'lsa, vazifani qayta ochadi va yangi muddat qo'yadi («muammo hali bor»).
5. **Kechikish.** Muddat o'tsa:
   - taklif «yuqori» darajaga ko'tariladi;
   - Bosh agent hisobotida qizil bo'ladi;
   - Bosh agentga xabar boradi;
   - bu bir marta jurnalga yoziladi.
6. **Jurnal.** Har qadam `panel_audit` jadvaliga yoziladi. Bu jurnalga faqat qo'shiladi, undagi yozuv o'chirilmaydi.

**Rahbar faqat istisnoda aralashadi.** «Kerak emas» tugmasi faqat sabab bilan bosiladi. Uchta sabab bor:

- noto'g'ri signal;
- ataylab qilingan;
- keyinroq (24 soatdan keyin taklif qayta ochiladi).

Taklifga vazifa biriktirilgan bo'lsa, «Kerak emas» uning ochiq vazifasini ham bekor qiladi.

**Pul, bekor qilish va haydovchini almashtirish faqat odamning qarori.** Shu sababli pul bilan bog'liq vazifalar faqat admin'ga tushadi.

**Eski muammolar.** Halqa yoqilgan vaqt saqlanib qo'yiladi. Vazifa faqat shu vaqtdan keyin topilgan yangi muammolarga beriladi, shunda eski muammolar bir martada xodimlarga to'kilib ketmaydi.

**Mas'ullar jadvali:**

| Muammo (agent) | Kimga | Muddat |
|---|---|---|
| Buyurtma haydovchisiz (Dispetcher) | diler | 1 soat |
| Juda uzoq yo'lda (Dispetcher) | diler | 1 soat |
| Haydovchi bir joyda turibdi (Dispetcher) | diler | 30 daq |
| Haydovchi bor, yo'lga chiqmagan (Dispetcher) | operator | 1 soat |
| Qoldiq kam / yetmaydi / manfiy / sababsiz o'zgarish (Omborchi) | operator | 2–4 soat |
| Qabul qilinmagan buyurtma (Qabulchi) | operator | 30 daq |
| Dublikat / faol bo'lmagan mahsulot (Qabulchi) | operator | 1 soat |
| Summa mos emas (Qabulchi) | admin | 2 soat |
| Pul olinmagan / kassa yopilmagan / farq (Kassir) | admin | 2–4 soat |
| Naqd haydovchida uzoq (Kassir) | diler | 24 soat |
| Javobsiz do'kon / murojaat (Operator yordamchisi) | operator | 1–2 soat |
| Jim do'kon / past baho (Do'kon kuzatuvchisi) | operator | 4–24 soat |
| Tasdiqlanmagan do'kon (Do'kon kuzatuvchisi) | admin | 24 soat |

**Holat:**

- Dispetcher va Omborchi prod'da ishlayapti.
- Keyingi 4 agent (Qabulchi, Kassir, Operator yordamchisi, Do'kon kuzatuvchisi) hozircha faqat staging va demo'da.
- Qorovul va Arxivchi halqaga ulanmagan: ular texnik signal beradi va faqat hisobotda ko'rinadi.

---

## 5. Demo nusxa

Serverda alohida demo nusxa bor. U prod va staging'dan butunlay ajratilgan:

- alohida tizim foydalanuvchisi nomidan ishlaydi va prod papkalarini ko'ra olmaydi;
- soxta bazasi bor: 8 namuna do'kon, 2 haydovchi, 13 buyurtma, haqiqiy ism va telefon yo'q;
- login majburiy;
- vaqtinchalik Cloudflare havolasi orqali ochiladi.

Har agent uchun 1–5 namuna muammo bor. Demo'da 21 taklif topilgan va 18 vazifa berilgan.

**Sinovda (Playwright, avtomatik brauzer) butun halqa tekshirildi:**

1. Operator vazifani ishni qilmasdan «Bajarildi» qildi. Agent uni qayta ochdi.
2. Operator buyurtmani haqiqatan tasdiqladi. Agent vazifani o'zi yopdi.

**Rollar ham tekshirildi:**

- operator, diler va haydovchi shaharchaga kira olmaydi (403);
- kirmagan odam kira olmaydi (401);
- «Kerak emas»ni sababsiz bosib bo'lmaydi.

---

## 6. Xavfsizlik va ishonchlilik (hozir bori)

- **Ruxsat har so'rovda serverda tekshiriladi.** Har API so'rovida rol va doira tekshiriladi; sukut bo'yicha javob «yo'q».
- **CSRF himoyasi.** Har POST so'rovida maxsus sarlavha bo'lishi kerak.
- **Agent yozish huquqi cheklangan.** Agent bazaga faqat o'qish rejimida ulanadi va faqat o'zining 3 jadvaliga yozadi.
- **Prod bazasi kod darajasida himoyalangan.** Prod bazasiga faqat maxsus bayroq (`--prod`) bilan ishlaydi, shuning uchun uni tasodifan yurgizib yuborib bo'lmaydi.
- **Zaxira:**
  - har kuni `.backup` bilan olinadi va 14 kun saqlanadi;
  - shifrlangan nusxasi Telegram'ga va ofis kompyuteriga tushadi;
  - zaxirani tiklash sinovi oyiga 1 marta o'tkaziladi.
- **Nazorat.** Har 5 daqiqada skript servislarni, /health javobini va diskni tekshiradi. Muammo bo'lsa, Telegram'ga xabar keladi.
- **Maqsadli ko'rsatkichlar:**
  - RPO ≤ 24 soat (eng ko'pi bilan qancha ma'lumot yo'qolishi mumkin);
  - RTO ≤ 1 soat (tizim qancha vaqtda tiklanadi).

---

## 7. Ma'lum kamchiliklar (ochiq aytamiz)

1. **Agentlar AI emas.** Qoidalar qattiq yozilgan, chegaralar qo'lda tanlangan (30 daqiqa, 10 dona). Ular pilotdagi haqiqiy hayotga mos kelmasligi mumkin.
2. **Takliflar ko'p va o'xshash.** Masalan, «8 ta buyurtma kechikmoqda» uchun 8 ta alohida karta chiqadi. Rahbar adashadi.
3. **Shaharcha ekrani chalkash.** Tugmalar ko'p, ma'lumot ko'p, kamera bilan erkin yurib bo'lmaydi.
4. **Xodimlar vazifani qachon olganini bilmaydi.** Telegram xabari o'chiq, vazifa faqat panelda ko'rinadi.
5. **«Ishda» holati yo'q.** Xodim «boshladim» deb belgilay olmaydi.
6. **Rol yetishmaydi.** Panelda «omborchi» va «dispetcher» roli yo'q, shu sababli bu vazifalar operator va dilerga tushadi.
7. **«Baza band» o'lchovi ulanmagan.** Shu sababli bitta chiroq kulrang turadi.
8. **Infratuzilma zaif:**
   - bitta server;
   - bitta SQLite baza;
   - tashqi monitoring yo'q.
9. **Qaror sifati o'lchanmaydi.** Agent taklifi qanchalik to'g'ri chiqqanini hech kim o'lchamaydi: noto'g'ri signal foizi yo'q.
10. **Natija va foyda ko'rinmaydi.** Agentlar tufayli nechta buyurtma qutqarilgani yoki pul tejalgani ko'rsatilmaydi.

---

## 8. Agentlar uchun maqsad

Bizning yo'nalishimiz quyidagicha:

- **Avval agent kuzatadi va taklif qiladi.** Muhim ishni odam «Ha» bilan tasdiqlaydi, har harakat jurnalga yoziladi.
- **Pilotdan keyin AI tahlilchi qo'shiladi.** U qoidalar topgan muammolarni tushuntiradi, sabab izlaydi va bir xil muammolarni birlashtiradi.
- **Keyin xavfsiz harakatlar avtomatlashadi.** Masalan, do'konchiga eslatma yuborish yoki hisobot tayyorlash. Pul va bekor qilish har doim odamda qoladi.
- **Bosh agent rahbarning yordamchisi bo'ladi.** U kunlik qisqa hisobot beradi, «bugun nimaga e'tibor berish kerak» deydi va savolga javob beradi.

---

## 9. v13 ko'rinish rejasi (qurilmagan)

**Shahar 5 mahallaga bo'linadi:**

| Mahalla | Binolar |
|---|---|
| Markaz | Bosh agent minorasi, Panel |
| Savdo | Bot, Operator, Do'konlar |
| Sanoat | Zavod, Ombor, Garaj |
| Moliya | Kassa |
| Texnik | Server, Baza, Zaxira, Qorovul devori |

**3 kamera rejimi:**

1. **Xarita** — tepadan qarash.
2. **Piyoda** — W A S D yoki telefonda joystik; devordan o'tib bo'lmaydi.
3. **Uchish** — joy nomini bossangiz, kamera o'sha joyga uchib boradi.

**Har belgining bitta ma'nosi bor:**

- odamcha — agent;
- mashina — faqat haqiqiy yetkazish;
- kuryer konvert bilan — agentlar orasidagi xabar.

**Chalkashlikni kamaytirish:**

- tepada faqat 3 tugma qoladi: Hisobot, Yurish/Xarita, Texnik;
- qolgan tugmalar «Yana» menyusiga o'tadi;
- bir xil takliflar bitta qatorga birlashadi;
- har binoda bitta chiroq qoladi (4 o'lchovning eng yomoni), 4 chiroq faqat bino kartasida.

**Agentlarning joyi:**

- har agent o'z binosi oldidagi «navbatchi budka»da turadi;
- Bosh agent markazdagi minorada turadi, tepasida katta ekranda hisobot.

---

## 10. Maslahatchiga savollar

### A. Ichki tizim va boshqaruv
1. Rahbar butun tizimni **eng kam bosish bilan** boshqarishi uchun ekranlar va oqimni qanday tuzish kerak? Shaharcha 3D asosiy boshqaruv joyi bo'lsinmi, yoki 3D faqat umumiy rasm bo'lib, boshqaruv oddiy 2D panelda qolsinmi?
2. «Taklif», «vazifa», «xabar», «jurnal» degan to'rt tushunchani foydalanuvchi uchun qanday sodda modelga keltirish mumkin?
3. Xodim vazifani qayerda va qanday olishi kerak: panel, Telegram, push xabar? Qanday qilsak, vazifa o'z vaqtida bajariladi?
4. Bir xil muammolarni birlashtirish (deduplication) va muhimlik darajasini (prioritet) qanday qoida bilan qilish kerak?
5. Mas'ul tanlash qoidasi qanday bo'lsin: rol bo'yicha, navbat bo'yicha, tuman bo'yicha yoki yuklama bo'yicha? Ishdan tashqari vaqt va dam olish kunlarini qanday hisobga olamiz?
6. Muddat o'tganda eskalatsiya zinapoyasi (xodim → menejer → rahbar) qanday bo'lsin?

### B. AI agentlarni chuqurlashtirish
7. Qoidali agentdan AI agentga **xavfsiz** qanday o'tamiz? Qaysi qismni LLM qilsin (tushuntirish, sabab izlash, birlashtirish), qaysi qism qat'iy qoida bo'lib qolsin?
8. Agent nima qila oladi va nima qila olmaydi: avtonomiya darajalarini qanday belgilaymiz? Misol: 0 — faqat ko'radi, 1 — taklif qiladi, 2 — xavfsiz harakat qiladi, 3 — odam tasdig'i bilan harakat qiladi.
9. Agent qarorlarining sifatini qanday o'lchaymiz: to'g'ri va noto'g'ri signal foizi, hal bo'lish vaqti, foyda? «Kerak emas» sabablaridan agent qanday o'rganadi?
10. Agentlar orasidagi aloqani qanday tashkil qilish kerak: markaziy Bosh agent orqali yoki to'g'ridan-to'g'ri? Bitta muammoni ikki agent topsa nima bo'ladi?
11. Bosh agent rahbar uchun kunlik va haftalik hisobotda nimalarni ko'rsatsin? Qanday qilib u «bugun 3 ta eng muhim ish»ni to'g'ri tanlaydi?
12. Bizning holatda qaysi yangi agentlar foyda beradi? Masalan: talab prognozi, marshrut tuzish, qarz nazorati, do'konni qayta faollashtirish.
13. Agentlar xavfsizligi qanday bo'lsin: prompt injection (masalan, do'konchi izohida yashirilgan buyruq), huquqni cheklash, hamma harakat jurnalda bo'lishi, STOP tugmasi?

### C. Shaharcha 3D ko'rinishi
14. Tizim kuzatuvini 3D shahar sifatida ko'rsatishning eng yaxshi namunalari va tamoyillari qaysilar? Qachon 3D foydali, qachon xalaqit beradi?
15. Chalkashlikni kamaytirish uchun ekranda nima qolishi, nima yashirilishi kerak?
16. Kamerada erkin yurish (piyoda va uchish) rahbar uchun foydalimi yoki faqat chiroylimi? Telefonda qanday boshqarish qulay?
17. Agent va vazifalarni 3D'da qanday vizual metafora bilan ko'rsatish tushunarli bo'ladi?
18. Kuchsiz kompyuter va telefonda (integrated grafika) 3D ni tez ishlatish uchun nima qilish kerak?

### D. Texnik asos
19. Bitta SQLite bilan pilot (10–20 do'kon) va keyin 12 viloyatgacha qancha yetadi? PostgreSQL'ga qachon va qanday o'tish kerak?
20. Agentni har 5 daqiqada cron bilan yurgizish to'g'rimi yoki voqeaga asoslangan (event-driven) usul yaxshiroqmi?
21. Tashqi monitoring va ogohlantirish uchun eng sodda, arzon yechim qaysi?
22. Bitta serverda prod, staging va demo'ni bir-biridan ajratib saqlashning eng yaxshi amaliyotlari qanday?

### E. Biznes va reja
23. Pilotdagi birinchi 2 haftada agentlar natijasini qaysi 3–5 raqam bilan o'lchash kerak?
24. Rahbarga namoyishda (10.12) agentlar foydasini qanday ko'rsatish ishonarli bo'ladi?
25. Bizning tizimda biz ko'rmayotgan eng katta xavf yoki kamchilik nima?

---

**Iltimos, javob oxirida quyidagini ham bering:** bizga 2 haftalik aniq reja tuzing. Har qadamda nima qilinadi, natija qanday tekshiriladi va qaysi qadam eng katta foyda beradi.
