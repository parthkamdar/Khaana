'use client'

import type { ReactNode } from 'react'
import type { Editor } from '@tiptap/react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import {
    Bold,
    Heading1,
    Heading2,
    Italic,
    List,
    ListOrdered,
    Strikethrough,
    Underline as UnderlineIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface RichTextEditorProps {
    content: string
    onChange: (html: string) => void
    placeholder?: string
}

interface ToolbarButtonProps {
    onClick: () => void
    isActive: boolean
    children: ReactNode
}

interface ToolbarItem {
    icon: ReactNode
    action: (editor: Editor) => void
    isActive: (editor: Editor) => boolean
}

const ICON_CLASS = 'w-4 h-4'

const headingItems: ToolbarItem[] = [
    {
        icon: <Heading1 className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        isActive: (editor) => editor.isActive('heading', { level: 1 }),
    },
    {
        icon: <Heading2 className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        isActive: (editor) => editor.isActive('heading', { level: 2 }),
    },
]

const formattingItems: ToolbarItem[] = [
    {
        icon: <Bold className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleBold().run(),
        isActive: (editor) => editor.isActive('bold'),
    },
    {
        icon: <Italic className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleItalic().run(),
        isActive: (editor) => editor.isActive('italic'),
    },
    {
        icon: <UnderlineIcon className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleUnderline().run(),
        isActive: (editor) => editor.isActive('underline'),
    },
    {
        icon: <Strikethrough className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleStrike().run(),
        isActive: (editor) => editor.isActive('strike'),
    },
]

const listItems: ToolbarItem[] = [
    {
        icon: <List className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleBulletList().run(),
        isActive: (editor) => editor.isActive('bulletList'),
    },
    {
        icon: <ListOrdered className={ICON_CLASS} />,
        action: (editor) => editor.chain().focus().toggleOrderedList().run(),
        isActive: (editor) => editor.isActive('orderedList'),
    },
]

const toolbarGroups = [headingItems, formattingItems, listItems]

export function RichTextEditor({ content, onChange, placeholder }: RichTextEditorProps): ReactNode {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3],
                },
            }),
            Underline,
        ],
        content,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML())
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm max-w-none focus:outline-none min-h-[200px] p-4',
            },
        },
    })

    if (!editor) return null

    return (
        <div className="border border-zinc-200 rounded-lg overflow-hidden">
            <div className="flex flex-wrap gap-1 p-2 border-b border-zinc-200 bg-zinc-50">
                {toolbarGroups.map((group, groupIndex) => (
                    <div key={groupIndex} className="contents">
                        {groupIndex > 0 && <div className="w-px h-6 bg-zinc-200 mx-1" />}
                        {group.map((item, itemIndex) => (
                            <ToolbarButton
                                key={itemIndex}
                                onClick={() => item.action(editor)}
                                isActive={item.isActive(editor)}
                            >
                                {item.icon}
                            </ToolbarButton>
                        ))}
                    </div>
                ))}
            </div>

            <EditorContent editor={editor} />
        </div>
    )
}

function ToolbarButton({ onClick, isActive, children }: ToolbarButtonProps): ReactNode {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                'p-2 rounded hover:bg-zinc-200 transition-colors',
                isActive && 'bg-zinc-200 text-zinc-900'
            )}
        >
            {children}
        </button>
    )
}
