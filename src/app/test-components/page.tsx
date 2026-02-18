'use client'

import React, { useState } from 'react'
import {
    Chip,
    IconButton,
    Button,
    Checkbox,
    SearchInput,
    TextInput,
    Dropdown,
    type DropdownOption,
} from '@/components/ui1'
import {
    IconSearch,
    IconFavorite,
    IconFavoriteFilled,
    IconSort,
    IconAdd,
    IconDelete,
    IconCheck,
} from '@/components/ui1/icons'

export default function TestComponentsPage() {
    const [activeChip, setActiveChip] = useState(false)
    const [checked, setChecked] = useState(false)
    const [searchValue, setSearchValue] = useState('')
    const [textValue, setTextValue] = useState('')
    const [dropdownValue, setDropdownValue] = useState<string | null>(null)

    const dropdownOptions: DropdownOption[] = [
        { label: 'Option 1', value: 'option1' },
        { label: 'Option 2', value: 'option2' },
        { label: 'Option 3', value: 'option3' },
    ]

    return (
        <div className="min-h-screen bg-layer-1 p-8 space-y-8 pb-20">
            <h1 className="text-heading-1 mb-8">Component Test Page</h1>

            {/* Chips */}
            <section className="space-y-4">
                <h2 className="text-heading-3">1. Chips</h2>
                <div className="flex gap-4 items-center">
                    <Chip label="Inactive" />
                    <Chip label="Inactive Dot" hasDot />
                    <Chip label="Active" active />
                    <Chip
                        label="Clickable"
                        active={activeChip}
                        onClick={() => setActiveChip(!activeChip)}
                        hasDot
                    />
                </div>
            </section>

            {/* Icon Buttons */}
            <section className="space-y-4">
                <h2 className="text-heading-3">2. Icon Buttons</h2>
                <div className="flex gap-4 items-center">
                    <IconButton
                        ariaLabel="Default"
                        icon={<IconFavorite className="w-5 h-5 text-dark" />}
                    />
                    <IconButton
                        ariaLabel="Pressed"
                        variant="pressed"
                        icon={<IconFavoriteFilled className="w-5 h-5 text-favourite" />}
                    />
                    <IconButton
                        ariaLabel="Disabled"
                        variant="disabled"
                        icon={<IconSort className="w-5 h-5 text-dark" />}
                    />
                </div>
            </section>

            {/* Buttons */}
            <section className="space-y-4">
                <h2 className="text-heading-3">3. Buttons</h2>
                <div className="flex flex-wrap gap-4 items-center">
                    <Button label="Primary Large" />
                    <Button label="Primary Small" size="small" />
                    <Button label="Outline" variant="outline" />
                    <Button label="Danger" variant="danger" />
                    <Button label="Disabled" variant="disabled" />
                    <Button label="With Icon" icon={<IconAdd className="w-6 h-6" />} />
                    <div className="border border-dashed border-border p-2">
                        <p className="text-label mb-2">Fixed Width (120px)</p>
                        <Button label="Add" fixedWidth />
                    </div>
                </div>
                <div className="w-full max-w-md border border-dashed border-border p-2">
                    <p className="text-label mb-2">Full Width</p>
                    <Button label="Full Width Button" fullWidth />
                </div>
            </section>

            {/* Checkbox */}
            <section className="space-y-4">
                <h2 className="text-heading-3">4. Checkbox</h2>
                <div className="flex gap-4 items-center">
                    <Checkbox checked={false} onChange={() => { }} />
                    <Checkbox checked={true} onChange={() => { }} />
                    <Checkbox checked={checked} onChange={setChecked} />
                    <span className="text-body">Interactive state: {checked ? 'Checked' : 'Unchecked'}</span>
                </div>
            </section>

            {/* Search Input */}
            <section className="space-y-4">
                <h2 className="text-heading-3">5. Search Input</h2>
                <div className="max-w-md">
                    <SearchInput
                        value={searchValue}
                        onChange={setSearchValue}
                        placeholder="Search recipes..."
                    />
                </div>
            </section>

            {/* Text Input */}
            <section className="space-y-4">
                <h2 className="text-heading-3">6. Text Input</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                    <TextInput
                        label="Empty"
                        value=""
                        onChange={() => { }}
                    />
                    <TextInput
                        label="Filled"
                        value="Some value"
                        onChange={() => { }}
                    />
                    <TextInput
                        label="Interactive"
                        value={textValue}
                        onChange={setTextValue}
                    />
                    <TextInput
                        label="Error State"
                        value="Invalid input"
                        onChange={() => { }}
                        error="This field has an error"
                    />
                </div>
            </section>

            {/* Dropdown */}
            <section className="space-y-4">
                <h2 className="text-heading-3">7. Dropdown</h2>
                <div className="max-w-md">
                    <Dropdown
                        label="Select Option"
                        options={dropdownOptions}
                        value={dropdownValue}
                        onChange={setDropdownValue}
                    />
                </div>
                <div className="max-w-md">
                    <Dropdown
                        label="With Error"
                        options={dropdownOptions}
                        value={null}
                        onChange={() => { }}
                        error="Please select an option"
                    />
                </div>
            </section>
        </div>
    )
}
