import { Telegraf, session } from 'telegraf';
import dotenv from 'dotenv';
import { initializeDatabase } from './db/database.js';
import { handleStart, handleMainMenu } from './handlers/commandHandlers.js';
import { handleMessage } from './handlers/messageHandlers.js';
dotenv.config();
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!BOT_TOKEN) {
    console.error('❌ خطأ: TELEGRAM_BOT_TOKEN غير موجود في متغيرات البيئة');
    process.exit(1);
}
const bot = new Telegraf(BOT_TOKEN);
// تهيئة الجلسة
bot.use(session());
// معالجات الأوامر
bot.start(handleStart);
bot.command('menu', handleMainMenu);
bot.command('help', async (ctx) => {
    const { handleHelp } = await import('./handlers/commandHandlers.js');
    await handleHelp(ctx);
});
// معالجة الرسائل النصية
bot.on('text', handleMessage);
// معالجة الملفات
bot.on('document', async (ctx) => {
    const { handlePdfUpload } = await import('./handlers/transactionHandlers.js');
    await handlePdfUpload(ctx);
});
// معالجة الأخطاء
bot.catch((err, ctx) => {
    console.error('❌ خطأ في البوت:', err);
    ctx.reply('❌ حدث خطأ. حاول مرة أخرى.').catch(console.error);
});
// بدء البوت
async function start() {
    try {
        // تهيئة قاعدة البيانات
        await initializeDatabase();
        console.log('🚀 جاري بدء البوت...');
        await bot.launch();
        console.log('✅ البوت يعمل بنجاح!');
        // معالجة الإيقاف الآمن
        process.once('SIGINT', () => bot.stop('SIGINT'));
        process.once('SIGTERM', () => bot.stop('SIGTERM'));
    }
    catch (error) {
        console.error('❌ خطأ في بدء البوت:', error);
        process.exit(1);
    }
}
start();
//# sourceMappingURL=index.js.map