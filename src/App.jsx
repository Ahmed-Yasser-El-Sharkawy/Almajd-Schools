import { useCallback, useEffect, useMemo, useState } from "react"
import Header from "./components/Header.jsx"
import Hero from "./components/Hero.jsx"
import CollectionTabs from "./components/CollectionTabs.jsx"
import Filters from "./components/Filters.jsx"
import ExamCard from "./components/ExamCard.jsx"
import EmptyState from "./components/EmptyState.jsx"
import RecentStrip from "./components/RecentStrip.jsx"
import AccessNotice from "./components/AccessNotice.jsx"
import PriorityToggle from "./components/PriorityToggle.jsx"
import BatchToggle from "./components/BatchToggle.jsx"
import BatchNotice from "./components/BatchNotice.jsx"
import ShareButton from "./components/ShareButton.jsx"
import Faq from "./components/Faq.jsx"
import Footer from "./components/Footer.jsx"
import { InstallGuide, InstallToast } from "./components/Install.jsx"
import { Diamond, SectionHeading } from "./components/Ornaments.jsx"
import { Rosette } from "./components/HeroArt.jsx"
import { ALL_EXAMS, COLLECTIONS, buildRanges, countByCollection, getCollection, isShown, isUsable, selectExams } from "./lib/exams.js"
import { countNoun, EXAMS, tokenize } from "./lib/arabic.js"
import { loadFavorites, saveFavorites, loadOpened, pushOpened, clearOpened } from "./lib/storage.js"
import { readState, writeState, isHome, DEFAULT_STATE } from "./lib/urlState.js"
import { pageMeta } from "./lib/seo.js"

const PAGE_SIZE = 48

// Records that fail validation are dropped from the UI rather than rendered
// as a broken link; the count is surfaced below the results so nothing is
// silently swallowed.
const USABLE = ALL_EXAMS.filter(isUsable)
const UNUSABLE_COUNT = ALL_EXAMS.length - USABLE.length
// New batches are not in USABLE (their numbers are their own), but a form
// opened from one still belongs in «فتحتها مؤخرًا».
const BATCH_ITEMS = COLLECTIONS.flatMap((c) => (c.batches ?? []).flatMap((b) => b.items))
const BY_ID = new Map([...USABLE, ...BATCH_ITEMS.filter(isUsable)].map((x) => [x.id, x]))
const COUNTS = countByCollection(USABLE)

