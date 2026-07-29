import { Markup } from 'telegraf';
import { KEYBOARD_LAYOUTS } from '../constants/index.js';
export function createMainMenuKeyboard() {
    return Markup.keyboard(KEYBOARD_LAYOUTS.MAIN_MENU)
        .resize()
        .oneTime(false);
}
export function createTransactionTypeKeyboard() {
    return Markup.keyboard(KEYBOARD_LAYOUTS.TRANSACTION_TYPES)
        .resize()
        .oneTime(false);
}
export function createStatusKeyboard() {
    return Markup.keyboard(KEYBOARD_LAYOUTS.STATUSES)
        .resize()
        .oneTime(false);
}
export function createSearchOptionsKeyboard() {
    return Markup.keyboard(KEYBOARD_LAYOUTS.SEARCH_OPTIONS)
        .resize()
        .oneTime(false);
}
export function createYesNoKeyboard() {
    return Markup.keyboard(KEYBOARD_LAYOUTS.YES_NO)
        .resize()
        .oneTime(false);
}
export function createSkipKeyboard() {
    return Markup.keyboard([['⏭️ تخطي'], ['❌ إلغاء']])
        .resize()
        .oneTime(false);
}
export function generateSequentialNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    return `${year}${month}${day}-${random}`;
}
export function formatTransactionForDisplay(transaction) {
    return `
📋 **معاملة رقم: ${transaction.sequential_number}**

📅 التاريخ: ${new Date(transaction.date).toLocaleDateString('ar-SA')}
🏷️ النوع: ${transaction.transaction_type}
📌 الموضوع: ${transaction.subject}
🏢 الجهة: ${transaction.related_entity || 'غير محدد'}
📝 البيان: ${transaction.description || 'غير محدد'}
🔔 الحالة: ${transaction.status}
📄 ملاحظات: ${transaction.notes || 'لا توجد'}
  `.trim();
}
export function formatTransactionsForTable(transactions) {
    if (transactions.length === 0) {
        return 'لا توجد معاملات';
    }
    let table = '```\n';
    table += 'الرقم | النوع | الموضوع | الحالة\n';
    table += '---|---|---|---\n';
    transactions.forEach((t) => {
        const num = t.sequential_number.substring(0, 10);
        const type = t.transaction_type.substring(0, 8);
        const subject = t.subject.substring(0, 15);
        const status = t.status.substring(0, 8);
        table += `${num} | ${type} | ${subject} | ${status}\n`;
    });
    table += '```';
    return table;
}
export function extractTransactionType(text) {
    const typeMap = {
        'بريد صادر': 'بريد_صادر',
        'بريد وارد': 'بريد_وارد',
        'مذكرة': 'مذكرة',
        'طلب': 'طلب',
    };
    for (const [key, value] of Object.entries(typeMap)) {
        if (text.includes(key)) {
            return value;
        }
    }
    return null;
}
export function extractStatus(text) {
    const statusMap = {
        'جديد': 'جديد',
        'قيد المراجعة': 'قيد_المراجعة',
        'معلق': 'معلق',
        'منجز': 'منجز',
        'مرفوض': 'مرفوض',
    };
    for (const [key, value] of Object.entries(statusMap)) {
        if (text.includes(key)) {
            return value;
        }
    }
    return null;
}
//# sourceMappingURL=index.js.map