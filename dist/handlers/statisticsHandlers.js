import { getAllTransactions } from '../services/transactionService.js';
export async function handleStatistics(ctx) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transactions = await getAllTransactions(userId);
        if (transactions.length === 0) {
            await ctx.reply('📊 لا توجد معاملات لعرض إحصائيات عنها.');
            return;
        }
        // حساب الإحصائيات
        const stats = {
            total: transactions.length,
            byType: {},
            byStatus: {},
            thisMonth: 0,
            thisWeek: 0,
        };
        const now = new Date();
        const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        transactions.forEach((t) => {
            // حسب النوع
            stats.byType[t.transactionType] = (stats.byType[t.transactionType] || 0) + 1;
            // حسب الحالة
            stats.byStatus[t.status] = (stats.byStatus[t.status] || 0) + 1;
            // هذا الشهر
            if (new Date(t.date) >= monthAgo) {
                stats.thisMonth++;
            }
            // هذا الأسبوع
            if (new Date(t.date) >= weekAgo) {
                stats.thisWeek++;
            }
        });
        // بناء الرسالة
        let message = `
📊 **الإحصائيات**

📈 **الإجمالي:**
   • إجمالي المعاملات: ${stats.total}
   • هذا الشهر: ${stats.thisMonth}
   • هذا الأسبوع: ${stats.thisWeek}

📋 **حسب النوع:**
    `.trim();
        for (const [type, count] of Object.entries(stats.byType)) {
            const percentage = ((count / stats.total) * 100).toFixed(1);
            message += `\n   • ${type}: ${count} (${percentage}%)`;
        }
        message += `\n\n🔔 **حسب الحالة:**`;
        for (const [status, count] of Object.entries(stats.byStatus)) {
            const percentage = ((count / stats.total) * 100).toFixed(1);
            message += `\n   • ${status}: ${count} (${percentage}%)`;
        }
        await ctx.reply(message, { parse_mode: 'Markdown' });
    }
    catch (error) {
        console.error('خطأ في حساب الإحصائيات:', error);
        await ctx.reply('❌ حدث خطأ في حساب الإحصائيات.');
    }
}
export async function handleDailyReport(ctx) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transactions = await getAllTransactions(userId);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayTransactions = transactions.filter((t) => {
            const tDate = new Date(t.date);
            tDate.setHours(0, 0, 0, 0);
            return tDate.getTime() === today.getTime();
        });
        if (todayTransactions.length === 0) {
            await ctx.reply('📅 لا توجد معاملات اليوم.');
            return;
        }
        let message = `📅 **تقرير اليوم** (${today.toLocaleDateString('ar-SA')})\n\n`;
        message += `إجمالي المعاملات: ${todayTransactions.length}\n\n`;
        todayTransactions.forEach((t, index) => {
            message += `${index + 1}. ${t.sequential_number}\n`;
            message += `   📌 ${t.subject}\n`;
            message += `   🏷️ ${t.transaction_type} | 🔔 ${t.status}\n\n`;
        });
        await ctx.reply(message);
    }
    catch (error) {
        console.error('خطأ في إنشاء التقرير:', error);
        await ctx.reply('❌ حدث خطأ في إنشاء التقرير.');
    }
}
export async function handleWeeklyReport(ctx) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transactions = await getAllTransactions(userId);
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const weekTransactions = transactions.filter((t) => new Date(t.date) >= weekAgo);
        if (weekTransactions.length === 0) {
            await ctx.reply('📅 لا توجد معاملات في هذا الأسبوع.');
            return;
        }
        let message = `📅 **تقرير الأسبوع**\n\n`;
        message += `إجمالي المعاملات: ${weekTransactions.length}\n\n`;
        // تجميع حسب اليوم
        const byDay = {};
        weekTransactions.forEach((t) => {
            const date = new Date(t.date).toLocaleDateString('ar-SA');
            if (!byDay[date])
                byDay[date] = [];
            byDay[date].push(t);
        });
        for (const [date, items] of Object.entries(byDay)) {
            message += `**${date}** (${items.length})\n`;
            items.forEach((t) => {
                message += `  • ${t.sequential_number} - ${t.subject}\n`;
            });
            message += '\n';
        }
        await ctx.reply(message, { parse_mode: 'Markdown' });
    }
    catch (error) {
        console.error('خطأ في إنشاء التقرير:', error);
        await ctx.reply('❌ حدث خطأ في إنشاء التقرير.');
    }
}
//# sourceMappingURL=statisticsHandlers.js.map