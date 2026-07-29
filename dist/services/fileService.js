import { eq } from 'drizzle-orm';
import { getDatabase } from '../db/database.js';
import { uploadedFiles } from '../db/schema.js';
export async function saveFileRecord(data) {
    const db = getDatabase();
    await db.insert(uploadedFiles).values(data);
    const result = await db.select().from(uploadedFiles).where(eq(uploadedFiles.fileId, data.fileId)).limit(1);
    return result[0];
}
export async function getFileByTransactionId(transactionId) {
    const db = getDatabase();
    const result = await db.select().from(uploadedFiles).where(eq(uploadedFiles.transactionId, transactionId)).limit(1);
    return result[0] || null;
}
export async function getFileByFileId(fileId) {
    const db = getDatabase();
    const result = await db.select().from(uploadedFiles).where(eq(uploadedFiles.fileId, fileId)).limit(1);
    return result[0] || null;
}
export async function deleteFileRecord(fileId) {
    const db = getDatabase();
    await db.delete(uploadedFiles).where(eq(uploadedFiles.fileId, fileId));
    return true;
}
export async function getAllUserFiles(userId) {
    const db = getDatabase();
    return await db.select().from(uploadedFiles).where(eq(uploadedFiles.userId, userId));
}
//# sourceMappingURL=fileService.js.map