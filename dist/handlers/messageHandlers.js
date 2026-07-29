import { handleAddTransaction, handleSearch, handleViewRecords, handleExport, handleSettings, handleHelp, handleAbout } from './commandHandlers.js';
import { handleTransactionTypeSelection, handleSequentialNumber, handleSubject, handleRelatedEntity, handleDescription, handleStatusSelection, handleNotes, handlePdfUpload, handleSearchByNumber, handleSearchBySubject } from './transactionHandlers.js';
import { handleViewAllRecords, handleViewByType, handleExportAll, handleExportByType } from './viewHandlers.js';
import { handleStatistics } from './statisticsHandlers.js';
import { handleEditTransaction, handleSearchForEdit, handleSelectFieldToEdit, handleEditSubject, handleEditRelatedEntity, handleEditDescription, handleEditStatus, handleEditNotes, handleConfirmDelete } from './editHandlers.js';
export async function handleMessage(ctx) {
    const text = ctx.message?.text || '';
    if (text.includes('➕ إضافة معاملة')) {
        await handleAddTransaction(ctx);
        return;
    }
    if (text.includes('🔍 بحث')) {
        await handleSearch(ctx);
        return;
    }
    if (text.includes('📋 السجلات')) {
        await handleViewRecords(ctx);
        return;
    }
    if (text.includes('📊 تصدير')) {
        await handleExport(ctx);
        return;
    }
    if (text.includes('⚙️ إعدادات')) {
        await handleSettings(ctx);
        return;
    }
    if (text.includes('المساعدة')) {
        await handleHelp(ctx);
        return;
    }
    if (text.includes('حول البوت')) {
        await handleAbout(ctx);
        return;
    }
    if (text.includes('الإحصائيات')) {
        await handleStatistics(ctx);
        return;
    }
    if (text.includes('تعديل معاملة')) {
        await handleEditTransaction(ctx);
        return;
    }
    if (text.includes('العودة للقائمة الرئيسية')) {
        const { createMainMenuKeyboard } = await import('../utils/index.js');
        await ctx.reply('👋 العودة للقائمة الرئيسية', createMainMenuKeyboard());
        return;
    }
    const step = ctx.session?.step;
    if (step === 'select_type') {
        await handleTransactionTypeSelection(ctx);
        return;
    }
    if (step === 'enter_sequential_number') {
        await handleSequentialNumber(ctx);
        return;
    }
    if (step === 'enter_subject') {
        await handleSubject(ctx);
        return;
    }
    if (step === 'enter_related_entity') {
        await handleRelatedEntity(ctx);
        return;
    }
    if (step === 'enter_description') {
        await handleDescription(ctx);
        return;
    }
    if (step === 'select_status') {
        await handleStatusSelection(ctx);
        return;
    }
    if (step === 'enter_notes') {
        await handleNotes(ctx);
        return;
    }
    if (step === 'upload_pdf') {
        await handlePdfUpload(ctx);
        return;
    }
    if (step === 'search_method') {
        if (text.includes('رقم تسلسلي')) {
            ctx.session.step = 'search_by_number';
            await ctx.reply('أدخل الرقم التسلسلي:');
        }
        else if (text.includes('موضوع')) {
            ctx.session.step = 'search_by_subject';
            await ctx.reply('أدخل الموضوع:');
        }
        return;
    }
    if (step === 'search_by_number') {
        await handleSearchByNumber(ctx);
        return;
    }
    if (step === 'search_by_subject') {
        await handleSearchBySubject(ctx);
        return;
    }
    if (step === 'view_records') {
        if (text.includes('جميع المعاملات')) {
            await handleViewAllRecords(ctx);
        }
        else if (text.includes('بريد صادر')) {
            await handleViewByType(ctx, 'بريد_صادر');
        }
        else if (text.includes('بريد وارد')) {
            await handleViewByType(ctx, 'بريد_وارد');
        }
        else if (text.includes('مذكرات')) {
            await handleViewByType(ctx, 'مذكرة');
        }
        else if (text.includes('طلبات')) {
            await handleViewByType(ctx, 'طلب');
        }
        return;
    }
    if (step === 'export_type') {
        if (text.includes('جميع المعاملات')) {
            await handleExportAll(ctx);
        }
        else if (text.includes('بريد صادر')) {
            await handleExportByType(ctx, 'بريد_صادر');
        }
        else if (text.includes('بريد وارد')) {
            await handleExportByType(ctx, 'بريد_وارد');
        }
        else if (text.includes('مذكرات')) {
            await handleExportByType(ctx, 'مذكرة');
        }
        else if (text.includes('طلبات')) {
            await handleExportByType(ctx, 'طلب');
        }
        return;
    }
    if (step === 'search_for_edit') {
        await handleSearchForEdit(ctx);
        return;
    }
    if (step === 'select_field_to_edit') {
        await handleSelectFieldToEdit(ctx);
        return;
    }
    if (step === 'edit_subject') {
        await handleEditSubject(ctx);
        return;
    }
    if (step === 'edit_related_entity') {
        await handleEditRelatedEntity(ctx);
        return;
    }
    if (step === 'edit_description') {
        await handleEditDescription(ctx);
        return;
    }
    if (step === 'edit_status') {
        await handleEditStatus(ctx);
        return;
    }
    if (step === 'edit_notes') {
        await handleEditNotes(ctx);
        return;
    }
    if (step === 'confirm_delete') {
        await handleConfirmDelete(ctx);
        return;
    }
    await ctx.reply('❓ لم أفهم الأمر. حاول مرة أخرى أو اختر من القائمة الرئيسية.');
}
//# sourceMappingURL=messageHandlers.js.map