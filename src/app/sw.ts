/// <reference lib="webworker" />
import { defaultCache } from '@serwist/next/worker'
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist'
import { Serwist, ExpirationPlugin, NetworkFirst, CacheFirst } from 'serwist'

declare global {
    interface WorkerGlobalScope extends SerwistGlobalConfig {
        __SW_MANIFEST: (PrecacheEntry | string)[] | undefined
    }
}

declare const self: ServiceWorkerGlobalScope

const serwist = new Serwist({
    precacheEntries: self.__SW_MANIFEST,
    skipWaiting: true,
    clientsClaim: true,
    navigationPreload: true,
    runtimeCaching: [
        // Cache API responses (Supabase)
        {
            matcher: /^https:\/\/.*\.supabase\.co\/rest\/v1\/.*/i,
            handler: new NetworkFirst({
                cacheName: 'supabase-api-cache',
                plugins: [
                    new ExpirationPlugin({
                        maxEntries: 100,
                        maxAgeSeconds: 60 * 60 * 24, // 24 hours
                    }),
                ],
                networkTimeoutSeconds: 10,
            }),
        },
        // Cache images
        {
            matcher: /\.(?:png|jpg|jpeg|svg|gif|webp)$/i,
            handler: new CacheFirst({
                cacheName: 'image-cache',
                plugins: [
                    new ExpirationPlugin({
                        maxEntries: 50,
                        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                    }),
                ],
            }),
        },
        // Cache fonts
        {
            matcher: /\.(?:woff|woff2|ttf|otf)$/i,
            handler: new CacheFirst({
                cacheName: 'font-cache',
                plugins: [
                    new ExpirationPlugin({
                        maxEntries: 10,
                        maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                    }),
                ],
            }),
        },
        // Default cache for everything else
        ...defaultCache,
    ],
})

serwist.addEventListeners()
