import dotenv from 'dotenv';
import { Telegraf, session } from 'telegraf';
import Database from 'better-sqlite3';
import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '8785428066:AAH7pI0Oj1end-cdU9s-BcxmM4BuD4twJYg';
const PORT = process.env.PORT || 3000;
const RENDER_URL = process.env.RENDER_EXTERNAL_URL || '';

// ───────────── HTTP Health Server ─────────────
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Bot is running!');
});
server.listen(PORT, () => console.log(`Health server on port ${PORT}`));

// ───────────── Self-ping keep-alive ─────────────
setInterval(() => {
  if (RENDER_URL) {
    import('https').then(https => {
      https.get(RENDER_URL, () => {}).on('error', () => {});
    }).catch(() => {});
  }
}, 300000);

// ───────────── SQLite Database ─────────────
const db = new Database('./secretary.db');
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id TEXT NOT NULL UNIQUE,
    first_name TEXT,
    username TEXT,
    is_admin INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sequential_number TEXT NOT NULL UNIQUE,
    transaction_type TEXT NOT NULL,
    date TEXT DEFAULT (datetime('now')),
    subject TEXT NOT NULL,
    status TEXT DEFAULT 'جديد',
    notes TEXT,
    user_id TEXT NOT NULL,
    pdf_file_id TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS uploaded_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_id TEXT NOT NULL,
    file_name TEXT,
    transaction_id INTEGER,
    user_id TEXT NOT NULL,
    uploaded_at TEXT DEFAULT (datetime('now'))
  );
