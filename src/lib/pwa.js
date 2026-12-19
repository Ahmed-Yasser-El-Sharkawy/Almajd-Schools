// Installing the site as an app (PWA), shared by the install buttons and the
// how-to dialog. Imported by both entry points before React renders, so the
// browser's one-off `beforeinstallprompt` event is caught however early it
// fires. In production it also registers the service worker (dist/sw.js,
// built by scripts/build-sw.mjs); the dev server runs without one.
import { useSyncExternalStore } from "react"

const BASE = import.meta.env.BASE_URL

/**
 * Where install instructions differ. Chromium browsers that fire
 * `beforeinstallprompt` get the browser's own dialog; every value here is
 * also what the how-to dialog shows when that event never came.
 */
function detectPlatform() {
  if (typeof navigator === "undefined") return "desktop"
  const ua = navigator.userAgent
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  // Facebook, Instagram, Snapchat, TikTok... open links in their own
  // browser, which cannot install anything. "; wv)" is any Android WebView.
  if (/FBAN|FBAV|FB_IAB|Instagram|Snapchat|TikTok|musical_ly|BytedanceWebview|Line\/|LinkedInApp|; wv\)/i.test(ua)) return "in-app"
  if (iOS) return "ios"
  if (/Android/i.test(ua)) {
    if (/SamsungBrowser/i.test(ua)) return "samsung"
    if (/Firefox/i.test(ua)) return "android-firefox"
    return "android"
  }
  if (/Firefox\//i.test(ua)) return "firefox"
  if (/Edg\//.test(ua)) return "edge"
  if (/Safari\//.test(ua) && !/Chrome|Chromium|OPR\//.test(ua)) return "mac-safari"
  return "desktop"
}

function detectStandalone() {
  if (typeof window === "undefined") return false
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.matchMedia?.("(display-mode: minimal-ui)").matches ||
    window.navigator.standalone === true || // iOS home-screen app
    document.referrer.startsWith("android-app://")
  )
}

let deferredPrompt = null
let state = {
  platform: detectPlatform(),
  standalone: detectStandalone(), // running as the installed app right now
  canPrompt: false, // the browser handed us its install dialog
  installedEarlier: false, // the browser says this device already has the app
  justInstalled: false, // installed from this page, a moment ago
  guideOpen: false,
  ctaInView: true, // the banner's install button is on screen
}
const listeners = new Set()
function set(patch) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}
const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const getState = () => state

/** The install state, re-rendering on every change. */
export function useInstall() {
  return useSyncExternalStore(subscribe, getState, getState)
}

/** The buttons show unless the app is open as an app, or already on this device. */
export const canOfferInstall = (s) => !s.standalone && !s.installedEarlier

/**
 * The install button's action: the browser's own dialog where there is one,
 * otherwise step-by-step instructions for this browser.
 */
export async function install() {
  if (deferredPrompt) {
    const event = deferredPrompt
    // The event can be used once; the browser fires a fresh one later.
    deferredPrompt = null
    set({ canPrompt: false })
    try {
      await event.prompt()
      const { outcome } = await event.userChoice
      if (outcome === "accepted") set({ justInstalled: true })
      return
    } catch {
      // Fall through to the instructions.
    }
  }
  set({ guideOpen: true })
}

export const closeGuide = () => set({ guideOpen: false })
export const setCtaInView = (ctaInView) => state.ctaInView !== ctaInView && set({ ctaInView })

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Our button replaces the browser's mini-infobar; keep the event for it.
    event.preventDefault()
    deferredPrompt = event
    set({ canPrompt: true })
  })
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null
    set({ canPrompt: false, justInstalled: true, guideOpen: false })
  })
  window.matchMedia?.("(display-mode: standalone)").addEventListener?.("change", () => set({ standalone: detectStandalone() }))

  // Chromium can say whether this app is already installed (it is listed in
  // the manifest's related_applications). Elsewhere this stays false.
  navigator.getInstalledRelatedApps?.()
    .then((apps) => apps.length > 0 && set({ installedEarlier: true }))
    .catch(() => {})

  registerServiceWorker()
}

function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return
  const register = async () => {
    try {
      const reg = await navigator.serviceWorker.register(`${BASE}sw.js`, { scope: BASE, updateViaCache: "none" })
      // An installed app can stay open for days: look for a new version
      // whenever it comes back to the foreground.
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {})
      })
    } catch {
      // No service worker (private mode, blocked storage): the site still works online.
    }
  }
  if (document.readyState === "complete") register()
  else window.addEventListener("load", register, { once: true })
}
