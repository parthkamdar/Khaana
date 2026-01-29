'use client'

import type { ReactNode } from 'react'
import { useEffect } from 'react'

interface PWAProviderProps {
    children: ReactNode
}

export function PWAProvider({ children }: PWAProviderProps): ReactNode {
    useEffect(() => {
        if ('serviceWorker' in navigator) {
            void navigator.serviceWorker.register('/sw.js')
        }
    }, [])

    return <>{children}</>
}