`);

// ───────────── Prepared Statements ─────────────
const stmts = {
  insertUser: db.prepare('INSERT OR IGNORE INTO users (telegram_id, first_name, username) VALUES (?, ?, ?)'),
  insertTx: db.prepare('INSERT INTO transactions (sequential_number, transaction_type, subject, status, user_id) VALUES (?, ?, ?, ?, ?)'),
  searchByNum: db.prepare("SELECT * FROM transactions WHERE sequential_number LIKE ? ORDER BY date DESC LIMIT 20"),
  searchBySubject: db.prepare("SELECT * FROM transactions WHERE subject LIKE ? ORDER BY date DESC LIMIT 20"),
  getAllTx: db.prepare("SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC LIMIT 50"),
  getByType: db.prepare("SELECT * FROM transactions WHERE user_id = ? AND transaction_type = ? ORDER BY date DESC LIMIT 50"),
  getByStatus: db.prepare("SELECT * FROM transactions WHERE user_id = ? AND status = ? ORDER BY date DESC LIMIT 50"),
  countByType: db.prepare("SELECT transaction_type, COUNT(*) as cnt FROM transactions WHERE user_id = ? GROUP BY transaction_type"),
  countByStatus: db.prepare("SELECT status, COUNT(*) as cnt FROM transactions WHERE user_id = ? GROUP BY status"),
  totalCount: db.prepare("SELECT COUNT(*) as cnt FROM transactions WHERE user_id = ?"),
  updateStatus: db.prepare("UPDATE transactions SET status = ? WHERE id = ? AND user_id = ?"),
  deleteTx: db.prepare("DELETE FROM transactions WHERE id = ? AND user_id = ?"),
  getTxById: db.prepare("SELECT * FROM transactions WHERE id = ? AND user_id = ?"),
};

// ───────────── Bot Setup ─────────────
const bot = new Telegraf(BOT_TOKEN);
bot.use(session());

const mainKeyboard = {
  reply_markup: {
    keyboard: [
      ['➕ إضافة معاملة', '🔍 البحث'],
      ['📋 السجلات', '📊 تصدير'],
      ['📈 إحصائيات', '❓ مساعدة'],
    ],
    resize_keyboard: true,
  },
};

// ───────────── /start ─────────────
bot.start((ctx) => {
  const uid = ctx.from.id.toString();
  stmts.insertUser.run(uid, ctx.from.first_name, ctx.from.username || '');

  ctx.reply(
    `👋 مرحباً ${ctx.from.first_name}!\n\nأنا بوت إدارة السكرتارية.\nاختر من القائمة أدناه:`,
    mainKeyboard
  );
});

// ───────────── /help ─────────────
bot.help((ctx) => {
  ctx.reply(
    '📖 الأوامر المتاحة:\n\n' +
    '➕ إضافة معاملة - إضافة معاملة جديدة\n' +
    '🔍 البحث - البحث عن معاملة\n' +
    '📋 السجلات - عرض السجلات\n' +
    '📊 تصدير - تصدير إلى Excel\n' +
    '📈 إحصائيات - عرض الإحصائيات\n' +
    '❓ مساعدة - عرض هذه الرسالة',
    mainKeyboard
  );
});

// ───────────── Text Handler ─────────────
bot.on('text', async (ctx) => {
  const text = ctx.message.text;
  const uid = ctx.from.id.toString();
  if (!ctx.session) ctx.session = {};

  // ── إضافة معاملة ──
  if (text.includes('إضافة معاملة') || text === '➕ إضافة معاملة') {
    ctx.session = { step: 'select_type' };
    return ctx.reply('اختر نوع المعاملة:', {
      reply_markup: {
        keyboard: [
          ['📤 بريد صادر', '📥 بريد وارد'],
          ['📝 مذكرة', '❓ طلب'],
          ['🔙 عودة'],
        ],
        resize_keyboard: true,
      },
    });
  }

  // ── بحث ──
  if (text.includes('البحث') || text === '🔍 البحث') {
    ctx.session = { step: 'search_method' };
    return ctx.reply('اختر طريقة البحث:', {
      reply_markup: {
        keyboard: [
          ['🔢 بحث بالرقم', '📝 بحث بالموضوع'],
          ['🔙 عودة'],
        ],
        resize_keyboard: true,
      },
    });
  }

  // ── السجلات ──
  if (text.includes('السجلات') || text === '📋 السجلات') {
    ctx.session = { step: 'records_filter' };
    return ctx.reply('اختر طريقة العرض:', {
      reply_markup: {
        keyboard: [
          ['📋 كل السجلات', '📤 بريد صادر فقط'],
          ['📥 بريد وارد فقط', '📝 مذكرات فقط'],
          ['❓ طلبات فقط', '🔙 عودة'],
        ],
        resize_keyboard: true,
      },
    });
  }

  // ── تصدير ──
  if (text.includes('تصدير') || text === '📊 تصدير') {
    try {
      const rows = stmts.getAllTx.all(uid);
      if (rows.length === 0) return ctx.reply('لا توجد سجلات للتصدير.', mainKeyboard);

      const data = rows.map(r => ({
        'الرقم': r.sequential_number,
        'النوع': r.transaction_type,
        'الموضوع': r.subject,
        'الحالة': r.status,
        'التاريخ': r.date,
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'السجلات');
      const filePath = path.join(__dirname, `export_${uid}.xlsx`);
      XLSX.writeFile(wb, filePath);

      await ctx.replyWithDocument({ source: filePath, filename: 'سجلات_المعاملات.xlsx' });
      fs.unlinkSync(filePath);
      return ctx.reply('✅ تم التصدير بنجاح!', mainKeyboard);
    } catch (e) {
      console.error(e);
      return ctx.reply('❌ حدث خطأ في التصدير.', mainKeyboard);
    }
  }

  // ── إحصائيات ──
  if (text.includes('إحصائيات') || text === '📈 إحصائيات') {
    const total = stmts.totalCount.get(uid);
    const byType = stmts.countByType.all(uid);
    const byStatus = stmts.countByStatus.all(uid);

    let msg = `📈 إحصائيات المعاملات:\n\n📊 الإجمالي: ${total.cnt}\n\n`;
    msg += '📂 حسب النوع:\n';
    byType.forEach(r => { msg += `  • ${r.transaction_type}: ${r.cnt}\n`; });
    msg += '\n🔔 حسب الحالة:\n';
    byStatus.forEach(r => { msg += `  • ${r.status}: ${r.cnt}\n`; });

    return ctx.reply(msg, mainKeyboard);
  }

  // ── مساعدة ──
  if (text.includes('مساعدة') || text === '❓ مساعدة') {
    return ctx.reply(
      '📖 كيفية الاستخدام:\n\n' +
      '1️⃣ اضغط "إضافة معاملة" لإضافة معاملة جديدة\n' +
      '2️⃣ اختر نوع المعاملة\n' +
      '3️⃣ أدخل الرقم التسلسلي والموضوع والحالة\n' +
      '4️⃣ استخدم "البحث" للبحث عن معاملات\n' +
      '5️⃣ استخدم "تصدير" لتصدير البيانات إلى Excel',
      mainKeyboard
    );
  }

  // ── عودة ──
  if (text.includes('عودة') || text === '🔙 عودة') {
    ctx.session = {};
    return ctx.reply('القائمة الرئيسية:', mainKeyboard);
  }

  // ── خطوات إضافة معاملة ──
  if (ctx.session.step === 'select_type') {
    const typeMap = {
      'بريد صادر': 'بريد_صادر',
      'بريد وارد': 'بريد_وارد',
      'مذكرة': 'مذكرة',
      'طلب': 'طلب',
    };
    let type = null;
    for (const [key, value] of Object.entries(typeMap)) {
      if (text.includes(key)) { type = value; break; }
    }
    if (!type) return ctx.reply('❌ نوع غير صحيح. اختر من القائمة.');
    ctx.session.transactionType = type;
    ctx.session.step = 'enter_number';
    return ctx.reply('أدخل الرقم التسلسلي (مثال: 2026-0001):');
  }

  if (ctx.session.step === 'enter_number') {
    ctx.session.sequentialNumber = text.trim();
    ctx.session.step = 'enter_subject';
    return ctx.reply('أدخل الموضوع:');
  }

  if (ctx.session.step === 'enter_subject') {
    ctx.session.subject = text.trim();
    ctx.session.step = 'enter_status';
    return ctx.reply('اختر الحالة:', {
      reply_markup: {
        keyboard: [
          ['🆕 جديد', '👀 قيد المراجعة'],
          ['⏸️ معلق', '✅ منجز'],
          ['❌ مرفوض'],
        ],
        resize_keyboard: true,
      },
    });
  }

  if (ctx.session.step === 'enter_status') {
    const statusMap = {
      'جديد': 'جديد',
      'قيد المراجعة': 'قيد_المراجعة',
      'معلق': 'معلق',
      'منجز': 'منجز',
      'مرفوض': 'مرفوض',
    };
    let status = null;
    for (const [key, value] of Object.entries(statusMap)) {
      if (text.includes(key)) { status = value; break; }
    }
    if (!status) return ctx.reply('❌ حالة غير صحيحة. اختر من القائمة.');

    try {
      stmts.insertTx.run(ctx.session.sequentialNumber, ctx.session.transactionType, ctx.session.subject, status, uid);
      ctx.session = {};
      return ctx.reply(`✅ تم إضافة المعاملة بنجاح!\n\nالرقم: ${ctx.session?.sequentialNumber || text}`, mainKeyboard);
    } catch (e) {
      console.error(e);
      ctx.session = {};
      if (e.message.includes('UNIQUE')) {
        return ctx.reply('❌ هذا الرقم التسلسلي موجود مسبقاً. جرب رقماً آخر.', mainKeyboard);
      }
      return ctx.reply('❌ حدث خطأ في إضافة المعاملة.', mainKeyboard);
    }
  }

  // ── خطوات البحث ──
  if (ctx.session.step === 'search_method') {
    if (text.includes('رقم')) {
      ctx.session.step = 'search_number';
      return ctx.reply('أدخل الرقم التسلسلي:');
    }
    if (text.includes('موضوع')) {
      ctx.session.step = 'search_subject';
      return ctx.reply('أدخل كلمة البحث:');
    }
    return ctx.reply('اختر طريقة البحث من القائمة.');
  }

  if (ctx.session.step === 'search_number') {
    const rows = stmts.searchByNum.all(`%${text.trim()}%`);
    ctx.session = {};
    if (rows.length === 0) return ctx.reply('❌ لم يتم العثور على نتائج.', mainKeyboard);
    let msg = `✅ تم العثور على ${rows.length} نتيجة:\n\n`;
    rows.forEach((t, i) => {
      msg += `${i + 1}. ${t.sequential_number}\n   📌 ${t.subject}\n   🏷️ ${t.transaction_type} | 🔔 ${t.status}\n\n`;
    });
    return ctx.reply(msg, mainKeyboard);
  }

  if (ctx.session.step === 'search_subject') {
    const rows = stmts.searchBySubject.all(`%${text.trim()}%`);
    ctx.session = {};
    if (rows.length === 0) return ctx.reply('❌ لم يتم العثور على نتائج.', mainKeyboard);
    let msg = `✅ تم العثور على ${rows.length} نتيجة:\n\n`;
    rows.forEach((t, i) => {
      msg += `${i + 1}. ${t.sequential_number}\n   📌 ${t.subject}\n   🏷️ ${t.transaction_type} | 🔔 ${t.status}\n\n`;
    });
    return ctx.reply(msg, mainKeyboard);
  }

  // ── خطوات السجلات ──
  if (ctx.session.step === 'records_filter') {
    let rows;
    if (text.includes('كل السجلات')) {
      rows = stmts.getAllTx.all(uid);
    } else if (text.includes('بريد صادر')) {
      rows = stmts.getByType.all(uid, 'بريد_صادر');
    } else if (text.includes('بريد وارد')) {
      rows = stmts.getByType.all(uid, 'بريد_وارد');
    } else if (text.includes('مذكرات')) {
      rows = stmts.getByType.all(uid, 'مذكرة');
    } else if (text.includes('طلبات')) {
      rows = stmts.getByType.all(uid, 'طلب');
    } else {
      return ctx.reply('اختر من القائمة.');
    }

    ctx.session = {};
    if (!rows || rows.length === 0) return ctx.reply('لا توجد سجلات.', mainKeyboard);

    let msg = `📋 السجلات (${rows.length}):\n\n`;
    rows.forEach((t, i) => {
      msg += `${i + 1}. [${t.sequential_number}]\n   📌 ${t.subject}\n   🏷️ ${t.transaction_type} | 🔔 ${t.status}\n   📅 ${t.date}\n\n`;
    });
    if (msg.length > 4000) msg = msg.substring(0, 4000) + '\n\n... (استخدم التصدير لعرض الكل)';
    return ctx.reply(msg, mainKeyboard);
  }
});

// ── معالج الأخطاء ──
bot.catch((err, ctx) => {
  console.error('Bot error:', err);
  ctx.reply('❌ حدث خطأ. حاول مرة أخرى.').catch(() => {});
});

// ── بدء البوت ──
console.log('🚀 جاري بدء البوت...');
bot.launch().then(() => {
  console.log('✅ البوت يعمل بنجاح!');
}).catch(err => {
  console.error('❌ خطأ في بدء البوت:', err);
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
