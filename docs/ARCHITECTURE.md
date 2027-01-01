# المعمارية التقنية والأمان — منصة رُوّاد v3

## 1. المبدأ المعماري

**بلا خطوة بناء (Zero-build), مع فصل صارم بين الواجهة والخادم:**
- الواجهة: HTML + CSS + ES Modules أصلية، تعمل مباشرة على Vercel وGitHub Pages بلا Webpack أو Vite.
- الخادم: دوال Serverless في `api/` تعمل على Vercel مع Neon Postgres.
- قاعدة البيانات: تُنشأ جداولها تلقائيًا عند أول طلب، فلا حاجة لخطوات SQL يدوية.
- **السرّ الأهم:** مفتاح إجابات الاختبارات في `api/_quiz-key.js` فقط، ولا يُستورد أبدًا من أي ملف تحت `assets/`.

---

## 2. شجرة المشروع

```
index.html                    هيكل المستند + الخطوط + الصورة المفضّلة
assets/css/tokens.css         متغيّرات التصميم (ألوان، خطوط، مسافات، حركة)
assets/css/styles.css         نظام المكوّنات والتخطيط ووضع الإلقاء والطباعة
assets/js/icons.js            مكتبة أيقونات SVG مدمجة
assets/js/data.js             المنهج: 4 مسارات و50 حصة (مصدر الحقيقة)
assets/js/quiz-data.js        بنك الأسئلة والاختبارات (دون الإجابات)
assets/js/content.js          المحتوى الثابت: المدرب، السلامة، الأدوات، الخطة، المشروع
assets/js/state.js            الحالة، localStorage، api()، المزامنة السحابية
assets/js/ui.js               الترويسة، التذييل، الحلقات، النوافذ، الشهادة
assets/js/views/home.js       الرئيسية
assets/js/views/sessions.js   خريطة الحصص + مشغّل الحصة + وضع الإلقاء
assets/js/views/quiz.js       مركز الاختبارات + المشغّل + النتيجة والمراجعة
assets/js/views/coach.js      قسم المدرب + لوحة الطلاب + الدخول والإعداد
assets/js/views/library.js    الأدوات، السلامة، الخطة، المشروع، الموارد، الشهادة
assets/js/app.js              الموجّه وربط الأحداث
assets/images/*.webp          8 رسومات أصلية محسّنة (≈484KB إجمالًا)
api/_lib.js                   قاعدة البيانات، التجزئة، الجلسات، التحقق، الصلاحيات
api/_quiz-key.js              مفتاح الإجابات والشروحات (خادمي فقط)
api/setup.js                  إنشاء حساب المدرب الأول (مرة واحدة)
api/auth.js                   الدخول والخروج والمستخدم الحالي + تحديد المحاولات
api/progress.js               إنجاز الحصص وملاحظات المستخدم الحالي
api/students.js               إدارة الطلاب (للمدرب فقط) + إتقان الاختبارات
api/quiz.js                   تصحيح الاختبارات على الخادم + حفظ المحاولات
api/coach.js                  الملف العام للمدرب + تعديله (للمدرب فقط)
scripts/validate.mjs          سلامة بيانات المنهج v3
scripts/validate-content.mjs  مطابقة بنك الأسئلة للمفتاح الخادمي وتوازن الإجابات
scripts/test-auth.mjs         اختبارات التجزئة والجلسات والتحقق
docs/                         خطة التطوير، نظام التصميم، المنهج، المعمارية
```

---

## 3. مخطط قاعدة البيانات (Neon Postgres)

```sql
users (
  id SERIAL PK,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT CHECK (role IN ('teacher','student')),
  age INTEGER,
  password_hash TEXT NOT NULL,          -- scrypt + salt عشوائي
  teacher_note TEXT DEFAULT '',
  coach_headline TEXT DEFAULT '',       -- أُضيف في v3
  coach_bio TEXT DEFAULT '',            -- أُضيف في v3
  coach_credentials TEXT DEFAULT '',    -- JSON مصفوفة، أُضيف في v3
  coach_avatar TEXT DEFAULT '',         -- صورة المدرب data URL، أُضيف في v3
  created_at TIMESTAMPTZ DEFAULT now(),
  last_login_at TIMESTAMPTZ
)
sessions (
  token_hash TEXT PK,                   -- SHA-256 لرمز الجلسة فقط
  user_id INTEGER FK -> users ON DELETE CASCADE,
  created_at TIMESTAMPTZ, expires_at TIMESTAMPTZ
)
progress (
  user_id INTEGER FK, lesson_id TEXT,
  completed BOOLEAN, note TEXT, updated_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, lesson_id)
)
login_attempts (id, username, ip, attempted_at)
quiz_attempts (                         -- أُضيف في v3
  id SERIAL PK, user_id INTEGER FK,
  quiz_id TEXT, score INTEGER, total INTEGER,
  answers JSONB, created_at TIMESTAMPTZ
)
```

**الترحيل التلقائي:** `ensureSchema()` تُنفّذ `CREATE TABLE IF NOT EXISTS` و`ALTER TABLE ... ADD COLUMN IF NOT EXISTS`، لذا تعمل النسخة 3.0 على قاعدة أُنشئت بالنسخة 2.0 دون فقد بيانات.

---

## 4. عقود الـ API

