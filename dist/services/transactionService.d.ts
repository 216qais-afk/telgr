import type { InsertTransaction, Transaction } from '../db/schema.js';
import type { SearchFilters } from '../types/index.js';
export declare function createTransaction(data: InsertTransaction): Promise<Transaction>;
export declare function getTransactionBySequentialNumber(number: string): Promise<Transaction | null>;
export declare function searchTransactions(filters: SearchFilters): Promise<Transaction[]>;
export declare function getAllTransactions(userId: string): Promise<Transaction[]>;
export declare function getTransactionsByType(userId: string, type: string): Promise<Transaction[]>;
export declare function updateTransaction(id: number, data: Partial<InsertTransaction>): Promise<Transaction | null>;
export declare function deleteTransaction(id: number): Promise<boolean>;
export declare function attachFileToTransaction(transactionId: number, fileId: string): Promise<void>;
export declare function getTransactionFile(transactionId: number): Promise<string | null>;
//# sourceMappingURL=transactionService.d.ts.map