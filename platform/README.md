# ONEHARDSET — نشر المنصة مع Supabase

## الملفات
- `index.html` — المنصة كاملة (مربوطة بمشروعك: wopddmqfzujowzmxgxrx)
- `schema.sql` — الجداول والصلاحيات (RLS)

## الخطوات (بالترتيب)
1. **SQL**: Supabase ← SQL Editor ← New query ← الصق `schema.sql` ← Run.
   (يجعل onehardset@gmail.com «مالك» عند أول دخول بقوقل.)
2. **GitHub**: ارفع `index.html` في repo جديد (اسمه مثلاً `onehardset-platform`).
3. **Vercel**: Add New ← Project ← اختر الـ repo ← Deploy (بدون إعدادات). تحصل رابط مثل `xxx.vercel.app`.
4. **Auth URLs**: Supabase ← Authentication ← URL Configuration:
   - Site URL = رابط موقعك
   - Redirect URLs = نفس الرابط + `/**`
5. **Google**: Google Cloud Console ← Credentials ← OAuth client (Web) ← Authorized redirect URI:
   `https://wopddmqfzujowzmxgxrx.supabase.co/auth/v1/callback`
   ثم Supabase ← Authentication ← Providers ← Google ← الصق Client ID وSecret ← Enable.
6. **تفعيل الإيميل**: Authentication ← Sign In / Providers ← Email. الأفضل إيقاف «Confirm email» في البداية لتسجيل أسهل.

## ملاحظات
- لو Supabase غير متاح، المنصة تعمل محلياً تلقائياً.
- الأسعار والتخفيضات والموسم والواتساب تتزامن لكل الزوار من لوحة الإدارة (للمالك/المدير/التسويق).
- تقدم العميل يُحفظ في حسابه ويتزامن بين الأجهزة.
- الموظفون: أضف إيميلهم في جدول `staff_invites` (Table Editor) مع الصلاحية، ثم يدخلون بقوقل بنفس الإيميل.
- المرحلة 2 (لاحقاً): نقل العملاء/الطلبات/الأكواد/التذاكر من التخزين المحلي للسحابة.
