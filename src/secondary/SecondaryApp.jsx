import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Header from "../components/Header.jsx"
import Footer from "../components/Footer.jsx"
import ExamCard from "../components/ExamCard.jsx"
import { Diamond, SectionHeading, TitleRule } from "../components/Ornaments.jsx"
import { Rosette } from "../components/HeroArt.jsx"
import { SecondaryArt } from "../components/SubjectArt.jsx"
import { ArrowIcon, ClockIcon, ExamIcon, LockIcon, QuestionsIcon } from "../components/icons.jsx"
import { countNoun, EXAMS, QUESTIONS } from "../lib/arabic.js"
import { openJSON } from "../lib/secureData.js"
import sealed from "../data/secondary-exams.enc.json"

const HOME = import.meta.env.BASE_URL
const PASS_KEY = "almajd:secondary:pass"          // this tab only (sessionStorage)
const FAV_KEY = "almajd:secondary:favorites:v1"   // kept apart from the home page's lists
const OPENED_KEY = "almajd:secondary:opened:v1"

const LINKS = [
  { href: HOME, label: "الصفحة الرئيسية" },
  { href: "#exams", label: "اختبارات الثانوي" },
  { href: `${HOME}#faq`, label: "أسئلة شائعة" },
]

function readList(key) {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) || "[]")
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
function writeList(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list))
  } catch {
    /* private mode - the page still works, it just forgets */
  }
}
const session = {
  get: () => { try { return window.sessionStorage.getItem(PASS_KEY) } catch { return null } },
  set: (v) => { try { window.sessionStorage.setItem(PASS_KEY, v) } catch { /* ignore */ } },
  clear: () => { try { window.sessionStorage.removeItem(PASS_KEY) } catch { /* ignore */ } },
}

/** Each grade has two sets of exams: quantitative only and verbal only. */
const KINDS = [
  { key: "quant", label: "الكمي", adj: "كميًا", topic: "أسئلة كمية فقط" },
  { key: "verbal", label: "اللفظي", adj: "لفظيًا", topic: "أسئلة لفظية فقط" },
]
const kindOf = (key) => KINDS.find((k) => k.key === key) ?? KINDS[0]
const countKind = (grade, kind) => (grade?.exams ?? []).filter((e) => e.kind === kind).length

/** Grade + kind → the cards' records, numbered as the forms are. */
function toExams(grade, kind) {
  const k = kindOf(kind)
  return (grade.exams ?? []).filter((e) => e.kind === k.key).map((e) => ({
    id: `${grade.key}-${k.key}-${e.number}`,
    number: e.number,
    title: e.title,
    topic: k.topic,
    questions: e.questions,
    url: e.url,
    shortUrl: e.shortUrl || undefined,
    collection: "secondary",
  }))
}

export default function SecondaryApp() {
  const [data, setData] = useState(null)
  const [checking, setChecking] = useState(() => Boolean(session.get()))

  // A refresh in the same tab keeps the page open; closing the tab locks it.
  useEffect(() => {
    const saved = session.get()
    if (!saved) return
    openJSON(sealed, saved)
      .then((d) => (d ? setData(d) : session.clear()))
      .catch(() => session.clear())
      .finally(() => setChecking(false))
  }, [])

  const unlock = useCallback((d, password) => {
    session.set(password)
    setData(d)
    requestAnimationFrame(() => document.getElementById("exams")?.focus({ preventScroll: true }))
  }, [])

  const lock = useCallback(() => {
    session.clear()
    setData(null)
  }, [])

  return (
    <div className="min-h-screen bg-majd-canvas">
      <a href="#exams" className="sr-only focus:not-sr-only focus:absolute focus:end-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-majd-ink focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white">
        تخطَّ إلى الاختبارات
      </a>
      <Header links={LINKS} homeHref={HOME} />
      <PageHero />

      <div className="relative overflow-x-clip">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden xl:block">
          <Rosette className="absolute -left-28 top-16 w-72 text-majd-gold/15" />
          <Rosette className="absolute -right-32 top-[45%] w-80 text-majd-gold/15" />
        </div>
        <main id="exams" tabIndex={-1} className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-8 outline-none sm:py-10">
          {data ? (
            <Exams data={data} onLock={lock} />
          ) : checking ? (
            <p className="py-16 text-center font-display text-lg font-bold text-navy-600" role="status">جارٍ فتح الصفحة…</p>
          ) : (
            <Gate onUnlock={unlock} />
          )}
        </main>
      </div>

      <Footer linkBase={HOME} />
    </div>
  )
}

