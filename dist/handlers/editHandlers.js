import { updateTransaction, deleteTransaction, getTransactionBySequentialNumber } from '../services/transactionService.js';
import { formatTransactionForDisplay, createMainMenuKeyboard, createStatusKeyboard } from '../utils/index.js';
import { MESSAGES } from '../constants/index.js';
export async function handleEditTransaction(ctx) {
    ctx.session = ctx.session || {};
    ctx.session.step = 'search_for_edit';
    await ctx.reply('أدخل الرقم التسلسلي للمعاملة التي تريد تعديلها:');
}
export async function handleSearchForEdit(ctx) {
    const text = ctx.message?.text || '';
    if (!text || text.length < 3) {
        await ctx.reply('❌ الرقم التسلصلي غير صحيح.');
        return;
    }
    try {
        const transaction = await getTransactionBySequentialNumber(text);
        if (!transaction) {
            await ctx.reply(MESSAGES.NO_RESULTS);
            return;
        }
        ctx.session.editTransactionId = transaction.id;
        ctx.session.step = 'select_field_to_edit';
        const display = formatTransactionForDisplay(transaction);
        const editOptions = `
${display}

اختر الحقل الذي تريد تعديله:
1️⃣ الموضوع
2️⃣ الجهة ذات العلاقة
3️⃣ البيان التفصيلي
4️⃣ الحالة
5️⃣ الملاحظات
6️⃣ حذف المعاملة
7️⃣ إلغاء
    `.trim();
        await ctx.reply(editOptions);
    }
    catch (error) {
        console.error('خطأ في البحث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleSelectFieldToEdit(ctx) {
    const text = ctx.message?.text || '';
    const transactionId = ctx.session.editTransactionId;
    if (!transactionId) {
        await ctx.reply('❌ حدث خطأ. حاول مرة أخرى.');
        return;
    }
    if (text.includes('الموضوع')) {
        ctx.session.step = 'edit_subject';
        await ctx.reply('أدخل الموضوع الجديد:');
    }
    else if (text.includes('الجهة')) {
        ctx.session.step = 'edit_related_entity';
        await ctx.reply('أدخل الجهة الجديدة:');
    }
    else if (text.includes('البيان')) {
        ctx.session.step = 'edit_description';
        await ctx.reply('أدخل البيان التفصيلي الجديد:');
    }
    else if (text.includes('الحالة')) {
        ctx.session.step = 'edit_status';
        await ctx.reply('اختر الحالة الجديدة:', createStatusKeyboard());
    }
    else if (text.includes('الملاحظات')) {
        ctx.session.step = 'edit_notes';
        await ctx.reply('أدخل الملاحظات الجديدة:');
    }
    else if (text.includes('حذف')) {
        await handleDeleteConfirmation(ctx);
    }
    else if (text.includes('إلغاء')) {
        ctx.session.step = null;
        ctx.session.editTransactionId = null;
        await ctx.reply('تم إلغاء التعديل.', createMainMenuKeyboard());
    }
}
export async function handleEditSubject(ctx) {
    const text = ctx.message?.text || '';
    const transactionId = ctx.session.editTransactionId;
    if (!text || text.length < 3) {
        await ctx.reply('❌ الموضوع غير صحيح.');
        return;
    }
    try {
        await updateTransaction(transactionId, { subject: text });
        await ctx.reply('✅ تم تحديث الموضوع بنجاح!', createMainMenuKeyboard());
        ctx.session.step = null;
        ctx.session.editTransactionId = null;
    }
    catch (error) {
        console.error('خطأ في التحديث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleEditRelatedEntity(ctx) {
    const text = ctx.message?.text || '';
    const transactionId = ctx.session.editTransactionId;
    if (!text || text.length < 2) {
        await ctx.reply('❌ الجهة غير صحيحة.');
        return;
    }
    try {
        await updateTransaction(transactionId, { relatedEntity: text });
        await ctx.reply('✅ تم تحديث الجهة بنجاح!', createMainMenuKeyboard());
        ctx.session.step = null;
        ctx.session.editTransactionId = null;
    }
    catch (error) {
        console.error('خطأ في التحديث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleEditDescription(ctx) {
    const text = ctx.message?.text || '';
    const transactionId = ctx.session.editTransactionId;
    if (!text || text.length < 3) {
        await ctx.reply('❌ البيان غير صحيح.');
        return;
    }
    try {
        await updateTransaction(transactionId, { description: text });
        await ctx.reply('✅ تم تحديث البيان بنجاح!', createMainMenuKeyboard());
        ctx.session.step = null;
        ctx.session.editTransactionId = null;
    }
    catch (error) {
        console.error('خطأ في التحديث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleEditStatus(ctx) {
    const text = ctx.message?.text || '';
    const transactionId = ctx.session.editTransactionId;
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
        await updateTransaction(transactionId, { status: status });
        await ctx.reply('✅ تم تحديث الحالة بنجاح!', createMainMenuKeyboard());
        ctx.session.step = null;
        ctx.session.editTransactionId = null;
    }
    catch (error) {
        console.error('خطأ في التحديث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleEditNotes(ctx) {
    const text = ctx.message?.text || '';
    const transactionId = ctx.session.editTransactionId;
    if (!text || text.length < 2) {
        await ctx.reply('❌ الملاحظات غير صحيحة.');
        return;
    }
    try {
        await updateTransaction(transactionId, { notes: text });
        await ctx.reply('✅ تم تحديث الملاحظات بنجاح!', createMainMenuKeyboard());
        ctx.session.step = null;
        ctx.session.editTransactionId = null;
    }
    catch (error) {
        console.error('خطأ في التحديث:', error);
        await ctx.reply(MESSAGES.ERROR);
    }
}
export async function handleDeleteConfirmation(ctx) {
    ctx.session.step = 'confirm_delete';
    await ctx.reply('⚠️ هل أنت متأكد من حذف هذه المعاملة؟ لا يمكن التراجع عن هذا الإجراء.\n\n✅ نعم، احذفها\n❌ لا، إلغاء');
}
export async function handleConfirmDelete(ctx) {
    const text = ctx.message?.text || '';
    const transactionId = ctx.session.editTransactionId;
    if (text.includes('نعم')) {
        try {
            await deleteTransaction(transactionId);
            await ctx.reply('✅ تم حذف المعاملة بنجاح!', createMainMenuKeyboard());
        }
        catch (error) {
            console.error('خطأ في الحذف:', error);
            await ctx.reply(MESSAGES.ERROR);
        }
    }
    else {
        await ctx.reply('تم إلغاء الحذف.', createMainMenuKeyboard());
    }
    ctx.session.step = null;
    ctx.session.editTransactionId = null;
}
//# sourceMappingURL=editHandlers.js.map