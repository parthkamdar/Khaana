import { Database } from '@/lib/supabase/types'

export type List = Database['public']['Tables']['lists']['Row']
export type ListInsert = Database['public']['Tables']['lists']['Insert']
export type ListUpdate = Database['public']['Tables']['lists']['Update']

export type Item = Database['public']['Tables']['items']['Row']
export type ItemInsert = Database['public']['Tables']['items']['Insert']
export type ItemUpdate = Database['public']['Tables']['items']['Update']


export interface ListWithItems extends List {
    items: Item[]
}

export interface ListWithItemCount extends List {
    items: { id: string }[]
}
