# إعداد Render - خطوات سهلة 🚀

اتبع هذه الخطوات لنشر البوت على Render:

## الخطوة 1: إنشاء Web Service

1. اذهب إلى [render.com](https://render.com)
2. سجل دخول أو أنشئ حساب
3. اضغط **"New +"** ثم اختر **"Web Service"**

## الخطوة 2: ربط GitHub

1. اختر **"Connect a repository"**
2. اختر المستودع: `216qais-afk/telgr`
3. اضغط **"Connect"**

## الخطوة 3: إعدادات النشر

ملء البيانات كما يلي:

| الحقل | القيمة |
|------|--------|
| **Name** | `telegram-secretary-bot` |
| **Environment** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node index.js` |
| **Plan** | `Free` |

## الخطوة 4: إضافة متغيرات البيئة

اضغط **"Environment"** وأضف:

```
TELEGRAM_BOT_TOKEN=8785428066:AAH7pI0Oj1end-cdU9s-BcxmM4BuD4twJYg
DB_HOST=mysql-server-url
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=secretary_bot
NODE_ENV=production
```

## الخطوة 5: إضافة قاعدة البيانات MySQL

1. اضغط **"New +"** ثم **"MySQL"**
2. اختر الخطة المجانية
3. سيتم إنشاء قاعدة بيانات تلقائياً
4. انسخ بيانات الاتصال وأضفها في متغيرات البيئة

## الخطوة 6: النشر

اضغط **"Create Web Service"** وانتظر النشر (5-10 دقائق)

## الخطوة 7: الحصول على الرابط

بعد النشر، ستحصل على رابط مثل:
```
https://telegram-secretary-bot.onrender.com
```

هذا هو رابط البوت الذي ستستخدمه في UptimeRobot.

---

**ملاحظات:**
- الخطة المجانية توفر 750 ساعة/شهر
- البوت قد يتوقف بعد 15 دقيقة من عدم النشاط
- استخدم UptimeRobot للحفاظ على البوت نشطاً 24/7
