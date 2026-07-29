import { eq } from 'drizzle-orm';
import { getDatabase } from '../db/database.js';
import { uploadedFiles } from '../db/schema.js';
import type { InsertUploadedFile, UploadedFile } from '../db/schema.js';

export async function saveFileRecord(data: InsertUploadedFile): Promise<UploadedFile> {
  const db = getDatabase();
  await db.insert(uploadedFiles).values(data);
  const result = await db.select().from(uploadedFiles).where(eq(uploadedFiles.fileId, data.fileId)).limit(1);
  return result[0];
}

export async function getFileByTransactionId(transactionId: number): Promise<UploadedFile | null> {
  const db = getDatabase();
  const result = await db.select().from(uploadedFiles).where(eq(uploadedFiles.transactionId, transactionId)).limit(1);
  return result[0] || null;
}

export async function getFileByFileId(fileId: string): Promise<UploadedFile | null> {
  const db = getDatabase();
  const result = await db.select().from(uploadedFiles).where(eq(uploadedFiles.fileId, fileId)).limit(1);
  return result[0] || null;
}

export async function deleteFileRecord(fileId: string): Promise<boolean> {
  const db = getDatabase();
  await db.delete(uploadedFiles).where(eq(uploadedFiles.fileId, fileId));
  return true;
}

export async function getAllUserFiles(userId: string): Promise<UploadedFile[]> {
  const db = getDatabase();
  return await db.select().from(uploadedFiles).where(eq(uploadedFiles.userId, userId));
}
