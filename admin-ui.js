/* لوحة الإدارة المدمجة في index.html.
   تُحمّل فقط عند فتح الرابط السري: /admin  أو  ?admin  أو  #admin */
(function () {
  'use strict';
  const ROOT = document.getElementById('adminRoot');
  if (!ROOT) return;

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error('تعذر تحميل ' + src));
      document.head.appendChild(s);
    });
  }

  loadScript('admin-auth.js').then(init).catch(err => {
    ROOT.innerHTML = '<div class="alogin"><div class="acard alogin-card"><div class="aeyebrow">لوحة الإدارة</div>' +
      '<h1>تعذّر فتح اللوحة</h1><p class="aerr">' + String(err && err.message || err) + '</p></div></div>';
  });

  function init() {
    const AUTH = window.ADMIN_AUTH.config;

    ROOT.innerHTML = `
<div class="alogin" id="aLogin">
  <div class="alogin-aside">
    <div class="alogin-glow" aria-hidden="true"></div>
    <div class="abrand-mark abrand-mark-lg" aria-hidden="true"><img src="assets/brand/logo-256.png" alt="" /></div>
    <div class="aeyebrow aeyebrow-light">بوابة الإشراف المركزية</div>
    <h2>مكتبة الأطفال والناشئة</h2>
    <p>بوابة الإدارة المركزية والمنظومة التعليمية الذكية: فهرس، روابط، مساهمات، ونشر في مكان واحد — بلا سيرفر وبلا روابط علنية.</p>
    <div class="alogin-features">
      <span><i>✦</i> لوحة معلومات من بيانات الفهرس الحقيقية</span>
      <span><i>✦</i> مراجعة المساهمات وسد الكتب المفقودة</span>
      <span><i>✦</i> فحص الروابط ونشر <code>updates.json</code></span>
    </div>
    <div class="alogin-foot">موقع ثابت · الجلسة محلية · اللوحة تظهر فقط بالرابط السري <code>/admin</code> أو <code>?admin</code></div>
  </div>
  <div class="alogin-side">
    <div class="alogin-card acard">
      <div class="alogin-topbrand"><span class="alogin-brandico" aria-hidden="true">📚</span><div><b>مكتبة الأطفال والناشئة</b><small>بوابة الإدارة المركزية والمنظومة التعليمية الذكية</small></div></div>
      <div class="aeyebrow">بوابة الإشراف المركزية</div>
      <h1>تسجيل دخول المشرف</h1>
      <p class="asub">أدخل بيانات الاعتماد الخاصة بك للوصول إلى لوحة التحكم وإدارة الفهرس والمحتوى.</p>
      <form id="aLoginForm" autocomplete="on">
        <div class="afield">
          <label for="aUser">اسم المستخدم أو البريد المهني <small>حساب الإدارة</small></label>
          <div class="ainput"><span aria-hidden="true">🔖</span><input id="aUser" dir="ltr" autocomplete="username" placeholder="admin@younglearners.lib" /></div>
        </div>
        <div class="afield">
          <div class="afield-row"><label for="aPass">كلمة المرور</label><button class="alink alink-sm" id="aForgot" type="button">نسيت كلمة المرور؟</button></div>
          <div class="ainput"><span aria-hidden="true">🔒</span><input id="aPass" type="password" dir="ltr" autocomplete="current-password" placeholder="••••••••••••" /><button class="apass-toggle" type="button" id="aPassToggle" aria-label="تبديل إظهار كلمة المرور">👁</button></div>
        </div>
        <div class="aerr" id="aLoginErr" role="alert"></div>
        <button class="abtn abtn-wide" type="submit" id="aLoginBtn">تسجيل الدخول إلى لوحة التحكم ←</button>
      </form>
      <div class="asecnote"><span aria-hidden="true">🔐</span> تنتهي الجلسة عند إغلاق المتصفح — لا تُحفظ كلمة المرور في هذا الجهاز.</div>
      <div class="alogin-links"><a href="index.html">← الواجهة العامة للمكتبة</a><button type="button" id="aSupport">الدعم التقني للإدارة</button></div>

      <div id="aRecover" hidden class="arecover">
        <div class="anote" id="aRecNote">أدخل عبارة الاستعادة التي أعددتها من تبويب «الإعدادات»، ثم ولّد كلمة مرور جديدة.</div>
        <label for="aRecPhrase">عبارة الاستعادة السرية</label>
        <input id="aRecPhrase" dir="ltr" />
        <button class="abtn alt" type="button" id="aRecCheck">تحقق من العبارة</button>
        <div id="aRecStep2" hidden>
          <label for="aRecNew">كلمة المرور الجديدة</label>
          <input id="aRecNew" type="password" dir="ltr" />
          <button class="abtn" type="button" id="aRecMake">توليد Hash جديد</button>
          <textarea id="aRecHash" readonly dir="ltr"></textarea>
          <p class="adim">الصق السطر الناتج مكان <code>hash</code> في <code>admin-auth.js</code>، ثم سجّل الدخول بالكلمة الجديدة.</p>
        </div>
        <div class="aerr" id="aRecMsg"></div>
        <button class="alink" type="button" id="aRecBack">← العودة للدخول</button>
      </div>
    </div>
  </div>
</div>

<div class="ashell" id="aApp" hidden>
  <aside class="asidebar">
    <div class="abrand">
      <div class="abrand-mark" aria-hidden="true"><img src="assets/brand/logo-128.png" alt="" /></div>
      <div><b>مكتبة الأطفال والناشئة</b><span>بوابة الإدارة المركزية</span></div>
    </div>
    <nav class="atabs" aria-label="أقسام الإدارة">
      <button data-atab="dashboard" class="active"><span class="aico">📊</span><span class="alab">لوحة المعلومات<small>نظرة شاملة</small></span></button>
      <button data-atab="books"><span class="aico">📖</span><span class="alab">إدارة الكتب<small>الفهرس والفلاتر</small></span></button>
      <button data-atab="series"><span class="aico">🗂️</span><span class="alab">السلاسل ودور النشر<small>توزيع الفهرس</small></span></button>
      <button data-atab="contributions"><span class="aico">🤝</span><span class="alab">المساهمات والمفقودات<small>مراجعة وسد الفجوة</small></span></button>
      <button data-atab="categories"><span class="aico">🏷️</span><span class="alab">المؤلفون والتصنيفات<small>تصنيف المحتوى</small></span></button>
      <button data-atab="covers"><span class="aico">🖼️</span><span class="alab">الأغلفة<small>روابط خارجية فقط</small></span></button>
      <button data-atab="links"><span class="aico">🔗</span><span class="alab">الروابط وفحصها<small>كشف الروابط التالفة</small></span></button>
      <button data-atab="tools"><span class="aico">⚙️</span><span class="alab">الإعدادات<small>التصدير والنشر والأمان</small></span></button>
    </nav>
    <div class="asidefoot"><span class="afoot-dot"></span> التغييرات تُحفظ في هذا المتصفح حتى تُصدَّر.</div>
  </aside>

  <div class="amain">
    <header class="atopbar">
      <div class="atop-search"><span aria-hidden="true">⌕</span><input id="aGlobalSearch" placeholder="ابحث عن كتاب، مؤلف، أو سلسلة..." aria-label="بحث عام في الفهرس" /><button class="abtn sm" type="button" id="aHeaderAdd">＋ إضافة كتاب جديد</button></div>
      <div class="atop-actions">
        <span class="adirty" id="aDirty" hidden>• تعديلات غير مُصدَّرة</span>
        <div class="anotify-wrap">
          <button class="anotify-btn" type="button" id="aNotifyBtn" aria-label="الإشعارات" aria-expanded="false">🔔<span class="anotify-dot" id="aNotifyDot" hidden></span></button>
          <div class="anotify-menu" id="aNotifyMenu" hidden></div>
        </div>
        <button class="abtn alt sm" type="button" id="aQuickExport">↓ تصدير سريع</button>
        <button class="abtn ghost sm" type="button" id="aLogout">خروج ⏻</button>
        <div class="auser"><span class="auser-ico" aria-hidden="true">👤</span><div><b>مدير المكتبة</b><small>صلاحيات كاملة</small></div></div>
      </div>
    </header>

    <div class="acontent">

      <section class="apanel acard" id="aTabDashboard">
        <div class="apanel-head"><div><div class="aeyebrow">نظرة شاملة</div><h2>لوحة المعلومات</h2><p class="asub">كل الأرقام أدناه محسوبة من الفهرس الحقيقي ومن نتائج الفحص المحفوظة في هذا المتصفح.</p></div><span class="apanel-badge">تحديث مباشر</span></div>

        <div class="aalert">
          <span class="aalert-ico" aria-hidden="true">🔗</span>
          <div class="aalert-body"><div class="arow"><b>أداة الفحص الدوري للروابط والملفات</b><span class="alive"><i></i> الفاحص جاهز</span></div><p id="aDashAlertText">—</p></div>
          <div class="arow aalert-actions"><button class="abtn" type="button" id="aDashCheck">↻ فحص الروابط الآن</button><button class="abtn alt" type="button" id="aDashBroken">👁 عرض التالفة (<span id="aDashBrokenN">0</span>)</button></div>
        </div>

        <div class="adash-card aqueue">
          <div class="asubhead"><div><h3>يحتاج إجراءً الآن</h3><div class="asub">مرتبة حسب الأثر على تجربة القارئ — كل زر يفتح المكان الصحيح.</div></div></div>
          <div class="aqueue-list">
            <button type="button" id="aQueueBroken"><span>🔗 روابط تحميل تالفة</span><b id="aQueueBrokenN">0</b></button>
            <button type="button" id="aQueueMissing"><span>⚠️ عناوين بلا ملف</span><b id="aQueueMissingN">0</b></button>
            <button type="button" id="aQueueCovers"><span>🖼️ أغلفة تحتاج فحصاً</span><b id="aQueueCoversN">0</b></button>
            <button type="button" id="aQueueContrib"><span>🤝 مساهمات بانتظار المراجعة</span><b id="aQueueContribN">0</b></button>
          </div>
        </div>

        <div class="astats">
          <div class="astat"><span class="astat-ico ai-teal">📚</span><b id="aTotal">—</b><span>إجمالي العناوين المفهرسة</span><small id="aTotalNote">—</small></div>
          <div class="astat"><span class="astat-ico ai-green">☁️</span><b id="aReady">—</b><span>كتب جاهزة للتحميل</span><small id="aReadyNote">—</small></div>
          <div class="astat"><span class="astat-ico ai-blue">🗂️</span><b id="aSeriesCount">—</b><span>السلاسل المصنفة</span><small id="aSeriesNote">—</small></div>
          <div class="astat"><span class="astat-ico ai-red">⚠️</span><b id="aMissing">—</b><span>عناوين بلا ملف (مفقودة)</span><small id="aMissingNote">—</small></div>
        </div>

        <div class="adash-grid">
          <div class="adash-card">
            <div class="asubhead"><div><h3>العناوين حسب الفئة العمرية</h3><div class="asub">توزيع الفهرس الحقيقي على مجموعات القرّاء — مع عدد الملفات المتاحة في كل مجموعة.</div></div></div>
            <div class="asegment" id="aChartToggle"><button type="button" data-mode="titles" class="active">عدد العناوين</button><button type="button" data-mode="ready">الملفات المتاحة</button></div>
            <div class="abars" id="aAgeBars"></div>
            <div class="adim" id="aChartTotal">—</div>
          </div>
          <div class="adash-card">
            <div class="asubhead"><div><h3>توزيع صيغ الملفات</h3><div class="asub">نسبة توفر الصيغ الرقمية في الفهرس.</div></div></div>
            <div class="adonut" id="aFmtDonut"><div><b id="aFmtPct">—</b><span>ملفات متاحة</span></div></div>
            <div class="afmt-rows" id="aFmtRows"></div>
          </div>
        </div>

        <div class="adash-card">
          <div class="asubhead"><div><h3>أحدث المساهمات والكتب المضافة</h3><div class="asub">آخر ما أُضيف محلياً مع أحدث عناوين الفهرس الأساسي.</div></div><div class="arow"><button class="abtn alt sm" type="button" id="aDashFilter">تصفية المفقودة</button><button class="alink alink-sm" type="button" id="aDashAll">عرض جميع الكتب ←</button></div></div>
          <div class="atablewrap"><table><thead><tr><th>اسم الكتاب</th><th>دار النشر</th><th>السلسلة</th><th>الصيغة</th><th>الحالة</th><th>الإجراءات</th></tr></thead><tbody id="aDashRows"></tbody></table></div>
        </div>
      </section>

      <section class="apanel acard" id="aTabBooks" hidden>
        <div class="apanel-head"><div><h2>الكتب</h2><p class="asub">ابحث عن كتاب، أضف جديداً، أو عدّل بياناته ورابطه.</p></div><span class="apanel-badge">الفهرس الرئيسي</span></div>
        <div class="arow atoolbar">
          <div class="asearch"><span aria-hidden="true">⌕</span><input class="agrow" id="aQBooks" placeholder="ابحث بالعنوان، المؤلف، الدار، السلسلة، الرابط أو المعرّف" /></div>
          <button class="abtn" id="aAddBook">+ إضافة كتاب</button>
          <button class="abtn alt" id="aAddMany">+ إضافة دفعة كتب</button>
          <button class="abtn warn" id="aBooksCheck" type="button">🔗 فحص الروابط التالفة</button>
        </div>
        <div class="afilterbar">
          <select id="aLinkFilter" aria-label="حالة الرابط"><option value="all">حالة الرابط: الكل</option><option value="broken">الروابط المعطلة فقط</option><option value="ok">الروابط العاملة فقط</option></select>
          <select id="aPubFilter" aria-label="دار النشر"><option value="all">دار النشر: الكل</option></select>
          <select id="aTopicFilter" aria-label="الفئة العمرية"><option value="all">الفئة العمرية: الكل</option></select>
          <select id="aFormatFilter" aria-label="الصيغة"><option value="all">الصيغة: الكل</option><option value="pdf">PDF</option><option value="cbr">CBR</option><option value="cbz">CBZ</option><option value="missing">مفقود</option></select>
          <button class="abtn alt sm" id="aClearFilters" type="button">✕ مسح الفلاتر</button>
        </div>
        <div class="atablewrap">
          <table><thead><tr><th>المعرّف</th><th>الكتاب</th><th>الدار / السلسلة</th><th>الرابط</th><th>الغلاف</th><th>إجراءات</th></tr></thead>
          <tbody id="aRowsBooks"></tbody></table>
        </div>
        <div class="apager" id="aPagerBooks"></div>
      </section>

      <section class="apanel acard" id="aTabSeries" hidden>
        <div class="apanel-head"><div><div class="aeyebrow">توزيع الفهرس</div><h2>السلاسل ودور النشر</h2><p class="asub">مجموعات محسوبة من بيانات الكتب نفسها: عدد العناوين، الملفات المتاحة، والمفقودة في كل سلسلة أو دار نشر.</p></div><span class="apanel-badge" id="aSeriesBadge">—</span></div>
        <div class="arow atoolbar"><div class="asearch"><span aria-hidden="true">⌕</span><input class="agrow" id="aQSeries" placeholder="ابحث عن سلسلة أو دار نشر" /></div><span class="ahint">اضغط «عرض الكتب» للقفز إلى نتائجها في تبويب إدارة الكتب</span></div>
        <div class="atablewrap"><table><thead><tr><th>الاسم</th><th>النوع</th><th>عدد الكتب</th><th>ملفات متاحة</th><th>مفقودة</th><th>إجراءات</th></tr></thead><tbody id="aRowsSeries"></tbody></table></div>
        <div class="apager" id="aPagerSeries"></div>
      </section>

      <section class="apanel acard" id="aTabContributions" hidden>
        <div class="apanel-head"><div><div class="aeyebrow">مبادرة مجتمعية</div><h2>المساهمات والمفقودات</h2><p class="asub">مراجعة المساهمات المحلية وسد الفجوة بربط الكتب المفقودة بروابط تحميل صحيحة. الموقع ثابت، لذلك تُدار المساهمات من داخل هذه اللوحة ثم تُنشر عبر <code>updates.json</code>.</p></div><span class="apanel-badge">مراجعة آمنة</span></div>

        <div class="acontrib-hero">
          <div>
            <div class="arow"><span class="apill aok">🤝 مبادرة إثراء المحتوى</span><span class="adim">تحديث مباشر · من الفهرس الحالي</span></div>
            <h3 id="aContribBanner">مبادرة إثراء المحتوى</h3>
            <p class="asub">نراجع المساهمات لإتاحة الكتب النادرة والمفقودة بجودة عالية وآمنة للأطفال والناشئة.</p>
            <div class="arow ahero-chips"><span class="apill aok" id="aContribApproved">—</span><span class="apill abad" id="aContribGap">—</span></div>
          </div>
          <div class="agap-card">
            <div class="asubhead"><h3>مؤشر سد الفجوة</h3><b id="aGapPct">—</b></div>
            <div class="adonut adonut-sm" id="aGapDonut"><div><b id="aGapCenter">—</b><span>مكتمل</span></div></div>
            <div class="adim" id="aGapText">—</div>
          </div>
        </div>

        <div class="asubhead">
          <div class="asegment" id="aContribTabs" role="tablist">
            <button type="button" data-ctab="pending" class="active" role="tab">📝 مساهمات قيد المراجعة <span class="apill aok" id="aPendingBadge">0</span></button>
            <button type="button" data-ctab="missing" role="tab">⚠️ قائمة الكتب المفقودة <span class="apill abad" id="aMissingBadge">0</span></button>
          </div>
          <label class="acontrib-sort">ترتيب حسب: <select id="aContribSort"><option value="new">الأحدث أولاً</option><option value="d">روابط MediaFire</option><option value="missing">ملفات مفقودة</option></select></label>
        </div>

        <div id="aPanelPending">
          <div class="arow atoolbar"><button class="abtn" type="button" id="aAddContrib">＋ مساهمة جديدة</button><span class="ahint">اعتماد المساهمة يضيف الكتاب إلى الفهرس فوراً، والرفض يزيله من قائمة المراجعة.</span></div>
          <div class="acards" id="aContribRows"></div>
        </div>

        <div id="aPanelMissing" hidden>
          <div class="anote">هذه العناوين موجودة في الفهرس بلا رابط تحميل. اضغط «إرفاق رابط» لتحديثها مباشرة في التغييرات المحلية، ثم صدّر <code>updates.json</code> ليظهر التحديث للزوار.</div>
          <div class="acards" id="aMissingRows"></div>
          <div class="adim" id="aMissingMore"></div>
        </div>
      </section>

      <section class="apanel acard" id="aTabCategories" hidden>
        <div class="apanel-head"><div><div class="aeyebrow">تصنيف المحتوى</div><h2>المؤلفون والتصنيفات</h2><p class="asub">أكثر المؤلفين والموضوعات حضوراً في الفهرس، مع عدد الكتب المتاحة والمفقودة لكل منهم.</p></div><span class="apanel-badge" id="aCatsBadge">—</span></div>
        <div class="arow atoolbar"><div class="asearch"><span aria-hidden="true">⌕</span><input class="agrow" id="aQCategories" placeholder="ابحث عن مؤلف أو تصنيف" /></div><span class="ahint">كل صف مشتق من بيانات <code>catalog.js</code>.</span></div>
        <div class="atablewrap"><table><thead><tr><th>الاسم</th><th>النوع</th><th>عدد الكتب</th><th>متاحة</th><th>مفقودة</th><th>إجراءات</th></tr></thead><tbody id="aRowsCategories"></tbody></table></div>
        <div class="apager" id="aPagerCategories"></div>
      </section>

      <section class="apanel acard" id="aTabCovers" hidden>
        <div class="apanel-head"><div><h2>الأغلفة</h2><p class="asub">غيّر غلاف أي كتاب مباشرة: زر <b>«تغيير الغلاف»</b> يفتح صور جهازك، يرفع الصورة إلى GitHub ويضيف الربط تلقائياً، ثم يعيد الموقع بناء خريطة الأغلفة خلال دقيقة تقريباً. ويمكنك أيضاً لصق رابط صورة كامل بدل الرفع.</p></div><span class="apanel-badge">رفع تلقائي</span></div>
        <div class="arow atoolbar">
          <div class="asearch"><span aria-hidden="true">⌕</span><input class="agrow" id="aQCovers" placeholder="ابحث عن كتاب لتحديد غلافه" /></div>
          <button class="abtn alt" id="aCheckCovers" type="button">🖼️ فحص الأغلفة</button>
          <span class="ahint">اختر صورة من جهازك بزر «تغيير الغلاف» · أو الصق رابطاً يبدأ بـ <code>https://</code></span>
          <input type="file" id="aCoverFile" accept="image/*" hidden />
        </div>
        <div class="atablewrap">
          <table><thead><tr><th>الغلاف</th><th>الكتاب</th><th>رابط الصورة</th><th>الحالة</th><th>إجراءات</th></tr></thead>
          <tbody id="aRowsCovers"></tbody></table>
        </div>
        <div class="apager" id="aPagerCovers"></div>
      </section>

      <section class="apanel acard" id="aTabLinks" hidden>
        <div class="apanel-head"><div><h2>الروابط وفحصها</h2><p class="asub">عدّل روابط التحميل والصفحات الأصلية، واكشف التالفة قبل النشر.</p></div><span class="apanel-badge">فحص ذكي</span></div>
        <div class="arow atoolbar">
          <div class="asearch"><span aria-hidden="true">⌕</span><input class="agrow" id="aQLinks" placeholder="ابحث عن كتاب لتعديل رابطه" /></div>
          <span class="ahint">اضغط <kbd>Enter</kbd> في أي حقل للحفظ</span>
        </div>
        <div class="atablewrap">
          <table><thead><tr><th>الكتاب</th><th>الصيغة</th><th>رابط MediaFire</th><th>الصفحة المصدر</th><th></th></tr></thead>
          <tbody id="aRowsLinks"></tbody></table>
        </div>
        <div class="apager" id="aPagerLinks"></div>

        <div class="asubhead"><h3>فحص الروابط</h3><span class="apanel-badge">متوازٍ · ١٢ اتصالاً</span></div>
        <div class="anote">تُحفظ نتيجة كل رابط ٧ أيام فلا يُعاد فحصه إلا عند الطلب. «الذكي» يكفي غالباً، و«العميق» يجرّب وسطاء إضافية عند تعذر الوصول المباشر. الروابط المكررة تُفحص مرة واحدة.</div>
        <div class="arow acheckbar">
          <select id="aCheckScope" aria-label="نطاق الفحص">
            <option value="filtered">نتائج البحث المعروضة فقط</option>
            <option value="src">الكتب التي لها رابط أصلي فقط</option>
            <option value="all">كل الكتب</option>
          </select>
          <select id="aCheckType" aria-label="نوع الرابط">
            <option value="src">الروابط الأصلية (src)</option>
            <option value="both">الأصلية + التحميل</option>
            <option value="d">روابط التحميل (MediaFire)</option>
          </select>
          <select id="aCheckMode" aria-label="وضع الفحص">
            <option value="smart">ذكي — سريع مع قارئ عند الحاجة</option>
            <option value="direct">مباشر فقط — الأسرع</option>
            <option value="deep">عميق — وسطاء إضافية</option>
          </select>
          <select id="aReportScope" aria-label="نطاق التقرير">
            <option value="broken">التقرير: التالفة فقط</option>
            <option value="problems">التالفة وغير المؤكدة</option>
            <option value="all">كل الروابط</option>
          </select>
          <label class="achk"><input type="checkbox" id="aForceCheck" /> إعادة فحص المحفوظ</label>
          <button class="abtn" id="aCheckBtn">▶ فحص الروابط</button>
          <button class="abtn warn" id="aStopBtn" hidden>■ إيقاف</button>
          <button class="abtn alt" id="aExportReport">↓ تصدير التقرير</button>
        </div>
        <div id="aProgress" hidden class="aprogress">
          <div class="apbar"><i id="aProgBar"></i></div>
          <div class="asub" id="aProgText"></div>
          <div class="arow" id="aCheckStats"></div>
        </div>
        <div class="atablewrap">
          <table><thead><tr><th>الكتاب</th><th>النوع</th><th>الرابط</th><th>الحالة</th><th>تصحيح</th></tr></thead>
          <tbody id="aCheckRows"></tbody></table>
        </div>
        <div class="adim" id="aCheckHint">تظهر هنا الروابط التالفة فقط. عدّل الرابط ثم اضغط «حفظ وإعادة الفحص». الروابط غير المؤكدة تُحصى في شريط التقدم ولا تُعرض في الجدول.</div>
      </section>

      <section class="apanel acard" id="aTabTools" hidden>
        <div class="apanel-head"><div><h2>الأمان والتصدير</h2><p class="asub">انسخ الملف أو نزّله باسم <code>updates.json</code>، ثم ضعه مكان الملف الحالي في مجلد النشر.</p></div><span class="apanel-badge">جاهز للنشر</span></div>

        <div class="atool">
          <h3>تصدير التغييرات</h3>
          <div class="arow">
            <button class="abtn" id="aExportFile">↓ تنزيل updates.json</button>
            <button class="abtn alt" id="aCopyJson">⧉ نسخ JSON</button>
            <button class="abtn alt" id="aBackup">▣ نسخة احتياطية</button>
            <label class="abtn alt">↥ استيراد ملف<input type="file" id="aImportFile" accept=".json,application/json" hidden /></label>
            <button class="abtn warn" id="aReset">مسح التغييرات</button>
          </div>
          <textarea id="aJsonOut" dir="ltr" aria-label="محتوى updates.json"></textarea>
          <p class="adim" style="margin-top:8px">يمكنك تنزيل الملف يدوياً، أو استبداله مباشرة على GitHub من القسم التالي دون فتح GitHub.</p>
        </div>

        <div class="atool" id="aGithubTool">
          <h3>استبدال updates.json على GitHub — نشر مباشر</h3>
          <p class="anote good">املأ بيانات المستودع ورمز الوصول مرة واحدة، ثم اضغط «استبدال updates.json ونشره». سترسل اللوحة الملف مباشرة إلى GitHub، فيعيد Vercel نشر الموقع تلقائياً — دون فتح GitHub ودون رفع ZIP. استخدم رمز وصول دقيق (Fine-grained PAT) بصلاحية <code>Contents: read and write</code> على هذا المستودع فقط. الرمز يبقى في متصفحك ولا يُكتب داخل الملف أو الحزمة.</p>
          <div class="agrid2" style="margin-top:12px">
            <div><label for="aGhOwner">صاحب المستودع</label><input id="aGhOwner" dir="ltr" placeholder="edanidev" /></div>
            <div><label for="aGhRepo">اسم مستودع الموقع</label><input id="aGhRepo" dir="ltr" placeholder="library-covers" /></div>
            <div><label for="aGhBranch">الفرع</label><input id="aGhBranch" dir="ltr" value="main" /></div>
            <div><label for="aGhPath">مسار الملف</label><input id="aGhPath" dir="ltr" value="updates.json" /></div>
          </div>
          <div style="margin-top:10px">
            <label for="aGhToken">رمز الوصول (Fine-grained PAT)</label>
            <div class="ainput"><span aria-hidden="true">🔑</span><input id="aGhToken" type="password" dir="ltr" autocomplete="off" placeholder="الصق رمز الوصول هنا" /></div>
          </div>
          <label class="achk" style="margin-top:10px"><input type="checkbox" id="aGhRemember" checked /> حفظ البيانات والرمز في هذه الجلسة فقط</label>
          <div class="arow" style="margin-top:12px">
            <button class="abtn alt" type="button" id="aGhTest">تجربة الاتصال</button>
            <button class="abtn alt" type="button" id="aGhSetup">⚙ تهيئة مستودع الأغلفة</button>
            <button class="abtn" type="button" id="aGhPublish">استبدال updates.json ونشره</button>
            <span class="adim" id="aGhStatus" role="status"></span>
          </div>
          <div class="aerr" id="aGhErr" role="alert"></div>
          <div class="adim" id="aGhLast"></div>
        </div>

        <div class="atool" id="aSiteTool">
          <h3>ملف تحديث الموقع — مزايا جديدة بلا إعادة رفع ZIP</h3>
          <p class="anote good">هنا تُدار مزايا الموقع نفسها من داخل المشروع: غيّر النصوص، أضف شريط إعلان أو بطاقة تنبيه أو روابط سريعة. بعد الحفظ، نزّل <code>updates.json</code> من «تصدير سريع» واستبدل <b>هذا الملف فقط</b> في مجلد النشر على Vercel أو أي استضافة ثابتة — دون إعادة رفع ملف ZIP ودون إعادة بناء الموقع. يستغرق النشر دقائق، ويمكنك تعديل المزايا مرة أخرى من هنا في أي وقت.</p>
          <div class="agrid2" style="margin-top:12px">
            <div><label for="aSiteBrand">اسم المكتبة في الترويسة</label><input id="aSiteBrand" /></div>
            <div><label for="aSiteBadge">الشارة أعلى الواجهة</label><input id="aSiteBadge" /></div>
            <div><label for="aSiteHeroTitle">عنوان الواجهة الرئيسية</label><input id="aSiteHeroTitle" /></div>
            <div><label for="aSiteFooterNote">نص التذييل</label><input id="aSiteFooterNote" /></div>
          </div>
          <div style="margin-top:10px"><label for="aSiteHeroLead">وصف الواجهة الرئيسية</label><input id="aSiteHeroLead" /></div>

          <div class="asubhead"><h3>شريط إعلان أعلى الصفحة</h3><label class="achk"><input type="checkbox" id="aAnnOn" /> مُفعّل</label></div>
          <div class="arow">
            <input class="agrow" id="aAnnText" placeholder="نص الإعلان" />
            <input id="aAnnLabel" placeholder="نص الرابط (اختياري)" style="max-width:190px" />
            <input id="aAnnHref" dir="ltr" placeholder="https://..." style="max-width:260px" />
          </div>

          <div class="asubhead"><h3>بطاقة ميزة أو تنبيه جديد</h3><label class="achk"><input type="checkbox" id="aNoticeOn" /> مُفعّلة</label></div>
          <input id="aNoticeTitle" placeholder="عنوان البطاقة" />
          <textarea id="aNoticeBody" class="asite-text" placeholder="نص البطاقة — اتركه فارغاً لإخفاء البطاقة"></textarea>

          <div class="asubhead"><h3>روابط سريعة جديدة</h3><button class="abtn alt sm" type="button" id="aAddQuick">+ رابط</button></div>
          <div id="aQuickRows"></div>
          <div class="arow" style="margin-top:12px">
            <button class="abtn" id="aSaveSite">حفظ مزايا الموقع في التحديث</button>
            <span class="adim">تظهر المزايا في الموقع فور استبدال <code>updates.json</code> على الاستضافة.</span>
          </div>
          <div class="aerr" id="aSiteErr" role="alert"></div>
        </div>

        <div class="atool">
          <h3>الكتب المحذوفة</h3>
          <div id="aDeletedList" class="asub"></div>
        </div>

        <div class="atool">
          <h3>اسم المستخدم وكلمة المرور</h3>
          <div class="anote">الموقع ثابت بلا سيرفر؛ استخدم الحقول لتوليد السطر المطلوب ثم الصقه في <code>admin-auth.js</code> وأعد البناء.</div>
          <div class="arow">
            <input class="agrow" id="aNewUser" dir="ltr" placeholder="اسم المستخدم الجديد" />
            <button class="abtn alt" id="aMakeUser">توليد المستخدم</button>
          </div>
          <div class="arow" style="margin-top:8px">
            <input class="agrow" id="aNewPass" type="password" dir="ltr" placeholder="كلمة المرور الجديدة" />
            <button class="abtn alt" id="aMakeHash">توليد Hash</button>
          </div>
        </div>

        <div class="atool">
          <h3>استعادة كلمة المرور</h3>
          <div class="anote">اختر عبارة سرية واحتفظ بها. إن تركت <code>recovery</code> فارغاً فستُعطّل الاستعادة.</div>
          <div class="arow">
            <input class="agrow" id="aRecPhraseSet" dir="ltr" placeholder="عبارة الاستعادة السرية" />
            <button class="abtn alt" id="aMakeRec">توليد hash الاستعادة</button>
          </div>
          <textarea id="aConfigOut" dir="ltr" readonly aria-label="إعدادات admin-auth.js"></textarea>
          <div class="arow">
            <button class="abtn" id="aCopyConfig">⧉ نسخ الإعدادات كاملة</button>
            <span class="adim">الصق الأسطر في كائن <code>config</code> داخل <code>admin-auth.js</code>.</span>
          </div>
        </div>
      </section>

    </div>
  </div>
</div>

<div class="amodal" id="aModal" hidden>
  <div class="acard amodal-card">
    <div class="apanel-head"><div><div class="aeyebrow">الفهرس</div><h2 id="aModalTitle">كتاب جديد</h2></div></div>
    <form id="aBookForm">
      <div class="agrid2">
        <div><label for="af_t">العنوان *</label><input id="af_t" required /></div>
        <div><label for="af_au">المؤلف</label><input id="af_au" /></div>
        <div><label for="af_pub">دار النشر</label><input id="af_pub" /></div>
        <div><label for="af_ser">السلسلة</label><input id="af_ser" /></div>
        <div><label for="af_f">الصيغة</label><input id="af_f" placeholder="pdf / cbr" /></div>
        <div><label for="af_cover">رابط الغلاف (اختياري)</label><input id="af_cover" list="aCoverFiles" dir="ltr" placeholder="https://example.com/cover.jpg" /></div>
      </div>
      <datalist id="aCoverFiles"></datalist>
      <label for="af_d">رابط التحميل (MediaFire)</label><input id="af_d" dir="ltr" />
      <label for="af_src">رابط الصفحة الأصلية</label><input id="af_src" dir="ltr" />
      <div class="arow" style="margin-top:10px">
        <button class="abtn alt" type="button" id="aCheckCurrent">فحص رابطي هذا الكتاب</button>
        <button class="abtn alt" type="button" id="aCheckAllSrc">فحص كل الروابط الأصلية</button>
      </div>
      <div class="aerr" id="aFormErr"></div>
      <div class="arow amodal-actions">
        <button type="button" class="abtn alt" id="aCancelModal">إلغاء</button>
        <button type="submit" class="abtn" id="aSaveAnother">حفظ وإضافة آخر</button>
        <button type="submit" class="abtn">حفظ الكتاب</button>
      </div>
    </form>
  </div>
</div>

<div class="amodal" id="aBulkModal" hidden>
  <div class="acard amodal-card">
    <div class="apanel-head"><div><div class="aeyebrow">الفهرس</div><h2>إضافة عدة كتب دفعة واحدة</h2></div></div>
    <form id="aBulkForm">
      <div class="abulk-help">
        اكتب <b>كتاباً في كل سطر</b> بالترتيب التالي (يمكنك ترك أي حقل فارغ):<br />
        <code>العنوان | المؤلف | الدار | السلسلة | الصيغة | رابط التحميل | الصفحة الأصلية | رابط الغلاف</code><br />
        يقبل أيضاً الأعمدة مفصولة بـ <code>Tab</code> عند اللصق من Excel أو جدول. رابط الغلاف إن وُجد يجب أن يكون رابطاً كاملاً يبدأ بـ <code>https://</code>.
      </div>
      <textarea id="aBulkText" class="abulk-text" dir="rtl" placeholder="كتاب جديد | مؤلف | دار النشر | السلسلة | pdf | https://download... | https://source... | https://cover..."></textarea>
      <div class="arow" style="margin-top:8px"><span class="apill aok" id="aBulkCount">0 كتاب</span><span class="adim">الأسطر التي تبدأ بـ # تُتجاهل.</span></div>
      <div class="aerr" id="aBulkErr" role="alert"></div>
      <div class="arow amodal-actions">
        <button type="button" class="abtn alt" id="aBulkCancel">إلغاء</button>
        <button type="submit" class="abtn">إضافة الكتب</button>
      </div>
    </form>
  </div>
</div>

<div class="amodal" id="aContribModal" hidden>
  <div class="acard amodal-card">
    <div class="apanel-head"><div><div class="aeyebrow">المساهمات والمفقودات</div><h2>مساهمة جديدة للمراجعة</h2></div></div>
    <form id="aContribForm">
      <div class="agrid2">
        <div><label for="aCnTitle">عنوان الكتاب *</label><input id="aCnTitle" required /></div>
        <div><label for="aCnByName">اسم المساهم</label><input id="aCnByName" placeholder="مثال: أحمد المنصور" /></div>
      </div>
      <label for="aCnLink">رابط التحميل (MediaFire أو أي رابط مباشر)</label><input id="aCnLink" dir="ltr" placeholder="https://..." />
      <label for="aCnCover">رابط الغلاف (اختياري — https كامل)</label><input id="aCnCover" dir="ltr" placeholder="https://..." />
      <div class="aerr" id="aCnErr" role="alert"></div>
      <div class="arow amodal-actions"><button type="button" class="abtn alt" id="aCnCancel">إلغاء</button><button type="submit" class="abtn">إضافة للمراجعة</button></div>
    </form>
  </div>
</div>

<div class="amodal" id="aLinkModal" hidden>
  <div class="acard amodal-card">
    <div class="apanel-head"><div><div class="aeyebrow">سد الفجوة</div><h2>إرفاق رابط بكتاب مفقود</h2><p class="asub" id="aLinkBookTitle"></p></div></div>
    <form id="aLinkForm">
      <label for="aLkUrl">رابط التحميل *</label><input id="aLkUrl" dir="ltr" placeholder="https://..." />
      <label for="aLkCover">رابط غلاف خارجي (اختياري)</label><input id="aLkCover" dir="ltr" placeholder="https://..." />
      <div class="aerr" id="aLkErr" role="alert"></div>
      <div class="arow amodal-actions"><button type="button" class="abtn alt" id="aLkCancel">إلغاء</button><button type="submit" class="abtn">حفظ واعتماد الرابط</button></div>
    </form>
  </div>
</div>

<div class="atoast" id="aToast" role="status"></div>`;

    const $ = id => ROOT.querySelector('#' + id);
    const $$ = sel => Array.from(ROOT.querySelectorAll(sel));
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const clone = o => JSON.parse(JSON.stringify(o || {}));
    const nf = n => Number(n || 0).toLocaleString('ar-EG');

    const topicNames = () => (((window.CATALOG_RAW || window.CATALOG || {}).stats || {}).topicRules || []);
    const isBroken = b => !b.d || !!b.miss;
    const fmtLabel = f => ({ pdf: 'PDF', cbr: 'CBR', cbz: 'CBZ', djvu: 'DJVU', rar: 'RAR', mp3: 'MP3' }[String(f || '').toLowerCase()] || '—');
    const AGE_GROUPS = [
      { name: 'براعم الروضة', note: '٣ - ٦ سنوات', topics: ['حكايات ما قبل النوم', 'فنون و رياضات', 'آداب وسلوكيات'] },
      { name: 'الناشئة الصغار', note: '٧ - ١١ سنة', topics: ['حكايات سحرية', 'عالم الحيوانات', 'البيئة والحياة'] },
      { name: 'اليافعون', note: '١٢ - ١٦ سنة', topics: ['روايات عالمية', 'سير الأعلام', 'التاريخ والجغرافيا'] },
      { name: 'موسوعات ومجلات', note: 'كافة الأعمار', topics: ['علوم وتكنولوجيا', 'اسلاميات', 'سلاسل مميزة'] }
    ];
    function ageGroupOf(b) {
      const names = topicNames();
      const first = (b.tp || []).map(i => names[i]).find(Boolean) || '';
      for (const g of AGE_GROUPS) if (g.topics.indexOf(first) >= 0) return g;
      return AGE_GROUPS[3];
    }

    const COVER_FILES = [];
    const LS_KEY = 'yll_admin_state_v1';
    const LS_CHECK = 'yll_linkcheck_v1';
    const LS_CACHE = 'yll_linkcache_v1';
    const LS_TAB = 'yll_admin_tab';
    const LS_GH = 'yll_admin_github_v1';
    const SS_GH_TOKEN = 'yll_admin_gh_token';
    const LS_CONTRIB = 'yll_contrib_queue_v1';
    const LS_REJECT = 'yll_missing_rejected_v1';
    const GH_API = 'https://api.github.com';
    const GH_COVER_FILES = Array.from({ length: 65 }, (_, i) => 'sh_' + String(i + 1).padStart(3, '0') + '.webp');
    const GH_RAW_BASE = 'https://raw.githubusercontent.com/edanidev/library-covers/main/covers/';
    const GH_SETUP_URLS = GH_COVER_FILES.map(f => GH_RAW_BASE + f).join('\n') + '\n';
    const GH_SETUP_README = [
      '# مكتبة أغلفة الكتب — CDN',
      '',
      'هذا المستودع يخزّن أغلفة كتب مكتبة الأطفال والناشئة داخل مجلد covers/.',
      'يحتوي حالياً على 65 غلافاً WebP من sh_001.webp إلى sh_065.webp.',
      'المستودع عام، والفرع الافتراضي main.',
      '',
      '## صيغة الرابط',
      'بعد رفع صورة مثل covers/sh_001.webp استخدم رابطها الخام الكامل:',
      '',
      'https://raw.githubusercontent.com/edanidev/library-covers/main/covers/sh_001.webp',
      '',
      'لا حاجة إلى أي CDN، ولا إلى تعديل covers.js في موقع المكتبة.',
      'الموقع يقرأ الأغلفة من قسم covers في updates.json فقط.',
      '',
      '## إضافة غلاف لكتاب موجود',
      '1. ارفع الصورة إلى مجلد covers/ واعمل Commit على main.',
      '2. افتح الصورة في GitHub واضغط Raw، ثم انسخ الرابط الكامل.',
      '3. في لوحة إدارة الموقع: تبويب الأغلفة، ابحث باسم الكتاب أو رقمه #id.',
      '4. الصق الرابط في حقل رابط الغلاف واضغط حفظ.',
      '5. من تبويب الإعدادات انشر updates.json أو صدّره وارفعه إلى الاستضافة.',
      '6. افتح الكتاب في الواجهة العامة؛ سيظهر الغلاف بدل الغلاف قريباً.',
      '',
      '## روابط الأغلفة المتاحة',
      'قائمة الروابط الجاهزة موجودة في ملف cover-urls.txt في جذر المستودع.',
      '',
      '## نصائح',
      '- لا تحذف صورة ما زال رابطها مستخدماً في updates.json.',
      '- لا تضع الصور داخل ZIP الموقع؛ الحزمة تبقى بلا أغلفة مضمّنة.',
      '- الصيغة المفضلة WebP أو JPG بنسبة 3:4.'
    ].join('\n') + '\n';

    const SITE_KEYS = ['brand', 'badge', 'heroTitle', 'heroLead', 'footerNote'];
    const cleanSiteUrl = u => { const s = String(u == null ? '' : u).trim(); return /^https?:\/\//i.test(s) ? s : ''; };
    function normalizeSite(s) {
      s = s && typeof s === 'object' ? s : {};
      const text = {};
      Object.keys(s.text || {}).forEach(k => {
        if (SITE_KEYS.indexOf(k) < 0) return;
        const v = String(s.text[k] == null ? '' : s.text[k]).trim().slice(0, 300);
        if (v) text[k] = v;
      });
      const a = s.announcement || {}, n = s.notice || {};
      return {
        text: text,
        announcement: {
          enabled: !!a.enabled,
          text: String(a.text || '').trim().slice(0, 300),
          href: cleanSiteUrl(a.href),
          linkLabel: String(a.linkLabel || '').trim().slice(0, 60)
        },
        notice: {
          enabled: !!n.enabled,
          title: String(n.title || '').trim().slice(0, 120),
          body: String(n.body || '').trim().slice(0, 600)
        },
        quickLinks: (Array.isArray(s.quickLinks) ? s.quickLinks : []).slice(0, 12).map(x => ({
          label: String((x && x.label) || '').trim().slice(0, 60), href: cleanSiteUrl(x && x.href)
        })).filter(x => x.label && x.href)
      };
    }

    let state = { books: [], edit: {}, delete: [], covers: {}, site: normalizeSite({}) };
    let publishedSnapshot = JSON.stringify(state);
    let remoteReadme = '';
    let baseBooks = [], baseCovers = {}, books = [], covers = {}, nextId = 1;
    let page = { books: 1, covers: 1, links: 1, series: 1, categories: 1 };
    const PER = 20;
    const chk = { running: false, stop: false, tasks: [], done: 0, cached: 0 };
    let checkCache = {};
    const TABS = ['dashboard', 'books', 'series', 'contributions', 'categories', 'covers', 'links', 'tools'];
    let currentTab = 'dashboard', chartMode = 'titles', contribTab = 'pending';
    const coverCheck = {};
    let coversRunning = false;
    let contributions = [], rejectedMissing = new Set();
    let flashRow = null, flashTimer = null, lastFocus = null;
    try { const t = localStorage.getItem(LS_TAB); if (TABS.indexOf(t) >= 0) currentTab = t; } catch (e) {}

    function toast(msg, type) {
      const t = $('aToast');
      t.textContent = (type === 'error' ? '⚠ ' : type === 'ok' ? '✓ ' : '') + msg;
      t.className = 'atoast show' + (type ? ' t-' + type : '');
      clearTimeout(t._t);
      t._t = setTimeout(() => t.classList.remove('show'), 2400);
    }
    function downloadBlob(blob, name) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 8000);
    }
    function debounce(fn, ms) {
      let t;
      return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(null, a), ms); };
    }
    function normalize(p) {
      p = p || {};
      return {
        books: Array.isArray(p.books) ? p.books.filter(b => b && b.t) : [],
        edit: (p.edit && typeof p.edit === 'object') ? p.edit : {},
        delete: Array.isArray(p.delete) ? p.delete.map(Number).filter(Boolean) : [],
        covers: (p.covers && typeof p.covers === 'object')
          ? Object.fromEntries(Object.entries(p.covers)
              .map(([k, v]) => [k, String(v == null ? '' : v).trim()])
              .filter(([, v]) => /^(data:|blob:|https?:|\/)/i.test(v)))
          : {},
        site: normalizeSite(p.site)
      };
    }
    function saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { toast('تعذر الحفظ المحلي', 'error'); } }
    function rebuild() {
      const del = new Set(state.delete.map(Number));
      const byId = new Map();
      books = [];
      baseBooks.forEach(b => {
        if (!del.has(+b.id)) { const x = clone(b); byId.set(+x.id, x); books.push(x); }
      });
      Object.keys(state.edit).forEach(id => {
        const x = byId.get(+id);
        if (!x) return;
        Object.assign(x, clone(state.edit[id]));
        x.id = +id; x.d = x.d || ''; x.miss = !!x.miss;
      });
      state.books.forEach(u => {
        const id = +u.id;
        if (!id || byId.has(id)) return;
        const x = clone(u); x.id = id; x.d = x.d || '';
        x.miss = (x.miss !== undefined ? !!x.miss : !x.d);
        byId.set(id, x); books.push(x);
      });
      covers = Object.assign({}, baseCovers, state.covers);
      nextId = books.reduce((m, b) => Math.max(m, +b.id || 0), 0) + 1;
      renderStats(); renderAll();
    }
    function coverUrl(b) {
      const f = b && covers[b.id];
      return f ? (safeHttps(f) || null) : null;
    }
    function match(b, q) {
      if (!q) return true;
      q = q.trim().toLowerCase();
      return [b.id, b.t, b.au, b.pub, b.ser, b.d, b.src].some(v => String(v || '').toLowerCase().includes(q));
    }
    function filteredBooks() {
      const q = $('aQBooks').value.trim();
      const st = $('aLinkFilter').value, pub = $('aPubFilter').value;
      const topic = $('aTopicFilter').value, fmt = $('aFormatFilter').value;
      const names = topicNames();
      return books.filter(b => {
        if (!match(b, q)) return false;
        if (st === 'broken' && !isBroken(b)) return false;
        if (st === 'ok' && isBroken(b)) return false;
        if (pub !== 'all' && String(b.pub || '') !== pub) return false;
        if (topic !== 'all' && !(b.tp || []).some(i => names[i] === topic)) return false;
        if (fmt === 'missing' && !isBroken(b)) return false;
        if (fmt !== 'all' && fmt !== 'missing' && String(b.f || '').toLowerCase() !== fmt) return false;
        return true;
      });
    }
    function fillFilterOptions() {
      const pubs = Array.from(new Set(books.map(b => String(b.pub || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ar')).slice(0, 120);
      $('aPubFilter').innerHTML = '<option value="all">دار النشر: الكل</option>' + pubs.map(p => '<option value="' + esc(p) + '">' + esc(p) + '</option>').join('');
      $('aTopicFilter').innerHTML = '<option value="all">الفئة العمرية: الكل</option>' + topicNames().map(n => '<option value="' + esc(n) + '">' + esc(n) + '</option>').join('');
    }
    function pager(el, key, total, cb) {
      const pages = Math.max(1, Math.ceil(total / PER));
      page[key] = Math.min(Math.max(1, page[key]), pages);
      const from = total ? (page[key] - 1) * PER + 1 : 0;
      const to = Math.min(page[key] * PER, total);
      el.innerHTML = '<button class="abtn alt sm" data-p="prev"' + (page[key] <= 1 ? ' disabled' : '') + '>‹ السابق</button>' +
        '<span class="apager-info">' + nf(from) + '–' + nf(to) + ' من ' + nf(total) + '</span>' +
        '<button class="abtn alt sm" data-p="next"' + (page[key] >= pages ? ' disabled' : '') + '>التالي ›</button>';
      el.querySelectorAll('button').forEach(b => b.onclick = () => { page[key] += b.dataset.p === 'next' ? 1 : -1; cb(); });
    }
    function markFlash(id) {
      flashRow = id;
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => { flashRow = null; renderActive(); }, 900);
    }
    function renderStats() {
      const total = books.length;
      const ready = books.filter(b => !isBroken(b)).length;
      const missing = total - ready;
      const series = new Set(books.map(b => String(b.ser || '').trim()).filter(Boolean)).size;
      $('aTotal').textContent = nf(total);
      $('aReady').textContent = nf(ready);
      $('aSeriesCount').textContent = nf(series);
      $('aMissing').textContent = nf(missing);
      $('aTotalNote').textContent = state.books.length ? '+' + nf(state.books.length) + ' عنوان مضاف محلياً' : 'من الفهرس الأساسي';
      $('aReadyNote').textContent = total ? Math.round(ready / total * 100) + '% جاهز' : '—';
      $('aSeriesNote').textContent = new Set(books.map(b => String(b.pub || '').trim()).filter(Boolean)).size + ' دار نشر';
      $('aMissingNote').textContent = 'يتطلب مراجعة';
      const dirty = JSON.stringify(payload()) !== publishedSnapshot;
      $('aDirty').hidden = !dirty;
      const dot = $('aNotifyDot');
      if (dot) dot.hidden = !(dirty || missing);
    }
    function renderNotifications() {
      const menu = $('aNotifyMenu'); if (!menu) return;
      const broken = chk.tasks.filter(t => t.status === 'broken').length;
      const missing = books.filter(isBroken).length;
      const dirty = JSON.stringify(payload()) !== publishedSnapshot;
      const items = [];
      if (broken) items.push({ go: 'links', text: nf(broken) + ' روابط تالفة بحاجة للمراجعة' });
      if (missing) items.push({ go: 'contributions', text: nf(missing) + ' عنوان بلا ملف — سد الفجوة متاح الآن' });
      if (dirty) items.push({ go: 'tools', text: 'لديك تعديلات لم تُنشر بعد في updates.json' });
      menu.innerHTML = items.length ? '<b>الإشعارات</b>' + items.map(x =>
        '<button type="button" data-go="' + x.go + '">' + esc(x.text) + ' ←</button>').join('') : '<div class="adim">لا توجد إشعارات حالياً</div>';
      menu.querySelectorAll('button').forEach(b => b.onclick = () => { menu.hidden = true; activateTab(b.dataset.go); });
    }
    function renderBooks() {
      const list = filteredBooks();
      const part = list.slice((page.books - 1) * PER, page.books * PER);
      $('aRowsBooks').innerHTML = part.map(b => {
        const ok = !b.miss && b.d;
        const cov = coverUrl(b);
        return '<tr' + (flashRow === b.id ? ' class="aflash"' : '') + '>' +
          '<td class="adim adir">' + esc(b.id) + '</td>' +
          '<td><b>' + esc(b.t) + '</b>' + (b.au ? '<div class="adim">' + esc(b.au) + '</div>' : '') + '</td>' +
          '<td>' + esc(b.pub || '—') + (b.ser ? '<div class="adim">' + esc(b.ser) + '</div>' : '') + '</td>' +
          '<td><span class="apill ' + (ok ? 'aok' : 'abad') + '">' + (ok ? 'متاح' : 'مفقود') + '</span></td>' +
          '<td>' + (cov ? '<img class="athumb" src="' + esc(cov) + '" alt="" />' : '<span class="adim">متجهي</span>') + '</td>' +
          '<td class="anowrap"><button class="abtn alt sm" data-act="edit" data-id="' + b.id + '">تعديل</button> ' +
          '<button class="abtn warn sm" data-act="del" data-id="' + b.id + '">حذف</button></td></tr>';
      }).join('') || emptyRow(6, $('aQBooks').value.trim() ? 'لا نتائج مطابقة للبحث' : 'لا توجد كتب');
      $('aRowsBooks').querySelectorAll('button').forEach(btn => btn.onclick = () => {
        const id = +btn.dataset.id;
        if (btn.dataset.act === 'edit') openModal(id); else deleteBook(id);
      });
      pager($('aPagerBooks'), 'books', list.length, renderBooks);
    }

    function collectGroups(kind) {
      const m = new Map();
      books.forEach(b => {
        const keys = kind === 'series' ? [b.ser, b.pub] : [b.au, ...(b.tp || []).map(i => topicNames()[i])];
        keys.forEach((raw, i) => {
          const name = String(raw || '').trim();
          if (!name) return;
          const type = kind === 'series' ? (i === 0 ? 'سلسلة' : 'دار نشر') : (i === 0 ? 'مؤلف' : 'تصنيف');
          const key = type + '\u0000' + name;
          if (!m.has(key)) m.set(key, { name: name, type: type, total: 0, ready: 0 });
          const g = m.get(key); g.total++; if (!isBroken(b)) g.ready++;
        });
      });
      return Array.from(m.values()).filter(g => g.name && g.name !== 'all').sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'ar'));
    }
    function showBooksFor(text) {
      $('aQBooks').value = text;
      ['aLinkFilter', 'aPubFilter', 'aTopicFilter', 'aFormatFilter'].forEach(id => $(id).value = 'all');
      page.books = 1;
      activateTab('books');
      renderBooks();
      toast('عرض الكتب المرتبطة بـ ' + text, 'ok');
    }
    function renderGroupTable(rowsEl, pagerEl, key, q) {
      const list = rowsEl === $('aRowsSeries') ? collectGroups('series') : collectGroups('categories');
      const found = q ? list.filter(g => g.name.toLowerCase().includes(q) || g.type.includes(q)) : list;
      const part = found.slice((page[key] - 1) * PER, page[key] * PER);
      rowsEl.innerHTML = part.map(g =>
        '<tr><td><b>' + esc(g.name) + '</b></td><td><span class="apill ' + (g.type === 'مؤلف' || g.type === 'سلسلة' ? 'aok' : 'aunk') + '">' + esc(g.type) + '</span></td>' +
        '<td class="adir">' + nf(g.total) + '</td><td class="adir">' + nf(g.ready) + '</td><td class="adir">' + nf(g.total - g.ready) + '</td>' +
        '<td class="anowrap"><button class="abtn alt sm" data-show="' + esc(g.name) + '">عرض الكتب</button></td></tr>'
      ).join('') || emptyRow(6, 'لا توجد نتائج مطابقة');
      rowsEl.querySelectorAll('button[data-show]').forEach(b => b.onclick = () => showBooksFor(b.dataset.show));
      pager(pagerEl, key, found.length, () => renderGroupTable(rowsEl, pagerEl, key, q));
    }
    function renderSeries() {
      const list = collectGroups('series');
      $('aSeriesBadge').textContent = nf(list.length) + ' مجموعة';
      renderGroupTable($('aRowsSeries'), $('aPagerSeries'), 'series', $('aQSeries').value.trim().toLowerCase());
    }
    function renderCategories() {
      const list = collectGroups('categories');
      $('aCatsBadge').textContent = nf(list.length) + ' تصنيف';
      renderGroupTable($('aRowsCategories'), $('aPagerCategories'), 'categories', $('aQCategories').value.trim().toLowerCase());
    }
    function renderDashboard() {
      const broken = chk.tasks.filter(t => t.status === 'broken').length;
      const missing = books.filter(isBroken).length;
      const coverIds = Object.keys(covers).filter(id => safeHttps(covers[id]));
      const badCovers = coverIds.filter(id => coverCheck[id] && coverCheck[id].status === 'broken').length;
      $('aDashAlertText').textContent = 'تم فحص ' + nf(chk.tasks.length) + ' رابطاً · ' + nf(broken) + ' رابطاً وملفاً بحاجة للمراجعة · ' + nf(missing) + ' عنوان بلا ملف.';
      $('aDashBrokenN').textContent = nf(broken);
      $('aQueueBrokenN').textContent = nf(broken);
      $('aQueueMissingN').textContent = nf(missing);
      $('aQueueCoversN').textContent = nf(badCovers || coverIds.length);
      $('aQueueContribN').textContent = nf(contributions.length);
      const groups = AGE_GROUPS.map(g => {
        const members = books.filter(b => ageGroupOf(b) === g);
        return { name: g.name, note: g.note, total: members.length, ready: members.filter(b => !isBroken(b)).length };
      });
      const max = Math.max(1, ...groups.map(g => Math.max(g.total, g.ready)));
      $('aAgeBars').innerHTML = groups.map(g => {
        const v = chartMode === 'ready' ? g.ready : g.total;
        return '<div class="abar"><span>' + esc(g.name) + '</span><div class="abar-track"><i style="width:' + Math.max(3, Math.round(v / max * 100)) + '%"></i></div><b>' + nf(v) + '</b><small>' + esc(g.note) + '</small></div>';
      }).join('');
      $('aChartTotal').textContent = 'الإجمالي: ' + nf(groups.reduce((s, g) => s + (chartMode === 'ready' ? g.ready : g.total), 0)) + (chartMode === 'ready' ? ' ملف متاح' : ' عنوان');
      const fmt = {};
      books.forEach(b => {
        if (isBroken(b)) fmt.missing = (fmt.missing || 0) + 1;
        else { const k = String(b.f || '').toLowerCase() || 'other'; fmt[k] = (fmt[k] || 0) + 1; }
      });
      const total = Math.max(1, books.length);
      const pct = Math.round(books.filter(b => !isBroken(b)).length / total * 100);
      $('aFmtPct').textContent = pct + '%';
      $('aFmtDonut').style.background = 'conic-gradient(var(--teal) 0 ' + pct + '%, #fff3dc ' + pct + '% 100%)';
      const rows = [['pdf', 'PDF'], ['cbr', 'CBR'], ['cbz', 'CBZ'], ['missing', 'مفقود']];
      $('aFmtRows').innerHTML = rows.map(([k, label]) => {
        const n = fmt[k] || 0, p = Math.round(n / total * 100);
        return '<div class="afmt-row"><span>' + label + '</span><div class="afmt-track"><i class="' + (k === 'missing' ? 'miss' : '') + '" style="width:' + p + '%"></i></div><b>' + p + '%</b></div>';
      }).join('');
      const added = state.books.slice(-4).reverse();
      const tail = books.filter(b => !state.books.some(x => +x.id === +b.id)).slice(-4).reverse();
      const latest = added.concat(tail).slice(0, 6);
      $('aDashRows').innerHTML = latest.map(b =>
        '<tr><td><b>' + esc(b.t) + '</b><div class="adim">' + esc(b.au || ('#' + b.id)) + '</div></td>' +
        '<td>' + esc(b.pub || '—') + '</td><td>' + esc(b.ser || '—') + '</td><td>' + esc(fmtLabel(b.f)) + '</td>' +
        '<td><span class="apill ' + (isBroken(b) ? 'abad' : 'aok') + '">' + (isBroken(b) ? 'ملف مفقود' : 'جاهز للتحميل') + '</span></td>' +
        '<td class="anowrap"><button class="abtn alt sm" data-detail="' + b.id + '">تفاصيل</button> <button class="abtn sm" data-edit="' + b.id + '">تعديل</button> ' +
        (b.d ? '<a class="abtn alt sm" href="' + esc(b.d) + '" target="_blank" rel="noopener noreferrer">تنزيل</a>' : '') + '</td></tr>'
      ).join('') || emptyRow(6, 'لا توجد كتب');
      $('aDashRows').querySelectorAll('button[data-edit]').forEach(b => b.onclick = () => openModal(+b.dataset.edit));
      $('aDashRows').querySelectorAll('button[data-detail]').forEach(b => b.onclick = () => {
        const book = books.find(x => +x.id === +b.dataset.detail);
        if (book) toast(book.t + ' · ' + (book.pub || 'دار غير محددة') + ' · ' + fmtLabel(book.f));
      });
    }

    function emptyRow(cols, msg) { return '<tr><td colspan="' + cols + '" class="aempty">◌ ' + msg + '</td></tr>'; }

    function loadContrib() {
      try { contributions = JSON.parse(localStorage.getItem(LS_CONTRIB) || '[]') || []; } catch (e) { contributions = []; }
      try { rejectedMissing = new Set(JSON.parse(localStorage.getItem(LS_REJECT) || '[]') || []); } catch (e) { rejectedMissing = new Set(); }
    }
    function saveContrib() {
      try { localStorage.setItem(LS_CONTRIB, JSON.stringify(contributions)); } catch (e) {}
      try { localStorage.setItem(LS_REJECT, JSON.stringify(Array.from(rejectedMissing))); } catch (e) {}
    }
    function renderContributions() {
      const missing = books.filter(b => isBroken(b) && !rejectedMissing.has(+b.id));
      const ready = books.filter(b => !isBroken(b)).length;
      const wanted = Math.max(1, books.length + missing.length);
      const pct = Math.round(ready / wanted * 100);
      $('aContribBanner').textContent = 'مبادرة إثراء المحتوى — ' + nf(contributions.length) + ' مساهمة بانتظار المراجعة';
      $('aContribApproved').textContent = '✓ ' + nf(state.books.length) + ' مساهمة معتمدة محلياً';
      $('aContribGap').textContent = '⚠ ' + nf(missing.length) + ' كتاباً مفقوداً';
      $('aGapPct').textContent = pct + '% مكتمل';
      $('aGapCenter').textContent = pct + '%';
      $('aGapText').textContent = 'تم توفير ' + nf(ready) + ' كتاباً من أصل ' + nf(wanted) + ' عنواناً مطلوباً في القائمة.';
      $('aGapDonut').style.background = 'conic-gradient(var(--teal) 0 ' + pct + '%, #fdeaed ' + pct + '% 100%)';
      $('aPendingBadge').textContent = nf(contributions.length);
      $('aMissingBadge').textContent = nf(missing.length);
      $('aPanelPending').hidden = contribTab !== 'pending';
      $('aPanelMissing').hidden = contribTab !== 'missing';
      $$('#aContribTabs button').forEach(b => {
        const on = b.dataset.ctab === contribTab;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      const sort = $('aContribSort').value;
      const sorted = missing.slice().sort((a, b) => sort === 'd' ? String(a.d || '').localeCompare(String(b.d || '')) : sort === 'missing' ? (+b.miss) - (+a.miss) : b.id - a.id);
      $('aContribRows').innerHTML = contributions.length ? contributions.map((c, i) =>
        '<div class="acontr-card"><div class="acontr-side"><span class="apill ' + (c.link ? 'aok' : 'aunk') + '">' + (c.link ? '🔗 رابط MediaFire' : '📄 ملف مفقود') + '</span><small class="adim">' + esc(c.at || '') + '</small></div>' +
        '<div class="acontr-main"><b>' + esc(c.title) + '</b><div class="adim">المساهم: <strong>' + esc(c.by || 'غير مسمى') + '</strong></div>' +
        (c.link ? '<a class="acontr-link" href="' + esc(c.link) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(c.link.slice(0, 70)) + '</a>' : '<span class="adim">بانتظار إرفاق رابط التحميل</span>') + '</div>' +
        '<div class="acontr-actions"><button class="abtn alt sm" data-rej="' + i + '">✕ رفض</button><button class="abtn sm" data-appr="' + i + '">✓ اعتماد ونشر</button></div></div>'
      ).join('') : '<div class="aempty">◌ لا توجد مساهمات قيد المراجعة — أضف مساهمة جديدة أو اعتمد واحدة من القائمة.</div>';
      $('aContribRows').querySelectorAll('button[data-appr]').forEach(b => b.onclick = () => approveContribution(+b.dataset.appr));
      $('aContribRows').querySelectorAll('button[data-rej]').forEach(b => b.onclick = () => rejectContribution(+b.dataset.rej));
      $('aMissingRows').innerHTML = sorted.slice(0, 60).map(b =>
        '<div class="acontr-card"><div class="acontr-side"><span class="apill abad">⚠ مفقود</span><small class="adim">#' + esc(b.id) + '</small></div>' +
        '<div class="acontr-main"><b>' + esc(b.t) + '</b><div class="adim">' + esc(b.ser || b.pub || 'بدون سلسلة') + '</div><div class="adim">الحالة: ' + (b.d ? 'رابط تالف' : 'ملف مفقود') + '</div></div>' +
        '<div class="acontr-actions"><button class="abtn sm" data-attach="' + b.id + '">إرفاق رابط</button><button class="abtn alt sm" data-ignore="' + b.id + '">تجاهل</button></div></div>'
      ).join('') || '<div class="aempty">◌ لا توجد كتب مفقودة بعد المراجعة.</div>';
      $('aMissingMore').textContent = sorted.length > 60 ? 'يُعرض 60 عنواناً من أصل ' + nf(sorted.length) + ' — استخدم البحث في تبويب إدارة الكتب للوصول إلى البقية.' : '';
      $('aMissingRows').querySelectorAll('button[data-attach]').forEach(b => b.onclick = () => openLinkModal(+b.dataset.attach));
      $('aMissingRows').querySelectorAll('button[data-ignore]').forEach(b => b.onclick = () => {
        rejectedMissing.add(+b.dataset.ignore); saveContrib(); renderContributions(); toast('تم تجاهل العنوان في هذه المراجعة', 'ok');
      });
    }
    function approveContribution(i) {
      const c = contributions[i]; if (!c) return;
      const id = nextId++;
      const obj = { id: id, t: c.title, au: '', pub: '', ser: '', f: c.f || 'pdf', d: c.link || '', src: '', tp: [], miss: !c.link };
      state.books.push(obj);
      if (safeHttps(c.cover)) state.covers[id] = safeHttps(c.cover);
      contributions.splice(i, 1);
      saveContrib(); commit();
      renderContributions(); renderStats();
      toast('تم اعتماد المساهمة وإضافة الكتاب للفهرس', 'ok');
    }
    function rejectContribution(i) {
      if (!contributions[i]) return;
      contributions.splice(i, 1); saveContrib(); renderContributions(); toast('تم رفض المساهمة', 'ok');
    }
    function validHttp(v) { return /^https?:\/\//i.test(String(v || '').trim()); }
    function safeHttps(v) {
      const s = String(v || '').trim();
      if (!/^https:\/\//i.test(s)) return '';
      try { const u = new URL(s); return (u.protocol === 'https:' && u.hostname && !u.username && !u.password) ? s : ''; }
      catch (e) { return ''; }
    }
    function openContribModal() {
      lastFocus = document.activeElement;
      $('aCnTitle').value = ''; $('aCnByName').value = ''; $('aCnLink').value = ''; $('aCnCover').value = ''; $('aCnErr').textContent = '';
      $('aContribModal').hidden = false; $('aCnTitle').focus();
    }
    function closeContribModal() { $('aContribModal').hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
    function openLinkModal(id) {
      const b = books.find(x => +x.id === +id); if (!b) return;
      lastFocus = document.activeElement;
      $('aLinkModal').dataset.id = id;
      $('aLinkBookTitle').textContent = b.t + ' · #' + b.id;
      $('aLkUrl').value = b.d || ''; $('aLkCover').value = covers[b.id] || ''; $('aLkErr').textContent = '';
      $('aLinkModal').hidden = false; $('aLkUrl').focus();
    }
    function closeLinkModal() { $('aLinkModal').hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

    function renderCovers() {
      const list = books.filter(b => match(b, $('aQCovers').value));
      const part = list.slice((page.covers - 1) * PER, page.covers * PER);
      $('aRowsCovers').innerHTML = part.map(b => {
        const cur = covers[b.id] || '', cov = coverUrl(b), st = coverCheck[b.id];
        const status = !cov ? '<span class="adim">—</span>'
          : st ? '<span class="apill ' + (st.status === 'ok' ? 'aok' : st.status === 'broken' ? 'abad' : 'aunk') + '">' +
              (st.status === 'ok' ? 'سليم' : st.status === 'broken' ? 'تالف' : 'غير مؤكد') + '</span>' +
              (st.code ? '<div class="adim">' + esc(st.code) + '</div>' : '')
          : '<span class="apill aunk">لم يُفحص</span>';
        return '<tr' + (flashRow === b.id ? ' class="aflash"' : '') + '>' +
          '<td>' + (cov ? '<img class="athumb" src="' + esc(cov) + '" alt="" />' : '<span class="adim">—</span>') + '</td>' +
          '<td><b>' + esc(b.t) + '</b><div class="adim">#' + esc(b.id) + '</div></td>' +
          '<td><input id="acov-' + b.id + '" dir="ltr" value="' + esc(cur) + '" placeholder="https://..." /></td>' +
          '<td>' + status + '</td>' +
          '<td class="anowrap"><button class="abtn sm" data-act="upload" data-id="' + b.id + '">تغيير الغلاف</button> ' +
          '<button class="abtn alt sm" data-act="save" data-id="' + b.id + '">حفظ</button> ' +
          '<button class="abtn alt sm" data-act="clear" data-id="' + b.id + '">إزالة</button></td></tr>';
      }).join('') || emptyRow(5, $('aQCovers').value.trim() ? 'لا نتائج مطابقة للبحث' : 'لا توجد كتب');
      $('aRowsCovers').querySelectorAll('button').forEach(btn => btn.onclick = () => {
        const id = +btn.dataset.id;
        if (btn.dataset.act === 'upload') { pickCoverFile(id); return; }
        setCover(id, btn.dataset.act === 'save' ? $('acov-' + id).value : '');
      });
      pager($('aPagerCovers'), 'covers', list.length, renderCovers);
    }
    function renderLinks() {
      const list = books.filter(b => match(b, $('aQLinks').value));
      const part = list.slice((page.links - 1) * PER, page.links * PER);
      $('aRowsLinks').innerHTML = part.map(b =>
        '<tr' + (flashRow === b.id ? ' class="aflash"' : '') + '>' +
        '<td><b>' + esc(b.t) + '</b><div class="adim">#' + esc(b.id) + '</div></td>' +
        '<td><input id="alf-' + b.id + '" dir="ltr" value="' + esc(b.f || '') + '" style="min-width:70px" /></td>' +
        '<td><input id="ald-' + b.id + '" dir="ltr" value="' + esc(b.d || '') + '" /></td>' +
        '<td><input id="als-' + b.id + '" dir="ltr" value="' + esc(b.src || '') + '" /></td>' +
        '<td><button class="abtn sm" data-id="' + b.id + '">حفظ</button></td></tr>'
      ).join('') || emptyRow(5, $('aQLinks').value.trim() ? 'لا نتائج مطابقة للبحث' : 'لا توجد كتب');
      $('aRowsLinks').querySelectorAll('button').forEach(btn => btn.onclick = () => saveLinks(+btn.dataset.id));
      pager($('aPagerLinks'), 'links', list.length, renderLinks);
    }
    function renderAll() {
      renderStats(); renderDashboard(); renderBooks(); renderSeries(); renderCategories();
      renderCovers(); renderLinks(); renderContributions(); renderTools(); renderNotifications();
    }
    function renderActive() {
      if (currentTab === 'dashboard') renderDashboard();
      else if (currentTab === 'books') renderBooks();
      else if (currentTab === 'series') renderSeries();
      else if (currentTab === 'categories') renderCategories();
      else if (currentTab === 'contributions') renderContributions();
      else if (currentTab === 'covers') renderCovers();
      else if (currentTab === 'links') renderLinks();
      renderStats(); renderNotifications();
    }
    function renderTools() {
      $('aJsonOut').value = JSON.stringify(payload(), null, 2);
      const del = state.delete.slice().sort((a, b) => a - b);
      $('aDeletedList').innerHTML = del.length ? del.map(id => {
        const b = baseBooks.find(x => +x.id === id);
        return '<span class="apill abad adel">#' + esc(id) + ' ' + esc(b ? b.t : '') +
          ' <button class="abtn alt sm" data-id="' + id + '">استعادة</button></span>';
      }).join('') : 'لا توجد كتب محذوفة';
      $('aDeletedList').querySelectorAll('button').forEach(btn => btn.onclick = () => {
        const id = +btn.dataset.id;
        state.delete = state.delete.filter(x => +x !== id);
        delete state.edit[id]; delete state.covers[id];
        commit(); toast('تمت الاستعادة', 'ok');
      });
      renderConfig();
      renderSiteForm();
    }
    function configText(override) {
      const c = Object.assign({ user: AUTH.user, salt: AUTH.salt, hash: AUTH.hash, recovery: AUTH.recovery || '' }, override || {});
      return "user: '" + c.user + "',\nsalt: '" + c.salt + "',\nhash: '" + c.hash + "',\nrecovery: '" + c.recovery + "'";
    }
    function renderConfig() { $('aConfigOut').value = configText(); }
    function renderQuickRows() {
      const rows = state.site.quickLinks.length ? state.site.quickLinks : [{ label: '', href: '' }];
      $('aQuickRows').innerHTML = rows.map((r, i) =>
        '<div class="aquick-row" data-i="' + i + '">' +
        '<input data-k="label" value="' + esc(r.label) + '" placeholder="نص الرابط" />' +
        '<input data-k="href" dir="ltr" value="' + esc(r.href) + '" placeholder="https://..." />' +
        '<button class="abtn warn sm" type="button" data-del="' + i + '">✕</button></div>'
      ).join('');
      $('aQuickRows').querySelectorAll('button[data-del]').forEach(b => b.onclick = () => {
        state.site.quickLinks.splice(+b.dataset.del, 1);
        renderQuickRows();
      });
    }
    function renderSiteForm() {
      const tool = $('aSiteTool');
      if (tool.contains(document.activeElement)) return;
      const s = state.site;
      [['aSiteBrand', 'brand'], ['aSiteBadge', 'badge'], ['aSiteHeroTitle', 'heroTitle'],
       ['aSiteHeroLead', 'heroLead'], ['aSiteFooterNote', 'footerNote']].forEach(([id, k]) => { $(id).value = s.text[k] || ''; });
      $('aAnnOn').checked = !!s.announcement.enabled;
      $('aAnnText').value = s.announcement.text || '';
      $('aAnnLabel').value = s.announcement.linkLabel || '';
      $('aAnnHref').value = s.announcement.href || '';
      $('aNoticeOn').checked = !!s.notice.enabled;
      $('aNoticeTitle').value = s.notice.title || '';
      $('aNoticeBody').value = s.notice.body || '';
      renderQuickRows();
    }
    function readQuickRows() {
      return Array.from($('aQuickRows').querySelectorAll('.aquick-row')).map(row => ({
        label: row.querySelector('[data-k="label"]').value.trim(),
        href: row.querySelector('[data-k="href"]').value.trim()
      })).filter(x => x.label || x.href);
    }
    function payload() { return { books: state.books, edit: state.edit, delete: state.delete, covers: state.covers, site: state.site }; }
    function commit() { saveLocal(); rebuild(); }

    function openModal(id) {
      const b = id ? books.find(x => +x.id === +id) : null;
      lastFocus = document.activeElement;
      $('aModalTitle').textContent = b ? 'تعديل كتاب' : 'كتاب جديد';
      $('af_t').value = b ? b.t || '' : '';
      $('af_au').value = b ? b.au || '' : '';
      $('af_pub').value = b ? b.pub || '' : '';
      $('af_ser').value = b ? b.ser || '' : '';
      $('af_f').value = b ? b.f || '' : '';
      $('af_d').value = b ? b.d || '' : '';
      $('af_src').value = b ? b.src || '' : '';
      $('af_cover').value = b ? (covers[b.id] || '') : '';
      $('aFormErr').textContent = '';
      $('aModal').dataset.id = id || '';
      $('aModal').hidden = false;
      $('af_t').focus();
    }
    function closeModal() {
      $('aModal').hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function deleteBook(id) {
      if (!confirm('حذف الكتاب #' + id + '؟')) return;
      const added = state.books.findIndex(b => +b.id === id);
      if (added >= 0) state.books.splice(added, 1);
      else if (!state.delete.includes(id)) state.delete.push(id);
      delete state.edit[id]; delete state.covers[id];
      commit(); toast('تم حذف الكتاب', 'ok');
    }
    function setCover(id, val) {
      val = safeHttps(val);
      if (String(arguments[1] || '').trim() && !val) {
        toast('استخدم رابطاً كاملاً يبدأ بـ https://', 'error'); return;
      }
      if (val) state.covers[id] = val; else delete state.covers[id];
      markFlash(id); commit(); toast(val ? 'تم حفظ الغلاف محلياً — صدّر updates.json ليظهر في الموقع' : 'تمت إزالة الغلاف محلياً — صدّر updates.json لتحديث الموقع', 'ok');
    }

    /* ───────── تغيير الغلاف: رفع صورة من الجهاز إلى GitHub ───────── */
    let coverUploadId = null;

    function sanitizeCoverName(title) {
      let s = String(title || '').normalize('NFC')
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/^[.\s]+|[.\s]+$/g, '');
      if (s.length > 90) s = s.slice(0, 90).replace(/[.\s]+$/, '');
      return s || 'cover';
    }
    function readFileDataUrl(file) {
      return new Promise((ok, no) => {
        const r = new FileReader();
        r.onload = () => ok(r.result);
        r.onerror = () => no(new Error('تعذر قراءة الملف'));
        r.readAsDataURL(file);
      });
    }
    function loadImageElement(src) {
      return new Promise((ok, no) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = () => no(new Error('ملف الصورة غير صالح'));
        im.src = src;
      });
    }
    async function imageFileToWebp(file) {
      const img = await loadImageElement(await readFileDataUrl(file));
      const max = 900;
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      const scale = Math.min(1, max / Math.max(iw, ih));
      const w = Math.max(1, Math.round(iw * scale)), h = Math.max(1, Math.round(ih * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const blob = await new Promise(res => canvas.toBlob(res, 'image/webp', 0.86));
      if (!blob) throw new Error('تعذر تحويل الصورة إلى WebP');
      return new Uint8Array(await blob.arrayBuffer());
    }
    function bytesToBase64(bytes) {
      let bin = '';
      for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
      return btoa(bin);
    }
    function b64ToText(b64) {
      const bin = atob(String(b64 || '').replace(/\s+/g, ''));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    }
    async function ghPutBytes(f, filePath, bytes, message) {
      const url = ghFileUrl(f, filePath);
      let sha = '';
      try { const cur = await ghFetch(url + '?ref=' + ghEnc(f.branch), f.token); sha = cur.sha || ''; }
      catch (err) { if (!/غير موجود/.test(err.message)) throw err; }
      const body = { message: message, content: bytesToBase64(bytes), branch: f.branch };
      if (sha) body.sha = sha;
      return ghFetch(url, f.token, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    }
    function coverRawUrl(f, name) {
      return 'https://raw.githubusercontent.com/' + f.owner + '/' + f.repo + '/' +
        encodeURIComponent(f.branch) + '/covers/' + encodeURIComponent(name);
    }
    async function appendCoverOverride(f, name, id) {
      let text = '';
      try {
        const cur = await ghFetch(ghFileUrl(f, 'overrides.csv') + '?ref=' + ghEnc(f.branch), f.token);
        text = b64ToText(cur.content);
      } catch (err) {
        if (!/غير موجود/.test(err.message)) throw err;
        text = 'file,id\n';
      }
      const eol = /\r\n/.test(text) ? '\r\n' : '\n';
      const lines = text.replace(/\r\n/g, '\n').split('\n');
      const cell = /[",\n]/.test(name) ? '"' + name.replace(/"/g, '""') + '"' : name;
      const target = cell + ',' + id;
      // keep the header, drop empty lines and any older mapping for this same book
      const kept = lines.filter(l => {
        const t = l.trim();
        if (!t) return false;
        if (/^\s*file\s*,\s*id\s*$/i.test(t)) return true;
        if (t === target) return false;
        const c = t.lastIndexOf(',');
        if (c < 0) return true;
        const idCell = t.slice(c + 1).trim().replace(/^"|"$/g, '');
        return idCell !== String(id);
      });
      if (!kept.length || !/^\s*file\s*,\s*id\s*$/i.test(kept[0])) kept.unshift('file,id');
      kept.push(target);
      await ghPutFile(f, 'overrides.csv', kept.join(eol) + eol, 'overrides: ' + name + ' -> ' + id);
    }
    async function ghDeleteFile(f, filePath, message) {
      const url = ghFileUrl(f, filePath);
      let sha = '';
      try {
        const cur = await ghFetch(url + '?ref=' + ghEnc(f.branch), f.token);
        sha = cur.sha || '';
      } catch (err) {
        if (/غير موجود/.test(err.message)) return false;
        throw err;
      }
      if (!sha) return false;
      await ghFetch(url, f.token, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message, sha: sha, branch: f.branch })
      });
      return true;
    }
    async function remoteCoverName(f, id) {
      try {
        const base = 'https://raw.githubusercontent.com/' + f.owner + '/' + f.repo + '/' +
          encodeURIComponent(f.branch) + '/';
        const res = await fetch(base + 'cover-map.json?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) return '';
        const map = await res.json();
        const url = map && map[String(id)];
        if (!url) return '';
        if (String(url).toLowerCase().indexOf((base + 'covers/').toLowerCase()) !== 0) return '';
        const file = String(url).split('/').pop();
        return file ? decodeURIComponent(file) : '';
      } catch (e) { return ''; }
    }
    async function watchPublishedCover(f, id, name) {
      const url = 'https://raw.githubusercontent.com/' + f.owner + '/' + f.repo + '/' +
        encodeURIComponent(f.branch) + '/cover-map.json';
      for (let i = 0; i < 15; i++) {
        await new Promise(r => setTimeout(r, 8000));
        try {
          const res = await fetch(url + '?t=' + Date.now());
          if (!res.ok) continue;
          const map = await res.json();
          const got = map && map[id];
          const base = got ? decodeURIComponent(String(got).split('/').pop()) : '';
          if (got && base === name) {
            state.covers[id] = got; saveLocal();
            if (currentTab === 'covers') renderCovers();
            toast('تم التعرف على الغلاف الجديد ونشره في خريطة الموقع', 'ok');
            return;
          }
        } catch (e) {}
      }
      toast('تم الرفع، وستكتمل المطابقة بعد قليل — أعد فتح الصفحة لاحقاً', 'info');
    }
    function pickCoverFile(id) {
      const b = books.find(x => +x.id === id);
      if (!b) return;
      if (!ghFields().token) {
        toast('أضف رمز وصول GitHub أولاً من تبويب الإعدادات', 'error');
        activateTab('tools');
        const t = $('aGhToken'); if (t) t.focus();
        return;
      }
      coverUploadId = id;
      const inp = $('aCoverFile');
      inp.value = '';
      inp.click();
    }
    async function handleCoverFile(file) {
      const id = coverUploadId;
      const b = books.find(x => +x.id === id);
      if (!b || !file) return;
      if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(file.name || '')) {
        toast('اختر ملف صورة (JPG أو PNG أو WebP)', 'error'); return;
      }
      if (file.size > 12 * 1024 * 1024) { toast('حجم الصورة كبير — الحد 12 ميجابايت', 'error'); return; }
      const f = ghFields();
      if (!f.token) { toast('رمز وصول GitHub مطلوب للرفع', 'error'); return; }
      const btn = document.querySelector('#aRowsCovers button[data-act="upload"][data-id="' + b.id + '"]');
      if (btn) { btn.disabled = true; btn.textContent = 'جارٍ الرفع…'; }
      try {
        const oldName = await remoteCoverName(f, b.id);
        const bytes = await imageFileToWebp(file);
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const hash = Array.from(new Uint8Array(digest)).slice(0, 4).map(x => x.toString(16).padStart(2, '0')).join('');
        const name = sanitizeCoverName(b.t) + ' - ' + b.id + '-' + hash + '.webp';
        await ghPutBytes(f, 'covers/' + name, bytes, 'cover: ' + b.t + ' (#' + b.id + ')');
        await appendCoverOverride(f, name, b.id);
        let cleanup = true;
        if (oldName && oldName !== name) {
          try { await ghDeleteFile(f, 'covers/' + oldName, 'replace cover for #' + b.id); }
          catch (e) { cleanup = false; }
        }
        state.covers[b.id] = coverRawUrl(f, name);
        markFlash(b.id); commit();
        toast(cleanup ? 'تم رفع الغلاف إلى GitHub — جارٍ انتظار المطابقة…'
          : 'تم رفع الغلاف، لكن تعذر حذف الصورة القديمة (' + oldName + ') — احذفها يدوياً', cleanup ? 'ok' : 'error');
        watchPublishedCover(f, b.id, name);
      } catch (err) {
        toast('تعذر رفع الغلاف: ' + err.message, 'error');
        if (btn) { btn.disabled = false; btn.textContent = 'تغيير الغلاف'; }
      }
    }
    $('aCoverFile').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (file) handleCoverFile(file);
    });
    function saveLinks(id) {
      const b = books.find(x => +x.id === id); if (!b) return;
      const lf = $('alf-' + id), ld = $('ald-' + id), ls = $('als-' + id);
      if (!lf || !ld || !ls) return;
      const d = ld.value.trim();
      Object.assign(b, { f: lf.value.trim(), d: d, src: ls.value.trim(), miss: !d });
      if (state.books.some(x => +x.id === id)) {
        Object.assign(state.books.find(x => +x.id === id), { f: b.f, d: b.d, src: b.src, miss: b.miss });
      } else {
        state.edit[id] = Object.assign({}, state.edit[id] || {}, { id: id, f: b.f, d: b.d, src: b.src, miss: b.miss });
      }
      markFlash(id); commit(); toast('تم حفظ الرابط', 'ok');
    }

    /* ───────── إضافة عدة كتب دفعة واحدة ───────── */
    function countBulk() {
      return $('aBulkText').value.split(/\r?\n/).filter(x => x.trim() && !/^#/.test(x.trim())).length;
    }
    function openBulk() {
      lastFocus = document.activeElement;
      $('aBulkText').value = '';
      $('aBulkErr').textContent = '';
      $('aBulkCount').textContent = '0 كتاب';
      $('aBulkModal').hidden = false;
      $('aBulkText').focus();
    }
    function closeBulk() {
      $('aBulkModal').hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function anyModalOpen() { return !$('aModal').hidden || !$('aBulkModal').hidden || !$('aContribModal').hidden || !$('aLinkModal').hidden; }
    function parseBulk() {
      const out = [], errs = [];
      $('aBulkText').value.split(/\r?\n/).forEach((line, i) => {
        const raw = line.trim();
        if (!raw || /^#/.test(raw)) return;
        const cols = (raw.indexOf('\t') >= 0 ? raw.split('\t') : raw.split('|')).map(x => x.trim());
        const title = cols[0];
        if (!title) { errs.push('السطر ' + (i + 1) + ': العنوان مفقود'); return; }
        const cover = safeHttps(cols[7] || '');
        if (cols[7] && !cover) {
          errs.push('السطر ' + (i + 1) + ': رابط الغلاف يجب أن يبدأ بـ https://'); return;
        }
        const id = nextId + out.length;
        const d = cols[5] || '';
        out.push({
          book: {
            id: id, t: title, au: cols[1] || '', pub: cols[2] || '', ser: cols[3] || '',
            f: cols[4] || '', d: d, src: cols[6] || '', tp: [], miss: !d
          },
          cover: cover
        });
      });
      return { out: out, errs: errs };
    }

    /* ───────── فحص الروابط ───────── */
    function srcUrl(b) {
      const u = String(b.src || '');
      return /^https?:\/\//i.test(u) ? u : 'https://sites.google.com' + encodeURI(u);
    }
    function linkUrl(b, field) { return field === 'src' ? srcUrl(b) : String(b.d || ''); }
    const PROXIES = [
      u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
      u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u)
    ];
    async function timedFetch(url, opts, ms) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), ms);
      try { return await fetch(url, Object.assign({}, opts, { signal: ctrl.signal })); }
      finally { clearTimeout(timer); }
    }
    async function probeViaJina(url) {
      try {
        const r = await timedFetch('https://r.jina.ai/' + url, { method: 'GET' }, 6000);
        const txt = (await r.text()).slice(0, 1200);
        const warn = txt.match(/Warning: Target URL returned error (\d{3})/i);
        if (warn) return { status: 'broken', code: warn[1], via: 'قارئ' };
        if (/accounts\.google\.com|Google Drive: Sign-in|Sign in - Google Accounts/i.test(txt))
          return { status: 'broken', code: 'يطلب تسجيل دخول', via: 'قارئ' };
        if (r.ok) return { status: 'ok', code: 200, via: 'قارئ' };
        return { status: 'broken', code: r.status, via: 'قارئ' };
      } catch (e) { return null; }
    }
    async function probe(url, mode) {
      mode = mode || 'smart';
      let status = null, via = 'مباشر';
      try {
        const r = await timedFetch(url, { method: 'HEAD', redirect: 'follow' }, 4000);
        status = r.type === 'opaque' ? null : r.status;
        if ((status === 405 || status === 403) && mode !== 'direct') {
          try { const g = await timedFetch(url, { method: 'GET' }, 3000); status = g.type === 'opaque' ? null : g.status; } catch (e) {}
        }
      } catch (e) { status = null; }
      if (status === null && mode !== 'direct') {
        const jr = await probeViaJina(url);
        if (jr) return jr;
        if (mode === 'deep') {
          for (const mk of PROXIES) {
            try {
              const r2 = await timedFetch(mk(url), { method: 'GET' }, 5000);
              if (r2.ok) { status = 200; via = 'وسيط'; break; }
              if (r2.status === 404 || r2.status === 410) { status = r2.status; via = 'وسيط'; break; }
            } catch (e2) {}
          }
        }
      }
      if (status === null) return { status: 'unknown', code: 'CORS/شبكة', via: '—' };
      if (status >= 400) return { status: 'broken', code: status, via: via };
      return { status: 'ok', code: status, via: via };
    }
    async function checkCovers() {
      if (coversRunning) return;
      const entries = Object.keys(covers).map(id => ({ id: String(id), url: safeHttps(covers[id]) })).filter(x => x.url);
      if (!entries.length) { toast('لا توجد أغلفة خارجية للفحص', 'error'); return; }
      coversRunning = true;
      const btn = $('aCheckCovers'); if (btn) btn.disabled = true;
      toast('جارٍ فحص ' + nf(entries.length) + ' غلافاً…');
      let pos = 0;
      async function worker() {
        while (true) {
          const i = pos++;
          if (i >= entries.length) break;
          const entry = entries[i];
          coverCheck[entry.id] = await probe(entry.url, 'direct');
        }
      }
      await Promise.all(Array.from({ length: 8 }, worker));
      coversRunning = false; if (btn) btn.disabled = false;
      const bad = entries.filter(x => coverCheck[x.id] && coverCheck[x.id].status === 'broken').length;
      renderCovers(); renderDashboard();
      toast('اكتمل فحص الأغلفة — ' + nf(bad) + ' تالفة من ' + nf(entries.length), 'ok');
    }
    function cacheKey(t) { return t.field + '|' + t.url; }
    function loadCheck() {
      try { chk.tasks = JSON.parse(localStorage.getItem(LS_CHECK) || '[]') || []; } catch (e) { chk.tasks = []; }
      try { checkCache = JSON.parse(localStorage.getItem(LS_CACHE) || '{}') || {}; } catch (e) { checkCache = {}; }
      chk.done = chk.tasks.length;
      renderCheckRows(); updateProgress();
    }
    function saveCheck() {
      try { localStorage.setItem(LS_CHECK, JSON.stringify(chk.tasks)); } catch (e) {}
      try { localStorage.setItem(LS_CACHE, JSON.stringify(checkCache)); } catch (e) {}
    }
    function updateProgress() {
      const t = chk.tasks;
      const ok = t.filter(x => x.status === 'ok').length;
      const bad = t.filter(x => x.status === 'broken').length;
      const unk = t.filter(x => x.status === 'unknown').length;
      $('aProgBar').style.width = (t.length ? Math.round(chk.done / t.length * 100) : 0) + '%';
      $('aProgText').textContent = nf(chk.done) + ' / ' + nf(t.length) + ' تم فحصها' +
        (chk.cached ? ' · ' + nf(chk.cached) + ' من النتائج المحفوظة' : '');
      $('aCheckStats').innerHTML =
        '<span class="apill aok">سليم: ' + nf(ok) + '</span>' +
        '<span class="apill abad">تالف: ' + nf(bad) + '</span>' +
        '<span class="apill aunk">غير مؤكد: ' + nf(unk) + '</span>';
    }
    function renderCheckRows() {
      const shown = chk.tasks.map((r, idx) => ({ r: r, idx: idx }))
        .filter(o => o.r.status === 'broken')
        .slice(0, 300);
      $('aCheckRows').innerHTML = shown.map(o => {
        const r = o.r;
        const label = 'تالف';
        return '<tr>' +
          '<td><b>' + esc(r.titles && r.titles[0]) + '</b>' +
          (r.ids && r.ids.length > 1 ? '<div class="adim">+' + (r.ids.length - 1) + ' كتب</div>' : '') +
          '<div class="adim">#' + esc(r.ids && r.ids[0]) + '</div></td>' +
          '<td>' + (r.field === 'src' ? 'أصلي' : 'تحميل') + '</td>' +
          '<td><input id="afix-' + o.idx + '" dir="ltr" value="' + esc(r.url) + '" /></td>' +
          '<td><span class="apill ' + (r.status === 'broken' ? 'abad' : 'aunk') + '">' + label + '</span>' +
          '<div class="adim">' + esc(r.code || '') + ' · ' + esc(r.via || '') + '</div></td>' +
          '<td><button class="abtn sm" data-fix="' + o.idx + '">حفظ وإعادة الفحص</button></td></tr>';
      }).join('') || '<tr><td colspan="5" class="aempty">◌ ' +
        (chk.tasks.length ? 'لا توجد روابط تالفة.' : 'لم يُجرَ فحص بعد.') + '</td></tr>';
      $('aCheckRows').querySelectorAll('button[data-fix]').forEach(btn => btn.onclick = () => fixResult(+btn.dataset.fix));
    }
    function setBookField(id, field, val) {
      const patch = {};
      patch[field] = val;
      if (field === 'd') patch.miss = !val;
      if (state.books.some(x => +x.id === id)) Object.assign(state.books.find(x => +x.id === id), patch);
      else state.edit[id] = Object.assign({}, state.edit[id] || {}, { id: id }, patch);
    }
    function fixResult(idx) {
      const r = chk.tasks[idx], input = $('afix-' + idx);
      if (!r || !input) return;
      r.url = input.value.trim();
      if (!r.url) { toast('أدخل رابطاً صحيحاً', 'error'); return; }
      (r.ids || []).forEach(id => setBookField(id, r.field, r.url));
      commit();
      probe(r.url, $('aCheckMode').value).then(res => {
        r.status = res.status; r.code = res.code; r.via = res.via;
        saveCheck(); renderCheckRows(); updateProgress();
      });
      toast('تم حفظ الرابط وتحديث الكتاب', 'ok');
    }
    async function startCheck() {
      if (chk.running) return;
      const type = $('aCheckType').value, scope = $('aCheckScope').value;
      let list;
      if (scope === 'all') list = books.slice();
      else if (scope === 'src') list = books.filter(b => b.src);
      else list = books.filter(b => match(b, $('aQLinks').value));
      if (!list.length) { toast('لا توجد كتب للفحص', 'error'); return; }
      if (list.length > 500 && !confirm('سيتم فحص ' + list.length.toLocaleString('en-US') + ' رابطاً بوضع «' + $('aCheckMode').selectedOptions[0].text + '» مع ١٢ اتصالاً متوازياً. هل تريد المتابعة؟')) return;

      const map = new Map();
      list.forEach(b => {
        const fields = type === 'both' ? ['src', 'd'] : [type];
        fields.forEach(f => {
          const u = linkUrl(b, f);
          if (!u || !/^https?:\/\//i.test(u)) return;
          const key = f + '\u0000' + u;
          if (!map.has(key)) map.set(key, { field: f, url: u, ids: [], titles: [], status: 'pending', code: '', via: '' });
          const t = map.get(key);
          if (t.ids.length < 12) { t.ids.push(b.id); t.titles.push(b.t); }
        });
      });
      chk.tasks = Array.from(map.values());
      chk.done = 0; chk.cached = 0; chk.stop = false; chk.running = true;
      const force = $('aForceCheck').checked, mode = $('aCheckMode').value;
      $('aCheckBtn').hidden = true; $('aStopBtn').hidden = false; $('aProgress').hidden = false;
      renderCheckRows(); updateProgress();

      let pos = 0;
      async function worker() {
        while (!chk.stop) {
          const i = pos++;
          if (i >= chk.tasks.length) break;
          const t = chk.tasks[i], key = cacheKey(t), hit = checkCache[key];
          let res, fromCache = false;
          if (!force && hit && Date.now() - (hit.ts || 0) < 7 * 86400000) {
            res = hit; fromCache = true; chk.cached++;
          } else {
            res = await probe(t.url, mode);
            checkCache[key] = Object.assign({}, res, { ts: Date.now() });
          }
          t.status = res.status; t.code = res.code; t.via = fromCache ? 'محفوظ' : res.via;
          chk.done++;
          if (chk.done % 25 === 0 || chk.done === chk.tasks.length) { renderCheckRows(); updateProgress(); }
        }
      }
      await Promise.all(Array.from({ length: 12 }, worker));
      chk.running = false;
      $('aCheckBtn').hidden = false; $('aStopBtn').hidden = true;
      saveCheck(); renderCheckRows(); updateProgress();
      toast(chk.stop ? 'تم إيقاف الفحص' : 'اكتمل فحص الروابط', 'ok');
    }
    function exportReport() {
      if (!chk.tasks.length) { toast('لا توجد نتائج لتصديرها', 'error'); return; }
      const scope = $('aReportScope').value;
      const keep = r => scope === 'all' || (scope === 'broken' ? r.status === 'broken' : (r.status === 'broken' || r.status === 'unknown'));
      const rows = chk.tasks.filter(keep);
      if (!rows.length) { toast('لا توجد روابط مطابقة لهذا التقرير', 'error'); return; }
      const lines = ['id\tعنوان\tالنوع\tالرابط\tالحالة\tالرمز\tالوسيط'];
      rows.forEach(r => (r.ids || []).forEach((id, k) => lines.push([
        id, r.titles[k] || '', r.field, r.url, r.status, r.code || '', r.via || ''
      ].join('\t'))));
      const name = scope === 'broken' ? 'link-check-broken.tsv' : scope === 'problems' ? 'link-check-problems.tsv' : 'link-check-all.tsv';
      downloadBlob(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/plain;charset=utf-8' }), name);
      toast('تم تصدير ' + nf(rows.length) + ' رابط', 'ok');
    }

    /* ───────── البيانات ───────── */
    async function initData() {
      if (!window.CATALOG) await loadScript('catalog.js');
      if (!window.COVERS) await loadScript('covers.js');
      baseBooks = clone(((window.CATALOG_RAW || window.CATALOG) || {}).books || []);
      baseCovers = clone(window.COVERS_RAW || window.COVERS || {});
      let incoming = {};
      try { const r = await fetch('updates.json', { cache: 'no-store' }); if (r.ok) incoming = await r.json(); } catch (e) {}
      remoteReadme = typeof incoming._readme === 'string' ? incoming._readme : '';
      publishedSnapshot = JSON.stringify(normalize(incoming));
      let local = null;
      try { local = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) {}
      state = normalize(local || incoming);
      loadContrib();
      $('aCoverFiles').innerHTML = COVER_FILES.map(f => '<option value="' + f + '"></option>').join('');
      rebuild();
      fillFilterOptions();
      loadCheck();
      renderStats();
      renderDashboard();
      renderNotifications();
    }
    async function showApp() {
      $('aLogin').hidden = true; $('aApp').hidden = false;
      try { await initData(); toast('مرحباً بك'); }
      catch (err) {
        $('aLogin').hidden = false; $('aApp').hidden = true;
        $('aLoginErr').textContent = err.message;
      }
    }

    /* ───────── الدخول والاستعادة ───────── */
    $('aLoginForm').addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('aLoginBtn');
      $('aLoginErr').textContent = '';
      btn.disabled = true; btn.textContent = 'جارٍ الدخول…';
      try {
        if (!(await ADMIN_AUTH.verify($('aUser').value, $('aPass').value))) {
          $('aLoginErr').textContent = 'بيانات الدخول غير صحيحة.';
          return;
        }
        ADMIN_AUTH.mark();
        $('aPass').value = '';
        await showApp();
      } catch (err) { $('aLoginErr').textContent = err.message; }
      finally { btn.disabled = false; btn.textContent = 'دخول →'; }
    });
    $('aPassToggle').onclick = () => {
      const p = $('aPass');
      const show = p.type === 'password';
      p.type = show ? 'text' : 'password';
      $('aPassToggle').textContent = show ? '🙈' : '👁';
      p.focus();
    };
    $('aSupport').onclick = () => window.alert('مركز مساعدة المشرفين: support@younglearners.lib');
    $('aLogout').onclick = () => {
      ADMIN_AUTH.clear();
      $('aApp').hidden = true; $('aLogin').hidden = false;
      $('aPass').value = ''; $('aLoginErr').textContent = '';
      $('aForgot').hidden = false; $('aRecover').hidden = true;
      $('aRecStep2').hidden = true; $('aRecPhrase').value = '';
      $('aRecNew').value = ''; $('aRecHash').value = ''; $('aRecMsg').textContent = '';
      $('aUser').focus();
    };
    $('aForgot').onclick = () => { $('aRecover').hidden = false; $('aForgot').hidden = true; $('aRecPhrase').focus(); };
    $('aRecBack').onclick = () => {
      $('aRecover').hidden = true; $('aForgot').hidden = false;
      $('aRecStep2').hidden = true; $('aRecPhrase').value = '';
      $('aRecNew').value = ''; $('aRecHash').value = ''; $('aRecMsg').textContent = '';
    };
    $('aRecCheck').onclick = async () => {
      $('aRecMsg').textContent = '';
      if (!AUTH.recovery) {
        $('aRecMsg').textContent = 'لم تُضبط عبارة الاستعادة بعد. اضبطها أولاً من تبويب «الإعدادات».';
        return;
      }
      try {
        if (!(await ADMIN_AUTH.verifyRecovery($('aRecPhrase').value))) {
          $('aRecMsg').textContent = 'عبارة الاستعادة غير صحيحة.';
          return;
        }
        $('aRecStep2').hidden = false;
        $('aRecNew').focus();
      } catch (err) { $('aRecMsg').textContent = err.message; }
    };
    $('aRecMake').onclick = async () => {
      const p = $('aRecNew').value.trim();
      if (!p) { $('aRecMsg').textContent = 'أدخل كلمة المرور الجديدة.'; return; }
      try {
        const h = await ADMIN_AUTH.sha256(AUTH.salt + '|' + p);
        $('aRecHash').value = "hash: '" + h + "',";
        $('aRecMsg').textContent = '';
      } catch (err) { $('aRecMsg').textContent = err.message; }
    };

    /* ───────── الأمان والتصدير ───────── */
    $('aMakeUser').onclick = () => {
      const u = $('aNewUser').value.trim();
      $('aConfigOut').value = u ? configText({ user: u }) : 'أدخل اسم المستخدم';
    };
    $('aMakeHash').onclick = async () => {
      const p = $('aNewPass').value.trim();
      if (!p) { $('aConfigOut').value = 'أدخل كلمة المرور'; return; }
      try { $('aConfigOut').value = configText({ hash: await ADMIN_AUTH.sha256(AUTH.salt + '|' + p) }); }
      catch (err) { $('aConfigOut').value = err.message; }
    };
    $('aMakeRec').onclick = async () => {
      const p = $('aRecPhraseSet').value.trim();
      if (!p) { $('aConfigOut').value = 'أدخل عبارة الاستعادة'; return; }
      try { $('aConfigOut').value = configText({ recovery: await ADMIN_AUTH.recoveryHash(p) }); }
      catch (err) { $('aConfigOut').value = err.message; }
    };
    $('aCopyConfig').onclick = async () => {
      try { await navigator.clipboard.writeText($('aConfigOut').value); toast('تم نسخ الإعدادات', 'ok'); }
      catch (e) { toast('تعذر النسخ', 'error'); }
    };

    /* ───────── النشر المباشر على GitHub ───────── */
    const ghEnc = s => encodeURIComponent(String(s == null ? '' : s).trim());
    function ghFields() {
      return {
        owner: $('aGhOwner').value.trim(),
        repo: $('aGhRepo').value.trim(),
        branch: $('aGhBranch').value.trim() || 'main',
        path: $('aGhPath').value.trim() || 'updates.json',
        token: $('aGhToken').value.trim()
      };
    }
    function saveGithubSettings(f) {
      try { localStorage.setItem(LS_GH, JSON.stringify({ owner: f.owner, repo: f.repo, branch: f.branch, path: f.path })); } catch (e) {}
      try {
        if ($('aGhRemember').checked) sessionStorage.setItem(SS_GH_TOKEN, f.token);
        else sessionStorage.removeItem(SS_GH_TOKEN);
      } catch (e) {}
    }
    function loadGithubSettings() {
      let s = {};
      try { s = JSON.parse(localStorage.getItem(LS_GH) || '{}') || {}; } catch (e) {}
      $('aGhOwner').value = s.owner || 'edanidev';
      $('aGhRepo').value = s.repo || 'library-covers';
      $('aGhBranch').value = s.branch || 'main';
      $('aGhPath').value = s.path || 'updates.json';
      try { $('aGhToken').value = sessionStorage.getItem(SS_GH_TOKEN) || ''; } catch (e) {}
      $('aGhRemember').checked = true;
    }
    function ghError(status, data) {
      if (status === 401) return 'رمز الوصول غير صالح أو منتهي';
      if (status === 403) return 'لا توجد صلاحية كتابة بهذا الرمز، أو تجاوزت حد طلبات GitHub';
      if (status === 404) return 'المستودع أو الفرع أو المسار غير موجود — راجع الإعدادات';
      if (status === 409) return 'الملف تغيّر على GitHub — أعد فتح اللوحة ثم حاول مجدداً';
      if (status === 422) return 'رفض GitHub التعديل — راجع اسم المستودع والفرع والمسار';
      return (data && data.message) ? data.message : 'فشل الطلب من GitHub (' + status + ')';
    }
    async function ghFetch(url, token, opts) {
      const o = Object.assign({}, opts || {});
      o.headers = Object.assign({
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }, o.headers || {});
      let res, text;
      try { res = await fetch(url, o); text = await res.text(); }
      catch (e) { throw new Error('تعذر الاتصال بـ GitHub: ' + e.message); }
      let data = {};
      try { data = JSON.parse(text || '{}'); } catch (e) {}
      if (!res.ok) throw new Error(ghError(res.status, data));
      return data;
    }
    function ghContentsUrl(f) {
      const parts = String(f.path).split('/').filter(Boolean).map(encodeURIComponent).join('/');
      return GH_API + '/repos/' + ghEnc(f.owner) + '/' + ghEnc(f.repo) + '/contents/' + parts;
    }
    function ghFileUrl(f, filePath) {
      const parts = String(filePath).split('/').filter(Boolean).map(encodeURIComponent).join('/');
      return GH_API + '/repos/' + ghEnc(f.owner) + '/' + ghEnc(f.repo) + '/contents/' + parts;
    }
    async function ghPutFile(f, filePath, text, message) {
      const url = ghFileUrl(f, filePath);
      let sha = '';
      try {
        const cur = await ghFetch(url + '?ref=' + ghEnc(f.branch), f.token);
        sha = cur.sha || '';
      } catch (err) {
        if (!/غير موجود/.test(err.message)) throw err;
      }
      const body = { message: message, content: toBase64(text), branch: f.branch };
      if (sha) body.sha = sha;
      return ghFetch(url, f.token, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    }
    function toBase64(str) {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
      return btoa(bin);
    }
    function ghValidate(f, needToken) {
      if (!f.owner || !f.repo) { $('aGhErr').textContent = 'أدخل صاحب المستودع واسم المستودع.'; return false; }
      if (needToken && !f.token) { $('aGhErr').textContent = 'أدخل رمز الوصول (Fine-grained PAT) بصلاحية Contents: read and write.'; return false; }
      return true;
    }
    $('aGhTest').onclick = async () => {
      const f = ghFields();
      $('aGhErr').textContent = ''; $('aGhStatus').textContent = '';
      if (!ghValidate(f, true)) return;
      const btn = $('aGhTest'); btn.disabled = true; btn.textContent = 'جارٍ الاتصال…';
      try {
        const base = GH_API + '/repos/' + ghEnc(f.owner) + '/' + ghEnc(f.repo);
        await ghFetch(base, f.token);
        await ghFetch(base + '/branches/' + ghEnc(f.branch), f.token);
        saveGithubSettings(f);
        $('aGhStatus').textContent = 'الاتصال ناجح';
        toast('الاتصال بالمستودع ناجح', 'ok');
      } catch (err) { $('aGhErr').textContent = err.message; }
      finally { btn.disabled = false; btn.textContent = 'تجربة الاتصال'; }
    };
    $('aGhSetup').onclick = async () => {
      const f = ghFields();
      $('aGhErr').textContent = ''; $('aGhStatus').textContent = '';
      if (!ghValidate(f, true)) return;
      saveGithubSettings(f);
      const btn = $('aGhSetup'); btn.disabled = true; btn.textContent = 'جارٍ التهيئة…';
      try {
        const a = await ghPutFile(f, 'README.md', GH_SETUP_README, 'تحديث دليل مستودع الأغلفة');
        await ghPutFile(f, 'cover-urls.txt', GH_SETUP_URLS, 'تحديث قائمة روابط الأغلفة');
        const out = Object.assign({}, payload());
        if (remoteReadme) out._readme = remoteReadme;
        const json = JSON.stringify(out, null, 2);
        $('aJsonOut').value = json;
        await ghPutFile(f, 'updates.json', json, 'تحديث updates.json من لوحة الإدارة');
        publishedSnapshot = JSON.stringify(payload());
        $('aGhStatus').textContent = 'تم تجهيز المستودع';
        const sha7 = ((a.commit && a.commit.sha) || '').slice(0, 7);
        const link = (a.commit && a.commit.html_url) || '';
        $('aGhLast').innerHTML = 'آخر تهيئة: ' + (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(sha7) + '</a>' : esc(sha7)) + ' · ' + esc(new Date().toLocaleTimeString('ar-EG'));
        renderStats();
        toast('تم تجهيز مستودع الأغلفة: README + روابط الأغلفة + updates.json', 'ok');
      } catch (err) { $('aGhErr').textContent = err.message; }
      finally { btn.disabled = false; btn.textContent = '⚙ تهيئة مستودع الأغلفة'; }
    };
    $('aGhPublish').onclick = async () => {
      const f = ghFields();
      $('aGhErr').textContent = ''; $('aGhStatus').textContent = '';
      if (!ghValidate(f, true)) return;
      saveGithubSettings(f);
      const btn = $('aGhPublish'); btn.disabled = true; btn.textContent = 'جارٍ النشر…';
      try {
        const out = Object.assign({}, payload());
        if (remoteReadme) out._readme = remoteReadme;
        const json = JSON.stringify(out, null, 2);
        $('aJsonOut').value = json;
        const url = ghContentsUrl(f);
        let sha = '';
        try {
          const cur = await ghFetch(url + '?ref=' + ghEnc(f.branch), f.token);
          sha = cur.sha || '';
        } catch (err) {
          if (!/غير موجود/.test(err.message)) throw err;
        }
        const body = { message: 'تحديث updates.json من لوحة الإدارة', content: toBase64(json), branch: f.branch };
        if (sha) body.sha = sha;
        const res = await ghFetch(url, f.token, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        publishedSnapshot = JSON.stringify(payload());
        $('aGhStatus').textContent = 'تم النشر';
        const sha7 = ((res.commit && res.commit.sha) || '').slice(0, 7);
        const link = (res.commit && res.commit.html_url) || '';
        $('aGhLast').innerHTML = 'آخر نشر: ' + (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(sha7) + '</a>' : esc(sha7)) + ' · ' + esc(new Date().toLocaleTimeString('ar-EG'));
        renderStats();
        toast('تم استبدال updates.json على GitHub — Vercel سيعيد النشر تلقائياً', 'ok');
      } catch (err) { $('aGhErr').textContent = err.message; }
      finally { btn.disabled = false; btn.textContent = 'استبدال updates.json ونشره'; }
    };

    /* ───────── مزايا الموقع عبر updates.json ───────── */
    $('aAddQuick').onclick = () => {
      state.site.quickLinks.push({ label: '', href: '' });
      renderQuickRows();
      const rows = $('aQuickRows').querySelectorAll('.aquick-row');
      const last = rows[rows.length - 1];
      if (last) last.querySelector('[data-k="label"]').focus();
    };
    $('aSaveSite').onclick = () => {
      const errs = [];
      const annHref = $('aAnnHref').value.trim();
      if (annHref && !cleanSiteUrl(annHref)) errs.push('رابط الإعلان');
      readQuickRows().forEach((r, i) => { if (r.href && !cleanSiteUrl(r.href)) errs.push('الرابط السريع ' + (i + 1)); });
      $('aSiteErr').textContent = '';
      if (errs.length) {
        $('aSiteErr').textContent = 'استخدم رابطاً كاملاً يبدأ بـ https:// لـ: ' + errs.join('، ');
        return;
      }
      state.site = normalizeSite({
        text: {
          brand: $('aSiteBrand').value, badge: $('aSiteBadge').value,
          heroTitle: $('aSiteHeroTitle').value, heroLead: $('aSiteHeroLead').value,
          footerNote: $('aSiteFooterNote').value
        },
        announcement: {
          enabled: $('aAnnOn').checked, text: $('aAnnText').value,
          href: annHref, linkLabel: $('aAnnLabel').value
        },
        notice: { enabled: $('aNoticeOn').checked, title: $('aNoticeTitle').value, body: $('aNoticeBody').value },
        quickLinks: readQuickRows()
      });
      commit(); toast('تم حفظ مزايا الموقع في updates.json', 'ok');
    };

    /* ───────── التنقل والأحداث ───────── */
    function activateTab(name) {
      currentTab = name;
      try { localStorage.setItem(LS_TAB, name); } catch (e) {}
      $$('.atabs button').forEach(x => {
        const on = x.dataset.atab === name;
        x.classList.toggle('active', on);
        x.setAttribute('aria-current', on ? 'page' : 'false');
      });
      const panelId = 'aTab' + name.charAt(0).toUpperCase() + name.slice(1);
      $$('.apanel').forEach(p => p.hidden = p.id !== panelId);
    }
    $$('.atabs button').forEach(b => b.onclick = () => activateTab(b.dataset.atab));

    const onSearch = debounce(renderActive, 100);
    [['aQBooks', 'books'], ['aQCovers', 'covers'], ['aQLinks', 'links'], ['aQSeries', 'series'], ['aQCategories', 'categories']].forEach(([id, key]) => {
      $(id).addEventListener('input', () => { page[key] = 1; onSearch(); });
    });
    ['aLinkFilter', 'aPubFilter', 'aTopicFilter', 'aFormatFilter'].forEach(id => $(id).addEventListener('change', () => { page.books = 1; renderBooks(); }));
    $('aClearFilters').onclick = () => {
      $('aQBooks').value = '';
      ['aLinkFilter', 'aPubFilter', 'aTopicFilter', 'aFormatFilter'].forEach(id => $(id).value = 'all');
      page.books = 1; renderBooks(); toast('تم مسح الفلاتر', 'ok');
    };
    $('aHeaderAdd').onclick = () => { activateTab('books'); openModal(null); };
    $('aBooksCheck').onclick = () => {
      activateTab('links');
      $('aCheckScope').value = 'all'; $('aCheckType').value = 'd';
      toast('جارٍ فحص روابط التحميل…'); startCheck();
    };
    $('aGlobalSearch').addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      $('aQBooks').value = $('aGlobalSearch').value.trim();
      ['aLinkFilter', 'aPubFilter', 'aTopicFilter', 'aFormatFilter'].forEach(id => $(id).value = 'all');
      page.books = 1; activateTab('books'); renderBooks();
    });
    $('aNotifyBtn').onclick = () => {
      const menu = $('aNotifyMenu');
      renderNotifications();
      menu.hidden = !menu.hidden;
      $('aNotifyBtn').setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
    };
    document.addEventListener('click', e => {
      const menu = $('aNotifyMenu');
      if (menu && !menu.hidden && !e.target.closest('.anotify-wrap')) { menu.hidden = true; $('aNotifyBtn').setAttribute('aria-expanded', 'false'); }
    });
    $$('#aChartToggle button').forEach(b => b.onclick = () => {
      chartMode = b.dataset.mode;
      $$('#aChartToggle button').forEach(x => x.classList.toggle('active', x === b));
      renderDashboard();
    });
    $$('#aContribTabs button').forEach(b => b.onclick = () => { contribTab = b.dataset.ctab; renderContributions(); });
    $('aContribSort').addEventListener('change', renderContributions);
    $('aDashCheck').onclick = () => {
      activateTab('links');
      $('aCheckScope').value = 'all'; $('aCheckType').value = 'd';
      toast('جارٍ فحص الروابط…'); startCheck();
    };
    $('aCheckCovers').onclick = () => checkCovers();
    $('aQueueBroken').onclick = () => $('aDashBroken').click();
    $('aQueueMissing').onclick = () => $('aDashFilter').click();
    $('aQueueCovers').onclick = () => { activateTab('covers'); checkCovers(); };
    $('aQueueContrib').onclick = () => activateTab('contributions');
    $('aDashBroken').onclick = () => {
      activateTab('links');
      $('aReportScope').value = 'broken';
      const rows = $('aCheckRows'); if (rows && rows.scrollIntoView) rows.scrollIntoView({ block: 'center' });
      if (!chk.tasks.length) toast('لم يُجرَ فحص بعد — ابدأ الفحص أولاً');
    };
    $('aDashFilter').onclick = () => {
      activateTab('books');
      $('aLinkFilter').value = 'broken';
      $('aQBooks').value = ''; page.books = 1; renderBooks();
    };
    $('aDashAll').onclick = () => {
      activateTab('books');
      $('aQBooks').value = '';
      ['aLinkFilter', 'aPubFilter', 'aTopicFilter', 'aFormatFilter'].forEach(id => $(id).value = 'all');
      page.books = 1; renderBooks();
    };

    ROOT.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const t = e.target, id = t.id || '';
      if (/^acov-/.test(id)) { e.preventDefault(); setCover(+id.slice(5), t.value); }
      else if (/^(ald|alf|als)-/.test(id)) { e.preventDefault(); saveLinks(+id.slice(4)); }
    });
    document.addEventListener('keydown', e => {
      const modalOpen = anyModalOpen();
      if (e.key === 'Escape' && modalOpen) {
        e.preventDefault();
        if (!$('aBulkModal').hidden) closeBulk();
        else if (!$('aContribModal').hidden) closeContribModal();
        else if (!$('aLinkModal').hidden) closeLinkModal();
        else closeModal();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && modalOpen) {
        e.preventDefault();
        if (!$('aBulkModal').hidden) $('aBulkForm').requestSubmit();
        else if (!$('aContribModal').hidden) $('aContribForm').requestSubmit();
        else if (!$('aLinkModal').hidden) $('aLinkForm').requestSubmit();
        else $('aBookForm').requestSubmit();
        return;
      }
      if (e.key === '/' && $('aApp').hidden === false && !modalOpen && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
        const map = { books: 'aQBooks', covers: 'aQCovers', links: 'aQLinks', series: 'aQSeries', categories: 'aQCategories', dashboard: 'aGlobalSearch' };
        const target = $(map[currentTab] || 'aGlobalSearch');
        if (target) { e.preventDefault(); target.focus(); }
      }
    });

    $('aAddBook').onclick = () => openModal(null);
    $('aAddMany').onclick = openBulk;
    $('aCancelModal').onclick = closeModal;
    $('aModal').addEventListener('click', e => { if (e.target === $('aModal')) closeModal(); });
    $('aBulkCancel').onclick = closeBulk;
    $('aBulkModal').addEventListener('click', e => { if (e.target === $('aBulkModal')) closeBulk(); });
    $('aAddContrib').onclick = openContribModal;
    $('aCnCancel').onclick = closeContribModal;
    $('aContribModal').addEventListener('click', e => { if (e.target === $('aContribModal')) closeContribModal(); });
    $('aContribForm').addEventListener('submit', e => {
      e.preventDefault();
      const title = $('aCnTitle').value.trim(), link = $('aCnLink').value.trim(), cover = $('aCnCover').value.trim();
      if (!title) { $('aCnErr').textContent = 'أدخل عنوان الكتاب.'; return; }
      if (link && !validHttp(link)) { $('aCnErr').textContent = 'رابط التحميل يجب أن يبدأ بـ https:// أو http://'; return; }
      if (cover && !safeHttps(cover)) { $('aCnErr').textContent = 'رابط الغلاف يجب أن يبدأ بـ https://'; return; }
      contributions.unshift({
        title: title, by: $('aCnByName').value.trim(), link: link, cover: safeHttps(cover),
        f: (title.match(/\.(pdf|cbr|cbz)\b/i) || [])[1] || 'pdf', at: new Date().toLocaleDateString('ar-EG')
      });
      saveContrib(); closeContribModal(); renderContributions(); renderNotifications();
      toast('أُضيفت المساهمة لقائمة المراجعة', 'ok');
    });
    $('aLkCancel').onclick = closeLinkModal;
    $('aLinkModal').addEventListener('click', e => { if (e.target === $('aLinkModal')) closeLinkModal(); });
    $('aLinkForm').addEventListener('submit', e => {
      e.preventDefault();
      const id = +$('aLinkModal').dataset.id;
      const url = $('aLkUrl').value.trim(), cover = $('aLkCover').value.trim();
      if (!validHttp(url)) { $('aLkErr').textContent = 'أدخل رابط تحميل كاملاً يبدأ بـ https://'; return; }
      if (cover && !safeHttps(cover)) { $('aLkErr').textContent = 'رابط الغلاف يجب أن يبدأ بـ https://'; return; }
      setBookField(id, 'd', url);
      if (cover) state.covers[id] = safeHttps(cover);
      rejectedMissing.delete(id);
      saveContrib(); commit(); closeLinkModal(); renderContributions();
      toast('تم إرفاق الرابط واعتماد الكتاب', 'ok');
    });
    $('aBulkText').addEventListener('input', () => { $('aBulkCount').textContent = nf(countBulk()) + ' كتاب'; });
    $('aBulkForm').addEventListener('submit', e => {
      e.preventDefault();
      const parsed = parseBulk();
      if (parsed.errs.length) {
        $('aBulkErr').textContent = 'لم تُضف الكتب — ' + parsed.errs.slice(0, 5).join(' • ') + (parsed.errs.length > 5 ? ' …' : '');
        return;
      }
      if (!parsed.out.length) {
        $('aBulkErr').textContent = 'أدخل كتاباً واحداً على الأقل في كل سطر.';
        return;
      }
      parsed.out.forEach(item => {
        state.books.push(item.book);
        if (item.cover) state.covers[item.book.id] = item.cover;
        markFlash(item.book.id);
      });
      closeBulk(); commit();
      toast('تمت إضافة ' + nf(parsed.out.length) + ' كتب', 'ok');
    });
    $('aBookForm').addEventListener('submit', e => {
      e.preventDefault();
      const id = +$('aModal').dataset.id || 0;
      const t = $('af_t').value.trim();
      if (!t) { $('aFormErr').textContent = 'العنوان مطلوب'; return; }
      const d = $('af_d').value.trim();
      const obj = {
        t: t, au: $('af_au').value.trim(), pub: $('af_pub').value.trim(),
        ser: $('af_ser').value.trim(), f: $('af_f').value.trim(),
        d: d, src: $('af_src').value.trim(), miss: !d
      };
      const cover = safeHttps($('af_cover').value.trim());
      if ($('af_cover').value.trim() && !cover) {
        $('aFormErr').textContent = 'رابط الغلاف يجب أن يبدأ بـ https://'; return;
      }
      if (id) {
        if (state.books.some(x => +x.id === id)) Object.assign(state.books.find(x => +x.id === id), obj);
        else state.edit[id] = Object.assign({}, state.edit[id] || {}, { id: id }, obj);
        if (cover) state.covers[id] = cover; else delete state.covers[id];
      } else {
        const nid = nextId++;
        state.books.push(Object.assign({ id: nid, tp: [] }, obj));
        if (cover) state.covers[nid] = cover;
      }
      const again = !!(e.submitter && e.submitter.id === 'aSaveAnother');
      if (again) { commit(); openModal(null); toast('تمت إضافة الكتاب — جاهز للكتاب التالي', 'ok'); }
      else { closeModal(); commit(); toast(id ? 'تم حفظ التعديل' : 'تمت إضافة الكتاب', 'ok'); }
    });
    $('aCheckCurrent').onclick = async () => {
      const d = $('af_d').value.trim(), src = $('af_src').value.trim();
      if (!d && !src) { $('aFormErr').textContent = 'لا يوجد رابط لفحصه'; return; }
      $('aFormErr').textContent = 'جارٍ الفحص…';
      const out = [];
      if (d) {
        const r = await probe(d, 'smart');
        out.push('التحميل: ' + (r.status === 'ok' ? 'سليم' : r.status === 'broken' ? 'تالف (' + r.code + ')' : 'غير مؤكد'));
      }
      if (src) {
        const r = await probe(/^https?:\/\//i.test(src) ? src : 'https://sites.google.com' + encodeURI(src), 'smart');
        out.push('الأصلي: ' + (r.status === 'ok' ? 'سليم' : r.status === 'broken' ? 'تالف (' + r.code + ')' : 'غير مؤكد'));
      }
      $('aFormErr').textContent = out.join(' · ');
    };
    $('aCheckAllSrc').onclick = () => {
      closeModal(); activateTab('links');
      $('aCheckScope').value = 'src'; $('aCheckType').value = 'src';
      toast('جارٍ فحص كل الروابط الأصلية…'); startCheck();
    };
    $('aCheckBtn').onclick = startCheck;
    $('aStopBtn').onclick = () => { chk.stop = true; toast('جارٍ الإيقاف…'); };
    $('aExportReport').onclick = exportReport;

    function exportFile() { downloadBlob(new Blob([$('aJsonOut').value], { type: 'application/json;charset=utf-8' }), 'updates.json'); toast('تم تنزيل updates.json', 'ok'); }
    $('aQuickExport').onclick = exportFile;
    $('aExportFile').onclick = exportFile;
    $('aCopyJson').onclick = async () => {
      try { await navigator.clipboard.writeText($('aJsonOut').value); toast('تم نسخ JSON', 'ok'); }
      catch (e) { toast('تعذر النسخ', 'error'); }
    };
    $('aBackup').onclick = () => downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), 'admin-backup.json');
    $('aImportFile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        state = normalize(JSON.parse(await f.text())); commit(); toast('تم استيراد الملف', 'ok');
      } catch (err) { toast('ملف غير صالح', 'error'); }
      finally { e.target.value = ''; }
    };
    $('aReset').onclick = () => {
      if (confirm('مسح كل التغييرات المحلية؟')) {
        state = { books: [], edit: {}, delete: [], covers: {}, site: normalizeSite({}) };
        commit(); toast('تم مسح التغييرات', 'ok');
      }
    };

    activateTab(currentTab);
    loadGithubSettings();
    renderConfig();
    if (ADMIN_AUTH.isAuthed()) showApp();
  }
})();
