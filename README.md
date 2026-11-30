# مكتبة الأطفال والناشئة — مستودع الأغلفة الذكي

يخدم هذا المستودع غرضين:

1. **استضافة الأغلفة** في `covers/` لتُقرأ من `raw.githubusercontent.com`.
2. **أتمتة مطابقة الغلاف بالكتاب** عند كل دفع: اسم الملف أولاً، ثم OCR عربي/إنجليزي، ثم تحديث `cover-map.json` و`updates.json`.

> المستودع يجب أن يكون **عاماً (public)** حتى تعمل الروابط في الموقع الثابت.

## سير العمل

```
رفع صورة إلى covers/  (أو تعديل overrides.csv / ignored-covers.txt / الفهرس)
                ↓
GitHub Actions → مطابقة بالاسم + OCR متعدد المحاولات
                ↓
cover-map.json + updates.json + ocr-report.csv + needs-review.md
                ↓
الموقع يقرأ cover-map.json العام وقت التحميل → الغلاف يظهر فوراً بلا إعادة نشر
```

## رفع غلاف جديد — الطريقة المفضّلة

- ضع الصورة داخل `covers/` بالصيغة `.webp` أو `.jpg` أو `.jpeg` أو `.png`.
- **سمِّ الملف بعنوان الكتاب كما يظهر في الفهرس**، مع استبدال المسافات بشرطة سفلية:
  - `حلم_نور.webp` → يُطابق الكتاب `8615` تلقائياً بدرجة `1.000`.
  - `أنشودة_العيد.webp` → يُطابق العنوان مباشرة دون الحاجة إلى OCR.
- بعد الدفع، افتح تبويب **Actions**؛ سترى عدد المطابقات وحالة كل صورة في `ocr-report.csv`.
- الغلاف يظهر في الموقع بعد تحديث الـ CDN لرابط `raw.githubusercontent.com` (عادة 30–60 ثانية) دون أي نشر جديد.

إن كان اسم الملف عاماً مثل `sh_070.webp`، فسيُستخدم OCR؛ وإذا فشل، يظهر الملف في `needs-review.md` مع النص المقروء.

## تصحيح مطابقة أو استبعاد صورة

```csv
# overrides.csv — إجبار معرّف كتاب
file,id
sh_070.webp,6353
```

```txt
# ignored-covers.txt — صورة مكررة لغلاف آخر، لا تُنشر
0.webp
```

أي تعديل على هذين الملفين يُعيد تشغيل المطابقة تلقائياً (كلاهما مضاف إلى مسارات الـ workflow).

## الملفات الناتجة

| الملف | الوصف |
| --- | --- |
| `cover-map.json` | الخريطة العامة: `book_id` → رابط `https://raw...` كامل. يقرأها الموقع مباشرة. |
| `updates.json` | نسخة احتياطية داخل النشر الثابت، تُحدَّث من الخريطة نفسها. |
| `ocr-report.csv` | حالة كل صورة: `seeded` / `matched` / `ignored` / `needs_review`. |
| `needs-review.md` | قائمة الصور التي تحتاج اسماً أو سطر override، مع أفضل نص مقروء. |

## اختبار محلي

```bash
# Windows: ثبّت Tesseract مع لغة ara ثم:
python -m pip install pytesseract pillow
$env:TESSDATA_PREFIX = "C:\Program Files\Tesseract-OCR\tessdata"
$env:GITHUB_REPOSITORY = "edanidev/library-covers"
$env:GITHUB_REF_NAME = "main"
python scripts/ocr_covers.py --all --no-update
```

## الأمان والقيود

- لا توجد رموز PAT داخل أي ملف؛ الـ workflow يستخدم `GITHUB_TOKEN` فقط.
- الصلاحية المطلوبة: `contents: write`.
- `covers.js` يبقى `window.COVERS = {};` و`COVER_BASE` فارغاً؛ كل الأغلفة روابط `https://` كاملة.
- أداة بناء الحزم تتجاهل `covers/`، لذلك لا تُضمّن صور داخل ZIP.
- لا يمكن عرض غلافين لكتاب واحد؛ إذا وُجد ملفان، أضف أحدهما إلى `ignored-covers.txt`.
