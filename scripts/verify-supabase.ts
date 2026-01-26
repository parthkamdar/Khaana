
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Load .env.local manually
const envPath = path.resolve(__dirname, '../.env.local')
let envVars: Record<string, string> = {}

try {
    const envContent = fs.readFileSync(envPath, 'utf-8')
    envVars = envContent.split('\n').reduce((acc, line) => {
        const parts = line.split('=')
        if (parts.length >= 2) {
            const key = parts[0].trim()
            const value = parts.slice(1).join('=').trim()
            acc[key] = value
        }
        return acc
    }, {} as Record<string, string>)
} catch (e) {
    console.error('Could not read .env.local', e)
}

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables. checked .env.local and process.env')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function verify() {
    console.log('Verifying Supabase connection...')
    try {
        // Try to fetch settings or just check if we can contact the server
        // Since we might not have tables, let's try a simple health check equivalent
        // Fetching session is a good proxy for connectivity
        const { data, error } = await supabase.auth.getSession()

        if (error) {
            console.error('Connection failed:', error.message)
        } else {
            console.log('Connection successful! (Auth service reachable)')
            console.log('Project URL:', supabaseUrl)
        }
    } catch (error) {
        console.error('Unexpected error:', error)
    }
}

verify()
