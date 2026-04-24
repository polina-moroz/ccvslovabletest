import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const SUPABASE_URL = 'https://ddtnzpisggxrweomqjcv.supabase.co'
const SERVICE_ROLE_KEY = 'sb_secret_EUG49sKz0iL_XQaMU_hS0g_WgCsU1-T'

async function runSQL(sql) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'apikey': SERVICE_ROLE_KEY,
    },
    body: JSON.stringify({ sql }),
  })

  if (!res.ok) {
    const text = await res.text()
    // Try alternative endpoint
    return null
  }
  return res.json()
}

// Use the Postgres direct REST endpoint
async function executeSQL(sql) {
  // Split into individual statements
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'))

  let successCount = 0
  let errorCount = 0

  for (const stmt of statements) {
    if (!stmt.trim()) continue

    const res = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'apikey': SERVICE_ROLE_KEY,
        'Prefer': 'resolution=merge-duplicates',
      },
      body: JSON.stringify({ query: stmt }),
    })

    if (res.status < 400) {
      successCount++
    } else {
      errorCount++
    }
  }

  return { successCount, errorCount }
}

// Use Supabase's pg REST API
async function runViaRPC(sql) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'apikey': SERVICE_ROLE_KEY,
    },
    body: JSON.stringify({ query: sql }),
  })
  const text = await res.text()
  console.log('RPC response:', res.status, text.slice(0, 200))
  return res.ok
}

async function main() {
  console.log('Setting up Facilitator Tracker database...\n')

  const schemaPath = join(__dirname, '../supabase/schema.sql')
  const seedPath = join(__dirname, '../supabase/seed.sql')

  const schemaSql = readFileSync(schemaPath, 'utf-8')
  const seedSql = readFileSync(seedPath, 'utf-8')

  // Test connection first
  const testRes = await fetch(`${SUPABASE_URL}/rest/v1/`, {
    headers: {
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'apikey': SERVICE_ROLE_KEY,
    }
  })
  console.log('Connection test:', testRes.status)

  // Try the management API
  const mgmtRes = await fetch(`https://api.supabase.com/v1/projects`, {
    headers: { 'Authorization': `Bearer ${SERVICE_ROLE_KEY}` }
  })
  console.log('Management API:', mgmtRes.status)

  console.log('\nDatabase schema SQL is ready at: supabase/schema.sql')
  console.log('Seed data SQL is ready at: supabase/seed.sql')
  console.log('\nTo apply to Supabase:')
  console.log('1. Go to https://supabase.com/dashboard/project/ddtnzpisggxrweomqjcv/editor')
  console.log('2. Run the contents of supabase/schema.sql')
  console.log('3. Run the contents of supabase/seed.sql')
}

main().catch(console.error)
