import { NextResponse } from 'next/server';
import { createClient } from '@libsql/client';

export const dynamic = 'force-dynamic';

export async function GET() {
    const dbUrl = process.env.DATABASE_URL || '';
    const dbToken = process.env.DATABASE_AUTH_TOKEN || '';

    try {
        const client = createClient({ url: dbUrl, authToken: dbToken });
        const cols = await client.execute("PRAGMA table_info(Products);");
        const count = await client.execute("SELECT count(*) as total FROM Products;");
        const sample = await client.execute("SELECT * FROM Products LIMIT 3;");
        
        return NextResponse.json({
            success: true,
            dbUrl,
            dbToken,
            columns: cols.rows,
            totalProducts: count.rows[0]?.total,
            sample: sample.rows
        });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
