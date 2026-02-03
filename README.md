# نظام إدارة الشكاوى والأحداث

نظام ويب داخلي لإدارة الشكاوى، الأحداث اليومية، وإجراءات المتابعة. مبني بـ Next.js و Firebase.

## المتطلبات

- Node.js 18+
- حساب Firebase

## التثبيت

1. استنساخ المشروع أو فك الضغط.
2. تثبيت الحزم:

```bash
npm install
```

3. إعداد Firebase:
   - أنشئ مشروعاً في [Firebase Console](https://console.firebase.google.com).
   - فعّل **Authentication** (طريقة البريد الإلكتروني/كلمة المرور).
   - أنشئ قاعدة بيانات **Firestore**.
   - في إعدادات المشروع، أضف تطبيق ويب واحصل على بيانات التكوين.
   - انسخ الملف `env.example` إلى `.env.local` واملأ القيم:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

4. **ملاحظة البناء:** يمكن تشغيل `npm run build` بدون ملف `.env` (لن يفشل البناء). للتشغيل الفعلي أو النشر، يجب إنشاء `.env.local` من `env.example` وملء قيم Firebase. عند النشر للإنتاج، يجب أن تكون متغيرات البيئة متوفرة أثناء البناء.

5. نشر قواعد الأمان وفهارس Firestore:

```bash
npm install -g firebase-tools
firebase login
firebase init
# اختر: Firestore (قواعد + فهارس)، Hosting (اختياري لاحقاً)
# انسخ firestore.rules و firestore.indexes.json إلى المجلدات التي يحددها firebase init
firebase deploy --only firestore
```

أو يدوياً: في Firebase Console → Firestore → قواعد الأمان، الصق محتوى `firestore.rules`. في تبويب الفهارس، أنشئ الفهارس المركبة حسب الحاجة (Firestore يوضح الرابط عند أول استعلام).

6. تشغيل التطبيق محلياً:

```bash
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000).

## تعيين أول مشرف (Admin)

بعد تسجيل أول مستخدم من واجهة تسجيل الدخول، ادخل إلى Firebase Console → Firestore → المجموعة `users` → المستند الذي يحمل `uid` ذلك المستخدم، وغيّر الحقل `role` من `employee` إلى `admin`. بعدها سيتمتع ذلك المستخدم بصلاحيات المشرف.

## النشر على Firebase Hosting

1. بناء المشروع:

```bash
npm run build
```

2. تهيئة Hosting (إن لم يكن مُهيأاً):

```bash
firebase init hosting
# اختر "Use an existing project"
# أدخل مجلد النشر: out (لـ Next.js static export) أو استخدم إعداد Next.js مع Firebase
```

لنشر Next.js كتطبيق ديناميكي يمكن استخدام [Firebase App Hosting](https://firebase.google.com/docs/app-hosting) أو ربط المشروع بـ Vercel/منصة أخرى. للنشر الثابت (Static Export):

في `next.config.js` أضف:

```js
const nextConfig = {
  output: 'export',
  // ...
};
```

ثم:

```bash
npm run build
# مجلد النشر سيكون out/
```

في `firebase.json`:

```json
{
  "hosting": {
    "public": "out",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"]
  }
}
```

ثم:

```bash
firebase deploy --only hosting
```

## الصلاحيات

- **مشرف (admin):** عرض جميع الشكاوى والأحداث، تنفيذ الإجراءات، إغلاق الحالات، إدارة المستخدمين (تعيين الأدوار من Firestore يدوياً في النسخة الحالية).
- **موظف (employee):** تسجيل الشكاوى والأحداث اليومية، وعرض السجلات المسجلة باسمه فقط.

## هيكل المشروع

- `app/` – صفحات Next.js (App Router)
- `components/` – مكونات الواجهة
- `contexts/` – سياق المصادقة
- `lib/` – إعداد Firebase، أنواع البيانات، دوال قاعدة البيانات
- `firestore.rules` – قواعد أمان Firestore
- `firestore.indexes.json` – فهارس Firestore المركبة

## الترخيص

استخدام داخلي للمؤسسة.
