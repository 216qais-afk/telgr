import type { InsertUser, User } from '../db/schema.js';
export declare function getOrCreateUser(telegramId: string, data: Partial<InsertUser>): Promise<User>;
export declare function getUserByTelegramId(telegramId: string): Promise<User | null>;
export declare function updateUser(telegramId: string, data: Partial<InsertUser>): Promise<User | null>;
export declare function isAdmin(telegramId: string): Promise<boolean>;
//# sourceMappingURL=userService.d.ts.map