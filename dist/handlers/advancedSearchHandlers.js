import { searchTransactions } from '../services/transactionService.js';
import { MESSAGES } from '../constants/index.js';
export async function handleAdvancedSearch(ctx) {
    ctx.session = ctx.session || {};
    ctx.session.step = 'advanced_search_menu';
    const searchMenu = `
🔍 **البحث المتقدم**

اختر معايير البحث:
1️⃣ البحث بالرقم التسلصلي
2️⃣ البحث بالموضوع
3️⃣ البحث حسب النوع
4️⃣ البحث حسب الحالة
5️⃣ البحث المتقدم (معايير متعددة)
6️⃣ العودة للقائمة الرئيسية
  `.trim();
    await ctx.reply(searchMenu);
}
export async function handleAdvancedSearchMenu(ctx) {
    const text = ctx.message?.text || '';
    if (text.includes('رقم تسلصلي')) {
        ctx.session.step = 'search_adv_number';
        await ctx.reply('أدخل الرقم التسلصلي (أو جزء منه):');
    }
    else if (text.includes('موضوع')) {
        ctx.session.step = 'search_adv_subject';
        await ctx.reply('أدخل الموضوع (أو جزء منه):');
    }
    else if (text.includes('النوع')) {
        ctx.session.step = 'search_adv_type';
        await ctx.reply('اختر النوع:\n1️⃣ بريد صادر\n2️⃣ بريد وارد\n3️⃣ مذكرة\n4️⃣ طلب');
    }
    else if (text.includes('الحالة')) {
        ctx.session.step = 'search_adv_status';
        await ctx.reply('اختر الحالة:\n1️⃣ جديد\n2️⃣ قيد المراجعة\n3️⃣ معلق\n4️⃣ منجز\n5️⃣ مرفوض');
    }
    else if (text.includes('متعددة')) {
        ctx.session.step = 'search_adv_multi';
        ctx.session.advancedSearchFilters = {};
        await ctx.reply('سنقوم بالبحث حسب معايير متعددة.\n\nأولاً: أدخل الموضوع (أو اكتب "تخطي"):');
    }
    else if (text.includes('العودة')) {
        const { createMainMenuKeyboard } = await import('../utils/index.js');
        await ctx.reply('👋 العودة للقائمة الرئيسية', createMainMenuKeyboard());
        ctx.session.step = null;
    }
}
export async function handleAdvancedSearchNumber(ctx) {
    const text = ctx.message?.text || '';
    if (!text || text.length < 2) {
        await ctx.reply('❌ الرقم غير صحيح.');
        return;
    }
    try {
        const results = await searchTransactions({ sequentialNumber: text });
        await displaySearchResults(ctx, results);
    }
    catch (error) {
        console.error('خطأ في البحث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleAdvancedSearchSubject(ctx) {
    const text = ctx.message?.text || '';
    if (!text || text.length < 2) {
        await ctx.reply('❌ الموضوع غير صحيح.');
        return;
    }
    try {
        const results = await searchTransactions({ subject: text });
        await displaySearchResults(ctx, results);
    }
    catch (error) {
        console.error('خطأ في البحث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleAdvancedSearchType(ctx) {
    const text = ctx.message?.text || '';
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
    try {
        const results = await searchTransactions({ transactionType: type });
        await displaySearchResults(ctx, results);
    }
    catch (error) {
        console.error('خطأ في البحث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleAdvancedSearchStatus(ctx) {
    const text = ctx.message?.text || '';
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
        const results = await searchTransactions({ status: status });
        await displaySearchResults(ctx, results);
    }
    catch (error) {
        console.error('خطأ في البحث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleAdvancedSearchMulti(ctx) {
    const text = ctx.message?.text || '';
    const step = ctx.session.step;
    if (step === 'search_adv_multi') {
        if (text.toLowerCase() !== 'تخطي') {
            ctx.session.advancedSearchFilters.subject = text;
        }
        ctx.session.step = 'search_adv_multi_type';
        await ctx.reply('اختر النوع (أو اكتب "تخطي"):\n1️⃣ بريد صادر\n2️⃣ بريد وارد\n3️⃣ مذكرة\n4️⃣ طلب');
    }
    else if (step === 'search_adv_multi_type') {
        if (text.toLowerCase() !== 'تخطي') {
            const typeMap = {
                'بريد صادر': 'بريد_صادر',
                'بريد وارد': 'بريد_وارد',
                'مذكرة': 'مذكرة',
                'طلب': 'طلب',
            };
            for (const [key, value] of Object.entries(typeMap)) {
                if (text.includes(key)) {
                    ctx.session.advancedSearchFilters.transactionType = value;
                    break;
                }
            }
        }
        ctx.session.step = 'search_adv_multi_status';
        await ctx.reply('اختر الحالة (أو اكتب "تخطي"):\n1️⃣ جديد\n2️⃣ قيد المراجعة\n3️⃣ معلق\n4️⃣ منجز\n5️⃣ مرفوض');
    }
    else if (step === 'search_adv_multi_status') {
        if (text.toLowerCase() !== 'تخطي') {
            const statusMap = {
                'جديد': 'جديد',
                'قيد المراجعة': 'قيد_المراجعة',
                'معلق': 'معلق',
                'منجز': 'منجز',
                'مرفوض': 'مرفوض',
            };
            for (const [key, value] of Object.entries(statusMap)) {
                if (text.includes(key)) {
                    ctx.session.advancedSearchFilters.status = value;
                    break;
                }
            }
        }
        try {
            const results = await searchTransactions(ctx.session.advancedSearchFilters);
            await displaySearchResults(ctx, results);
        }
        catch (error) {
            console.error('خطأ في البحث:', error);
            await ctx.reply(MESSAGES.ERROR);
        }
        ctx.session.step = null;
        ctx.session.advancedSearchFilters = null;
    }
}
async function displaySearchResults(ctx, results) {
    if (results.length === 0) {
        await ctx.reply(MESSAGES.NO_RESULTS);
        return;
    }
    let message = `✅ تم العثور على ${results.length} نتيجة:\n\n`;
    results.forEach((transaction, index) => {
        message += `${index + 1}. **${transaction.sequential_number}**\n`;
        message += `   📌 ${transaction.subject}\n`;
        message += `   🏷️ ${transaction.transaction_type} | 🔔 ${transaction.status}\n\n`;
    });
    await ctx.reply(message, { parse_mode: 'Markdown' });
    // عرض خيارات إضافية
    await ctx.reply('اختر معاملة لعرض التفاصيل (أدخل الرقم التسلصلي):');
}
//# sourceMappingURL=advancedSearchHandlers.js.map