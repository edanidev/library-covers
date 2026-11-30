# نشر مستودع الأغلفة الذكي — خطوات التنفيذ

## 0) المتطلبات

- حساب GitHub (`edanidev`) يملك صلاحية إنشاء مستودعات عامة.
- **GitHub CLI** (`gh`) كأفضل عميل لإنشاء المستودع ودفع الملفات دون لصق رمز في المحادثة:
  - Windows: `winget install --id GitHub.cli` أو حمّله من https://cli.github.com/
  - ثم `gh auth login --web` وأكمل المصادقة في المتصفح.
- لا حاجة إلى PAT داخل الملفات. الـ Actions يستخدم `GITHUB_TOKEN`.

## 1) إنشاء المستودع

من داخل هذا المجلد:

```powershell
cd "H:\Claude\New folder (4)\tools\cover-automation\repo"
gh repo create edanidev/library-covers --public --source=. --remote=origin --push
```

إذا كان الاسم محجوزاً بمستودع fork قديم أو مخفي:

```powershell
gh repo view edanidev/library-covers
# بعد التأكد والتأكيد منك فقط:
gh repo delete edanidev/library-covers --confirm
```

ثم أعد أمر `gh repo create`.

## 2) صلاحيات Actions

افتح:

`https://github.com/edanidev/library-covers/settings/actions`

← **Workflow permissions** ← اختر **Read and write permissions**.
هذا يسمح للـ workflow بتعديل `cover-map.json` و`updates.json` عبر `GITHUB_TOKEN`.

## 3) ربط Vercel (اختياري لكن مطلوب للظهور التلقائي)

- استورد المستودع في Vercel كـ Project جديد أو أعد توجيه المشروع الحالي إليه.
- Root Directory: `.` — Build Command فارغ — Output Directory `.`.
- تأكد أن `updates.json` و`index.html` و`catalog.js` في جذر المستودع.
- بعد كل تعديل على `updates.json` سيقوم Vercel بنشر تلقائي.

## 4) اختبار سريع

1. أضف صورة `covers/sh_070.webp`.
2. ادفع: `git add . && git commit -m "test new cover" && git push`.
3. افتح تبويب **Actions** وتابع `OCR covers → updates.json`.
4. بعد انتهائه، تحقق من:
   - `cover-map.json` يحتوي المعرّف الجديد،
   - `updates.json.covers` يحتوي الرابط،
   - الرابط يعمل: `https://raw.githubusercontent.com/edanidev/library-covers/main/covers/sh_070.webp`.
5. افتح الموقع المنشور وتأكد أن الغلاف ظهر.

## 5) إذا كانت كلمة OCR غير كافية

أضف سطراً في `overrides.csv` مثل:

```csv
file,id
sh_070.webp,6353
```

ثم ادفع الملف؛ الـ workflow سيعيد المطابقة فوراً.

## 6) مستودع موقع منفصل

انسخ `site-workflow/` إلى جذر مستودع الموقع واترك القيم الافتراضية تشير إلى
`edanidev/library-covers`. الـ schedule كل 10 دقائق يدمج الخريطة في `updates.json`
دون أي PAT مشترك.

## ملاحظة أمان مهمة

أي رمز PAT استُخدم سابقاً داخل المحادثة يجب اعتباره محروقاً وإلغاءه من GitHub.
لا تضع رمزاً في أي ملف من ملفات هذا المستودع.
