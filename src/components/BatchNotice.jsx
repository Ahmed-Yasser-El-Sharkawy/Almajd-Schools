import { SparkIcon } from "./icons.jsx"

/**
 * Shown above the cards while a new batch is on: what the batch is, and the
 * notes that hold for all of it (sections still being collected, questions
 * with no confirmed answer, a section kept for its number only).
 */
export default function BatchNotice({ batch }) {
  const headingId = `batch-notice-${batch.id}`
  return (
    <section
      aria-labelledby={headingId}
      className="majd-tile mt-4 flex items-start gap-3 bg-gradient-to-l from-majd-cream/70 via-white to-white p-4 sm:p-5"
    >
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-majd-ink text-majd-gold-light shadow-[inset_0_0_0_1px_rgb(235_203_126/0.45)]">
        <SparkIcon className="h-5 w-5" />
      </span>
      <div>
        <h3 id={headingId} className="flex flex-wrap items-center gap-2 font-display text-lg font-extrabold text-majd-ink">
          {batch.title}
          {batch.tag && (
            <span className="rounded-lg bg-majd-gold-pale px-2 py-1 text-xs font-bold text-gold-900 ring-1 ring-inset ring-majd-gold/70">
              {batch.tag}
            </span>
          )}
        </h3>
        {(batch.blurb || batch.note) && (
          <p className="mt-1 text-xs leading-relaxed text-navy-600 sm:text-sm">
            {[batch.blurb, batch.note].filter(Boolean).join(" ")}
          </p>
        )}
      </div>
    </section>
  )
}
