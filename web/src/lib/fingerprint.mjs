// One definition of a conversation's fingerprint, used by the build and re-checked in the browser.
const text = value => String(value ?? "").replace(/\r\n?/g, "\n").normalize("NFC");

/** SHA-256 (hex) of a string's UTF-8 bytes. */
export async function sha256Hex(value) {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/** The exact text that is hashed: the original (untranslated) messages after redaction. */
export const canonicalText = messages =>
  JSON.stringify(["codexlog-v1", messages.map(m => [text(m.role), text(m.content), text(m.thinking), (m.links || []).map(text)])]);

export const contentHash = messages => sha256Hex(canonicalText(messages));

/** One "id hash" line per conversation, sorted; the corpus version is the hash of this file. */
export const fingerprintList = records => records.map(r => `${r.id} ${r.content_hash}`).sort().join("\n") + "\n";
