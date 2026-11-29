import { createClient, type Client } from '@libsql/client';

let clientInstance: Client | null = null;

export function getTursoClient(): Client | null {
    if (clientInstance) return clientInstance;
    const url = process.env.DATABASE_URL;
    const authToken = process.env.DATABASE_AUTH_TOKEN;

    if (!url || !authToken || url.includes('[SENSITIVE]')) {
        return null;
    }

    try {
        clientInstance = createClient({ url, authToken });
        return clientInstance;
    } catch (err) {
        console.error('Failed to create Turso client:', err);
        return null;
    }
}

let tableEnsured = false;
async function ensureAppStateTable(client: Client) {
    if (tableEnsured) return;
    try {
        await client.execute(`
            CREATE TABLE IF NOT EXISTS AppState (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);
        tableEnsured = true;
    } catch (err) {
        console.error('Failed to ensure AppState table in Turso:', err);
    }
}

export async function getAppState<T>(key: string): Promise<T | null> {
    const client = getTursoClient();
    if (!client) return null;
    try {
        await ensureAppStateTable(client);
        const res = await client.execute({
            sql: 'SELECT value FROM AppState WHERE key = ?;',
            args: [key]
        });
        if (res.rows.length === 0) return null;
        const raw = res.rows[0].value;
        if (typeof raw === 'string') {
            return JSON.parse(raw) as T;
        }
        return raw as T;
    } catch (err) {
        console.error(`Error reading key "${key}" from Turso:`, err);
        return null;
    }
}

export async function setAppState<T>(key: string, value: T): Promise<boolean> {
    const client = getTursoClient();
    if (!client) return false;
    try {
        await ensureAppStateTable(client);
        const serialized = typeof value === 'string' ? value : JSON.stringify(value);
        await client.execute({
            sql: `
                INSERT INTO AppState (key, value, updated_at) 
                VALUES (?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key) DO UPDATE SET 
                    value = excluded.value, 
                    updated_at = CURRENT_TIMESTAMP;
            `,
            args: [key, serialized]
        });
        return true;
    } catch (err) {
        console.error(`Error writing key "${key}" to Turso:`, err);
        return false;
    }
}
