# دليل نشر بوت تيليغرام لإدارة السكرتارية 🚀

هذا الدليل يشرح كيفية نشر البوت على خوادم مختلفة.

## 1. النشر على Render (الطريقة الأسهل والمجانية) ⭐

### الخطوات:

1. **إنشاء حساب على Render:**
   - اذهب إلى [render.com](https://render.com)
   - سجل دخول أو أنشئ حساب جديد

2. **ربط مستودع GitHub:**
   - اذهب إلى Dashboard
   - اختر "New +" ثم "Web Service"
   - اختر "Connect a repository"
   - اختر مستودع البوت

3. **إعدادات النشر:**
   - **Name:** `telegram-secretary-bot`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
   - **Plan:** `Free`

4. **إضافة متغيرات البيئة:**
   - في Settings، اذهب إلى "Environment"
   - أضف المتغيرات التالية:
     ```
     TELEGRAM_BOT_TOKEN=your_bot_token
     DB_HOST=your_db_host
     DB_USER=your_db_user
     DB_PASSWORD=your_db_password
     DB_NAME=secretary_bot
     NODE_ENV=production
     ```

5. **النشر:**
   - اضغط "Deploy"
   - انتظر حتى يكتمل النشر (عادة 5-10 دقائق)

### ملاحظات Render:
- الخطة المجانية توفر 750 ساعة/شهر
- البوت سيتوقف بعد 15 دقيقة من عدم النشاط
- استخدم خدمة مثل [UptimeRobot](https://uptimerobot.com) للحفاظ على البوت نشطاً

---

## 2. النشر على Railway

### الخطوات:

1. **إنشاء حساب على Railway:**
   - اذهب إلى [railway.app](https://railway.app)
   - سجل دخول بـ GitHub

2. **إنشاء مشروع جديد:**
   - اضغط "New Project"
   - اختر "Deploy from GitHub repo"
   - اختر مستودع البوت

3. **إضافة قاعدة البيانات:**
   - اضغط "Add Service"
   - اختر "MySQL"
   - سيتم إنشاء قاعدة بيانات تلقائياً

4. **إعدادات المتغيرات:**
   - في Project Settings، أضف:
     ```
     TELEGRAM_BOT_TOKEN=your_bot_token
     NODE_ENV=production
     ```

5. **النشر:**
   - سيتم النشر تلقائياً عند كل push إلى GitHub

---

## 3. النشر على Heroku (مدفوع الآن)

### الخطوات:

1. **تثبيت Heroku CLI:**
   ```bash
   curl https://cli-assets.heroku.com/install.sh | sh
   ```

2. **تسجيل الدخول:**
   ```bash
   heroku login
   ```

3. **إنشاء تطبيق:**
   ```bash
   heroku create telegram-secretary-bot
   ```

4. **إضافة قاعدة البيانات:**
   ```bash
   heroku addons:create cleardb:ignite
   ```

5. **إضافة متغيرات البيئة:**
   ```bash
   heroku config:set TELEGRAM_BOT_TOKEN=your_token
   heroku config:set DB_HOST=your_host
   heroku config:set DB_USER=your_user
   heroku config:set DB_PASSWORD=your_password
   ```

6. **النشر:**
   ```bash
   git push heroku main
   ```

---

## 4. النشر على خادم VPS خاص (Linux)

### المتطلبات:
- خادم Linux (Ubuntu 20.04 أو أحدث)
- SSH access
- Node.js و npm مثبتة
- MySQL مثبتة

### الخطوات:

1. **الاتصال بالخادم:**
   ```bash
   ssh user@your_server_ip
   ```

2. **تثبيت المتطلبات:**
   ```bash
   sudo apt update
   sudo apt install nodejs npm mysql-server
   ```

3. **استنساخ المستودع:**
   ```bash
   git clone https://github.com/your-repo/telegram-secretary-bot.git
   cd telegram-secretary-bot
   ```

4. **تثبيت المكتبات:**
   ```bash
   npm install
   ```

5. **إعداد قاعدة البيانات:**
   ```bash
   mysql -u root -p < setup.sql
   ```

6. **إنشاء ملف .env:**
   ```bash
   cp .env.example .env
   nano .env  # تحرير المتغيرات
   ```

7. **تشغيل البوت باستخدام PM2:**
   ```bash
   npm install -g pm2
   pm2 start index.js --name "telegram-bot"
   pm2 startup
   pm2 save
   ```

8. **إعداد Nginx (اختياري):**
   ```bash
   sudo apt install nginx
   sudo systemctl start nginx
   ```

---

## 5. النشر باستخدام Docker

### إنشاء Dockerfile:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["node", "index.js"]
```

### البناء والتشغيل:

```bash
docker build -t telegram-secretary-bot .
docker run -e TELEGRAM_BOT_TOKEN=your_token -e DB_HOST=your_host telegram-secretary-bot
```

---

## 6. الحفاظ على البوت نشطاً

### استخدام UptimeRobot:

1. اذهب إلى [uptimerobot.com](https://uptimerobot.com)
2. أنشئ monitor جديد
3. اختر "HTTP(s)"
4. أدخل رابط البوت
5. اختر فترة الفحص (كل 5 دقائق)

هذا سيضمن أن البوت لن يتوقف على الخوادم المجانية.

---

## 7. استكشاف الأخطاء

### البوت لا يستجيب:
- تحقق من رمز البوت (TELEGRAM_BOT_TOKEN)
- تحقق من اتصال قاعدة البيانات
- تحقق من السجلات (logs)

### مشاكل قاعدة البيانات:
- تأكد من تثبيت MySQL
- تحقق من بيانات الاتصال
- تأكد من تشغيل الخدمة

### البوت بطيء:
- تحقق من استخدام الموارد
- قد تحتاج إلى ترقية الخطة

---

## 8. المراقبة والصيانة

### مراقبة الأداء:
```bash
pm2 monit
```

### عرض السجلات:
```bash
pm2 logs telegram-bot
```

### إعادة تشغيل البوت:
```bash
pm2 restart telegram-bot
```

---

## 9. نصائح الأمان

- ✅ استخدم متغيرات البيئة للبيانات الحساسة
- ✅ لا تشارك رمز البوت علناً
- ✅ استخدم HTTPS للاتصالات
- ✅ قم بتحديث المكتبات بانتظام
- ✅ احتفظ بنسخة احتياطية من قاعدة البيانات

---

**آخر تحديث:** 2025  
**الإصدار:** 1.0.0
