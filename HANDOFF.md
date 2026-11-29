# HANDOFF — منصة ONEHARDSET (حالة 29 نوفمبر 2026)

## المالك وأسلوب العمل
- Faisal، مؤسس ONEHARDSET، يتكلم عربي خليجي. يفضّل ردوداً **مختصرة، بآراء واضحة، تنفيذية، ومستوى premium**.
- **لا تدخل كلمات مرور أو مفاتيح سرية بدله.** هو يسجّل دخوله بنفسه في Google Cloud / GoDaddy / Vercel / Supabase.
- لا تطلب Supabase service/secret key. Google Client Secret أدخله هو مباشرة في Supabase.
- الدمج على `main` ينشر على الموقع الحي: يتم فقط بطلب صريح منه ("انشرها" / "ادمج").
- الفرع المخصص للجلسة: `claude/trusting-goldberg-5z1gnp`. بعد كل دمج يُعاد من آخر `main`.

## الموقع الحي
- https://onehardsetclub.com (و www يحوّل لها 308). HTTPS تلقائي.
- منصة تدريب ثنائية اللغة (عربي/إنجليزي). **ملف واحد `platform/index.html` (~3.4MB)، JS عالمي بدون build.**
- كود Supabase بين `/*SBSTART*/` و `/*SBEND*/`. بعد أي تعديل شغّل `node --check` على أكبر `<script>`.
- الملفات المرافقة: `platform/img` (22) و `platform/rec` (105 صورة وصفات) و `platform/vid` (111 فيديو تمرين) و `platform/privacy.html`.

## البنية التحتية
| الخدمة | التفاصيل |
|---|---|
| GitHub | `onehardset-blip/onehardset`، الفرع `main` هو الإنتاج |
| Vercel | فريق `onehardset` (`team_qdHHFf6TomysgT63L16Z1iAv`)، مشروع `onehardset` (`prj_tvgpidtwz7sgGFUIXk9Ec9V6eDFj`)، **Root Directory = `platform`**، Framework = none. كل دمج على main ينشر تلقائياً |
| الحماية | Vercel Authentication مفعّلة بوضع `all_except_custom_domains`: روابط `*.vercel.app` محمية، **الدومين الخاص عام**. لا قواعد جدار حماية مخصصة |
| الدومين | `onehardsetclub.com` عند GoDaddy (nameservers: `ns73/ns74.domaincontrol.com`). سجلات DNS: A `@` → `76.76.21.21`، CNAME `www` → `cname.vercel-dns.com`. تم ربطه وتأكّد Vercel (`misconfigured:false`) |
| Supabase | مشروع `onehardset-club-platform`، ref `wopddmqfzujowzmxgxrx`، منطقة eu-west-1، URL `https://wopddmqfzujowzmxgxrx.supabase.co` |
| مفتاح الواجهة | publishable key (آمن، موجود في index.html): `sb_publishable_ygkUaFMJ0qC8s-41z0GuOA_eP6v2Zfh` |
| Google Cloud | مشروع "My First Project" ← Google Auth Platform. OAuth client: `onehardset web`، Client ID `404185764670-olc1suljt03jue553b4bvd1eo3etjekt.apps.googleusercontent.com` |

## إعدادات الدخول (تم التحقق منها)
- Supabase ← Authentication ← Providers ← Google: مفعّل. (يُنصح تعطيل **Skip nonce checks** و **Allow users without an email**).
- Supabase ← URL Configuration: Site URL = `https://onehardsetclub.com`، Redirect URLs = `https://onehardsetclub.com/**` و `https://www.onehardsetclub.com/**`.
- Google OAuth: JavaScript origins = الدومين و www. Redirect URI = `https://wopddmqfzujowzmxgxrx.supabase.co/auth/v1/callback`. نوع التطبيق External. Authorized domains: `onehardsetclub.com` و `wopddmqfzujowzmxgxrx.supabase.co`.
- Branding: الاسم، إيميل الدعم والتواصل `onehardset@gmail.com`، الصفحة الرئيسية، رابط الخصوصية `https://onehardsetclub.com/privacy.html`. تم توثيق النطاق في Search Console، وتم **توثيق الـ Branding** (آخر حالة: Verified، ويلزم الضغط على **Publish branding** خلال 7 أيام). الشعار: HS أحمر على أسود 512×512.
- **اختُبر بمتصفح سحابي**: الموقع يفتح، `SB.on === true`، زر "المتابعة بحساب Google" يظهر في شاشة الدخول، وضغطه يوصل لصفحة Google بدون أخطاء (client_id وredirect_uri وscope صحيحة). **لم يُختبر دخول فعلي بحساب** (يحتاج حسابه).