| المسار | الطرق | الصلاحية | الوظيفة |
| --- | --- | --- | --- |
| `/api/setup` | GET, POST | عام (حتى وجود معلّم) | فحص/إنشاء حساب المدرب الأول |
| `/api/auth` | GET, POST | عام / جلسة | حالة المستخدم، دخول، خروج |
| `/api/coach` | GET, PATCH | عام للقراءة / مدرب للتعديل | الملف المهني للمدرب (الاسم، العنوان، النبذة، الاعتمادات، الصورة) |
| `/api/progress` | GET, PUT | مستخدم مسجّل | قراءة/تحديث إنجاز الحصص والملاحظات |
| `/api/students` | GET, POST | مدرب فقط | إنشاء وعرض الطلاب مع التقدّم وإتقان الاختبارات |
| `/api/students?id=` | GET, PATCH, DELETE | مدرب فقط | ملف طالب، ملاحظة معلّم، إعادة تعيين، حذف |
| `/api/quiz` | GET | مستخدم مسجّل | سجل المحاولات وأفضل نتيجة لكل اختبار |
| `/api/quiz` | POST | عام (حفظ النتيجة للمسجّل فقط) | تصحيح الإجابات على الخادم وإرجاع الشرح |

**مثال استجابة تصحيح الاختبار:**
```json
{
  "ok": true, "quizId": "quiz-t1", "score": 9, "total": 10,
  "passScore": 7, "percent": 90, "passed": true,
  "mastery": { "label": "إتقان متميز", "level": "excellent" },
  "review": [{ "questionId": "q01", "selected": 2, "correct": 2,
               "isCorrect": true, "explanation": "…" }],
  "attempts": [], "best": {}
}
```

---

## 5. الأمان وخصوصية الطفل

- **كلمات المرور:** `scrypt` (N=16384, r=8, p=1) مع ملح عشوائي 16 بايت لكل حساب، ومقارنة زمنية ثابتة `timingSafeEqual`.
- **الجلسات:** رمز عشوائي 32 بايت في كوكي `HttpOnly; Secure; SameSite=Lax` لمدة 30 يومًا، ولا يُخزَّن في القاعدة إلا تجزئة SHA-256. إعادة تعيين كلمة مرور طالب تُنهي كل جلساته.
- **صلاحيات صارمة:** الطالب لا يصل إلا إلى تقدّمه ونتائجه؛ `/api/students` و`/api/coach` PATCH محصورتان بدور `teacher`.
- **تحديد محاولات الدخول:** 10 محاولات فاشلة لكل اسم مستخدم خلال 15 دقيقة.
- **سلامة الاختبارات:** الإجابة الصحيحة والشرح لا يغادران الخادم؛ العميل لا يستطيع تزوير الدرجة المحفوظة.
- **الحد الأدنى للبيانات:** اسم عرض + اسم مستخدم + عمر + تقدّم + ملاحظات تعليمية؛ لا بريد ولا هاتف ولا صور ولا عنوان.
- **ترويسات الحماية:** `vercel.json` يضبط `X-Content-Type-Options` و`X-Frame-Options` و`Referrer-Policy` و`Permissions-Policy` و`Cache-Control: no-store` للـ API.
- **الفحص الآلي:** `scripts/validate-content.mjs` يمنع تسريب مفتاح الإجابات إلى حزمة الواجهة، و`scripts/test-auth.mjs` يختبر التجزئة والجلسات والتحقق من صورة المدرب.

**صورة المدرب (`coach_avatar`):** تُصغَّر في المتصفح إلى مربّع 320 بكسل وتُضغط كـ JPEG/WebP قبل الإرسال، ويُتحقّق على الخادم من نوع الصورة (PNG/JPG/WebP فقط) ومن حجمها (≤220 كيلوبايت). تُرفض SVG وHTML وأي رابط خارجي، وتُغطّي هذه القواعد باختبارات آلية في `scripts/test-auth.mjs`.

---

## 6. التشغيل والنشر

| البيئة | السلوك |
| --- | --- |
| **Vercel + Neon** (المنصة الكاملة) | كل المزايا: الحسابات، التقدّم السحابي، تصحيح الاختبارات المحفوظ، لوحة المدرب |
| **GitHub Pages** (تصفّح ثابت) | كل الحصص والمحتوى + تقدّم ونتائج محلية في المتصفح؛ دوال `api/` غير متاحة |
| **محليًا** | `python3 -m http.server 8000` للتصفّح، أو `npx vercel dev` مع `DATABASE_URL` للمنصة كاملة |

**خطوات الإعداد الأول على Vercel:**
1. ربط المستودع بمشروع Vercel (النشر التلقائي عند الدفع إلى `main`).
2. **Storage ← Create Database ← Neon Postgres** فيُضاف `DATABASE_URL` تلقائيًا.
3. إعادة النشر (Redeploy)، ثم فتح الموقع وإنشاء حساب المدرب من الصفحة الرئيسية.
4. تعديل ملف المدرب من **قسم المدرب ← تعديل الملف المهني**، ثم إنشاء حسابات الطلاب من **لوحة الطلاب**.

---

## 7. التحقق والاختبارات

```bash
npm test                       # test-auth + validate + validate-content
for f in assets/js/*.js assets/js/views/*.js api/*.js; do node --check "$f"; done
```

فحص دخاني لكل الشاشات (بدون متصفح) متاح عبر استدعاء دوال العرض مع كائن `document` وهمي، وقد غطّى 77 حالة عرض في إصدار 3.0 (50 حصة + 4 مسارات + 5 اختبارات + كل الأقسام).
