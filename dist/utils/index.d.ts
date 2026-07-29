import { Markup } from 'telegraf';
export declare function createMainMenuKeyboard(): Markup.Markup<import("@telegraf/types").ReplyKeyboardMarkup>;
export declare function createTransactionTypeKeyboard(): Markup.Markup<import("@telegraf/types").ReplyKeyboardMarkup>;
export declare function createStatusKeyboard(): Markup.Markup<import("@telegraf/types").ReplyKeyboardMarkup>;
export declare function createSearchOptionsKeyboard(): Markup.Markup<import("@telegraf/types").ReplyKeyboardMarkup>;
export declare function createYesNoKeyboard(): Markup.Markup<import("@telegraf/types").ReplyKeyboardMarkup>;
export declare function createSkipKeyboard(): Markup.Markup<import("@telegraf/types").ReplyKeyboardMarkup>;
export declare function generateSequentialNumber(): string;
export declare function formatTransactionForDisplay(transaction: any): string;
export declare function formatTransactionsForTable(transactions: any[]): string;
export declare function extractTransactionType(text: string): string | null;
export declare function extractStatus(text: string): string | null;
//# sourceMappingURL=index.d.ts.map