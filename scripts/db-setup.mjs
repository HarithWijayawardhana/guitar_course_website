// Applies supabase/schema.sql to the Supabase database.
// Usage: npm run db:setup  (reads POSTGRES_URL_NON_POOLING from .env.local; run `vercel env pull` first)
import { readFileSync } from 'node:fs'
import pg from 'pg'

process.loadEnvFile?.('.env.local')
const url = process.env.POSTGRES_URL_NON_POOLING
if (!url) throw new Error('POSTGRES_URL_NON_POOLING is missing. Run `vercel env pull` first.')

// Supabase serves its own certificate chain; the connection is still encrypted.
const client = new pg.Client({ connectionString: url.replace(/[?&]sslmode=[^&]*/, ''), ssl: { rejectUnauthorized: false } })
await client.connect()
await client.query(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'))
const { rows } = await client.query(
  `select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename in ('profiles', 'progress') order by 1`,
)
console.log('Schema applied:', rows.map((r) => `${r.tablename} (row level security ${r.rowsecurity ? 'on' : 'OFF'})`).join(', '))
await client.end()
