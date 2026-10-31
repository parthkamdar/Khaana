import { Database } from '@/lib/supabase/types'

export type TelegramBinding = Database['public']['Tables']['telegram_bindings']['Row']

export interface HouseholdProfile {
    householdName: string
    userEmail: string | null
}