## قاعدة البيانات (Supabase)
- 10 جداول: `profiles, staff_invites, site_settings, user_state, subscriptions, orders, discount_codes, affiliates, tickets, ticket_replies`. RLS مفعّل، المخطط في `docs/schema.sql`.
- `onehardset@gmail.com` في `staff_invites` بدور owner (يصير مالكاً عند أول دخول بـ Google فقط).
- `is_staff` و `validate_code` مفتوحتان عمداً للتنفيذ؛ باقي الدوال الحساسة مغلقة. آخر `get_advisors` (security): تحذيران فقط على هاتين الدالتين.

## المتبقي، بالترتيب
1. **اختبار حقيقي بحسابات**: دخول Google من نافذة خاصة، تسجيل بالإيميل من جهاز ثاني، تزامن تقدم عميل بين جهازين، دخول المالك للوحة الإدارة، تعديل سعر/تخفيض يظهر لزائر آخر.
2. **Google**: Publish app (Audience) إن لم يُنشر بعد، وPublish branding.
3. **Confirm email في Supabase**: إما تعطيله أو ربط SMTP حقيقي (الإيميل المدمج محدود جداً وسيفشل مع عملاء حقيقيين).
4. **المرحلة 2 (حاجز للإطلاق الكامل)**: العملاء والطلبات والأكواد والمسوّقون والتذاكر ما زالت في التخزين المحلي (`ADM` في localStorage) على جهاز الإدارة فقط. المطلوب نقلها لجداول Supabase الجاهزة، واستخدام RPC `validate_code` بدل كشف جدول الأكواد.
5. **جودة الفيديوهات**: الحالية 480×270 وحوالي 100kbps (مضغوطة جداً). الأصول في Google Drive (مجلدات "بوش الاسبوع السادس…" بملفات .mov من 15 إلى 54MB). ربط الملف الأصلي بالفيديو المضغوط (أسماؤها hash) كان في محادثة قديمة لا تُقرأ؛ يمكن الربط بمقارنة المدة. الحجم بعد الضغط 720p تقريباً 400-600MB: الأفضل رفعها على تخزين فيديو (Supabase Storage أو Cloudinary) وليس في الـ repo. تحتاج تنزيل الملفات لبيئة العمل (الدرايف غير متاح من الـ sandbox) أو جلسة على جهازه.
6. **صفحة دخول العميل** باسم مستخدم وكلمة مرور: طلبها ولم يحسم الشكل. رأي الشريك: **الإيميل** بدل اسم مستخدم.
7. Supabase للخطة المدفوعة قبل الإطلاق الكبير (نسخ احتياطي يومي).

## قرارات معلّقة من المالك
- كيف يشترك العميل ويدفع حالياً (واتساب / سلة / داخل المنصة)؟ يحدد أولوية المرحلة 2.
- اسم مستخدم أم إيميل لدخول العميل؟

## ملاحظات تقنية مهمة
- **داخل iframe/Artifact تعمل المنصة بالوضع المحلي دائماً** (الكود يطفي Supabase إذا `window.top !== window.self`)، وGoogle يمنع الدخول داخل الإطارات. أي اختبار حقيقي يكون على الموقع الحي في تبويب عادي.
- زر Google يظهر فقط إذا `SB.on`: مكتبة supabase-js تُحمّل من `cdn.jsdelivr.net` ويجب أن ينجح فحص `/auth/v1/health` خلال 6 ثوانٍ، وإلا يرجع للوضع المحلي.
- بيئة الـ sandbox لا تصل إلى `supabase.co`، لكن متصفح browser-use السحابي يصل للمواقع الحقيقية (استخدمه للفحوصات بدون تسجيل دخول).
- Google Drive وGoDaddy كانا موصّلين للقراءة فقط (لا تعديل DNS). تعديل DNS يتم يدوياً من المالك.
- نص الخصوصية في `platform/privacy.html` ونص سياسة الاسترجاع يحتاجان **مراجعة قانونية** قبل الإطلاق.
- رقم واتساب المتجر الافتراضي 966567565669 (يحتاج تأكيد).
- تم نقل ملفات التوثيق القديمة (`docs/`) خارج `platform/` حتى لا تُنشر للعامة على الدومين.

## سجل التغييرات المنشورة
- PR #1: المنصة الأصلية (Supabase-ready).
- PR #2: الصور والفيديوهات (238 ملف) وصفحة الخصوصية.
- PR #3: رابط الخصوصية في تذييل الصفحة الرئيسية (+ noscript).
- PR #4: إيميل التواصل صار `onehardset@gmail.com`.
