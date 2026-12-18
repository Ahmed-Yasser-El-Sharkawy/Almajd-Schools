// Seals the secondary-school exams list for the password-protected page.
//
//   node scripts/encrypt-secondary.mjs            (password 1408, the default)
//   node scripts/encrypt-secondary.mjs 1234       (another password)
//
// Reads  ../روابط اختبارات الثانوي — مدارس المجد.json   (OUTSIDE this repo, on purpose:
//        the plain links must never be committed or deployed)
// Writes src/data/secondary-exams.enc.json        (safe to commit: encrypted)
//        src/data/secondary-meta.json             (public: only how many exams each grade has,
//                                                  for the home page's banner)
import { readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { webcrypto } from "node:crypto"
import { sealJSON, openJSON } from "../src/lib/secureData.js"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const SRC = resolve(root, "..", "روابط اختبارات الثانوي — مدارس المجد.json")
const OUT = resolve(root, "src", "data", "secondary-exams.enc.json")
const META = resolve(root, "src", "data", "secondary-meta.json")
const password = process.argv[2] ?? "1408"

const data = JSON.parse(readFileSync(SRC, "utf8"))
const problems = []
for (const g of data.grades ?? []) {
  const seen = new Set()
  for (const e of g.exams ?? []) {
    const id = `${g.key} ${e.kind ?? "?"} #${e.number}`
    if (!["quant", "verbal"].includes(e.kind)) problems.push(`${id}: نوع غير معروف (quant / verbal)`)
    if (!/^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/.test(e.url ?? "")) problems.push(`${id}: رابط غير صالح`)
    if (seen.has(`${e.kind}-${e.number}`)) problems.push(`${id}: رقم مكرر`)
    seen.add(`${e.kind}-${e.number}`)
  }
}
if (problems.length) {
  console.error(problems.join("\n"))
  process.exit(1)
}

// Only what the page shows goes into the sealed list (the plain file may also
// keep the forms' edit ids, for maintenance; those never leave this machine).
const PUBLIC = ["number", "kind", "title", "url", "shortUrl", "questions"]
const GRADE = ["key", "label", "short", "description"]
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]))
const pub = { title: data.title, updated: data.updated, grades: (data.grades ?? []).map((g) => ({ ...pick(g, GRADE), exams: (g.exams ?? []).map((e) => pick(e, PUBLIC)) })) }
const sealed = await sealJSON(webcrypto.subtle, (a) => webcrypto.getRandomValues(a), password, pub)
const back = await openJSON(sealed, password, webcrypto.subtle)
if (JSON.stringify(back) !== JSON.stringify(pub)) throw new Error("round-trip failed")
if ((await openJSON(sealed, password + "0", webcrypto.subtle)) !== null) throw new Error("wrong password opened the list")

writeFileSync(OUT, JSON.stringify(sealed) + "\n")
const kindCount = (g, k) => (g.exams ?? []).filter((e) => e.kind === k).length
const qs = [...new Set((data.grades ?? []).flatMap((g) => (g.exams ?? []).map((e) => e.questions)))]
const meta = { grades: (data.grades ?? []).map((g) => ({ key: g.key, label: g.label, short: g.short, count: (g.exams ?? []).length, quant: kindCount(g, "quant"), verbal: kindCount(g, "verbal") })), questions: qs.length === 1 ? qs[0] : 30 }
writeFileSync(META, JSON.stringify(meta, null, 2) + "\n")
const counts = (data.grades ?? []).map((g) => `${g.label}: ${kindCount(g, "quant")} كمي + ${kindCount(g, "verbal")} لفظي`).join(" — ")
console.log(`encrypt-secondary: ${counts} → src/data/secondary-exams.enc.json`)
