import dotenv from 'dotenv';
import { Telegraf, session } from 'telegraf';
import mysql from 'mysql2/promise';
import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const bot = new Telegraf(BOT_TOKEN);

let db = null;

// إعداد قاعدة البيانات
async function initDB() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'secretary_bot',
    });
    db = connection;
    console.log('✅ تم الاتصال بقاعدة البيانات بنجاح');
    return connection;
  } catch (error) {
    console.error('❌ خطأ في الاتصال بقاعدة البيانات:', error.message);
    throw error;
  }
}

// Middleware للجلسة
bot.use(session());

// أمر البدء
bot.start(async (ctx) => {
  const userId = ctx.from.id;
  
  try {
    await db.execute(
      'INSERT IGNORE INTO users (telegram_id, first_name, username) VALUES (?, ?, ?)',
      [userId.toString(), ctx.from.first_name, ctx.from.username || '']
    );
  } catch (error) {
    console.error('خطأ في إضافة المستخدم:', error);
  }

  const mainMenu = `
👋 مرحباً بك في بوت إدارة السكرتارية!

اختر من القائمة أدناه:

1️⃣ ➕ إضافة معاملة جديدة
2️⃣🔍 البحث عن معاملة
3️⃣ 📋 عرض السجلات
4️⃣ 📊 تصدير إلى Excel
5️⃣ ⚙️ الإعدادات
  `.trim();

  await ctx.reply(mainMenu, {
    reply_markup: {
      keyboard: [
        ['➕ إضافة معاملة', '🔍 البحث'],
        ['📋 السجلات', '📊 تصدير'],
        ['⚙️ الإعدادات', '❓ مساعدة'],
      ],
      resize_keyboard: true,
      one_time_keyboard: false,
    },
  });
});

