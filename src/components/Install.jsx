import { useEffect, useRef, useState } from "react"
import { canOfferInstall, closeGuide, install, setCtaInView, useInstall } from "../lib/pwa.js"
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DotsIcon,
  DotsVerticalIcon,
  DownloadIcon,
  InstallAppIcon,
  MenuIcon,
  PlusSquareIcon,
  ShareIcon,
} from "./icons.jsx"
import { Diamond } from "./Ornaments.jsx"

const APP_ICON = `${import.meta.env.BASE_URL}icons/icon-192.png`

/**
 * The banner's install button, under the tagline on phones and desktops. It
 * hands over to the browser's own install dialog where there is one and to
 * the how-to dialog everywhere else. Gone once the app runs as an app.
 */
export function InstallCta({ className = "" }) {
  const s = useInstall()
  const ref = useRef(null)
  const show = canOfferInstall(s) && !s.justInstalled

  // While this button is on screen the header does not repeat it.
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([entry]) => setCtaInView(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [show])

  if (s.justInstalled) {
    return (
      <div className={className}>
        <p
          role="status"
          className="mx-auto inline-flex max-w-full items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-300 sm:text-base"
        >
          <CheckIcon className="size-5 shrink-0" />
          تم تثبيت التطبيق؛ افتحه من الشاشة الرئيسية أو قائمة التطبيقات
        </p>
      </div>
    )
  }
  if (!show) return null

  return (
    <div ref={ref} className={className}>
      <button
        type="button"
        onClick={install}
        className="majd-install group inline-flex max-w-full items-center gap-3 rounded-full py-1.5 pe-1.5 ps-2 text-white transition duration-200 hover:-translate-y-0.5 hover:brightness-110 focus-ring motion-reduce:transform-none sm:gap-3.5 lg:py-2 lg:pe-2 lg:ps-2.5"
      >
        <img src={APP_ICON} alt="" width="192" height="192" className="size-12 shrink-0 drop-shadow-md lg:size-14" />
        <span className="flex min-w-0 flex-col items-start text-start leading-tight">
          <span className="font-display text-[1.2rem] font-extrabold [word-spacing:0.06em] sm:text-[1.3rem] lg:text-[1.45rem]">
            ثبّت التطبيق على جهازك
          </span>
          <span className="mt-0.5 text-[0.78rem] font-semibold text-majd-gold-light sm:text-[0.8125rem] lg:text-sm">
            مجاني · يفتح بلمسة دون المتصفح
          </span>
        </span>
        <span
          aria-hidden="true"
          className="ms-1 grid size-10 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-majd-gold-light/50 transition-colors group-hover:bg-white/15 lg:size-11"
        >
          <DownloadIcon className="size-5 text-majd-gold-light motion-safe:group-hover:animate-[majd-nudge_.6s_ease-in-out]" />
        </span>
      </button>
    </div>
  )
}

/**
 * The header's copy of the button, for wide screens only (the phone header
 * has no room; its menu carries it instead). It shows once the banner's
 * button has scrolled away, so the two are never on screen together.
 */
export function InstallHeaderButton() {
  const s = useInstall()
  if (!canOfferInstall(s) || s.justInstalled || s.ctaInView) return null
  return (
    <button
      type="button"
      onClick={install}
      className="majd-install hidden h-10 animate-fade-up items-center gap-2 rounded-full pe-4 ps-3 font-display text-base font-bold text-white transition hover:brightness-110 focus-ring motion-reduce:animate-none lg:inline-flex"
    >
      <DownloadIcon className="size-[1.125rem] text-majd-gold-light" />
      ثبّت التطبيق
    </button>
  )
}

/** The phone menu's entry. */
export function InstallMenuItem({ onSelect }) {
  const s = useInstall()
  if (!canOfferInstall(s) || s.justInstalled) return null
  return (
    <li>
      <button
        type="button"
        onClick={() => {
          onSelect?.()
          install()
        }}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-start font-display text-lg font-bold text-majd-ink transition-colors hover:bg-majd-cream/50 focus-ring"
      >
        <DownloadIcon className="size-5 text-majd-gold-dark" />
        ثبّت التطبيق على جوالك
      </button>
    </li>
  )
}

// ---- How-to dialog -------------------------------------------------------

/** A browser control as the student will see it, inline in a step. */
function Glyph({ Icon }) {
  return (
    <span
      aria-hidden="true"
      className="mx-0.5 inline-grid size-7 translate-y-[0.3em] place-items-center rounded-lg border border-navy-200 bg-white align-baseline text-navy-700 shadow-sm"
    >
      <Icon className="size-[1.05rem]" />
    </span>
  )
}

