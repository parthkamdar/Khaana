'use client'

import * as React from 'react'
import {
    Button,
    Chip,
    IconButton,
    Checkbox,
    SearchInput,
    TextInput,
    Dropdown,
    MacrosBar,
    DishCard,
    ListCard,
    ListItem,
    IngredientRow,
    IngredientTable,
    BottomSheet,
    SortMenu,
    SortOption,
    NavigationBar,
    PageHeader,
    WeekNavigator,
    MealSection,
    EmptyState,
    FormFooter,
    DetailHeader,
    BottomActionBar,
    NavItem,
    DayInfo
} from '@/components/ui1'
import {
    IconCalendar,
    IconDelete,
    IconEdit,
    IconRestaurant,
    IconChecklist,
    IconPerson
} from '@/components/ui1/icons'

export default function TestComponentsPage() {
    const [checked, setChecked] = React.useState(false)
    const [text, setText] = React.useState('Controlled Input')
    const [dropdownValue, setDropdownValue] = React.useState<string | null>(null)

    // Molecule states
    const [bottomSheetOpen, setBottomSheetOpen] = React.useState(false)
    const [sortMenuOpen, setSortMenuOpen] = React.useState(false)
    const sortAnchorRef = React.useRef<HTMLButtonElement>(null)
    const [sortValue, setSortValue] = React.useState<SortOption>('alphabetical')

    // List items state
    const [listItems, setListItems] = React.useState([
        { id: '1', text: 'Tomatoes', checked: false },
        { id: '2', text: 'Onions', checked: true },
    ])

    const handleToggleItem = (id: string, isChecked: boolean) => {
        setListItems(prev => prev.map(item => item.id === id ? { ...item, checked: isChecked } : item))
    }

    const handleTextChange = (id: string, newText: string) => {
        setListItems(prev => prev.map(item => item.id === id ? { ...item, text: newText } : item))
    }

    const handleAddNewItem = (newText: string) => {
        setListItems(prev => [...prev, { id: Math.random().toString(), text: newText, checked: false }])
    }

    // WeekNavigator state
    const [selectedDayIndex, setSelectedDayIndex] = React.useState(0)
    const days: DayInfo[] = [
        { label: 'Mon', date: 9, dayIndex: 0, hasPlannedMeals: true },
        { label: 'Tue', date: 10, dayIndex: 1, hasPlannedMeals: false },
        { label: 'Wed', date: 11, dayIndex: 2, hasPlannedMeals: true },
        { label: 'Thu', date: 12, dayIndex: 3, hasPlannedMeals: false },
        { label: 'Fri', date: 13, dayIndex: 4, hasPlannedMeals: false },
        { label: 'Sat', date: 14, dayIndex: 5, hasPlannedMeals: true },
    ]



    return (
        <div className="p-8 space-y-8 pb-32">
            <h1 className="text-3xl font-bold mb-8">Component Library Test</h1>

            {/* --- Atoms (Existing) --- */}
            <section className="space-y-4">
                <h2 className="text-xl font-bold border-b pb-2">Atoms (Phase 0B)</h2>
                <div className="flex flex-wrap gap-4 items-center">
                    <Button label="Primary" variant="primary" />
                    <Chip label="Filter" active={false} />
                    <div className="w-64">
                        <SearchInput placeholder="Search..." value="" onChange={() => { }} />
                    </div>
                </div>
            </section>

            {/* --- Molecules (Phase 0C) --- */}
            <section className="space-y-8">
                <h2 className="text-xl font-bold border-b pb-2">Molecules (Phase 0C)</h2>
                {/* ... (Existing molecule tests) ... */}
                {/* MacrosBar */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">MacrosBar</h3>
                    <MacrosBar variant="big" calories={350} protein={25} carbs={30} fibre={5} fats={12} />
                </div>
            </section>

            {/* --- Organisms (Phase 0D) --- */}
            <section className="space-y-8 mb-32">
                <h2 className="text-xl font-bold border-b pb-2">Organisms (Phase 0D)</h2>

                {/* 17. NavigationBar */}
                <div className="space-y-4 border p-4 rounded-md">
                    <h3 className="font-semibold text-lg">NavigationBar (Preview)</h3>
                    <div className="relative h-24 bg-gray-100 overflow-hidden border">
                        <NavigationBar className="absolute bottom-0" />
                    </div>
                </div>

                {/* 18. PageHeader */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">PageHeader</h3>
                    <div className="border p-4 bg-white">
                        <PageHeader title="Dishes" onAdd={() => alert('Add clicked')} />
                    </div>
                    <div className="border p-4 bg-white">
                        <PageHeader title="Grocery Lists" />
                    </div>
                </div>

                {/* 19. WeekNavigator */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">WeekNavigator</h3>
                    <div className="border p-4 bg-white max-w-md">
                        <WeekNavigator
                            dateRangeLabel="Feb, 09 - 14"
                            days={days}
                            selectedDayIndex={selectedDayIndex}
                            onSelectDay={setSelectedDayIndex}
                            onPrevWeek={() => alert('Prev week')}
                            onNextWeek={() => alert('Next week')}
                        />
                    </div>
                </div>

                {/* 20. MealSection & 21. EmptyState */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">MealSection & EmptyState</h3>
                    <div className="border p-4 bg-white max-w-md">
                        <MealSection
                            title="Lunch"
                            macros={{ calories: 450, protein: 35, carbs: 40, fibre: 8, fats: 15 }}
                            onAdd={() => alert('Add to lunch')}
                            addButtonSize="large"
                        >
                            <DishCard
                                variant="meal-plan"
                                name="Grilled Chicken Salad"
                                imageUrl="https://placehold.co/100"
                                macros={{ protein: 35, carbs: 10, fibre: 5, fats: 12 }}
                                onRemove={() => { }}
                            />
                        </MealSection>
                    </div>
                    <div className="border p-4 bg-white max-w-md mt-4">
                        <MealSection
                            title="Dinner"
                            macros={{ calories: 0, protein: 0, carbs: 0, fibre: 0, fats: 0 }}
                            onAdd={() => alert('Add to dinner')}
                            addButtonSize="small"
                        >
                            <EmptyState variant="dinner" />
                        </MealSection>
                    </div>
                </div>

                {/* 22. FormFooter */}
                <div className="space-y-4 border p-4 rounded-md">
                    <h3 className="font-semibold text-lg">FormFooter (Preview)</h3>
                    <div className="relative h-24 bg-gray-100 overflow-hidden border">
                        <FormFooter onCancel={() => { }} onSave={() => { }} className="absolute bottom-0 w-full" />
                    </div>
                </div>

                {/* 23. DetailHeader */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">DetailHeader</h3>
                    <div className="border p-4 bg-white">
                        <DetailHeader title="Detail Page" onBack={() => alert('Back')} />
                    </div>
                </div>

                {/* 24. BottomActionBar */}
                <div className="space-y-4 border p-4 rounded-md">
                    <h3 className="font-semibold text-lg">BottomActionBar (Preview)</h3>
                    <div className="relative h-24 bg-gray-100 overflow-hidden border">
                        <BottomActionBar onDelete={() => { }} onEdit={() => { }} className="absolute bottom-0 w-full" />
                    </div>
                </div>
            </section>
        </div>
    )
}
