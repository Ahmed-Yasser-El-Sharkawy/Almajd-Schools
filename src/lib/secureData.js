// The secondary-school exams are listed behind a password. Their links are
// never in the bundle in the clear: scripts/encrypt-secondary.mjs seals the
// list with AES-GCM under a key stretched from the password (PBKDF2-SHA-256),
// and this file opens it in the browser. A wrong password simply fails the
// GCM check, so nothing is shown and nothing leaks.
//
// The same two functions run in Node (the build script) and in the browser,
// through the Web Crypto API both provide.

const enc = new TextEncoder()
const dec = new TextDecoder()

const toB64 = (bytes) => {
  let s = ""
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}
const fromB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))

async function deriveKey(subtle, password, salt, iterations) {
  const base = await subtle.importKey("raw", enc.encode(password.trim()), "PBKDF2", false, ["deriveKey"])
  return subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  )
}

export async function sealJSON(subtle, getRandomValues, password, data, iterations = 310000) {
  const salt = getRandomValues(new Uint8Array(16))
  const iv = getRandomValues(new Uint8Array(12))
  const key = await deriveKey(subtle, password, salt, iterations)
  const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(data))))
  return { v: 1, kdf: "PBKDF2-SHA256", iterations, salt: toB64(salt), iv: toB64(iv), data: toB64(ct) }
}

/** Resolves to the list, or to null when the password is wrong. */
export async function openJSON(sealed, password, subtle = globalThis.crypto?.subtle) {
  if (!subtle) throw new Error("no-webcrypto")
  try {
    const key = await deriveKey(subtle, password, fromB64(sealed.salt), sealed.iterations)
    const pt = await subtle.decrypt({ name: "AES-GCM", iv: fromB64(sealed.iv) }, key, fromB64(sealed.data))
    return JSON.parse(dec.decode(pt))
  } catch (e) {
    if (e?.name === "OperationError") return null
    throw e
  }
}