const DONE = "وستجد «بنك المجد» بين تطبيقاتك."

// One entry per value of detectPlatform() in lib/pwa.js. Menu names are the
// ones each browser shows in Arabic.
const GUIDES = {
  ios: {
    title: "أضِف التطبيق إلى شاشتك الرئيسية",
    lead: "على iPhone وiPad يُثبَّت التطبيق من Safari في ثلاث خطوات:",
    steps: [
      <>اضغط زر المشاركة <Glyph Icon={ShareIcon} /> في شريط Safari، أو زر <Glyph Icon={DotsIcon} /> ثم «مشاركة».</>,
      <>مرّر القائمة واختر «إضافة إلى الشاشة الرئيسية» <Glyph Icon={PlusSquareIcon} />.</>,
      <>اضغط «إضافة» في الأعلى، {DONE}</>,
    ],
    note: "فتحت الرابط من واتساب أو انستقرام؟ افتحه أولًا في Safari ثم اتبع الخطوات.",
  },
  android: {
    title: "ثبّت التطبيق على جوالك",
    lead: "من متصفح Chrome:",
    steps: [
      <>افتح قائمة المتصفح <Glyph Icon={DotsVerticalIcon} /> أعلى الشاشة.</>,
      <>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</>,
      <>اضغط «تثبيت»، {DONE}</>,
    ],
    note: "إن كان التطبيق مثبّتًا من قبل فستجده بين تطبيقات جوالك.",
  },
  samsung: {
    title: "ثبّت التطبيق على جوالك",
    lead: "من متصفح Samsung Internet:",
    steps: [
      <>اضغط زر القائمة <Glyph Icon={MenuIcon} /> أسفل الشاشة.</>,
      <>اختر «إضافة الصفحة إلى» ثم «الشاشة الرئيسية».</>,
      <>اضغط «إضافة»، {DONE}</>,
    ],
    note: "إن كان التطبيق مثبّتًا من قبل فستجده بين تطبيقات جوالك.",
  },
  "android-firefox": {
    title: "ثبّت التطبيق على جوالك",
    lead: "من متصفح Firefox:",
    steps: [
      <>افتح قائمة المتصفح <Glyph Icon={DotsVerticalIcon} />.</>,
      <>اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت».</>,
      <>اضغط «إضافة»، {DONE}</>,
    ],
  },
  desktop: {
    title: "ثبّت التطبيق على جهازك",
    lead: "من متصفح Chrome على الكمبيوتر:",
    steps: [
      <>اضغط أيقونة التثبيت <Glyph Icon={InstallAppIcon} /> في طرف شريط العنوان.</>,
      <>أو افتح القائمة <Glyph Icon={DotsVerticalIcon} /> واختر «تثبيت بنك المجد»، وقد تجده تحت «البث والحفظ والمشاركة».</>,
      <>اضغط «تثبيت»، فيفتح التطبيق في نافذة مستقلة وتجده في قائمة التطبيقات.</>,
    ],
    note: "إن كان التطبيق مثبّتًا من قبل فستجده في قائمة «ابدأ» أو مجلد التطبيقات.",
  },
  edge: {
    title: "ثبّت التطبيق على جهازك",
    lead: "من متصفح Microsoft Edge:",
    steps: [
      <>اضغط أيقونة التثبيت <Glyph Icon={InstallAppIcon} /> في شريط العنوان.</>,
      <>أو افتح القائمة <Glyph Icon={DotsIcon} /> ثم «التطبيقات» ← «تثبيت هذا الموقع كتطبيق».</>,
      <>اضغط «تثبيت»، فيفتح التطبيق في نافذة مستقلة وتجده في قائمة «ابدأ».</>,
    ],
    note: "إن كان التطبيق مثبّتًا من قبل فستجده في قائمة «ابدأ».",
  },
  "mac-safari": {
    title: "أضِف التطبيق إلى Dock",
    lead: "من Safari على Mac:",
    steps: [
      <>اضغط زر المشاركة <Glyph Icon={ShareIcon} /> في شريط الأدوات، أو افتح قائمة «ملف».</>,
      <>اختر «إضافة إلى Dock».</>,
      <>اضغط «إضافة»، فيظهر «بنك المجد» في Dock ويفتح في نافذة مستقلة.</>,
    ],
  },
  firefox: {
    title: "ثبّت التطبيق من Chrome أو Edge",
    lead: "متصفح Firefox على الكمبيوتر لا يثبّت المواقع كتطبيقات. الأسهل:",
    steps: [
      <>انسخ رابط الموقع من الزر أدناه.</>,
      <>افتحه في Chrome أو Microsoft Edge.</>,
      <>اضغط «ثبّت التطبيق على جهازك» من جديد.</>,
    ],
    copy: true,
  },
  "in-app": {
    title: "افتح الرابط في المتصفح أولًا",
    lead: "أنت تتصفح من داخل تطبيق آخر (مثل انستقرام أو فيسبوك)، ولا يمكن التثبيت من هنا:",
    steps: [
      <>افتح قائمة التطبيق <Glyph Icon={DotsVerticalIcon} /> أو <Glyph Icon={DotsIcon} /> في الأعلى.</>,
      <>اختر «فتح في المتصفح»، أو انسخ الرابط من الزر أدناه والصقه في Chrome أو Safari.</>,
      <>اضغط «ثبّت التطبيق على جهازك» من جديد.</>,
    ],
    copy: true,
  },
}

