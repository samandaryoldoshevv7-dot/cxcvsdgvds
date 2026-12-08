# Lal Anaar ish paneli: tuzilma va tugmalar (08.12.2026 holati)

## Bu nima
Lal Anaar o'z mahsulotini do'konlarga ulgurji yetkazib beruvchi korxona (Surxondaryo, O'zbekiston). Do'konchi buyurtmani mobil ilova yoki Telegram bot orqali beradi. Xodimlar esa shu hujjatda tasvirlangan **ish paneli** (veb-ilova, kompyuter va telefonda ishlaydi) orqali buyurtmani tasdiqlaydi, haydovchiga beradi, yetkazadi va pulni qabul qiladi.

Hujjat panelning hozirgi haqiqiy holatini yozadi: har sahifa nega kerak, kim ko'radi, undagi har tugma bosilganda nima bo'ladi va keyin qaysi sahifaga olib boradi. Har sahifa oxirida 3 ta tuzilma g'oyasi bor (1-chisi hozirgi holat).

## Rollar
- **Admin**: hammasini ko'radi va o'zgartiradi.
- **Rahbar**: natija va nazoratni ko'radi, kundalik amallarni bajarmaydi.
- **Operator**: do'konlarga qo'ng'iroq qiladi, yangi buyurtmani tasdiqlaydi, do'konchi bilan yozishadi.
- **Diler**: ombor, haydovchi tayinlash, haydovchidan naqd pulni qabul qilish.
- **Haydovchi**: o'ziga berilgan buyurtmani yetkazadi, asosan telefonda ishlaydi.

## Buyurtma yo'li (asosiy oqim)
Holatlar: Yangi → Dilerda → Haydovchida → Yo'lda → Yakunlangan (yoki Bekor).

1. **Do'konchi buyurtma beradi**. Ilova yoki bot orqali. Panelda holat «Yangi». Sahifa: Buyurtmalar.
2. **Operator qo'ng'iroq qilib tasdiqlaydi**. Kunlik qo'ng'iroqlar, «Buyurtmalarni tasdiqlash». Holat «Dilerda». Sahifa: Kunlik qo'ng'iroqlar.
3. **Diler haydovchi tayinlaydi**. Ombordan yuklanadi. Holat «Haydovchida». Sahifa: Buyurtma kartochkasi.
4. **Haydovchi «Yo'lga chiqdim» bosadi**. Holat «Yo'lda», xaritada ko'rinadi. Sahifa: Jonli xarita.
5. **Haydovchi «Yetkazildi» bosadi**. Holat «Yakunlangan», naqd pul haydovchi hisobida. Sahifa: Buyurtma kartochkasi.
6. **Diler pulni «Qabul qilish» bilan oladi**. Kassa sahifasi. Sahifa: Kassa.
7. **Kun oxirida «Kunni yopish»**. Kun yakuni yoziladi. Sahifa: Kassa.
8. **Rahbar natijani ko'radi**. Hisobot, Jamoa faoliyati, Laris AI kunlik hisoboti. Sahifa: Hisobot.

## Menyu tuzilishi
- **Umumiy**: Asosiy oqim (buyurtma yo'li), Kirish sahifasi, Umumiy qobiq (har sahifada turadi)
- **Asosiy**: Bugun, Jonli xarita, Buyurtmalar, Buyurtma kartochkasi, Kunlik qo'ng'iroqlar, OsonChat, Vazifalar
- **Ombor va pul**: Ombor, Kassa, Hisobot
- **Ma'lumotnomalar**: Do'konlar, Do'kon kartochkasi, Mahsulotlar, Mahsulot kartochkasi, Xodimlar
- **Boshqaruv**: Jamoa faoliyati, Kim nima qildi, Profil, Shaharcha 3D (alohida sahifa)

Telefonda pastki menyu 5 tugma: Bugun, Buyurtmalar, Kunlik qo'ng'iroqlar, OsonChat, Yana.

---

## Kirish sahifasi

**Nega kerak:** Xodim login va parol bilan kiradi. Roliga qarab har xil menyu ochiladi.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Profil

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Kirish | Login va parol tekshiriladi, to'g'ri bo'lsa «Bugun» sahifasi ochiladi | Bugun | sahifani ko'radigan hamma |
| Xato parol | Qizil xabar chiqadi, sahifa o'zgarmaydi | shu sahifada qoladi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: hamma rol bitta kirish sahifasidan kiradi, «Bugun» ochiladi.
2. Kirgandan keyin rolga mos sahifa: operator «Kunlik qo'ng'iroqlar»ga, haydovchi «Mening yo'lim»ga tushadi.
3. Haydovchi uchun parol o'rniga 4 xonali PIN (telefonda tez kirish).

## Umumiy qobiq (har sahifada turadi)

**Nega kerak:** Tepa qator va menyu. Qayerda bo'lsangiz ham shu tugmalar bir joyda turadi.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Yon menyu (kompyuter) | Bo'lim nomi bosilsa o'sha sahifa ochiladi. Bo'limlar 4 guruhda: Asosiy, Ombor va pul, Ma'lumotnomalar, Boshqaruv | shu sahifada qoladi | sahifani ko'radigan hamma |
| Pastki menyu (telefon) | 5 tugma: Bugun, Buyurtmalar, Kunlik qo'ng'iroqlar, OsonChat, Yana (qolgan bo'limlar ro'yxati) | shu sahifada qoladi | sahifani ko'radigan hamma |
| Qidirish (Ctrl K) | Buyurtma raqami, do'kon yoki mahsulot nomi yoziladi, topilgani bosilsa o'sha kartochka ochiladi | Buyurtma kartochkasi | sahifani ko'radigan hamma |
| Smena tugmasi | Smenani boshlaydi yoki tugatadi. Kim ishda ekani «Jamoa faoliyati»da ko'rinadi | Jamoa faoliyati | sahifani ko'radigan hamma |
| Qo'ng'iroqcha | Yangi bildirishnomalar ro'yxati ochiladi (yangi buyurtma, vazifa, xabar) | shu sahifada qoladi | sahifani ko'radigan hamma |
| Avatar (ism) | Profil sahifasi ochiladi | Profil | sahifani ko'radigan hamma |
| Orqaga | Kartochka ichida tepada «Buyurtmalar / № 29» ko'rinishida yo'l turadi, birinchi so'z bosilsa ro'yxatga qaytadi | shu sahifada qoladi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: 4 guruhli yon menyu, telefonda 5 tugma.
2. Rol bo'yicha qisqa menyu: har rolga faqat 4 yoki 5 bo'lim, qolgani «Yana» ichida.
3. Ish tartibi bo'yicha menyu: 1 Qabul, 2 Tasdiq, 3 Yetkazish, 4 Pul, 5 Nazorat. Bo'lim nomlari emas, qadam nomlari.

## Bugun

**Nega kerak:** Kun boshida ochiladigan sahifa: hozir nima kutyapti va birinchi nima qilish kerak.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Kirish sahifasi, Shaharcha 3D (alohida sahifa)

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Laris AI kartasi | Olmos yoki «Nima qila olaman» bosilsa imkoniyatlar va «Sizning vazifalaringiz» ochiladi | shu sahifada qoladi | admin, rahbar, operator, diler |
| So'rash | Savol Laris AI ga ketadi, javob bazadagi raqamlar bilan qaytadi, pastida tegishli sahifaga havola chiqadi | shu sahifada qoladi | admin, rahbar, operator, diler |
| Tayyor savollar (Kunlik hisobot, Takliflar, Mijozlar hisoboti) | Bitta bosishda tayyor hisobot chiqadi | shu sahifada qoladi | admin, rahbar |
| Ha, vazifa berilsin / Yo'q | Laris taklif qilgan vazifa xodimga yoziladi yoki rad etiladi | Vazifalar | admin |
| Buyurtmani ko'rish va tasdiqlash | Navbatdagi yangi buyurtma kartochkasi ochiladi | Buyurtma kartochkasi | admin, operator |
| Haydovchi tayinlash | Haydovchi tanlash oynasi ochiladi, tanlangach buyurtma «Haydovchida» ga o'tadi | shu sahifada qoladi | admin, diler |
| Qo'ng'iroq | Kunlik qo'ng'iroqlar sahifasi ochiladi | Kunlik qo'ng'iroqlar | admin, operator |
| Hammasini ko'rish / Buyurtmalar | Buyurtmalar ro'yxati ochiladi | Buyurtmalar | sahifani ko'radigan hamma |
| Ombor | Ombor sahifasi ochiladi | Ombor | admin, rahbar, diler |
| Hisobot | Hisobot sahifasi ochiladi | Hisobot | admin, rahbar |
| Maqsadni o'zgartirish | Kunlik savdo maqsadi raqami o'zgartiriladi | shu sahifada qoladi | admin, rahbar |
| Vazifa: Bajarildi | Mening vazifam yopiladi, ro'yxatdan chiqadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Kartochka | Do'kon kartochkasi ochiladi | Do'kon kartochkasi | sahifani ko'radigan hamma |
| Yandex Yo'l | Telefonda Yandex navigator do'kon manzili bilan ochiladi (tashqi dastur) | shu sahifada qoladi | haydovchi, diler |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: hamma rolga bitta sahifa, bloklar rolga qarab yashiriladi.
2. Har rolga alohida «Bugun»: operatorda faqat tasdiq navbati va qo'ng'iroq rejasi, dilerda yuklash, haydovchida yo'l, rahbarda raqamlar.
3. «Bugun» faqat 3 ta katta tugma: «Hozir nima qilaman», «Kutayotganlar», «Kun natijasi». Qolgani ichkarida.

## Jonli xarita

**Nega kerak:** Haydovchilar hozir qayerda va qaysi buyurtma yo'lda ekanini ko'rish.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler

**Bu sahifaga qayerdan kelinadi:** Buyurtma kartochkasi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Haydovchi qatori | Xarita o'sha haydovchiga yaqinlashadi, uning buyurtmalari ko'rinadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Ro'yxatni yig'ish | Haydovchilar ro'yxati yopiladi, xarita kattalashadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Buyurtma nuqtasi | Buyurtma kartochkasi ochiladi | Buyurtma kartochkasi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: alohida sahifa.
2. Xarita «Bugun» ichida kichik blok, bosilsa to'liq ekran.
3. Xarita faqat diler va rahbarga, operator menyusidan olib tashlanadi.

## Buyurtmalar

**Nega kerak:** Hamma buyurtmalar ro'yxati, holat bo'yicha varaqlarga bo'lingan.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Bugun, Buyurtma kartochkasi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Holat varaqlari | Hammasi, Yangi, Dilerda, Haydovchida, Yo'lda, Yakunlangan. Haydovchida faqat «Mening yo'lim» va «Yakunlangan» | shu sahifada qoladi | sahifani ko'radigan hamma |
| Qator (buyurtma) | Buyurtma kartochkasi ochiladi | Buyurtma kartochkasi | sahifani ko'radigan hamma |
| Qidiruv va filtrlar | Ro'yxat torayadi. «Filtrlarni tozalash» hammasini qaytaradi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Belgilab «Tasdiqlash» | Bir nechta yangi buyurtma birdan tasdiqlanadi, «Dilerda» ga o'tadi | shu sahifada qoladi | admin, operator |
| Belgilab «Haydovchi tayinlash» | Bir nechta buyurtma bitta haydovchiga beriladi | shu sahifada qoladi | admin, diler |
| Excel / CSV | Ko'rinib turgan ro'yxat fayl bo'lib yuklanadi | shu sahifada qoladi | admin, rahbar |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: bitta ro'yxat, tepada holat varaqlari.
2. Ustunli doska: har holat alohida ustun, buyurtma chapdan o'ngga suriladi.
3. Rolga mos bitta ro'yxat: operator faqat «Yangi»ni, diler faqat «Dilerda»ni ko'radi, qolgani «Hammasi» tugmasi ortida.

## Buyurtma kartochkasi

**Nega kerak:** Bitta buyurtma: tarkibi, do'kon, holati va shu holatda bosiladigan bitta asosiy tugma.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Umumiy qobiq (har sahifada turadi), Bugun, Jonli xarita, Buyurtmalar, Kunlik qo'ng'iroqlar, Do'kon kartochkasi, Kim nima qildi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Tasdiqlash | Yangi buyurtma «Dilerda» holatiga o'tadi, ro'yxatga qaytadi | Buyurtmalar | admin, operator |
| Haydovchi tayinlash | Haydovchi tanlanadi, holat «Haydovchida» | shu sahifada qoladi | admin, diler |
| Yo'lga chiqdim | Holat «Yo'lda», xaritada ko'rinadi | shu sahifada qoladi | haydovchi |
| Yetkazildi (summa) | Holat «Yakunlangan», naqd pul haydovchi hisobiga yoziladi | Kassa | haydovchi |
| Qaytib keldi | Yetkazilmagan buyurtma dilerga qaytadi | shu sahifada qoladi | haydovchi, diler |
| Yana: Tarkibni tahrirlash | Mahsulot va soni o'zgartiriladi, «Saqlash» bilan yoziladi | shu sahifada qoladi | admin, operator |
| Yana: Chop etish (Nakladnoy) | Nakladnoy chop etish oynasi ochiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Yana: Singan / qaytarish | Qaytgan yoki singan mahsulot yoziladi, summa kamayadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Yana: Buyurtmani bekor qilish | Sabab so'raladi, holat «Bekor», ombor rezervi qaytadi | shu sahifada qoladi | admin, operator |
| Qo'ng'iroq qilindi deb belgilash | Jarayon zanjiriga qo'ng'iroq yozuvi qo'shiladi | shu sahifada qoladi | operator |
| Do'konga yozish | OsonChat o'sha do'kon suhbati bilan ochiladi | OsonChat | sahifani ko'radigan hamma |
| Kartochka | Do'kon kartochkasi ochiladi | Do'kon kartochkasi | sahifani ko'radigan hamma |
| Omborga o'tish | Ombor sahifasi ochiladi | Ombor | admin, diler |
| Xaritada / Yandex Yo'l | Manzil xaritada yoki Yandex navigatorda ochiladi | Jonli xarita | sahifani ko'radigan hamma |
| Izoh qo'shish | Buyurtmaga ichki izoh yoziladi, zanjirda ko'rinadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Orqaga (Buyurtmalar) | Ro'yxatga qaytadi | Buyurtmalar | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: bitta asosiy tugma holatga qarab o'zgaradi, qolganlari «Yana» menyusida.
2. Qadam chizig'i tepada: 5 qadam ko'rinadi, hozirgi qadam ostida faqat shu qadam tugmasi.
3. Telefon uchun alohida: haydovchida faqat manzil, summa va bitta katta tugma, boshqa hech narsa.

## Kunlik qo'ng'iroqlar

**Nega kerak:** Operator bugun kimga qo'ng'iroq qilishi kerak. Ikki bo'lim.

**Kim ko'radi:** Admin, Operator, Rahbar

**Bu sahifaga qayerdan kelinadi:** Bugun, Vazifalar, Do'konlar

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Bo'lim: Ilovaga taklif | Do'konlar navbati ochiladi (ilovani va buyurtmani taklif qilish) | shu sahifada qoladi | sahifani ko'radigan hamma |
| Bo'lim: Buyurtmalarni tasdiqlash | Yangi buyurtma bergan do'konlar ro'yxati ochiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Qo'ng'iroq (raqam) | Telefon terish ochiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Ko'tarmadi / Keyinroq / Kerak emas | Natija yoziladi, navbat keyingi do'konga o'tadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Buyurtma oldi | Natija yoziladi va telefon buyurtma yozish ochiladi | Do'kon kartochkasi | sahifani ko'radigan hamma |
| Oldingisi / Keyingisi | Navbatda bitta orqaga yoki oldinga | shu sahifada qoladi | sahifani ko'radigan hamma |
| Navbat / Bugun qilingan | Ikki varaq: kutayotganlar va bugun qo'ng'iroq qilinganlar | shu sahifada qoladi | sahifani ko'radigan hamma |
| Ochish va tasdiqlash | Buyurtma kartochkasi ochiladi, u yerda «Tasdiqlash» bosiladi | Buyurtma kartochkasi | sahifani ko'radigan hamma |
| Do'kon | Do'kon kartochkasi ochiladi | Do'kon kartochkasi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: 2 bo'lim, tasdiqlash buyurtma kartochkasida bosiladi.
2. Tasdiqlash shu sahifaning o'zida: qatorda «Tasdiqladim» va «Rad etdi» tugmalari, kartochkaga o'tish shart emas.
3. Uchinchi bo'lim: «Jim qolgan mijozlar» (10 kundan beri buyurtma bermagan do'konlar).

## OsonChat

**Nega kerak:** Do'konchi va xodimlar bilan yozishma. Do'konga yozilgan xabar uning Telegramiga boradi.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Buyurtma kartochkasi, Do'kon kartochkasi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Suhbat qatori | O'sha suhbat ochiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Yuborish | Xabar do'konchining Telegramiga haqiqatan ketadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| + Buyurtma | Shu do'kon uchun yangi buyurtma yozish ochiladi | Do'kon kartochkasi | sahifani ko'radigan hamma |
| Kartochka | Do'kon kartochkasi ochiladi | Do'kon kartochkasi | sahifani ko'radigan hamma |
| Guruh / A'zolar / Tahrirlash | Xodimlar guruhi yaratiladi, a'zolari va nomi o'zgartiriladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Guruhdan chiqish | Xodim guruhdan chiqadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Orqaga (telefonda) | Suhbatlar ro'yxatiga qaytadi | shu sahifada qoladi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: do'konlar va xodimlar suhbati bitta ro'yxatda.
2. Ikki varaq: «Do'konlar» va «Jamoa». Aralashmaydi.
3. Tayyor javoblar: «Buyurtmangiz yo'lda», «Ertaga yetkazamiz» kabi bir bosishda yuboriladigan matnlar va ommaviy xabar.

## Vazifalar

**Nega kerak:** Kimga nima topshirilgan va bajarildimi.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Bugun

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Yangi vazifa | Kimga, nima, qachongacha yoziladi, xodimga bildirishnoma boradi | shu sahifada qoladi | admin, rahbar |
| Bajarildi | Vazifa yopiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Bekor | Vazifa bekor qilinadi | shu sahifada qoladi | admin, rahbar |
| Qayta ochish | Yopilgan vazifa yana ochiladi | shu sahifada qoladi | admin, rahbar |
| Qo'ng'iroq ro'yxati va matnini ochish | Qo'ng'iroq vazifasi bo'lsa Kunlik qo'ng'iroqlar ochiladi | Kunlik qo'ng'iroqlar | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: bitta ro'yxat, yangisi tepada.
2. Uch ustun: Yangi, Jarayonda, Bajarildi.
3. Vazifalar alohida sahifa emas, «Bugun» ichida va Laris AI oynasida turadi.

## Ombor

**Nega kerak:** Hozir omborda nima va qancha bor.

**Kim ko'radi:** Admin, Diler, Rahbar, Operator

**Bu sahifaga qayerdan kelinadi:** Bugun, Buyurtma kartochkasi, Mahsulotlar, Mahsulot kartochkasi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| + Kirim | Yangi kelgan mahsulot soni qo'shiladi, qoldiq oshadi | shu sahifada qoladi | admin, diler |
| Mahsulot qatori | Mahsulot kartochkasi ochiladi | Mahsulot kartochkasi | sahifani ko'radigan hamma |
| Tannarx kiritilmagan ogohlantirishi | Mahsulotlar ro'yxati ochiladi | Mahsulotlar | admin |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: qoldiq jadvali va «+ Kirim».
2. Uch varaq: Qoldiq, Kirim tarixi, Sanoq (oyiga bir marta haqiqiy son bilan solishtirish).
3. Kam qolganlar tepada qizil bilan, yonida «Buyurtma berish kerak» ro'yxati.

## Kassa

**Nega kerak:** Naqd pul qayerda: haydovchida, kassada, topshirilgan.

**Kim ko'radi:** Admin, Diler, Rahbar, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Buyurtma kartochkasi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Qabul qilish | Haydovchidan pul qabul qilinadi, uning qarzi nolga tushadi | shu sahifada qoladi | admin, diler |
| Kunni yopish | Kun yakuni yoziladi, keyin o'zgartirib bo'lmaydi | shu sahifada qoladi | admin, diler |
| Bugun harakati yo'q haydovchilar | Yashirin ro'yxat ochiladi yoki yopiladi | shu sahifada qoladi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: haydovchilar ro'yxati va «Kunni yopish».
2. To'rt qadam ko'rinib turadi: Haydovchida, Kassada, Bankda, Yopildi. Har qadamda summa.
3. Haydovchining o'zi «Pulni topshirdim» bosadi, diler faqat «Qabul qildim» bilan tasdiqlaydi (ikki tomonlama).

## Hisobot

**Nega kerak:** Savdo, buyurtma va jamoa natijasi raqamlarda.

**Kim ko'radi:** Admin, Rahbar

**Bu sahifaga qayerdan kelinadi:** Bugun

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Davr tanlash / Kalendar | Raqamlar tanlangan kunlar uchun qayta hisoblanadi | shu sahifada qoladi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: bitta sahifa, davr tanlanadi.
2. Uch varaq: Bugun, Hafta, Oy.
3. Rahbar uchun bir sahifali kunlik hisobot, har kuni kechqurun Telegramga ham keladi.

## Do'konlar

**Nega kerak:** Mijoz do'konlar ro'yxati.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler

**Bu sahifaga qayerdan kelinadi:** Do'kon kartochkasi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Do'kon qatori / Do'kon tarixini ochish | Do'kon kartochkasi ochiladi | Do'kon kartochkasi | sahifani ko'radigan hamma |
| Qidiruv va filtr (Ko'rsatish) | Ro'yxat torayadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Operatorga berish | Tanlangan do'konlar operatorning qo'ng'iroq navbatiga qo'shiladi | Kunlik qo'ng'iroqlar | admin, rahbar |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: bitta ro'yxat.
2. Uch guruh: Faol (30 kunda buyurtma bergan), Jim (10 kundan beri yo'q), Yangi (hali bermagan).
3. Tuman bo'yicha: avval tuman tanlanadi, keyin do'konlar.

## Do'kon kartochkasi

**Nega kerak:** Bitta do'kon: egasi, telefoni, manzili, buyurtmalar tarixi.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler

**Bu sahifaga qayerdan kelinadi:** Bugun, Buyurtma kartochkasi, Kunlik qo'ng'iroqlar, OsonChat, Do'konlar

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Saqlash | Do'kon ma'lumoti o'zgarishi yoziladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Telefon buyurtma yozish | Shu do'kon nomidan yangi buyurtma yaratiladi, keyin kartochkasi ochiladi | Buyurtma kartochkasi | admin, operator |
| OsonChat da yozish | Shu do'kon suhbati ochiladi | OsonChat | sahifani ko'radigan hamma |
| Yandex | Manzil Yandex xaritada ochiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Tarixdagi buyurtma | Buyurtma kartochkasi ochiladi | Buyurtma kartochkasi | sahifani ko'radigan hamma |
| Orqaga (Do'konlar) | Ro'yxatga qaytadi | Do'konlar | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: ma'lumot va tarix bitta sahifada.
2. Tepada 3 raqam: oxirgi buyurtma sanasi, oylik summa, qarz. Pastida tarix.
3. «Yana shu buyurtma» tugmasi: oxirgi buyurtma tarkibi bir bosishda takrorlanadi.

## Mahsulotlar

**Nega kerak:** Sotiladigan mahsulotlar va narxlari.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler

**Bu sahifaga qayerdan kelinadi:** Ombor, Mahsulot kartochkasi

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Mahsulot qatori | Mahsulot kartochkasi ochiladi | Mahsulot kartochkasi | sahifani ko'radigan hamma |
| Omborda ko'rish | Ombor sahifasi ochiladi | Ombor | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: alohida sahifa.
2. Mahsulotlar va Ombor bitta sahifa: narx va qoldiq yonma-yon.
3. Narx o'zgarishi faqat admin, har o'zgarish «Kim nima qildi»ga yoziladi va sababi so'raladi.

## Mahsulot kartochkasi

**Nega kerak:** Bitta mahsulot: nomi, narxi, tannarxi, rasmi.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler

**Bu sahifaga qayerdan kelinadi:** Ombor, Mahsulotlar

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Saqlash | Nom, narx, tannarx o'zgarishi yoziladi | shu sahifada qoladi | admin |
| Rasm yuklash / Olib tashlash | Mahsulot rasmi almashtiriladi | shu sahifada qoladi | admin |
| Omborda ko'rish | Ombor sahifasi ochiladi | Ombor | sahifani ko'radigan hamma |
| Orqaga (Mahsulotlar) | Ro'yxatga qaytadi | Mahsulotlar | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek.
2. Kartochka yon oynada ochiladi, ro'yxat joyida qoladi.
3. Narx tarixi qo'shiladi: qachon, kim, qanchadan qanchaga.

## Xodimlar

**Nega kerak:** Xodim akkauntlari va rollari.

**Kim ko'radi:** Admin

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Yangi xodim | Ism, login, rol kiritiladi, akkaunt yaratiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Tahrirlash | Ism, telefon, rol o'zgartiriladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Parolni tiklash | Yangi vaqtinchalik parol beriladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Bloklash / Yoqish | Xodim kira olmaydi yoki yana kira oladi | shu sahifada qoladi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: faqat admin ko'radi.
2. Rahbar ham ko'radi, lekin o'zgartira olmaydi.
3. Har rol yonida «Nimalarni ko'radi» ro'yxati turadi (ruxsatlar jadvali).

## Jamoa faoliyati

**Nega kerak:** Kim smenada, bugun kim nechta ish qildi.

**Kim ko'radi:** Admin, Rahbar

**Bu sahifaga qayerdan kelinadi:** Umumiy qobiq (har sahifada turadi)

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Xodim qatori | Shu xodimning bugungi ishlari ochiladi | Kim nima qildi | sahifani ko'radigan hamma |
| Harakati yo'q xodimlar | Yashirin ro'yxat ochiladi | shu sahifada qoladi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: alohida sahifa.
2. Jamoa faoliyati va «Kim nima qildi» bitta sahifa, ikki varaq.
3. Har xodimga kunlik reja va bajarilgan foizi.

## Kim nima qildi

**Nega kerak:** Har o'zgarish jurnali: kim, qachon, nimani o'zgartirdi.

**Kim ko'radi:** Admin, Rahbar

**Bu sahifaga qayerdan kelinadi:** Jamoa faoliyati

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Filtrlar (xodim, kun, amal) | Jurnal torayadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Yozuv | Tegishli buyurtma ochiladi | Buyurtma kartochkasi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: to'liq jurnal.
2. Faqat muhimlari tepada: narx, pul, bekor qilish, parol. Qolgani «Hammasi» ortida.
3. Shubhali harakat belgisi: masalan bir kunda 3 dan ko'p bekor qilish.

## Profil

**Nega kerak:** Xodimning o'z sozlamalari.

**Kim ko'radi:** Admin, Rahbar, Operator, Diler, Haydovchi

**Bu sahifaga qayerdan kelinadi:** Umumiy qobiq (har sahifada turadi)

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Parolni yangilash | Eski va yangi parol kiritiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Loginni saqlash | Login o'zgaradi | shu sahifada qoladi | sahifani ko'radigan hamma |
| O'z rasmimni yuklash / Olib tashlash | Avatar o'zgaradi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Ilova qilib o'rnatish | Panel telefon yoki kompyuterga ilova sifatida o'rnatiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Eshitish | Bildirishnoma ovozi sinab ko'riladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Qisqa qo'llanma va klaviatura tugmalari | Yordam oynasi ochiladi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Shifrlangan zaxirani yuklab olish | Baza zaxirasi shifrlangan fayl bo'lib yuklanadi | shu sahifada qoladi | admin |
| Eski panelga (V1) o'tish | Eski panel ochiladi | shu sahifada qoladi | admin |
| Tizimdan chiqish | Kirish sahifasiga qaytadi | Kirish sahifasi | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek.
2. Zaxira va eski panel bu yerdan olinadi, alohida «Tizim» sahifasiga ko'chadi (faqat admin).
3. Profil faqat avatar menyusida kichik oyna, alohida sahifa emas.

## Shaharcha 3D (alohida sahifa)

**Nega kerak:** Tizim holati va navbatchi agentlar takliflari. Boshqa chat ishi, bu yerda faqat bog'lanish uchun.

**Kim ko'radi:** Admin, Rahbar

| Tugma yoki element | Bosilganda nima bo'ladi | Keyin qayerga olib boradi | Kim uchun |
|---|---|---|---|
| Qabul / Rad | Agent taklifi qabul yoki rad qilinadi | shu sahifada qoladi | sahifani ko'radigan hamma |
| Panelga qaytish | Ish paneli ochiladi | Bugun | sahifani ko'radigan hamma |

**Tuzilma bo'yicha 3 g'oya:**
1. Hozirgidek: alohida sahifa, Laris AI dan havola bilan ochiladi.
2. Menyuga «Shaharcha» bo'limi qo'shiladi (Boshqaruv guruhi).
3. Shaharcha faqat namoyish uchun, kundalik ishda takliflar Laris AI orqali keladi.

---

## Asosiy oqim bo'yicha 3 g'oya
1. Hozirgidek: Yangi, Dilerda, Haydovchida, Yo'lda, Yakunlangan. Tasdiqni operator, haydovchini diler beradi.
2. Qisqa zanjir: operator tasdiqlaganda haydovchini ham o'zi tayinlaydi (diler qadami yo'q). Kichik pilotda tezroq.
3. To'liq nazorat: Yetkazildi dan keyin «Pul qabul qilindi» alohida holat bo'ladi, buyurtma faqat kassa yopilganda yakunlanadi.

## Hozirgi holatning ma'lum cheklovlari
- Laris AI (panel ichidagi yordamchi) faqat o'qiydi va taklif beradi, o'zi hech narsani o'zgartirmaydi. Vazifani faqat admin «Ha» bilan tasdiqlaydi.
- OsonChat'dan do'konchiga yozilgan xabar uning Telegramiga haqiqatan boradi.
- Baza bitta (SQLite), panel va do'konchi ilovasi shu bazaga yozadi.
- Haydovchi uchun alohida soddalashtirilgan bosh sahifa hali yo'q, u ham umumiy «Bugun»ni ko'radi.
- «Bosilganda nima bo'ladi» ustuni panel kodidagi tugma nomlari asosida yozilgan, har biri qo'lda bosib tekshirilmagan.

## Sizdan (AI'dan) so'raladigan fikr
Loyiha rahbari panel **tuzilmasini** (dizaynni emas) qayta tartibga solmoqchi. Iltimos, quyidagilarga javob bering:
1. Menyu va sahifalar tartibi har rol uchun mantiqiymi? Qaysi sahifa ortiqcha, qaysi biri yetishmaydi, qaysilari birlashishi kerak?
2. Buyurtma yo'lidagi har qadamda xodim keyingi qadamga eng kam bosish bilan o'ta oladimi? Qayerda yo'l uzilib qoladi yoki orqaga qaytish noaniq?
3. Har sahifadagi 3 g'oyadan qaysi birini tanlar edingiz va nega? O'z variantingiz bo'lsa yozing.
4. Qaysi tugmalar xavfli (pul, bekor qilish, kunni yopish) va ularga qanday tasdiq yoki himoya kerak?
5. 10 dan 20 gacha do'kon bilan boshlanadigan sinov (pilot) uchun eng muhim 5 ta o'zgarishni ustuvorlik tartibida ayting.
