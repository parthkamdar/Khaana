# React Conventions Skill

## Description
Use this skill when creating React components, hooks, pages, or working with state management (React Query, Zustand).

---

## Component Template

```tsx
// features/[feature]/components/[ComponentName].tsx
import { type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

interface [ComponentName]Props {
  // Define props here
  className?: string
}

export function [ComponentName]({ className, ...props }: [ComponentName]Props) {
  return (
    <div className={cn('', className)}>
      {/* Component content */}
    </div>
  )
}
```

### Rules
- **Named exports only** — no `export default`
- **Props interface in same file** — not in separate types file
- **Destructure props** — in function signature
- **Support className** — for style overrides via `cn()` utility
- **No inline styles** — use Tailwind classes

---

## Hook Template

```tsx
// features/[feature]/hooks/use-[name].ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { type [Entity] } from '../types'

// Query key factory
export const [entity]Keys = {
  all: ['[entities]'] as const,
  lists: () => [...[entity]Keys.all, 'list'] as const,
  list: (filters: Filters) => [...[entity]Keys.lists(), filters] as const,
  details: () => [...[entity]Keys.all, 'detail'] as const,
  detail: (id: string) => [...[entity]Keys.details(), id] as const,
}

// Fetch hook
export function use[Entities]() {
  return useQuery({
    queryKey: [entity]Keys.lists(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('[entities]')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    },
  })
}

// Single item hook
export function use[Entity](id: string) {
  return useQuery({
    queryKey: [entity]Keys.detail(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('[entities]')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

// Mutation hook
export function useCreate[Entity]() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: [Entity]Insert) => {
      const { data, error } = await supabase
        .from('[entities]')
        .insert(input)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [entity]Keys.lists() })
    },
  })
}
```

---

## Feature Folder Structure

```
features/
└── dishes/
    ├── components/
    │   ├── DishCard.tsx
    │   ├── DishForm.tsx
    │   └── DishList.tsx
    ├── hooks/
    │   ├── use-dishes.ts
    │   └── use-dish-form.ts
    ├── types.ts          # Feature-specific types
    └── index.ts          # Public exports
```

### index.ts Pattern

```typescript
// features/dishes/index.ts
// Only export what other features need

// Components
export { DishCard } from './components/DishCard'
export { DishList } from './components/DishList'

// Hooks
export { useDishes, useDish, useCreateDish } from './hooks/use-dishes'

// Types
export type { Dish, DishWithIngredients } from './types'
```

---

## Page Template (App Router)

```tsx
// app/dishes/page.tsx
import { DishList } from '@/features/dishes'

export default function DishesPage() {
  return (
    <main className="container py-6">
      <h1 className="text-2xl font-bold mb-6">Dishes</h1>
      <DishList />
    </main>
  )
}
```

### With Loading/Error States

```tsx
// app/dishes/[id]/page.tsx
import { Suspense } from 'react'
import { DishDetail } from '@/features/dishes'
import { DishDetailSkeleton } from '@/features/dishes/components/DishDetailSkeleton'

interface Props {
  params: { id: string }
}

export default function DishDetailPage({ params }: Props) {
  return (
    <main className="container py-6">
      <Suspense fallback={<DishDetailSkeleton />}>
        <DishDetail id={params.id} />
      </Suspense>
    </main>
  )
}
```

---

## Zustand Store Template

```typescript
// stores/menu-store.ts
import { create } from 'zustand'

interface MenuState {
  selectedDate: Date
  setSelectedDate: (date: Date) => void
  
  // Modal state
  isPickerOpen: boolean
  pickerSlot: { date: Date; mealType: 'lunch' | 'dinner' } | null
  openPicker: (date: Date, mealType: 'lunch' | 'dinner') => void
  closePicker: () => void
}

export const useMenuStore = create<MenuState>((set) => ({
  selectedDate: new Date(),
  setSelectedDate: (date) => set({ selectedDate: date }),
  
  isPickerOpen: false,
  pickerSlot: null,
  openPicker: (date, mealType) => set({ 
    isPickerOpen: true, 
    pickerSlot: { date, mealType } 
  }),
  closePicker: () => set({ 
    isPickerOpen: false, 
    pickerSlot: null 
  }),
}))
```

### Usage
```tsx
function MenuSlot({ date, mealType }: Props) {
  const openPicker = useMenuStore((state) => state.openPicker)
  
  return (
    <button onClick={() => openPicker(date, mealType)}>
      Select dish
    </button>
  )
}
```

---

## Loading States Pattern

```tsx
export function DishList() {
  const { data: dishes, isLoading, error } = useDishes()

  if (isLoading) {
    return <DishListSkeleton />
  }

  if (error) {
    return (
      <div className="text-destructive">
        Failed to load dishes. Please try again.
      </div>
    )
  }

  if (!dishes?.length) {
    return <EmptyState message="No dishes yet" action={<AddDishButton />} />
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {dishes.map((dish) => (
        <DishCard key={dish.id} dish={dish} />
      ))}
    </div>
  )
}
```

---

## Form Pattern (with React Hook Form)

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const dishSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  prep_time_mins: z.number().min(0).optional(),
})

type DishFormValues = z.infer<typeof dishSchema>

export function DishForm({ onSubmit }: { onSubmit: (data: DishFormValues) => void }) {
  const form = useForm<DishFormValues>({
    resolver: zodResolver(dishSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          {...form.register('name')}
          className="w-full border rounded-md p-2"
        />
        {form.formState.errors.name && (
          <p className="text-sm text-destructive">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>
      
      <button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? 'Saving...' : 'Save'}
      </button>
    </form>
  )
}
```

---

## Import Order

```typescript
// 1. React/Next
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

// 2. Third-party libraries
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'

// 3. Internal - lib/utils
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase/client'

// 4. Internal - features
import { useDishes } from '@/features/dishes'

// 5. Internal - components
import { Button } from '@/components/ui/button'

// 6. Internal - types (type-only imports)
import { type Dish } from '../types'

// 7. Relative imports
import { DishCard } from './DishCard'
```

---

## Common Mistakes to Avoid

1. **Default exports** — Always use named exports
2. **Props spreading without type** — Define interface, don't use `any`
3. **Missing loading states** — Every async component needs loading UI
4. **Inline query functions** — Extract to hooks for reuse
5. **Direct Supabase in components** — Use hooks, keep components pure
6. **Forgetting error handling** — Always handle query errors
7. **Circular imports** — Use index.ts for cross-feature imports
