export type TransactionType = 'بريد_صادر' | 'بريد_وارد' | 'مذكرة' | 'طلب';
export type TransactionStatus = 'جديد' | 'قيد_المراجعة' | 'معلق' | 'منجز' | 'مرفوض';
export interface UserSession {
    telegramId: string;
    firstName?: string;
    lastName?: string;
    username?: string;
    currentStep?: string;
    tempData?: Record<string, any>;
}
export interface TransactionData {
    sequentialNumber: string;
    transactionType: TransactionType;
    subject: string;
    relatedEntity?: string;
    transactionTypeDetail?: string;
    description?: string;
    status: TransactionStatus;
    notes?: string;
    pdfFileId?: string;
}
export interface SearchFilters {
    sequentialNumber?: string;
    subject?: string;
    transactionType?: TransactionType;
    status?: TransactionStatus;
    dateFrom?: Date;
    dateTo?: Date;
}
//# sourceMappingURL=index.d.ts.map