export const TRANSACTION_TYPES = {
    OUTGOING: 'بريد_صادر',
    INCOMING: 'بريد_وارد',
    MEMO: 'مذكرة',
    REQUEST: 'طلب',
};
export const TRANSACTION_STATUSES = {
    NEW: 'جديد',
    UNDER_REVIEW: 'قيد_المراجعة',
    PENDING: 'معلق',
    COMPLETED: 'منجز',
    REJECTED: 'مرفوض',
};
export const MESSAGES = {
    WELCOME: '👋 مرحباً بك في بوت إدارة السكرتارية!\n\nاختر ما تريد القيام به:',
    MAIN_MENU: '📋 القائمة الرئيسية:\n\n1️⃣ إضافة معاملة جديدة\n2️⃣ البحث عن معاملة\n3️⃣ عرض السجلات\n4️⃣ تصدير إلى Excel\n5️⃣ الإعدادات',
    SELECT_TYPE: 'اختر نوع المعاملة:',
    ENTER_SEQUENTIAL_NUMBER: 'أدخل الرقم التسلسلي:',
    ENTER_SUBJECT: 'أدخل الموضوع:',
    ENTER_RELATED_ENTITY: 'أدخل الجهة ذات العلاقة (اختياري):',
    ENTER_DESCRIPTION: 'أدخل البيان التفصيلي (اختياري):',
    UPLOAD_PDF: 'أرسل ملف PDF (اختياري) أو اضغط "تخطي":',
    SELECT_STATUS: 'اختر حالة المعاملة:',
    ENTER_NOTES: 'أدخل الملاحظات (اختياري):',
    TRANSACTION_ADDED: '✅ تمت إضافة المعاملة بنجاح!',
    SEARCH_BY: 'ابحث عن طريق:\n1️⃣ الرقم التسلسلي\n2️⃣ الموضوع',
    NO_RESULTS: '❌ لم يتم العثور على نتائج.',
    EXPORT_SUCCESS: '✅ تم تصدير البيانات بنجاح!',
    ERROR: '❌ حدث خطأ. حاول مرة أخرى.',
};
export const BUTTONS = {
    SKIP: '⏭️ تخطي',
    BACK: '⬅️ رجوع',
    CANCEL: '❌ إلغاء',
    CONFIRM: '✅ تأكيد',
    SEARCH: '🔍 بحث',
    EXPORT: '📊 تصدير',
    DOWNLOAD: '⬇️ تنزيل',
};
export const KEYBOARD_LAYOUTS = {
    MAIN_MENU: [
        ['➕ إضافة معاملة'],
        ['🔍 بحث', '📋 السجلات'],
        ['📊 تصدير', '⚙️ إعدادات'],
    ],
    TRANSACTION_TYPES: [
        ['📤 بريد صادر'],
        ['📥 بريد وارد'],
        ['📝 مذكرة'],
        ['❓ طلب'],
    ],
    STATUSES: [
        ['🆕 جديد', '👀 قيد المراجعة'],
        ['⏸️ معلق', '✅ منجز'],
        ['❌ مرفوض'],
    ],
    SEARCH_OPTIONS: [
        ['🔢 رقم تسلسلي'],
        ['📌 موضوع'],
        ['⬅️ رجوع'],
    ],
    YES_NO: [
        ['✅ نعم', '❌ لا'],
    ],
};
//# sourceMappingURL=index.js.map