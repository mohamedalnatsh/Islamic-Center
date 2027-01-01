# المركز الإسلامي

<div dir="ltr">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat-square&logo=bootstrap&logoColor=white) ![Font Awesome](https://img.shields.io/badge/Font%20Awesome-528DD7?style=flat-square&logo=fontawesome&logoColor=white) ![Live Demo](https://img.shields.io/badge/Live%20Demo-2F855A?style=flat-square&logo=githubpages&logoColor=white)

</div>

🌐 [English](README.md)

موقع ثابت بالعربية لمركز إسلامي: عدّاد تنازلي لموعد الصلاة القادمة، وخدمات ومنتجات وشهادات عملاء وقسم تواصل.

**[افتح النسخة الحية](https://mohamedalnatsh.github.io/Islamic-Center/)**

---

## نظرة عامة

صفحة واحدة من اليمين إلى اليسار لمركز إسلامي مجتمعي. تبدأ ببانر، ثم تعرض خدمات المركز ومنتجاته، وشهادات مجموعة من العملاء، وتُغلق بقسم تواصل. العدّاد التنازلي للصلاة يُحسب في `js/js.js`: كل عنصر وقت يحمل موعد صلاته في خاصية `data-time`، والسكربت يجد الموعد القادم ويعدّ تنازلياً إليه.

## المميزات

- **عدّاد موعد الصلاة**: الدوال `findNextPrayer()` و`tick()` و`formatCountdown()` في `js/js.js` تقرأ `data-time="HH:MM"` من كل عنصر `.time` وتعدّ تنازلياً إلى الصلاة القادمة ثم تنتقل إلى التي بعدها.
- **أقسام الصفحة**: بانر البداية، خدماتنا، منتجاتنا، عملاؤنا، وتواصل معنا.
- **تخطيط عربي RTL** مبني على Bootstrap مع أيقونات Font Awesome وخطوط مستضافة محلياً.
- **تصميم بصري معتمد على الصور** في مجلد `Images/`.

## التقنيات المستخدمة

| المجال | التقنيات |
| :--- | :--- |
| البنية | HTML5 |
| التنسيق | CSS3 وBootstrap |
| المنطق | JavaScript عادي (`js/js.js`) |
| الأيقونات والخطوط | Font Awesome وخطوط محلية |
| الاستضافة | GitHub Pages |

## التشغيل والإعداد

لا خطوة بناء ولا مكتبات. استنسخ المستودع:

```bash
git clone https://github.com/mohamedalnatsh/Islamic-Center.git
cd Islamic-Center
```

افتح `index.html` مباشرة، أو شغّل سيرفراً محلياً:

```bash
python -m http.server 8000
```

ثم افتح <http://localhost:8000>.

## قائمة ما قبل النشر

- [ ] `index.html` في جذر المستودع.
- [ ] `js/js.js` موجود ومسار `<script>` في `index.html` يشير إليه.
- [ ] كل `<div class="time">` يحمل `data-time="HH:MM"` بنظام ٢٤ ساعة (`04:19`، `16:18`).
- [ ] كل اسم ملف في `Images/` مطابق للترميز تماماً، بأحرف كبيرة كما هي.
- [ ] `css/style.css` و`css/all.min.css` يُحمّلان دون 404 في الكونسول.
- [ ] `webfonts/` مرفوع إن كان ملف التنسيق يشير إليه.

## حل المشاكل

**الصور أو التنسيق يرجع 404.** GitHub Pages حسّاس لحالة الأحرف: `Images/01.png` و`images/01.png` مساران مختلفان.

**العدّاد لا يتحرك.** افتح الكونسول. السبب المعتاد عنصر `.time` بلا `data-time`، أو قيمة ليست بصيغة `HH:MM`.

**قسم يظهر في المكان الخطأ.** ابحث عن وسم إغلاق غير متوازن؛ `</div>` زائد واحد يزحزح كل ما تحته.

## هيكل المشروع

```text
Islamic-Center/
├── index.html      # البانر والخدمات والمنتجات وشهادات العملاء والتواصل
├── css/
│   ├── style.css
│   └── all.min.css # خط الأيقونات
├── js/
│   └── js.js       # عدّاد موعد الصلاة وسلوك الصفحة
├── Images/         # الصور والرسومات
└── webfonts/
```

## المؤلف

**محمد عبد النبي (النتشة)**، مطوّر واجهات أمامية وبرمجيات.

- GitHub: [@mohamedalnatsh](https://github.com/mohamedalnatsh)
- الموقع الشخصي: [mohamedalnatsh.github.io/portfolio](https://mohamedalnatsh.github.io/portfolio/)
- البريد: [mohamed.alnatsh@gmail.com](mailto:mohamed.alnatsh@gmail.com)

## الترخيص

المستودع لا يحتوي على ملف ترخيص. راجع المؤلف قبل إعادة استخدام الكود.
