
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Load env vars manually
const envPath = path.resolve(__dirname, '../.env.local')
const envContent = fs.readFileSync(envPath, 'utf8')
const envConfig: Record<string, string> = {}

envContent.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/)
    if (match) {
        envConfig[match[1]] = match[2].trim()
    }
})

const supabaseUrl = envConfig['NEXT_PUBLIC_SUPABASE_URL']
const supabaseKey = envConfig['NEXT_PUBLIC_SUPABASE_ANON_KEY']

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase env vars')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function verifyMigration() {
    // Test 1: Verify columns exist
    const { data, error } = await supabase
        .from('recipes')
        .select('protein_total, carbs_total, fats_total, fibre_total, calories')
        .limit(1)

    if (error) {
        console.log(`Migration check failed: ${error.message}`)
        process.exit(1)
    }

    console.log('Columns exist.')

    // Test 3: Check backfill (any 0 calorie recipes with ingredients?)
    // Note: This is a bit complex via API, but we can check if we have any data
    if (data && data.length > 0) {
        console.log('Sample data:', data[0])
    }
}

verifyMigration()
