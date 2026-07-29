export declare function initializeDatabase(): Promise<(import("drizzle-orm/mysql2").MySql2Database<Record<string, unknown>> & {
    $client: import("mysql2").Pool;
}) | null>;
export declare function getDatabase(): import("drizzle-orm/mysql2").MySql2Database<Record<string, unknown>> & {
    $client: import("mysql2").Pool;
};
//# sourceMappingURL=database.d.ts.map