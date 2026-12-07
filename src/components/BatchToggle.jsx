import { SparkIcon } from "./icons.jsx"
import { countNoun, MODELS } from "../lib/arabic.js"

const DATE = new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

/** "2026-12-07" → "7 ديسمبر 2026"; anything else is shown as written. */
function formatDate(iso) {
  const date = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? iso : DATE.format(date)
}

/**
 * The switch for a batch of new sections («الأكثر تكرارًا الجديد ٦ ديسمبر»),
 * built to sit beside the shortlist's switch (PriorityToggle) and look like it.
 * On, the batch is shown in place of the list, as the same cards, numbered as
 * in its own Word file; off brings the list back. The two switches exclude
 * each other.
 *
 * @param {{id: string, label: string, updated: string|null}} batch
 * @param {number} count  forms in the batch a student can actually open
 */
export default function BatchToggle({ batch, count, checked, onChange }) {
  const titleId = `batch-toggle-title-${batch.id}`
  const descId = `batch-toggle-desc-${batch.id}`
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClick={() => onChange(!checked)}
      className={`majd-tile flex w-full items-center gap-3 p-4 text-start transition-colors duration-200 focus-ring motion-reduce:transition-none sm:p-5 ${
        checked
          ? "border-majd-gold bg-majd-cream"
          : "bg-gradient-to-l from-majd-cream/70 via-white to-white hover:border-majd-gold/70"
      }`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-majd-ink text-majd-gold-light shadow-[inset_0_0_0_1px_rgb(235_203_126/0.45)]">
        <SparkIcon className="h-5 w-5" />
      </span>

      <span className="min-w-0 flex-1">
        <span id={titleId} className="block font-display text-lg font-extrabold leading-snug text-majd-ink">
          {batch.label}
        </span>
        <span id={descId} className="mt-1 block text-xs leading-relaxed text-navy-600 sm:text-sm">
          {checked
            ? `تُعرض الآن ${countNoun(count, MODELS)} بترقيم ملفها. اضغط للرجوع إلى كل الأقسام.`
            : `${countNoun(count, MODELS)} — ${batch.title}. فعّل المفتاح لعرضها وحدها.`}
          {batch.updated && <span className="block">آخر تحديث: {formatDate(batch.updated)}.</span>}
        </span>
      </span>

      {/* Same knob as the shortlist's switch: an empty outline off, filled on.
          The page is RTL, so "on" slides the knob to the left. */}
      <span
        aria-hidden="true"
        className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 ring-2 ring-inset transition-colors duration-200 motion-reduce:transition-none ${
          checked ? "bg-majd-ink ring-majd-ink" : "bg-white ring-navy-400"
        }`}
      >
        <span
          className={`size-5 rounded-full transition-transform duration-200 motion-reduce:transition-none ${
            checked ? "-translate-x-5 bg-majd-gold-light" : "bg-navy-400"
          }`}
        />
      </span>
    </button>
  )
}