/**
 * Step-by-step instructions for browsers that do not offer their own install
 * dialog. A bottom sheet on phones, a centred card on wider screens. Mounted
 * once by the page; the buttons open it through lib/pwa.js.
 */
export function InstallGuide() {
  const { guideOpen, platform } = useInstall()
  const ref = useRef(null)
  const guide = GUIDES[platform] ?? GUIDES.desktop

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (guideOpen && !dialog.open) dialog.showModal()
    if (!guideOpen && dialog.open) dialog.close()
  }, [guideOpen])

  return (
    <dialog
      ref={ref}
      aria-labelledby="install-guide-title"
      onClose={closeGuide}
      // The dialog box itself is covered by its content, so a click whose
      // target is the dialog landed on the backdrop.
      onClick={(e) => e.target === e.currentTarget && closeGuide()}
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-majd-paper p-0 text-majd-ink shadow-[0_-18px_40px_-12px_rgb(2_10_30/0.45)] backdrop:bg-majd-deep/60 backdrop:backdrop-blur-[2px] open:animate-sheet-in motion-reduce:open:animate-none sm:m-auto sm:max-w-md sm:rounded-[1.75rem] sm:shadow-[0_30px_60px_-20px_rgb(2_10_30/0.55)] sm:open:animate-fade-up"
    >
      <div className="relative px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-7 sm:pt-6">
        <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-navy-200 sm:hidden" />

        <button
          type="button"
          onClick={closeGuide}
          aria-label="إغلاق"
          className="absolute end-3 top-3 grid size-10 place-items-center rounded-full text-navy-600 transition-colors hover:bg-majd-cream focus-ring sm:end-4 sm:top-4"
        >
          <CloseIcon className="size-5" />
        </button>

        <div className="flex items-center gap-3.5 pe-10">
          <img src={APP_ICON} alt="" width="192" height="192" className="size-14 shrink-0 drop-shadow" />
          <div className="min-w-0">
            <h2 id="install-guide-title" className="font-display text-[1.45rem] font-extrabold leading-tight">
              {guide.title}
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-gold-700">بنك المجد لنماذج القدرات</p>
          </div>
        </div>

        <p className="mt-4 text-[0.95rem] leading-relaxed text-navy-600">{guide.lead}</p>

        <ol className="mt-3 space-y-2.5">
          {guide.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 rounded-2xl border border-majd-gold/30 bg-white px-3.5 py-3 leading-[2]">
              <span
                aria-hidden="true"
                className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-majd-ink font-display text-sm font-bold text-majd-gold-light"
              >
                {i + 1}
              </span>
              <span className="min-w-0 text-[0.95rem] font-medium">{step}</span>
            </li>
          ))}
        </ol>

        {guide.note && (
          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-navy-600">
            <Diamond className="mt-2 size-1.5" />
            {guide.note}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row-reverse">
          <button
            type="button"
            onClick={closeGuide}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-majd-ink px-6 font-display text-lg font-bold text-white transition-colors hover:bg-majd-navy focus-ring"
          >
            حسنًا
          </button>
          {guide.copy && <CopyLinkButton />}
        </div>
      </div>
    </dialog>
  )
}

function CopyLinkButton() {
  const [copied, setCopied] = useState(false)
  async function copy() {
    const url = window.location.origin + import.meta.env.BASE_URL
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt("انسخ رابط الموقع:", url)
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-majd-gold/60 bg-white px-6 font-display text-lg font-bold text-majd-ink transition-colors hover:border-majd-gold hover:bg-majd-cream/50 focus-ring"
    >
      {copied ? <CheckIcon className="size-5 text-emerald-600" /> : <CopyIcon className="size-5 text-majd-gold-dark" />}
      {copied ? "تم نسخ الرابط" : "انسخ رابط الموقع"}
    </button>
  )
}
