# إعداد UptimeRobot - للحفاظ على البوت نشطاً 24/7 ⏰

UptimeRobot سيتحقق من البوت كل 5 دقائق ويوقظه إذا توقف.

## الخطوة 1: إنشاء حساب

1. اذهب إلى [uptimerobot.com](https://uptimerobot.com)
2. اضغط **"Sign Up"**
3. أنشئ حساب جديد (مجاني)

## الخطوة 2: إنشاء Monitor جديد

1. بعد تسجيل الدخول، اضغط **"Add New Monitor"**
2. اختر نوع المراقبة: **"HTTP(s)"**

## الخطوة 3: ملء البيانات

| الحقل | القيمة |
|------|--------|
| **Monitor Name** | `Telegram Secretary Bot` |
| **URL** | `https://telegram-secretary-bot.onrender.com` |
| **Monitoring Interval** | `5 minutes` |
| **HTTP Method** | `GET` |

## الخطوة 4: الإشعارات

1. اختر **"Notifications"**
2. أضف بريدك الإلكتروني
3. اختر الخيارات:
   - ✅ Alert me if down
   - ✅ Alert me if up

## الخطوة 5: الحفظ

اضغط **"Create Monitor"**

---

## النتيجة:

✅ البوت سيعمل 24/7 بدون توقف
✅ إذا توقف، سيتم إيقاظه تلقائياً
✅ ستتلقى إشعارات إذا حدثت مشكلة

---

**ملاحظات:**
- الخدمة مجانية تماماً
- تدعم حتى 50 monitor مجاني
- الفحص كل 5 دقائق كافٍ للحفاظ على البوت نشطاً
