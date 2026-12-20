# HAMROH AI

**Yolg‘iz keksalar uchun aqlli braslet va yordam zanjiri.**
Braslet ahvolni kuzatadi, sun’iy intellekt o‘zbekcha so‘raydi va kerakli odamni chaqiradi: farzand, qo‘shni, patronaj hamshira, 103 va profilaktika inspektori.

«Jamoat xavfsizligi – 2026» xakatoni loyihasi.

## Havolalar

| Mahsulot | Manzil |
|---|---|
| Sayt (jonli demo) | https://umarkhujaev.github.io/hamroh-ai/ |
| Ilova prototipi (brauzerda) | https://umarkhujaev.github.io/hamroh-ai/app/ |
| Android ilova (APK v1.1, 4,5 MB) | https://umarkhujaev.github.io/hamroh-ai/HAMROH-AI.apk |
| 3D studiya (8 soat modeli) | https://umarkhujaev.github.io/hamroh-ai/studio/ |
| Loyiha kodi | https://github.com/Umarkhujaev/hamroh-ai |
| Zaxira nusxa | https://markazcrm.uz/hamrohai/ |

Sayt `gh-pages` shoxobchasidan GitHub Pages orqali ochiq joylangan.

![Sayt](docs/screenshots/site_hero.jpg)

## Muammo

- Davlat reyestrida parvarishga muhtoj **18 928** yolg‘iz keksa va nogironligi bor shaxs bor (2023-yil 1-oktabr, Ijtimoiy himoya milliy agentligi).
- 85 yoshdan oshganlar soni **168 973** kishi (2026-yilgi aholini ro‘yxatga olishning dastlabki natijasi).
- Yolg‘iz odam yiqilsa yoki ahvoli og‘irlashsa, bu ko‘pincha kunlar o‘tib, qo‘shnilar murojaatidan keyin bilinadi.

## Yechim

| Qism | Vazifasi |
|---|---|
| Braslet (8 model) | Yiqilish, tiriklik signali, puls, SpO₂, harorat, GPS, SOS |
| O‘zbekcha ovozli AI | «Yaxshimisiz?» deb so‘raydi, javobni tushunadi, soxta signalni saralaydi |
| Yordam zanjiri | Yashil / sariq / qizil darajalar: farzand, qo‘shni, hamshira, 103, inspektor, mahalla |
| Prediktiv tahlil | Har bir odamning 14 kunlik me’yori, xavf indeksi, 7 kunlik prognoz |
| Ilova (4 rol) | Farzand, braslet egasi, patronaj hamshira, profilaktika inspektori |

## Ilmiy yangiligi

1. Shaxsiy me’yorga asoslangan prediktiv tahlil: yomonlashuv hodisadan oldin ko‘rinadi.
2. O‘zbekcha ovozli AI tekshiruv.
3. Tibbiy yordam va jamoat xavfsizligi bitta zanjirda.
4. Rolga asoslangan maxfiylik: mikrofon faqat hodisada yoqiladi, har bir ko‘rish jurnalga yoziladi.
5. Tibbiy asbob emas, chiroyli soat: keksa odam uyalmasdan taqadi.

## Ilova ekranlari

| Farzand | Braslet egasi | Patronaj hamshira | Inspektor | Hodisa |
|---|---|---|---|---|
| ![](docs/screenshots/app_home.jpg) | ![](docs/screenshots/app_elder.jpg) | ![](docs/screenshots/app_nurse.jpg) | ![](docs/screenshots/app_insp.jpg) | ![](docs/screenshots/app_incident.jpg) |

## Repozitoriy tuzilishi

```
web/          Sayt: 3D kolleksiya, jonli demo, prediktiv tahlil, moliya kalkulyatori
web/app/      Mobil ilova (PWA ko‘rinishida): 4 rol, braslet integratsiyasi, o‘zbekcha ovoz
studio/       8 ta soatning 3D studiyasi (three.js 0.160)
android/      Android ilova (WebView): manifest, Java kodi, resurslar, yig‘ish skripti
release/      Tayyor APK
docs/         Skrinshotlar
```

## Ishga tushirish

Hech qanday server kodi yoki tashqi kutubxona yuklab olish shart emas: hammasi statik fayllar, three.js repozitoriy ichida.

```bash
cd web
python3 -m http.server 8080
# http://localhost:8080        — sayt
# http://localhost:8080/app/   — ilova
```

APK yig‘ish (Linux, Ubuntu paketlari: `aapt`, `dalvik-exchange`, `zipalign`, `apksigner`, `android-sdk-platform-23`):

```bash
cd android
KS_PASS='<imzo kaliti paroli>' ./build.sh
```

Imzo kaliti xavfsizlik sababli repozitoriyga kiritilmagan.

## Texnologiyalar

HTML, CSS, JavaScript (ES modullar) · three.js 0.160 · ElevenLabs (o‘zbekcha ovoz, oldindan yozilgan) · Android WebView (Java) · Montserrat + Manrope.

## Xavfsizlik

- APK: faqat `INTERNET` va `VIBRATE` ruxsatlari, `allowBackup=false`, ochiq HTTP taqiqlangan, fayl tizimiga kirish o‘chirilgan, tashqi havolalar bloklangan.
- Ma’lumotlar: rozilik, rolga asoslangan ruxsat, kam ma’lumot tamoyili. Tizim tashxis qo‘ymaydi, xabar beradi.
- Demo’dagi barcha shaxslar va ko‘rsatkichlar namuna (sintetik) ma’lumot.

## Jamoa — HMQA Dasturchilari

O‘zbekiston Respublikasi Huquqni muhofaza qilish akademiyasi magistratura tinglovchilari:

- Umarxo‘jayev Asadbek
- Oripov Navruzbek
- G‘aniyev Axrorbek

Mentor: Qayumov Diyorbek

---

© 2026 HMQA Dasturchilari. Barcha huquqlar himoyalangan.