function PageHero() {
  return (
    <section aria-labelledby="secondary-title" className="relative isolate overflow-hidden bg-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_100%,#FDF2D3_0%,rgb(253_242_211/0.45)_45%,transparent_75%)]" />
      <div className="relative mx-auto max-w-4xl px-4 pb-10 pt-8 text-center sm:pb-12 sm:pt-10">
        <p className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-majd-gold-pale px-3 py-1 text-xs font-bold text-gold-900 ring-1 ring-inset ring-majd-gold/60 sm:text-sm">
          <LockIcon className="h-3.5 w-3.5" />
          صفحة خاصة بطلاب مدارس المجد الأهلية
        </p>
        <h1 id="secondary-title" className="majd-title mt-3 font-display text-[clamp(2.4rem,10vw,4.5rem)] font-black leading-[1.15]">
          اختبارات الثانوي
        </h1>
        <TitleRule />
        <p className="mx-auto mt-2 max-w-2xl text-balance font-display text-lg font-bold leading-relaxed text-majd-ink sm:text-xl">
          اختبارات أولى ثانوي وثانية ثانوي — اختبارات كمية واختبارات لفظية، كل اختبار في نموذج منفصل.
        </p>
      </div>
    </section>
  )
}

function Gate({ onUnlock }) {
  const [value, setValue] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const input = useRef(null)

  async function submit(e) {
    e.preventDefault()
    const password = value.trim()
    if (!password) {
      setError("اكتب كلمة المرور أولًا.")
      input.current?.focus()
      return
    }
    setBusy(true)
    setError("")
    try {
      const d = await openJSON(sealed, password)
      if (d) return onUnlock(d, password)
      setError("كلمة المرور غير صحيحة. تأكد منها واكتبها مرة أخرى.")
      setValue("")
      input.current?.focus()
    } catch {
      setError("المتصفح لا يدعم فتح هذه الصفحة. جرّب متصفحًا حديثًا مثل Chrome أو Safari.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-labelledby="gate-title" className="majd-card mx-auto max-w-lg rounded-[1.4rem] px-5 py-7 text-center sm:px-8 sm:py-9">
      <SecondaryArt className="mx-auto w-32 sm:w-36" />
      <h2 id="gate-title" className="mt-3 font-display text-2xl font-extrabold text-majd-ink sm:text-[1.7rem]">
        أدخل كلمة المرور
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-navy-600 sm:text-base">
        كلمة مرور الصفحة تُسلَّم من المدرسة. بعد الدخول تظهر اختبارات أولى وثانية ثانوي.
      </p>
      <form onSubmit={submit} className="mx-auto mt-5 flex max-w-sm flex-col gap-3" noValidate>
        <label htmlFor="secondary-pass" className="sr-only">كلمة المرور</label>
        <input
          ref={input}
          id="secondary-pass"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          onChange={(e) => { setValue(e.target.value); if (error) setError("") }}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? "secondary-pass-error" : undefined}
          placeholder="كلمة المرور"
          className="min-h-12 w-full rounded-xl border border-majd-gold/60 bg-white px-4 text-center font-display text-xl font-bold tracking-[0.3em] text-majd-ink placeholder:tracking-normal placeholder:text-navy-300 focus:border-majd-gold focus:outline-none focus:ring-4 focus:ring-majd-gold-light/60"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-majd-ink px-6 font-display text-lg font-bold text-white shadow-[inset_0_0_0_1px_rgb(235_203_126/0.55)] transition-colors hover:bg-majd-navy focus-ring disabled:opacity-70"
        >
          {busy ? "جارٍ التحقق…" : "دخول"}
          {!busy && <ArrowIcon className="h-5 w-5 text-majd-gold-light" />}
        </button>
        <p id="secondary-pass-error" role="alert" className="min-h-[1.5rem] text-sm font-bold text-red-700">{error}</p>
      </form>
    </section>
  )
}

function Exams({ data, onLock }) {
  const grades = data.grades ?? []
  const [tab, setTab] = useState(() => {
    const fromHash = window.location.hash.replace("#", "").split("-")[0]
    return grades.some((g) => g.key === fromHash) ? fromHash : (grades.find((g) => (g.exams ?? []).length) ?? grades[0])?.key
  })
  const [kind, setKind] = useState(() => kindOf(window.location.hash.replace("#", "").split("-")[1]).key)
  const [favorites, setFavorites] = useState(() => new Set(readList(FAV_KEY)))
  const [opened, setOpened] = useState(() => readList(OPENED_KEY))
  const openedSet = useMemo(() => new Set(opened), [opened])

  const grade = grades.find((g) => g.key === tab) ?? grades[0]
  const exams = useMemo(() => (grade ? toExams(grade, kind) : []), [grade, kind])

  const pick = (key) => {
    setTab(key)
    history.replaceState(null, "", `#${key}-${kind}`)
  }
  const pickKind = (key) => {
    setKind(key)
    history.replaceState(null, "", `#${grade?.key}-${key}`)
  }
  const toggleFavorite = (id) => setFavorites((prev) => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    writeList(FAV_KEY, [...next])
    return next
  })
  const markOpened = (id) => setOpened((prev) => {
    const next = [id, ...prev.filter((x) => x !== id)].slice(0, 120)
    writeList(OPENED_KEY, next)
    return next
  })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionHeading className="!mb-0">اختر صفّك</SectionHeading>
        <button
          type="button"
          onClick={onLock}
          className="inline-flex items-center gap-1.5 rounded-xl border border-majd-gold/50 bg-white px-3 py-2 text-sm font-bold text-majd-ink transition-colors hover:border-majd-gold hover:bg-majd-cream/50 focus-ring"
        >
          <LockIcon className="h-4 w-4 text-majd-gold-dark" />
          قفل الصفحة
        </button>
      </div>

      <div role="tablist" aria-label="الصفوف" className="mt-5 grid gap-3 sm:grid-cols-2">
        {grades.map((g) => {
          const n = (g.exams ?? []).length
          const q = countKind(g, "quant"), v = countKind(g, "verbal")
          const selected = g.key === grade?.key
          return (
            <button
              key={g.key}
              id={`tab-${g.key}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls="grade-panel"
              onClick={() => pick(g.key)}
              className={`flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl border px-5 py-3 text-start transition-colors focus-ring ${
                selected
                  ? "border-majd-ink bg-majd-ink text-white shadow-[inset_0_0_0_1px_rgb(235_203_126/0.55)]"
                  : "border-majd-gold/60 bg-white text-majd-ink hover:border-majd-gold hover:bg-majd-cream/40"
              }`}
            >
              <span className="flex min-w-[11rem] flex-1 items-center gap-2.5">
                <ExamIcon className={`h-6 w-6 shrink-0 ${selected ? "text-majd-gold-light" : "text-majd-gold-dark"}`} />
                <span className="font-display text-lg font-extrabold leading-snug sm:text-xl">{g.label}</span>
              </span>
              <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-sm font-bold tabular-nums ${selected ? "bg-white/15 text-majd-gold-light" : "bg-majd-ink/[0.07] text-majd-ink"}`}>
                {n ? `${q} كمي · ${v} لفظي` : "قريبًا"}
              </span>
            </button>
          )
        })}
      </div>

      <div role="tablist" aria-label="نوع الاختبار" className="mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-majd-gold/60 bg-white p-1 sm:inline-grid sm:min-w-[22rem]">
        {KINDS.map((k) => {
          const selected = k.key === kind
          return (
            <button
              key={k.key}
              id={`kind-${k.key}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls="grade-panel"
              onClick={() => pickKind(k.key)}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 font-display text-lg font-extrabold transition-colors focus-ring ${
                selected ? "bg-majd-ink text-white shadow-[inset_0_0_0_1px_rgb(235_203_126/0.55)]" : "text-majd-ink hover:bg-majd-cream/60"
              }`}
            >
              {k.label}
              <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums ${selected ? "bg-white/15 text-majd-gold-light" : "bg-majd-ink/[0.07] text-majd-ink"}`}>
                {countKind(grade, k.key)}
              </span>
            </button>
          )
        })}
      </div>

      <section id="grade-panel" role="tabpanel" aria-labelledby={`kind-${kind}`} className="mt-6">
        <Notice grade={grade} kind={kind} />
        {exams.length ? (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {exams.map((exam) => (
              <li key={exam.id}>
                <ExamCard
                  exam={exam}
                  badge={grade.short}
                  locked
                  isFavorite={favorites.has(exam.id)}
                  isOpened={openedSet.has(exam.id)}
                  onToggleFavorite={toggleFavorite}
                  onOpen={markOpened}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="majd-tile mt-6 flex flex-col items-center gap-2 px-4 py-10 text-center">
            <ClockIcon className="h-8 w-8 text-majd-gold-dark" />
            <p className="font-display text-xl font-extrabold text-majd-ink">{grade?.pendingTitle ?? "جارٍ تجهيز الاختبارات"}</p>
            <p className="max-w-md text-sm leading-relaxed text-navy-600">{grade?.pendingNote ?? "ستظهر الاختبارات هنا فور اكتمالها."}</p>
          </div>
        )}
      </section>
    </>
  )
}

function Notice({ grade, kind }) {
  if (!grade) return null
  const k = kindOf(kind)
  const n = countKind(grade, k.key)
  return (
    <div className="majd-tile flex items-start gap-3 bg-gradient-to-l from-majd-cream/70 via-white to-white p-4 sm:items-center sm:p-5">
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-majd-ink text-majd-gold-light shadow-[inset_0_0_0_1px_rgb(235_203_126/0.45)] sm:mt-0">
        <QuestionsIcon className="h-5 w-5" />
      </span>
      <div>
        <h2 className="font-display text-lg font-extrabold text-majd-ink">
          {grade.label} — {k.label}{n ? `: ${countNoun(n, EXAMS)}` : ""}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-navy-600 sm:text-sm">
          {grade.description} كل اختبار {countNoun(30, QUESTIONS)} {k.adj}، ولكل سؤال درجة واحدة.
          {" "}النموذج يطلب في أوله كلمة مرور مع الاسم والفصل والمجمع؛ كلمة المرور تُسلَّم من المعلّم داخل الفصل.
        </p>
      </div>
      <Diamond className="ms-auto hidden size-2 sm:block" />
    </div>
  )
}
