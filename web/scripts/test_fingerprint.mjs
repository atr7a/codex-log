import { createHash } from "node:crypto";
import { canonicalText, contentHash, fingerprintList, sha256Hex } from "../src/lib/fingerprint.mjs";
const check = (ok, why) => { if (!ok) throw new Error(why); };
const base = [{ role: "user", content: "مرحبا\r\nhello" }, { role: "assistant", content: "é", thinking: "t", links: ["https://a.example"] }];
const hash = await contentHash(base);
check(hash === createHash("sha256").update(canonicalText(base)).digest("hex"), "must be plain SHA-256 of the canonical text");
check(hash === await contentHash(JSON.parse(JSON.stringify(base))), "must survive a JSON round trip");
check(hash === await contentHash([{ role: "user", content: "مرحبا\nhello" }, { ...base[1], content: "e\u0301" }]), "line endings and Unicode form must not matter");
for (const change of [{ content: "é!" }, { thinking: "u" }, { links: [] }, { role: "user" }])
  check(hash !== await contentHash([base[0], { ...base[1], ...change }]), `must change with ${JSON.stringify(change)}`);
const rows = [{ id: "b", content_hash: "2" }, { id: "a", content_hash: "1" }];
check(fingerprintList(rows) === fingerprintList([...rows].reverse()), "list must not depend on order");
check(await sha256Hex(fingerprintList(rows)) !== await sha256Hex(fingerprintList([rows[0], { id: "a", content_hash: "3" }])), "version must change with any hash");
console.log("Fingerprint checks passed.");