// معالج الرسائل النصية
bot.on('text', async (ctx) => {
  const text = ctx.message.text;

  if (text.includes('إضافة معاملة')) {
    ctx.session.step = 'select_type';
    await ctx.reply('اختر نوع المعاملة:', {
      reply_markup: {
        keyboard: [
          ['📤 بريد صادر', '📥 بريد وارد'],
          ['📝 مذكرة', '❓ طلب'],
          ['🔙 عودة'],
        ],
        resize_keyboard: true,
      },
    });
  } else if (text.includes('البحث')) {
    ctx.session.step = 'search_method';
    await ctx.reply('اختر طريقة البحث:', {
      reply_markup: {
        keyboard: [
          ['🔢 بالرقم التسلصلي'],
          ['📌 بالموضوع'],
          ['🔙 عودة'],
        ],
        resize_keyboard: true,
      },
    });
  } else if (text.includes('السجلات')) {
    try {
      const [rows] = await db.execute('SELECT * FROM transactions LIMIT 10');
      if (rows.length === 0) {
        await ctx.reply('❌ لا توجد معاملات حتى الآن.');
        return;
      }

      let message = `📋 **السجلات** (${rows.length} معاملة)\n\n`;
      rows.forEach((t, i) => {
        message += `${i + 1}. **${t.sequential_number}** - ${t.subject}\n`;
        message += `   🏷️ ${t.transaction_type} | 🔔 ${t.status}\n\n`;
      });

      await ctx.reply(message, { parse_mode: 'Markdown' });
    } catch (error) {
      console.error('خطأ:', error);
      await ctx.reply('❌ حدث خطأ في عرض السجلات.');
    }
  } else if (text.includes('تصدير')) {
    try {
      const [rows] = await db.execute('SELECT * FROM transactions');
      if (rows.length === 0) {
        await ctx.reply('❌ لا توجد معاملات للتصدير.');
        return;
      }

      const data = rows.map((t) => ({
        'الرقم': t.sequential_number,
        'النوع': t.transaction_type,
        'الموضوع': t.subject,
        'الحالة': t.status,
        'التاريخ': new Date(t.date).toLocaleDateString('ar-SA'),
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'المعاملات');

      const filePath = path.join('/tmp', `معاملات_${Date.now()}.xlsx`);
      XLSX.writeFile(wb, filePath);

      await ctx.replyWithDocument(
        { source: fs.createReadStream(filePath) },
        { caption: `✅ تم تصدير ${rows.length} معاملة بنجاح!` }
      );

      setTimeout(() => {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }, 5000);
    } catch (error) {
      console.error('خطأ:', error);
      await ctx.reply('❌ حدث خطأ في التصدير.');
    }
  } else if (text.includes('مساعدة')) {
    const help = `
📚 **مساعدة البوت**

**الأوامر الرئيسية:**
/start - بدء البوت
/menu - القائمة الرئيسية
/help - هذه المساعدة

**الميزات:**
✅ إضافة معاملات جديدة
✅ البحث عن المعاملات
✅ عرض السجلات
✅ تصدير إلى Excel
✅ إحصائيات شاملة

**نصائح:**
- استخدم أرقام تسلصلية منتظمة
- أضف ملاحظات واضحة
- حدّث الحالة بانتظام
    `.trim();
    await ctx.reply(help, { parse_mode: 'Markdown' });
  } else if (ctx.session.step === 'select_type') {
    const typeMap = {
      'بريد صادر': 'بريد_صادر',
      'بريد وارد': 'بريد_وارد',
      'مذكرة': 'مذكرة',
      'طلب': 'طلب',
    };

    let type = null;
    for (const [key, value] of Object.entries(typeMap)) {
      if (text.includes(key)) {
        type = value;
        break;
      }
    }

    if (!type) {
      await ctx.reply('❌ نوع غير صحيح.');
      return;
    }

    ctx.session.transactionType = type;
    ctx.session.step = 'enter_number';
    await ctx.reply('أدخل الرقم التسلصلي (مثال: 2025-0001):');
  } else if (ctx.session.step === 'enter_number') {
    ctx.session.sequentialNumber = text;
    ctx.session.step = 'enter_subject';
    await ctx.reply('أدخل الموضوع:');
  } else if (ctx.session.step === 'enter_subject') {
    ctx.session.subject = text;
    ctx.session.step = 'enter_status';
    await ctx.reply('اختر الحالة:', {
      reply_markup: {
        keyboard: [
          ['🆕 جديد', '👀 قيد المراجعة'],
          ['⏸️ معلق', '✅ منجز'],
          ['❌ مرفوض'],
        ],
        resize_keyboard: true,
      },
    });
  } else if (ctx.session.step === 'enter_status') {
    const statusMap = {
      'جديد': 'جديد',
      'قيد المراجعة': 'قيد_المراجعة',
      'معلق': 'معلق',
      'منجز': 'منجز',
      'مرفوض': 'مرفوض',
    };

    let status = null;
    for (const [key, value] of Object.entries(statusMap)) {
      if (text.includes(key)) {
        status = value;
        break;
      }
    }

    if (!status) {
      await ctx.reply('❌ حالة غير صحيحة.');
      return;
    }

    try {
      const userId = ctx.from.id.toString();
      await db.execute(
        'INSERT INTO transactions (sequential_number, transaction_type, subject, status, user_id) VALUES (?, ?, ?, ?, ?)',
        [ctx.session.sequentialNumber, ctx.session.transactionType, ctx.session.subject, status, userId]
      );

      await ctx.reply(`✅ تم إضافة المعاملة بنجاح!\n\nالرقم: ${ctx.session.sequentialNumber}`, {
        reply_markup: {
          keyboard: [
            ['➕ إضافة معاملة', '🔍 البحث'],
            ['📋 السجلات', '📊 تصدير'],
            ['⚙️ الإعدادات', '❓ مساعدة'],
          ],
          resize_keyboard: true,
        },
      });

      ctx.session = {};
    } catch (error) {
      console.error('خطأ في إضافة المعاملة:', error);
      await ctx.reply('❌ حدث خطأ في إضافة المعاملة.');
    }
  } else if (ctx.session.step === 'search_method') {
    if (text.includes('رقم')) {
      ctx.session.step = 'search_number';
      await ctx.reply('أدخل الرقم التسلصلي:');
    } else if (text.includes('موضوع')) {
      ctx.session.step = 'search_subject';
      await ctx.reply('أدخل الموضوع:');
    }
  } else if (ctx.session.step === 'search_number') {
    try {
      const [rows] = await db.execute('SELECT * FROM transactions WHERE sequential_number LIKE ?', [`%${text}%`]);
      if (rows.length === 0) {
        await ctx.reply('❌ لم يتم العثور على نتائج.');
        return;
      }

      let message = `✅ تم العثور على ${rows.length} نتيجة:\n\n`;
      rows.forEach((t, i) => {
        message += `${i + 1}. **${t.sequential_number}**\n`;
        message += `   📌 ${t.subject}\n`;
        message += `   🏷️ ${t.transaction_type} | 🔔 ${t.status}\n\n`;
      });

      await ctx.reply(message, { parse_mode: 'Markdown' });
      ctx.session = {};
    } catch (error) {
      console.error('خطأ في البحث:', error);
      await ctx.reply('❌ حدث خطأ في البحث.');
    }
  } else if (ctx.session.step === 'search_subject') {
    try {
      const [rows] = await db.execute('SELECT * FROM transactions WHERE subject LIKE ?', [`%${text}%`]);
      if (rows.length === 0) {
        await ctx.reply('❌ لم يتم العثور على نتائج.');
        return;
      }

      let message = `✅ تم العثور على ${rows.length} نتيجة:\n\n`;
      rows.forEach((t, i) => {
        message += `${i + 1}. **${t.sequential_number}**\n`;
        message += `   📌 ${t.subject}\n`;
        message += `   🏷️ ${t.transaction_type} | 🔔 ${t.status}\n\n`;
      });

      await ctx.reply(message, { parse_mode: 'Markdown' });
      ctx.session = {};
    } catch (error) {
      console.error('خطأ في البحث:', error);
      await ctx.reply('❌ حدث خطأ في البحث.');
    }
  }
});

// معالج الأخطاء
bot.catch((err, ctx) => {
  console.error('❌ خطأ:', err);
  ctx.reply('❌ حدث خطأ. حاول مرة أخرى.').catch(console.error);
});

// بدء البوت
async function start() {
  try {
    await initDB();
    console.log('🚀 جاري بدء البوت...');
    await bot.launch();
    console.log('✅ البوت يعمل بنجاح!');

    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
  } catch (error) {
    console.error('❌ خطأ في بدء البوت:', error);
    process.exit(1);
  }
}

start();
