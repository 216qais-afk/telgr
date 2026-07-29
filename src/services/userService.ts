import { eq } from 'drizzle-orm';
import { getDatabase } from '../db/database.js';
import { users } from '../db/schema.js';
import type { InsertUser, User } from '../db/schema.js';

export async function getOrCreateUser(telegramId: string, data: Partial<InsertUser>): Promise<User> {
  const db = getDatabase();
  
  const existing = await db.select().from(users).where(eq(users.telegramId, telegramId)).limit(1);
  
  if (existing.length > 0) {
    return existing[0];
  }

  const newUser: InsertUser = {
    telegramId,
    firstName: data.firstName,
    lastName: data.lastName,
    username: data.username,
    isAdmin: data.isAdmin || false,
  };

  await db.insert(users).values(newUser);
  const created = await db.select().from(users).where(eq(users.telegramId, telegramId)).limit(1);
  return created[0];
}

export async function getUserByTelegramId(telegramId: string): Promise<User | null> {
  const db = getDatabase();
  const result = await db.select().from(users).where(eq(users.telegramId, telegramId)).limit(1);
  return result[0] || null;
}

export async function updateUser(telegramId: string, data: Partial<InsertUser>): Promise<User | null> {
  const db = getDatabase();
  await db.update(users).set(data).where(eq(users.telegramId, telegramId));
  const result = await db.select().from(users).where(eq(users.telegramId, telegramId)).limit(1);
  return result[0] || null;
}

export async function isAdmin(telegramId: string): Promise<boolean> {
  const user = await getUserByTelegramId(telegramId);
  return user?.isAdmin || false;
}
