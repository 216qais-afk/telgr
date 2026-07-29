import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema.js';
let db = null;
export async function initializeDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'password',
            database: process.env.DB_NAME || 'secretary_bot',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
        });
        db = drizzle(connection, { schema });
        console.log('✅ تم الاتصال بقاعدة البيانات بنجاح');
        return db;
    }
    catch (error) {
        console.error('❌ خطأ في الاتصال بقاعدة البيانات:', error);
        throw error;
    }
}
export function getDatabase() {
    if (!db) {
        throw new Error('قاعدة البيانات لم تتم تهيئتها. استدعِ initializeDatabase() أولاً.');
    }
    return db;
}
//# sourceMappingURL=database.js.map