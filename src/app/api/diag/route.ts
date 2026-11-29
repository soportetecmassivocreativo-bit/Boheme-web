import { NextResponse } from 'next/server';
import { createClient } from '@libsql/client';

export const dynamic = 'force-dynamic';

export async function GET() {
    const dbUrl = process.env.DATABASE_URL || '';
    const dbToken = process.env.DATABASE_AUTH_TOKEN || '';

    const info: any = {
        hasUrl: Boolean(dbUrl),
        urlPrefix: dbUrl ? dbUrl.substring(0, 15) : null,
        urlLength: dbUrl.length,
        hasToken: Boolean(dbToken),
        tokenLength: dbToken.length,
        tursoConnected: false,
        tables: []
    };

    if (dbUrl && dbToken && !dbUrl.includes('[SENSITIVE]')) {
        try {
            const client = createClient({
                url: dbUrl,
                authToken: dbToken
            });
            const res = await client.execute("SELECT name FROM sqlite_master WHERE type='table';");
            info.tursoConnected = true;
            info.tables = res.rows.map(r => r.name);
        } catch (err: any) {
            info.error = err?.message || String(err);
        }
    }

    return NextResponse.json(info);
}
