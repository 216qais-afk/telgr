import { eq, and, like, gte, lte } from 'drizzle-orm';
import { getDatabase } from '../db/database.js';
import { transactions, uploadedFiles } from '../db/schema.js';
import type { InsertTransaction, Transaction } from '../db/schema.js';
import type { SearchFilters } from '../types/index.js';

export async function createTransaction(data: InsertTransaction): Promise<Transaction> {
  const db = getDatabase();
  const result = await db.insert(transactions).values(data);
  const inserted = await db.select().from(transactions).where(eq(transactions.sequentialNumber, data.sequentialNumber)).limit(1);
  return inserted[0];
}

export async function getTransactionBySequentialNumber(number: string): Promise<Transaction | null> {
  const db = getDatabase();
  const result = await db.select().from(transactions).where(eq(transactions.sequentialNumber, number)).limit(1);
  return result[0] || null;
}

export async function searchTransactions(filters: SearchFilters): Promise<Transaction[]> {
  const db = getDatabase();
  const conditions = [];

  if (filters.sequentialNumber) {
    conditions.push(like(transactions.sequentialNumber, `%${filters.sequentialNumber}%`));
  }

  if (filters.subject) {
    conditions.push(like(transactions.subject, `%${filters.subject}%`));
  }

  if (filters.transactionType) {
    conditions.push(eq(transactions.transactionType, filters.transactionType));
  }

  if (filters.status) {
    conditions.push(eq(transactions.status, filters.status));
  }

  if (filters.dateFrom) {
    conditions.push(gte(transactions.date, filters.dateFrom));
  }

  if (filters.dateTo) {
    conditions.push(lte(transactions.date, filters.dateTo));
  }

  if (conditions.length === 0) {
    return [];
  }

  return await db.select().from(transactions).where(and(...conditions)).limit(50);
}

export async function getAllTransactions(userId: string): Promise<Transaction[]> {
  const db = getDatabase();
  return await db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(transactions.createdAt);
}

export async function getTransactionsByType(userId: string, type: string): Promise<Transaction[]> {
  const db = getDatabase();
  return await db.select().from(transactions).where(and(eq(transactions.userId, userId), eq(transactions.transactionType, type as any))).orderBy(transactions.createdAt);
}

export async function updateTransaction(id: number, data: Partial<InsertTransaction>): Promise<Transaction | null> {
  const db = getDatabase();
  await db.update(transactions).set(data).where(eq(transactions.id, id));
  const result = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1);
  return result[0] || null;
}

export async function deleteTransaction(id: number): Promise<boolean> {
  const db = getDatabase();
  const result = await db.delete(transactions).where(eq(transactions.id, id));
  return true;
}

export async function attachFileToTransaction(transactionId: number, fileId: string): Promise<void> {
  const db = getDatabase();
  await db.update(transactions).set({ pdfFileId: fileId }).where(eq(transactions.id, transactionId));
}

export async function getTransactionFile(transactionId: number): Promise<string | null> {
  const db = getDatabase();
  const result = await db.select().from(transactions).where(eq(transactions.id, transactionId)).limit(1);
  return result[0]?.pdfFileId || null;
}
