import type { InsertUploadedFile, UploadedFile } from '../db/schema.js';
export declare function saveFileRecord(data: InsertUploadedFile): Promise<UploadedFile>;
export declare function getFileByTransactionId(transactionId: number): Promise<UploadedFile | null>;
export declare function getFileByFileId(fileId: string): Promise<UploadedFile | null>;
export declare function deleteFileRecord(fileId: string): Promise<boolean>;
export declare function getAllUserFiles(userId: string): Promise<UploadedFile[]>;
//# sourceMappingURL=fileService.d.ts.map