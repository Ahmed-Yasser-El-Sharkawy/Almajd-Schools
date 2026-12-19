// The installed app's service worker. scripts/build-sw.mjs copies this file
// to dist/sw.js after the build and fills in the two placeholders below; it is
// never served from here.
//
// What it does:
//   - keeps the app shell (both pages' HTML, the JS/CSS bundles, the logos and
//     icons) on the device, so the app opens instantly and works offline;
//   - always asks the network first for a page, so a student online sees new
//     exams the moment they are published, and falls back to the copy on the
//     device after a few seconds or when there is no connection;
//   - keeps the Google Fonts it has used, so the offline app is not drawn in a
//     fallback face.
// The exams themselves are Google Forms and still need a connection.

const VERSION = "9d460d1f5b50"
const PRECACHE_URLS = [
  "assets/almajd-center-logo-hd-BWnRXVEo.webp",
  "assets/almajd-schools-logo-hd-BP6v6Ef4.webp",
  "assets/index-Dpp7ysNw.css",
  "assets/index-jQnzZwEc.js",
  "assets/main-CYwG6uYN.js",
  "assets/secondary-D4dvlmc8.js",
  "favicon.png",
  "icons/icon-192.png",
  "index.html",
  "manifest.webmanifest",
  "secondary/index.html"
] // relative to the scope

const SCOPE = self.registration.scope // https://<host>/Almajd-Schools/
const PRECACHE = `almajd-precache-${VERSION}`
// Saved pages name the bundles of their own build, so they are dropped
// together with that build's precache when a new version takes over.
const PAGES = `almajd-pages-${VERSION}`
const FONTS = "almajd-fonts-v1"
const KEEP = new Set([PRECACHE, PAGES, FONTS])
const NETWORK_TIMEOUT_MS = 4000

const abs = (path) => new URL(path, SCOPE).href
// Servers may answer with `Vary: Origin`, and the browser fetches module
// scripts with an Origin header that the precache's own requests lack: a
// plain match would then miss every bundle offline. What is cached here is
// the same file whoever asked for it, so lookups ignore Vary.
const MATCH = { ignoreVary: true }
// Vite names everything under assets/ by its content hash: a name never
// changes meaning, so these can come from the HTTP cache and live forever.
const isHashed = (path) => path.startsWith("assets/")

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE)
      await cache.addAll(
        PRECACHE_URLS.map((path) => new Request(abs(path), { cache: isHashed(path) ? "default" : "reload" })),
      )
      // Taking over at once is safe: an open page has already loaded every
      // bundle it uses (the build has no lazy chunks), and the next page it
      // opens comes from the network first anyway.
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("almajd-") && !KEEP.has(key)) await caches.delete(key)
      }
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable()
      await self.clients.claim()
    })(),
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)

  if (request.mode === "navigate") {
    if (url.href.startsWith(SCOPE)) event.respondWith(page(event, url))
    return
  }
  if (url.href.startsWith(SCOPE)) {
    event.respondWith(asset(request, url))
    return
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(event, FONTS))
  }
})

/** One cache entry per page, whatever its search and filter query string. */
function pageKey(url) {
  return url.origin + url.pathname.replace(/index\.html$/, "")
}

/** The page every in-app path can boot from: the app reads its tab from the path. */
function shellFor(url) {
  return url.pathname.startsWith(new URL("secondary/", SCOPE).pathname) ? "secondary/index.html" : "index.html"
}

async function page(event, url) {
  const cache = await caches.open(PAGES)
  const network = (async () => {
    const response = (await event.preloadResponse) || (await fetch(event.request))
    if (response.ok && response.type === "basic") event.waitUntil(cache.put(pageKey(url), response.clone()))
    return response
  })()
  // Let a slow response finish and refresh the saved copy after the
  // saved copy has already been shown.
  event.waitUntil(network.catch(() => {}))

  try {
    return await withTimeout(network, NETWORK_TIMEOUT_MS)
  } catch {
    const saved =
      (await cache.match(pageKey(url), MATCH)) || (await caches.match(abs(shellFor(url)), { ...MATCH, cacheName: PRECACHE }))
    return saved || network
  }
}

async function asset(request, url) {
  const cached = await caches.match(request, { ...MATCH, cacheName: PRECACHE })
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok && isHashed(url.href.slice(SCOPE.length))) {
    const cache = await caches.open(PRECACHE)
    await cache.put(request, response.clone())
  }
  return response
}

async function staleWhileRevalidate(event, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(event.request)
  const network = fetch(event.request).then(async (response) => {
    if (response.ok || response.type === "opaque") await cache.put(event.request, response.clone())
    return response
  })
  if (cached) {
    event.waitUntil(network.catch(() => {}))
    return cached
  }
  return network
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}
