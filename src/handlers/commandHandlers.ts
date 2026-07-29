import { Context } from 'telegraf';
import { MESSAGES, BUTTONS } from '../constants/index.js';
import { createMainMenuKeyboard, createTransactionTypeKeyboard } from '../utils/index.js';
import { getOrCreateUser } from '../services/userService.js';

export async function handleStart(ctx: Context) {
  const user = ctx.from;
  if (!user) return;

  await getOrCreateUser(user.id.toString(), {
    firstName: user.first_name,
    lastName: user.last_name,
    username: user.username,
  });

  await ctx.reply(MESSAGES.WELCOME, createMainMenuKeyboard());
}

export async function handleMainMenu(ctx: Context) {
  await ctx.reply(MESSAGES.MAIN_MENU, createMainMenuKeyboard());
}

export async function handleAddTransaction(ctx: Context) {
  ctx.session = ctx.session || {};
  (ctx.session as any).step = 'select_type';
  await ctx.reply(MESSAGES.SELECT_TYPE, createTransactionTypeKeyboard());
}

export async function handleSearch(ctx: Context) {
  ctx.session = ctx.session || {};
  (ctx.session as any).step = 'search_method';
  await ctx.reply('اختر طريقة البحث:\n1️⃣ البحث بالرقم التسلسلي\n2️⃣ البحث بالموضوع');
}

export async function handleViewRecords(ctx: Context) {
  ctx.session = ctx.session || {};
  (ctx.session as any).step = 'view_records';
  await ctx.reply('اختر نوع المعاملات:\n1️⃣ جميع المعاملات\n2️⃣ بريد صادر\n3️⃣ بريد وارد\n4️⃣ مذكرات\n5️⃣ طلبات');
}

export async function handleExport(ctx: Context) {
  ctx.session = ctx.session || {};
  (ctx.session as any).step = 'export_type';
  await ctx.reply('اختر نوع التصدير:\n1️⃣ تصدير جميع المعاملات\n2️⃣ تصدير بريد صادر\n3️⃣ تصدير بريد وارد\n4️⃣ تصدير مذكرات\n5️⃣ تصدير طلبات');
}

export async function handleSettings(ctx: Context) {
  const settingsMenu = `
⚙️ **الإعدادات**

1️⃣ حول البوت
2️⃣ المساعدة
3️⃣ الإحصائيات
4️⃣ تعديل معاملة
5️⃣ العودة للقائمة الرئيسية
  `.trim();
  await ctx.reply(settingsMenu);
}

export async function handleHelp(ctx: Context) {
  const helpText = `
📚 **مساعدة البوت**

هذا البوت يساعدك في إدارة أعمال السكرتارية بسهولة.

**الميزات الرئيسية:**
✅ إضافة معاملات جديدة (بريد صادر، وارد، مذكرات، طلبات)
✅ البحث السريع عن المعاملات
✅ عرض سجل المعاملات
✅ تصدير البيانات إلى Excel
✅ رفع ملفات PDF

**كيفية الاستخدام:**
1. اختر "إضافة معاملة" لإنشاء معاملة جديدة
2. اتبع الخطوات لملء البيانات المطلوبة
3. استخدم "البحث" للعثور على معاملة محددة
4. استخدم "التصدير" لحفظ البيانات

للمساعدة الإضافية، تواصل مع المسؤول.
  `.trim();

  await ctx.reply(helpText);
}

export async function handleAbout(ctx: Context) {
  const aboutText = `
ℹ️ **حول البوت**

**بوت إدارة السكرتارية الذكي**
الإصدار: 1.0.0

هذا البوت مصمم لتسهيل إدارة أعمال السكرتارية والمعاملات الإدارية.

**المطور:** فريق التطوير
**آخر تحديث:** ${new Date().toLocaleDateString('ar-SA')}

شكراً لاستخدامك البوت! 🙏
  `.trim();

  await ctx.reply(aboutText);
}
