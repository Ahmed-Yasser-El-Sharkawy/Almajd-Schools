#!/usr/bin/env node
// Data validation for the exam datasets. Run with: npm run validate-data
// Exits non-zero when a problem would reach the UI.
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const load = (p) => JSON.parse(readFileSync(resolve(root, p), "utf8"))

const SHORT_URL = /^https:\/\/forms\.gle\/[A-Za-z0-9]+$/
const LONG_URL = /^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform(\?[^\s]*)?$/
const isValidUrl = (u) => SHORT_URL.test(u) || LONG_URL.test(u)

const DATASETS = [
  { name: "أقسام اللفظي الحديثة", file: "src/data/verbal-exams.json", expected: 316, questions: true },
  { name: "أقسام الكمي الحديثة", file: "src/data/quant-sections-exams.json", expected: 141, gated: true, questions: true },
  { name: "تأسيس الكمي", file: "src/data/quant-foundation-exams.json", expected: 20, gated: true, topics: true },
  { name: "بنوك أسئلة الكمي", file: "src/data/quant-releases-exams.json", expected: 48, gated: true, questions: true },
  { name: "اختبارات لفظي محاكاة", file: "src/data/general-exams.json", expected: 100 },
  { name: "الاختبارات الشاملة", file: "src/data/comprehensive-exams.json", expected: 10, gated: true, questions: true, composite: true },
]

let failures = 0
const allUrls = new Map()
const report = []