export default function App() {
  const [state, setState] = useState(readState)
  const [favorites, setFavorites] = useState(loadFavorites)
  const [opened, setOpened] = useState(loadOpened)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [visible, setVisible] = useState(PAGE_SIZE)

  const patch = useCallback((changes) => setState((s) => ({ ...s, ...changes })), [])

  useEffect(() => { writeState(state) }, [state])

  // Each collection page is prerendered with its own title and canonical URL.
  // Switching collection in place has to carry both along, or a bookmark or a
  // shared link made afterwards would be named after the page left behind.
  useEffect(() => {
    const meta = pageMeta(isHome(state.tab) ? null : state.tab)
    document.title = meta.title
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", meta.url)
  }, [state.tab])
  useEffect(() => { setVisible(PAGE_SIZE) }, [state.tab, state.q, state.range, state.fav, state.priority, state.batch, state.status, state.sort])

  const collection = getCollection(state.tab)
  const openedSet = useMemo(() => new Set(opened), [opened])
  const tokens = useMemo(() => tokenize(state.q), [state.q])

  const listPool = useMemo(
    () => USABLE.filter((x) => x.collection === collection.key),
    [collection.key],
  )

  // A new batch on its switch replaces the list: its own cards, its own
  // numbering, and no number ranges (they belong to the list).
  const batch = (collection.batches ?? []).find((b) => b.id === state.batch) ?? null
  const pool = useMemo(() => (batch ? batch.items.filter(isShown) : listPool), [batch, listPool])
  const ranges = useMemo(() => (batch ? [] : buildRanges(listPool)), [batch, listPool])

  // The shortlist switch quotes the sections a student can actually open, so
  // it is counted from the same pool the grid renders. A collection without a
  // shortlist never shows the switch and never applies the filter.
  const priorityCount = useMemo(() => listPool.filter((x) => x.priority).length, [listPool])
  const priorityOn = !batch && state.priority && priorityCount > 0

  const results = useMemo(
    () => selectExams(pool, { ...state, range: batch ? "" : state.range, priority: priorityOn, tokens, favorites, opened: openedSet }),
    [pool, batch, state, priorityOn, tokens, favorites, openedSet],
  )

  const recent = useMemo(
    () => opened.map((id) => BY_ID.get(id)).filter(Boolean).slice(0, 10),
    [opened],
  )

  const activeFilterCount =
    (state.range && !batch ? 1 : 0) + (state.fav ? 1 : 0) + (state.status !== "all" ? 1 : 0) + (state.sort !== DEFAULT_STATE.sort ? 1 : 0)
  const hasAnyFilter = activeFilterCount > 0 || priorityOn || Boolean(batch) || Boolean(state.q.trim())

  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      saveFavorites(next)
      return next
    })
  }, [])

  const markOpened = useCallback((id) => setOpened((prev) => pushOpened(prev, id)), [])

  const resetAll = useCallback(() => {
    setState((s) => ({ ...DEFAULT_STATE, tab: s.tab }))
    setSheetOpen(false)
  }, [])

  // Switching collection always drops the number range: it belongs to the
  // collection it was chosen in, and a 251-300 range would silently empty a
  // 20-item collection whose range filter is hidden. The shortlist switch
  // goes with it for the same reason.
  const switchCollection = useCallback((tab) => patch({ tab, range: "", priority: false, batch: "" }), [patch])
  const pickCollection = useCallback((tab) => {
    switchCollection(tab)
    document.getElementById("exams")?.scrollIntoView({ block: "start" })
  }, [switchCollection])

  return (
    <div className="min-h-screen bg-majd-canvas">
      <a href="#exams" className="sr-only focus:not-sr-only focus:absolute focus:end-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-majd-ink focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white">
        تخطَّ إلى قائمة الاختبارات
      </a>

      <Header install />
      <InstallGuide />
      <InstallToast />
      <Hero
        query={state.q}
        onQueryChange={(q) => patch({ q })}
        counts={COUNTS}
        active={state.tab}
        onPickCollection={pickCollection}
        resultCount={results.length}
      />

      {/* overflow-x-clip, not hidden: it trims the margin rosettes without
          turning this wrapper into a scroll container. */}
      <div className="relative overflow-x-clip">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden xl:block">
          <Rosette className="absolute -left-28 top-16 w-72 text-majd-gold/15" />
          <Rosette className="absolute -right-32 top-[45%] w-80 text-majd-gold/15" />
          <div className="majd-dots absolute left-10 top-[30%] h-24 w-28 text-majd-gold/25" />
          <div className="majd-dots absolute bottom-40 right-10 h-24 w-28 text-majd-gold/25" />
        </div>

        <main id="exams" className="relative mx-auto max-w-6xl px-4 py-8 sm:py-10">
          <SectionHeading className="mb-6 sm:mb-8">تصفّح الاختبارات</SectionHeading>

          <RecentStrip
            exams={recent}
            onOpen={markOpened}
            onClear={() => setOpened(clearOpened())}
          />

          <CollectionTabs active={state.tab} onChange={switchCollection} />
          <p className="mt-3 text-sm leading-relaxed text-navy-600">{collection.description}</p>

          {(priorityCount > 0 || collection.batches?.length > 0) && (
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {priorityCount > 0 && (
                <PriorityToggle
                  shortlist={collection.priority}
                  count={priorityCount}
                  checked={priorityOn}
                  onChange={(priority) => patch({ priority, batch: "" })}
                />
              )}
              {/* Beside the shortlist's switch and styled like it; the two
                  exclude each other. */}
              {collection.batches?.map((b) => (
                <BatchToggle
                  key={b.id}
                  batch={b}
                  count={b.items.filter(isUsable).length}
                  checked={batch?.id === b.id}
                  onChange={(on) => patch({ batch: on ? b.id : "", priority: false })}
                />
              ))}
            </div>
          )}

          {batch && <BatchNotice batch={batch} />}

          {collection.requiresPassword && <AccessNotice />}

          <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
            <Filters
              ranges={ranges}
              state={state}
              onChange={patch}
              activeCount={activeFilterCount}
              onReset={resetAll}
              sheetOpen={sheetOpen}
              onSheetToggle={setSheetOpen}
            />

            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 aria-live="polite" className="flex items-center gap-2 font-display text-xl font-extrabold text-majd-ink">
                  <Diamond className="size-2" />
                  {results.length === 0
                    ? "لا توجد نتائج"
                    : `${results.length} من ${countNoun(pool.length, EXAMS)}`}
                </h2>
                <ShareButton disabled={!hasAnyFilter} />
              </div>

              <div
                id="exam-results"
                role="tabpanel"
                aria-labelledby={`tab-${collection.key}`}
                tabIndex={-1}
                className="outline-none"
              >
                {results.length === 0 ? (
                  <EmptyState hasFilters={hasAnyFilter} onReset={resetAll} />
                ) : (
                  <>
                    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {results.slice(0, visible).map((exam) => (
                        <li key={exam.id} className="h-full animate-fade-up motion-reduce:animate-none">
                          <ExamCard
                            exam={exam}
                            badge={batch ? batch.short : collection.short}
                            priorityLabel={collection.priority?.label}
                            locked={collection.requiresPassword}
                            isFavorite={favorites.has(exam.id)}
                            isOpened={openedSet.has(exam.id)}
                            onToggleFavorite={toggleFavorite}
                            onOpen={markOpened}
                          />
                        </li>
                      ))}
                    </ul>

                    {visible < results.length && (
                      <div className="mt-8 flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setVisible((v) => v + PAGE_SIZE)}
                          className="rounded-full border border-majd-gold/60 bg-white px-8 py-3 font-display text-base font-bold text-majd-ink shadow-[0_8px_20px_-14px_rgb(10_35_82/0.45)] transition-colors hover:border-majd-gold hover:bg-majd-cream/50 focus-ring"
                        >
                          عرض المزيد
                        </button>
                        <p className="text-xs text-navy-600">
                          يُعرض {visible} من {results.length}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {UNUSABLE_COUNT > 0 && (
                <p role="status" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  {UNUSABLE_COUNT} سجلًا يحتوي على رابط غير صالح ولم يُعرض. يُرجى مراجعة ملف البيانات.
                </p>
              )}
            </div>
          </div>
        </main>

        <Faq />
      </div>

      <Footer />
    </div>
  )
}
