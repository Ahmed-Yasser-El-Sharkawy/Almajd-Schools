#!/usr/bin/env node
// Runs last in `npm run build`, after prerender. Writes dist/sw.js, the
// installed app's service worker, from scripts/sw.template.js:
//
//   __PRECACHE_URLS__  the files the app needs to open offline (both pages'
//                      HTML, every bundle and image under assets/, the
//                      manifest and its icons), relative to the site root;
//   __VERSION__        a hash of those files' contents.
//
// Any change to the site changes the hash, so sw.js changes, and the browser
// installs the new worker and drops the old caches on its next visit.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

const SHELL = ['index.html', 'secondary/index.html', 'manifest.webmanifest', 'favicon.png']
const DIRS = ['assets', 'icons']

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  )

const files = [
  ...SHELL.map((f) => resolve(dist, f)),
  ...DIRS.flatMap((d) => (existsSync(resolve(dist, d)) ? walk(resolve(dist, d)) : [])),
]
const missing = files.filter((f) => !existsSync(f))
if (missing.length) throw new Error(`build-sw: missing from dist/: ${missing.map((f) => relative(dist, f)).join(', ')}`)

const urls = files.map((f) => relative(dist, f).split(sep).join('/')).sort()
const hash = createHash('sha256')
for (const url of urls) hash.update(url).update('\0').update(readFileSync(resolve(dist, url)))
const version = hash.digest('hex').slice(0, 12)

const template = readFileSync(resolve(root, 'scripts/sw.template.js'), 'utf8')
if (!template.includes('"__VERSION__"') || !template.includes('__PRECACHE_URLS__')) {
  throw new Error('build-sw: scripts/sw.template.js is missing its placeholders')
}
const sw = template
  .replace('"__VERSION__"', () => JSON.stringify(version))
  .replace('__PRECACHE_URLS__', () => JSON.stringify(urls, null, 2))

writeFileSync(resolve(dist, 'sw.js'), sw)
const kb = Math.round(urls.reduce((n, u) => n + readFileSync(resolve(dist, u)).length, 0) / 1024)
console.log(`build-sw: sw.js version ${version}, ${urls.length} files precached (${kb} KB)`)
