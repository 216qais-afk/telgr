import { getAllTransactions, getTransactionsByType } from '../services/transactionService.js';
import { generateExcelFile, generateExcelByType } from '../services/exportService.js';
import { formatTransactionsForTable } from '../utils/index.js';
import * as fs from 'fs';
export async function handleViewAllRecords(ctx) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transactions = await getAllTransactions(userId);
        if (transactions.length === 0) {
            await ctx.reply('❌ لا توجد معاملات حتى الآن.');
            return;
        }
        const table = formatTransactionsForTable(transactions);
        const message = `📋 **السجلات الكاملة** (${transactions.length} معاملة)\n\n${table}`;
        await ctx.reply(message, { parse_mode: 'Markdown' });
    }
    catch (error) {
        console.error('خطأ في عرض السجلات:', error);
        await ctx.reply('❌ حدث خطأ في عرض السجلات.');
    }
}
export async function handleViewByType(ctx, type) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transactions = await getTransactionsByType(userId, type);
        if (transactions.length === 0) {
            await ctx.reply(`❌ لا توجد معاملات من نوع "${type}"`);
            return;
        }
        const table = formatTransactionsForTable(transactions);
        const message = `📋 **${type}** (${transactions.length} معاملة)\n\n${table}`;
        await ctx.reply(message, { parse_mode: 'Markdown' });
    }
    catch (error) {
        console.error('خطأ في عرض السجلات:', error);
        await ctx.reply('❌ حدث خطأ في عرض السجلات.');
    }
}
export async function handleExportAll(ctx) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transactions = await getAllTransactions(userId);
        if (transactions.length === 0) {
            await ctx.reply('❌ لا توجد معاملات للتصدير.');
            return;
        }
        const fileName = `جميع_المعاملات_${Date.now()}.xlsx`;
        const filePath = generateExcelFile(transactions, fileName);
        if (fs.existsSync(filePath)) {
            await ctx.replyWithDocument({ source: filePath }, { caption: `✅ تم تصدير ${transactions.length} معاملة بنجاح!` });
            setTimeout(() => {
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }, 5000);
        }
        else {
            await ctx.reply('❌ حدث خطأ في إنشاء الملف.');
        }
    }
    catch (error) {
        console.error('خطأ في التصدير:', error);
        await ctx.reply('❌ حدث خطأ في التصدير.');
    }
}
export async function handleExportByType(ctx, type) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transactions = await getTransactionsByType(userId, type);
        if (transactions.length === 0) {
            await ctx.reply(`❌ لا توجد معاملات من نوع "${type}" للتصدير.`);
            return;
        }
        const fileName = `${type}_${Date.now()}.xlsx`;
        const filePath = generateExcelByType(transactions, type);
        if (fs.existsSync(filePath)) {
            await ctx.replyWithDocument({ source: filePath }, { caption: `✅ تم تصدير ${transactions.length} معاملة من نوع "${type}" بنجاح!` });
            setTimeout(() => {
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }, 5000);
        }
        else {
            await ctx.reply('❌ حدث خطأ في إنشاء الملف.');
        }
    }
    catch (error) {
        console.error('خطأ في التصدير:', error);
        await ctx.reply('❌ حدث خطأ في التصدير.');
    }
}
//# sourceMappingURL=viewHandlers.js.map