for (const ds of DATASETS) {
  const data = load(ds.file)
  const { items } = data
  const ids = new Map()
  const urls = new Map()
  const problems = []

  for (const item of items) {
    if (ids.has(item.id)) problems.push(`معرّف مكرر: ${item.id}`)
    ids.set(item.id, true)

    if (!item.title || !String(item.title).trim()) problems.push(`عنوان مفقود في ${item.id}`)
    if (!item.url) problems.push(`رابط مفقود في ${item.id}`)
    else if (!isValidUrl(item.url)) problems.push(`رابط غير صالح في ${item.id}: ${item.url}`)
    if (item.shortUrl && !SHORT_URL.test(item.shortUrl)) problems.push(`رابط مختصر غير صالح في ${item.id}`)
    if (!Number.isInteger(item.number) || item.number < 1) problems.push(`رقم غير صالح في ${item.id}`)
    if (ds.topics && !String(item.topic ?? "").trim()) problems.push(`موضوع مفقود في ${item.id}`)
    if (ds.questions && !(Number.isInteger(item.questions) && item.questions > 0)) {
      problems.push(`عدد أسئلة غير صالح في ${item.id}`)
    }

    for (const u of [item.url, item.shortUrl].filter(Boolean)) {
      if (urls.has(u)) problems.push(`رابط مكرر داخل المجموعة: ${u}`)
      urls.set(u, item.id)
      if (allUrls.has(u) && allUrls.get(u) !== item.id) problems.push(`رابط مكرر بين المجموعتين: ${u}`)
      allUrls.set(u, item.id)
    }
  }

  // Gated collections must advertise the gate so the UI can warn students...
  if (ds.gated && data.requiresPassword !== true) {
    problems.push("العلامة requiresPassword مفقودة في ملف البيانات")
  }
  // ...but must never carry the code itself: everything in these files is
  // bundled into the public JS and readable by anyone.
  const leaked = JSON.stringify(data).match(/"(password|كلمة المرور|code|pin)"\s*:/i)
  if (leaked) problems.push(`كلمة المرور مسرَّبة في ملف البيانات (${leaked[1]}) — يجب حذفها`)
  // The site hands out student links only. An edit link would let anyone who
  // opens devtools rewrite the form, so one appearing anywhere fails the build.
  const editLink = JSON.stringify(data).match(/https:\/\/docs\.google\.com\/forms\/d\/(?!e\/)[^"\s]+/)
  if (editLink) problems.push(`رابط تعديل في ملف البيانات — يجب حذفه: ${editLink[0]}`)

  // A comprehensive exam must follow the layout its file declares: the stated
  // question count and time limit. What its sections contain is for the
  // teacher only, so it must never be in the public data.
  if (ds.composite) {
    const L = data.layout ?? {}
    const perExam = L.sections * (L.verbal + L.quant)
    if (![L.sections, L.verbal, L.quant, L.minutes].every((n) => Number.isInteger(n) && n > 0)) {
      problems.push("الحقل layout ناقص أو غير صالح (sections, verbal, quant, minutes)")
    }
    for (const item of items) {
      if (item.questions !== perExam) problems.push(`${item.id}: ${item.questions} سؤالًا بدل ${perExam}`)
      if (item.minutes !== L.minutes) problems.push(`${item.id}: الزمن ${item.minutes} بدل ${L.minutes}`)
      if ("sections" in item) problems.push(`${item.id}: محتوى الأقسام منشور في ملف البيانات — يجب حذفه`)
    }
  }

  // A per-release count that no longer sums to the declared total means a
  // release was dropped, duplicated or edited by hand.
  if (ds.questions) {
    const sum = items.reduce((n, x) => n + (x.questions ?? 0), 0)
    if (sum !== data.totalQuestions) {
      problems.push(`مجموع الأسئلة ${sum} لا يطابق الإجمالي المعلن ${data.totalQuestions}`)
    }
  }

  const numbers = items.map((x) => x.number).sort((a, b) => a - b)
  const contiguous = numbers.every((n, i) => n === i + 1)
  if (!contiguous) problems.push("أرقام الاختبارات غير متسلسلة من 1")
  if (ds.expected != null && items.length !== ds.expected) {
    problems.push(`العدد المتوقع ${ds.expected} والفعلي ${items.length}`)
  }

  const validUrls = items.filter((x) => x.url && isValidUrl(x.url)).length

  report.push({
    "المجموعة": ds.name,
    "السجلات": items.length,
    "روابط صالحة": validUrls,
    "روابط غير صالحة": items.length - validUrls,
    "معرّفات فريدة": ids.size,
    "أرقام متسلسلة": contiguous ? "نعم" : "لا",
    "محمي بكلمة مرور": data.requiresPassword ? "نعم" : "—",
  })

  if (problems.length) {
    failures += problems.length
    console.error(`\n✗ ${ds.name}`)
    for (const p of problems) console.error(`   - ${p}`)
  }
}

// ---- قوائم «الأكثر تكرارًا» -------------------------------------------
// A shortlist is edited by hand, so it is checked like any other data file.
// A number with no published form behind it is NOT an error: the trainer's
// list can run ahead of the forms export, and the site simply shows what a
// student can open. It is reported so a typo is still visible.
const SHORTLISTS = [
  { name: "الأكثر تكرارًا — أقسام اللفظي", file: "src/data/verbal-priority.json", of: "src/data/verbal-exams.json" },
]
const shortlistNotes = []

for (const sl of SHORTLISTS) {
  const list = load(sl.file)
  const published = new Set(load(sl.of).items.map((x) => x.number))
  const sections = Array.isArray(list.sections) ? list.sections : []
  const problems = []

  if (sections.length === 0) problems.push("المصفوفة sections مفقودة أو فارغة")
  const bad = sections.filter((n) => !Number.isInteger(n) || n < 1)
  if (bad.length) problems.push(`أرقام غير صالحة: ${bad.join("، ")}`)
  const repeated = sections.filter((n, i) => sections.indexOf(n) !== i)
  if (repeated.length) problems.push(`أرقام مكررة: ${[...new Set(repeated)].join("، ")}`)
  if (!String(list.label ?? "").trim()) problems.push("الحقل label مفقود")
  if (!/^\d{4}-\d{2}-\d{2}$/.test(list.updated ?? "")) {
    problems.push("الحقل updated يجب أن يكون تاريخًا بصيغة YYYY-MM-DD")
  }

  const matched = sections.filter((n) => published.has(n))
  const pending = sections.filter((n) => Number.isInteger(n) && !published.has(n))
  if (sections.length && matched.length === 0) problems.push("لا يطابق أي رقم في القائمة نموذجًا منشورًا")

  shortlistNotes.push(
    `${sl.name}: ${matched.length} منشورة من ${sections.length} في القائمة (تحديث ${list.updated ?? "—"}).` +
      (pending.length ? `\n   ! بلا نموذج منشور بعد: ${pending.join("، ")}` : ""),
  )

  if (problems.length) {
    failures += problems.length
    console.error(`\n✗ ${sl.name}`)
    for (const p of problems) console.error(`   - ${p}`)
  }
}

// ---- الدفعات الجديدة («الأكثر تكرارًا الجديد») -------------------------------
// Each batch keeps the numbering of its own Word file, so it is checked on its
// own: student links only, every form link unique across the whole site, and a
// section with no form yet marked fileOnly rather than given a broken link.
const NEW_BATCHES = [{ name: "الأقسام الجديدة — أقسام اللفظي", file: "src/data/verbal-new.json" }]
const batchNotes = []

for (const nb of NEW_BATCHES) {
  const data = load(nb.file)
  const problems = []
  const batches = Array.isArray(data.batches) ? data.batches : []
  if (!batches.length) problems.push("المصفوفة batches مفقودة أو فارغة")
  const leaked = JSON.stringify(data).match(/"(password|كلمة المرور|code|pin)"\s*:/i)
  if (leaked) problems.push(`كلمة المرور مسرَّبة في ملف البيانات (${leaked[1]}) — يجب حذفها`)
  const editLink = JSON.stringify(data).match(/https:\/\/docs\.google\.com\/forms\/d\/(?!e\/)[^"\s]+/)
  if (editLink) problems.push(`رابط تعديل في ملف البيانات — يجب حذفه: ${editLink[0]}`)

  for (const b of batches) {
    const where = `الدفعة ${b.id ?? "?"}`
    if (!/^[a-z0-9-]+$/.test(b.id ?? "")) problems.push(`${where}: المعرّف id غير صالح`)
    for (const field of ["label", "title"]) if (!String(b[field] ?? "").trim()) problems.push(`${where}: الحقل ${field} مفقود`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.updated ?? "")) problems.push(`${where}: الحقل updated يجب أن يكون تاريخًا بصيغة YYYY-MM-DD`)
    const items = Array.isArray(b.items) ? b.items : []
    const ids = new Set()
    const numbers = new Set()
    let forms = 0
    for (const item of items) {
      if (ids.has(item.id)) problems.push(`${where}: معرّف مكرر ${item.id}`)
      ids.add(item.id)
      if (!Number.isInteger(item.number) || item.number < 1) problems.push(`${where}: رقم غير صالح في ${item.id}`)
      else if (numbers.has(item.number)) problems.push(`${where}: الرقم ${item.number} مكرر`)
      numbers.add(item.number)
      if (!String(item.title ?? "").trim()) problems.push(`${where}: عنوان مفقود في ${item.id}`)
      if (item.fileOnly) {
        if (item.url || item.shortUrl) problems.push(`${where}: ${item.id} معلَّم fileOnly ومعه رابط`)
        continue
      }
      forms += 1
      if (!item.url || !LONG_URL.test(item.url)) problems.push(`${where}: رابط غير صالح في ${item.id}`)
      if (!item.shortUrl || !SHORT_URL.test(item.shortUrl)) problems.push(`${where}: رابط مختصر غير صالح في ${item.id}`)
      if (!(Number.isInteger(item.questions) && item.questions > 0)) problems.push(`${where}: عدد أسئلة غير صالح في ${item.id}`)
      for (const u of [item.url, item.shortUrl].filter(Boolean)) {
        // A recurring section opens the same form as its card in the verbal list (v-<number>).
        if (item.recurring) {
          if (allUrls.get(u) !== `v-${item.number}`) problems.push(`${where}: ${item.id} معلَّم recurring لكن رابطه مش رابط القسم ${item.number} في اللفظي: ${u}`)
          continue
        }
        if (allUrls.has(u) && allUrls.get(u) !== item.id) problems.push(`${where}: رابط مكرر مع ${allUrls.get(u)}: ${u}`)
        allUrls.set(u, item.id)
      }
    }
    batchNotes.push(`${nb.name} — ${b.title ?? b.id}: ${forms} نموذجًا من ${items.length} قسمًا (تحديث ${b.updated ?? "—"}).`)
  }

  if (problems.length) {
    failures += problems.length
    console.error(`\n✗ ${nb.name}`)
    for (const p of problems) console.error(`   - ${p}`)
  }
}

console.log("\nتقرير التحقق من البيانات\n")
console.table(report)
for (const note of shortlistNotes) console.log(note)
for (const note of batchNotes) console.log(note)
const total = report.reduce((s, r) => s + r["السجلات"], 0)
console.log(`الإجمالي: ${total} سجلًا، ${allUrls.size} رابطًا فريدًا.`)

if (failures) {
  console.error(`\n✗ فشل التحقق: ${failures} مشكلة.\n`)
  process.exit(1)
}
console.log("\n✓ اجتازت جميع البيانات التحقق.\n")
