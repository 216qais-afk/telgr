import { int, text, varchar, timestamp, enum as mysqlEnum, boolean } from 'drizzle-orm/mysql-core';
import { mysqlTable } from 'drizzle-orm/mysql-core';

/**
 * جدول المعاملات الرئيسي
 */
export const transactions = mysqlTable('transactions', {
  id: int('id').primaryKey().autoincrement(),
  sequentialNumber: varchar('sequential_number', { length: 50 }).notNull().unique(),
  transactionType: mysqlEnum('transaction_type', ['بريد_صادر', 'بريد_وارد', 'مذكرة', 'طلب']).notNull(),
  date: timestamp('date').defaultNow().notNull(),
  subject: varchar('subject', { length: 500 }).notNull(),
  relatedEntity: varchar('related_entity', { length: 300 }),
  transactionTypeDetail: varchar('transaction_type_detail', { length: 300 }),
  description: text('description'),
  status: mysqlEnum('status', ['جديد', 'قيد_المراجعة', 'معلق', 'منجز', 'مرفوض']).default('جديد').notNull(),
  notes: text('notes'),
  userId: varchar('user_id', { length: 100 }).notNull(),
  pdfFileId: varchar('pdf_file_id', { length: 300 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

/**
 * جدول الملفات المرفوعة
 */
export const uploadedFiles = mysqlTable('uploaded_files', {
  id: int('id').primaryKey().autoincrement(),
  fileId: varchar('file_id', { length: 300 }).notNull().unique(),
  fileName: varchar('file_name', { length: 500 }).notNull(),
  fileSize: int('file_size'),
  mimeType: varchar('mime_type', { length: 100 }),
  transactionId: int('transaction_id').notNull(),
  userId: varchar('user_id', { length: 100 }).notNull(),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
});

/**
 * جدول سجل العمليات
 */
export const auditLog = mysqlTable('audit_log', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 100 }).notNull(),
  action: varchar('action', { length: 100 }).notNull(),
  transactionId: int('transaction_id'),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * جدول المستخدمين
 */
export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),
  telegramId: varchar('telegram_id', { length: 100 }).notNull().unique(),
  firstName: varchar('first_name', { length: 100 }),
  lastName: varchar('last_name', { length: 100 }),
  username: varchar('username', { length: 100 }),
  isAdmin: boolean('is_admin').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;
export type UploadedFile = typeof uploadedFiles.$inferSelect;
export type InsertUploadedFile = typeof uploadedFiles.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
