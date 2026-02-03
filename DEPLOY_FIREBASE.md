# إصلاح خطأ إنشاء الحساب (400 / مفاتيح Firebase)

الخطأ **"حدث خطأ أثناء إنشاء الحساب"** مع ظهور `key=your api key` أو 400 في الكونسول يعني أن الموقع المنشور ما زال يستخدم **مفاتيح تجريبية** وليس مفاتيح مشروعك الحقيقي.

## الحل (إلزامي للموقع المنشور)

### 1) الحصول على مفاتيح Firebase الحقيقية

1. ادخل إلى [Firebase Console](https://console.firebase.google.com).
2. اختر المشروع **sinaw-6ff49** (أو اسم مشروعك).
3. اضغط على **الترس (⚙️)** بجانب "Project Overview" → **Project settings**.
4. في الأسفل: **Your apps** → اختر تطبيق الويب (أو أضف تطبيق ويب إن لم يكن موجوداً).
5. انسخ كائن `firebaseConfig` أو القيم التالية:
   - **apiKey**
   - **authDomain**
   - **projectId**
   - **storageBucket**
   - **messagingSenderId**
   - **appId**

### 2) وضع المفاتيح في .env.local

في مجلد المشروع (نفس مستوى `package.json`) افتح أو أنشئ ملف **`.env.local`** وضَع القيم الحقيقية (بدون علامات تنصيص حول القيمة عادة):

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...القيمة_الحقيقية_هنا
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=sinaw-6ff49.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=sinaw-6ff49
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=sinaw-6ff49.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=رقم_حقيقي
NEXT_PUBLIC_FIREBASE_APP_ID=1:رقم:web:قيمة
```

**مهم:** لا تترك أي قيمة مثل `your_api_key` أو `your_project_id`.

### 3) إعادة البناء والنشر

من مجلد المشروع في الطرفية:

```bash
npm run build
```

بعد انتهاء البناء بنجاح:

```bash
npx firebase deploy --only hosting
```

بعد انتهاء النشر، جرّب إنشاء الحساب مرة أخرى على **https://sinaw-6ff49.web.app**.

---

## ملخص

- الموقع الحالي مُنشأ بمفاتيح تجريبية، لذلك Firebase يرفض الطلب (400).
- يجب أن تكون **جميع** قيم `.env.local` من تطبيق الويب الخاص بمشروعك في Firebase Console.
- بعد أي تعديل على `.env.local` يجب **إعادة البناء ثم إعادة النشر** لأن القيم تُضمَّن أثناء البناء.
