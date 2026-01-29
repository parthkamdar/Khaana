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

const ONE_HOUR = 60 * 60
const ONE_DAY = ONE_HOUR * 24

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: /^https:\/\/.*\.supabase\.co\/rest\/v1\/.*/i,
      handler: new NetworkFirst({
        cacheName: 'supabase-api-cache',
        plugins: [
          new ExpirationPlugin({
            maxEntries: 100,
            maxAgeSeconds: ONE_DAY,
          }),
        ],
        networkTimeoutSeconds: 10,
      }),
    },
    {
      matcher: /\.(?:png|jpg|jpeg|svg|gif|webp)$/i,
      handler: new CacheFirst({
        cacheName: 'image-cache',
        plugins: [
          new ExpirationPlugin({
            maxEntries: 50,
            maxAgeSeconds: ONE_DAY * 30,
          }),
        ],
      }),
    },
    {
      matcher: /\.(?:woff|woff2|ttf|otf)$/i,
      handler: new CacheFirst({
        cacheName: 'font-cache',
        plugins: [
          new ExpirationPlugin({
            maxEntries: 10,
            maxAgeSeconds: ONE_DAY * 365,
          }),
        ],
      }),
    },
    ...defaultCache,
  ],
})

serwist.addEventListeners()
