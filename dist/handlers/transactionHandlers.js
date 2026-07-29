import { addTransaction } from '../services/transactionService.js';
import { createMainMenuKeyboard, createTypeKeyboard, createStatusKeyboard } from '../utils/index.js';
import { MESSAGES } from '../constants/index.js';
export async function handleAddTransaction(ctx) {
    ctx.session = ctx.session || {};
    ctx.session.step = 'select_type';
    await ctx.reply('اختر نوع المعاملة:', createTypeKeyboard());
}
export async function handleTransactionTypeSelection(ctx) {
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
        await ctx.reply('❌ نوع غير صحيح. حاول مرة أخرى.');
        return;
    }
    ctx.session.transactionType = type;
    ctx.session.step = 'enter_sequential_number';
    await ctx.reply('أدخل الرقم التسلسلي (مثال: 2025-0001):');
}
export async function handleSequentialNumber(ctx) {
    const text = ctx.message?.text || '';
    if (!text || text.length < 3) {
        await ctx.reply('❌ الرقم التسلصلي غير صحيح.');
        return;
    }
    ctx.session.sequentialNumber = text;
    ctx.session.step = 'enter_subject';
    await ctx.reply('أدخل الموضوع:');
}
export async function handleSubject(ctx) {
    const text = ctx.message?.text || '';
    if (!text || text.length < 3) {
        await ctx.reply('❌ الموضوع غير صحيح.');
        return;
    }
    ctx.session.subject = text;
    ctx.session.step = 'enter_related_entity';
    await ctx.reply('أدخل الجهة ذات العلاقة (أو اكتب "تخطي"):');
}
export async function handleRelatedEntity(ctx) {
    const text = ctx.message?.text || '';
    if (text.toLowerCase() !== 'تخطي') {
        ctx.session.relatedEntity = text;
    }
    ctx.session.step = 'enter_description';
    await ctx.reply('أدخل البيان التفصيلي (أو اكتب "تخطي"):');
}
export async function handleDescription(ctx) {
    const text = ctx.message?.text || '';
    if (text.toLowerCase() !== 'تخطي') {
        ctx.session.description = text;
    }
    ctx.session.step = 'select_status';
    await ctx.reply('اختر حالة المعاملة:', createStatusKeyboard());
}
export async function handleStatusSelection(ctx) {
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
    ctx.session.status = status;
    ctx.session.step = 'enter_notes';
    await ctx.reply('أدخل الملاحظات (أو اكتب "تخطي"):');
}
export async function handleNotes(ctx) {
    const text = ctx.message?.text || '';
    if (text.toLowerCase() !== 'تخطي') {
        ctx.session.notes = text;
    }
    ctx.session.step = 'upload_pdf';
    await ctx.reply('أرسل ملف PDF (أو اكتب "تخطي"):');
}
export async function handlePdfUpload(ctx) {
    try {
        const userId = ctx.from?.id.toString() || '';
        const transaction = await addTransaction({
            sequentialNumber: ctx.session.sequentialNumber,
            transactionType: ctx.session.transactionType,
            subject: ctx.session.subject,
            relatedEntity: ctx.session.relatedEntity,
            description: ctx.session.description,
            status: ctx.session.status,
            notes: ctx.session.notes,
            userId: userId,
            pdfFileId: null,
        });
        await ctx.reply(`✅ تم إضافة المعاملة بنجاح!\n\nالرقم: ${transaction.sequential_number}`, createMainMenuKeyboard());
        ctx.session = {};
    }
    catch (error) {
        console.error('خطأ في إضافة المعاملة:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleSearchByNumber(ctx) {
    const text = ctx.message?.text || '';
    if (!text || text.length < 2) {
        await ctx.reply('❌ الرقم غير صحيح.');
        return;
    }
    await ctx.reply(`🔍 البحث عن: ${text}\n\n(هذه ميزة تجريبية)`);
}
export async function handleSearchBySubject(ctx) {
    const text = ctx.message?.text || '';
    if (!text || text.length < 2) {
        await ctx.reply('❌ الموضوع غير صحيح.');
        return;
    }
    await ctx.reply(`🔍 البحث عن: ${text}\n\n(هذه ميزة تجريبية)`);
}
//# sourceMappingURL=transactionHandlers.js.map