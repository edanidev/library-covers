# مكتبة الأطفال والناشئة — مستودع الأغلفة الذكي

هذا المستودع يخدم غرضين في مكان واحد:

1. **استضافة الأغلفة** عبر `covers/` لتُقرأ من `raw.githubusercontent.com`.
2. **أتمتة التعرّف على الكتاب** عند رفع غلاف جديد: OCR → مطابقة مع الفهرس → تحديث `cover-map.json` و`updates.json` تلقائياً.

> المستودع يجب أن يكون **عاماً (public)** حتى تعمل روابط `raw.githubusercontent.com` في الموقع الثابت.

## سير العمل

```
رفع صورة إلى covers/
        ↓
GitHub Actions: tesseract (ara+eng) + مطابقة ضبابية مع catalog-index.json
        ↓
cover-map.json  +  ocr-report.csv  +  updates.json
        ↓
Vercel يعيد النشر → الغلاف يظهر في الموقع خلال دقائق
```

## رفع غلاف جديد

- ضع الصور داخل `covers/` فقط.
- الصيغ المقبولة: `.webp`، `.jpg`، `.jpeg`، `.png`.
- يُفضّل اسم ملف لاتيني قصير مثل `sh_070.webp` أو `ladybird_12.webp`.
- بعد الدفع، افتح تبويب **Actions** لمشاهدة نتيجة المطابقة.
- الملفات التي لا تُطابق تظهر في `ocr-report.csv` بحالة `needs_review` ولا تُضاف إلى الموقع.

## تصحيح أي مطابقة يدوياً

افتح `overrides.csv` وأضف سطراً:

```csv
file,id
ladybird_12.webp,6353
```

ثم ادفع التغيير؛ سيعمل الـ workflow فوراً ويستخدم المعرّف المكتوب بدل OCR.

## إذا كان مصدر الموقع في مستودع آخر

انسخ مجلد `site-workflow/` إلى جذر مستودع الموقع، ثم تأكد أن المتغيرات في
`site-workflow/.github/workflows/sync-updates.yml` تشير إلى هذا المستودع:

```yaml
COVER_OWNER: edanidev
COVER_REPO: library-covers
COVER_BRANCH: main
```

سيقوم workflow آخر كل 10 دقائق بقراءة `cover-map.json` العام ودمجه في `updates.json`
بصلاحيات `GITHUB_TOKEN` الخاصة بمستودع الموقع — **لا يحتاج أي PAT مشترك**.

## اختبار محلي

```bash
# Windows: ثبّت Tesseract مع لغة ara ثم:
python -m pip install pytesseract pillow
$env:GITHUB_REPOSITORY="edanidev/library-covers"
$env:GITHUB_REF_NAME="main"
python scripts/ocr_covers.py --all --no-update
```

النتيجة: `ocr-report.csv` و`cover-map.json` (بدون تعديل `updates.json`).

## الأمان والقيود

- لا توجد رموز PAT داخل أي ملف. الـ workflow يستخدم `GITHUB_TOKEN` فقط.
- الصلاحية المطلوبة: `contents: write` (تُضبط في إعدادات المستودع).
- `covers.js` يبقى `window.COVERS = {};` و`COVER_BASE` فارغاً؛ الأغلفة كلها روابط `https://` كاملة.
- أداة بناء الحزم تتجاهل مجلد `covers/`، لذلك لا تُضمّن صور داخل ZIP.
- نصوص الموقع لا تتغير؛ فقط خريطة `updates.json.covers` تُحدَّث.
- إذا كانت أول صفحة في ملف PDF/CBR ليست الغلاف، استخدم `overrides.csv`.
