# HANDOFF — منصة ONEHARDSET التدريبية (Supabase + نشر)

## الهدف
نشر منصة التدريب الثنائية اللغة (عربي/إنجليزي) للعملاء الحقيقيين مع Supabase: تسجيل Google وإيميل، دخول الإدارة بـ Gmail، مزامنة تقدم العميل، وإعدادات الموقع العامة (أسعار/تخفيض/موسم/واتساب).

## المالك
Faisal (مؤسس ONEHARDSET). يتكلم عربي خليجي. يفضّل ردود مختصرة، بآراء واضحة، تنفيذية، ومستوى premium.

## الملفات (هذا المجلد)
- `index.html` — المنصة كاملة في ملف واحد (~3.4MB)، مربوطة بـ Supabase. الكود الخاص بالربط بين `/*SBSTART*/` و `/*SBEND*/`.
- `schema.sql` — مخطط قاعدة البيانات (مطبّق أصلاً على المشروع).
- `README.md` — خطوات النشر.

## Supabase
- المشروع: `onehardset-club-platform` — ref/id: `wopddmqfzujowzmxgxrx` — المنطقة eu-west-1
- URL: https://wopddmqfzujowzmxgxrx.supabase.co
- Publishable key (آمن للواجهة، موجود في index.html): `sb_publishable_ygkUaFMJ0qC8s-41z0GuOA_eP6v2Zfh`
- لا تطلب Secret/service key. Google Client Secret يُدخله Faisal مباشرة في Supabase.

## ما تم
- [x] تطبيق `schema.sql` على المشروع عبر connector (10 جداول، RLS مفعّل، GRANTs صريحة، تريقرات).
- [x] إغلاق EXECUTE على guard_profile / handle_new_user / rls_auto_enable. (is_staff و validate_code مفتوحتان عمداً.)
- [x] `onehardset@gmail.com` في `staff_invites` بدور owner (يصير مالك عند أول دخول بـ Google فقط).
- [x] ربط الواجهة: `sbInit` (فحص صحة 6 ثواني ثم fallback محلي)، دخول/تسجيل بالإيميل، زر Google، دخول موظفين (Google + إيميل)، `user_state` لتقدم العميل (debounce)، `site_settings` المفتاح `public` للإعدادات العامة، زر تسجيل خروج.
- [x] اختبار بنسخة وهمية من supabase-js (Playwright). لم يُختبر على Supabase الحقيقي (البيئة السابقة لا تصل supabase.co).
- ملاحظة: داخل artifact/iframe تعمل المنصة بالوضع المحلي (OAuth لا يعمل في iframe). Google يعمل على الموقع المنشور فقط.

## المتبقي (بالترتيب)
1. رفع `index.html` على GitHub (repo جديد) ثم Vercel (Deploy بدون إعدادات، static).
2. Supabase ← Authentication ← URL Configuration: Site URL = رابط الموقع، Redirect URLs = الرابط + `/**`.
3. Google Cloud: OAuth Client (Web)، Authorized redirect URI = `https://wopddmqfzujowzmxgxrx.supabase.co/auth/v1/callback`، ثم تفعيل Google في Supabase ← Providers (Faisal يدخل Client ID/Secret بنفسه).
4. إيقاف «Confirm email» (توصية لتسجيل أسهل) أو إبقاؤه والتعامل مع رسالة التفعيل.
5. اختبار حقيقي بعد النشر: تسجيل عميل بالإيميل، دخول Google، دخول المالك للوحة الإدارة، تعديل سعر/تخفيض والتأكد أنه يظهر لزائر آخر، تقدم عميل يتزامن بين جهازين.
6. تشغيل `get_advisors` (security) بعد أي تغيير DB.

## المرحلة 2 (لاحقاً)
نقل العملاء/الطلبات/الأكواد/المسوّقين/التذاكر من التخزين المحلي (`ADM` في localStorage) إلى جداول Supabase (الجداول موجودة بـ RLS). حالياً لوحة الإدارة تحفظ هذه البيانات على جهاز الإدارة فقط. استخدم RPC `validate_code` بدل كشف جدول الأكواد.

## نقاط مفتوحة من قبل
- صور الموسم (CSP يمنع الصور الخارجية في artifact؛ الموصى: صور data-URI مصغّرة).
- تأكيد رقم واتساب المتجر (الافتراضي 966567565669).
- سياسة الاسترجاع تحتاج مراجعة محامٍ.
- الاستضافة الموصى بها: Vercel.

## قواعد عمل
- لا تدخل كلمات مرور/مفاتيح سرية بدل المستخدم؛ هو يسجّل دخوله في Google Cloud وVercel وGitHub.
- الكود في `index.html` JS عالمي بلا build. بعد أي تعديل شغّل `node --check` على أكبر `<script>`.
