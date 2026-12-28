import { createHash } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";
import { createInterface } from "node:readline";
import { cleanRecord, indexEntry } from "./archive-transform.mjs";
import { contentHash, fingerprintList, sha256Hex } from "../src/lib/fingerprint.mjs";
import { collector, csvRows, fromTca, importShareChat, importTca } from "./import-sources.mjs";
import { FAMILIES, familyOf } from "../src/lib/families.mjs";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const archiveRoot = path.join(webRoot, "public", "archive");
const assetsRoot = path.join(archiveRoot, "assets");
const repository = process.env.ARCHIVE_REPOSITORY || "atr7a/codex-log";
const base = process.env.VERCEL === "1" ? "/" : "/ai-chats-archive/";
const PER_MODEL = Number(process.env.ARCHIVE_PER_MODEL || 2000);
const SHARD = 200;
const PAGES = 250; // conversations per model that get their own page (and share preview)
const PAGE_CHARS = 60000; // transcript text per static page
const pagesRoot = path.join(webRoot, ".cache", "pages");
const slugOf = id => id.replace(/[^\w-]/g, "-");
const sha256 = data => createHash("sha256").update(data).digest("hex");
// The home shelf changes every week: same quality pool, different order.
const WEEK = Math.floor(Date.now() / 6048e5);
const weekly = d => d.quality_score + parseInt(sha256(`${WEEK}:${d.id}`).slice(0, 4), 16) % 40;

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw Object.assign(new Error(`Download failed: HTTP ${response.status} (${url})`), { status: response.status });
  return Buffer.from(await response.arrayBuffer());
}

/** The curated GitHub Release, verified against its own checksums. */
async function fromRelease(add) {
  let manifest;
  try { manifest = JSON.parse(await download(`https://github.com/${repository}/releases/latest/download/manifest.json`)); }
  catch (error) { if (error.status === 404) return ""; throw error; }
  for (const url of Object.values(manifest.assets?.shards || {})) {
    const name = path.basename(new URL(url).pathname);
    const buffer = await download(url);
    if (sha256(buffer) !== manifest.checksums?.[name]?.toLowerCase()) throw new Error(`SHA-256 verification failed for ${name}`);
    for (const record of JSON.parse(gunzipSync(buffer))) add({ ...record, model: familyOf(record.model), model_label: record.model });
  }
  return manifest.release_tag || "release";
}

/** Extra sources are optional: an outage upstream must not break the site build. */
async function extraSources(add) {
  const used = [];
  if (process.env.ARCHIVE_SKIP_HF === "1") return used;
  if (process.env.TCA_FILE) {
    for await (const line of createInterface({ input: createReadStream(process.env.TCA_FILE) })) if (line) add(fromTca(JSON.parse(line)));
    return ["TCA-004 (local file)"];
  }
  try {
    const n = await importTca("https://huggingface.co/datasets/TheChatArchive/TCA-004/resolve/main/train.jsonl.gz", add);
    used.push(`TCA-004: ${n} scanned`);
  } catch (error) { console.warn("SOURCE_SKIPPED", error.message); }
  const token = process.env.HF_TOKEN;
  if (!token) return used;
  const flagged = new Set();
  try {
    const response = await fetch("https://huggingface.co/datasets/sharechat-corpus/ShareChat/resolve/main/conversation_flags.csv", { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error(`ShareChat flags HTTP ${response.status}`);
    for await (const row of csvRows(response.body))
      if (Object.entries(row).some(([k, v]) => /flag|minor/i.test(k) && /^(true|1)$/i.test(v))) flagged.add(row.conversation_id);
  } catch (error) { console.warn("SOURCE_SKIPPED", error.message); return used; }
  for (const platform of ["claude", "gemini", "grok", "perplexity", "deepseek", "kimi", "qwen", "copilot", "zai", "chatgpt"]) {
    try { used.push(`ShareChat ${platform}: ${await importShareChat(platform, token, add, flagged)} rows`); }
    catch (error) { console.warn("SOURCE_SKIPPED", error.message); }
  }
  return used;
}

async function main() {
  await rm(archiveRoot, { recursive: true, force: true });
  await mkdir(assetsRoot, { recursive: true });
  await rm(pagesRoot, { recursive: true, force: true });
  await mkdir(pagesRoot, { recursive: true });
  const release = [], pool = collector(PER_MODEL);
  const tag = await fromRelease(r => release.push(r));
  const used = await extraSources(r => pool.add(r));

  const seen = new Set(), checksums = {}, shards = {}, models = {}, languages = {};
  const all = [], seo = [], prints = [];
  const write = async (name, data) => {
    await writeFile(path.join(assetsRoot, name), data);
    checksums[name] = sha256(data);
    return `${base}archive/assets/${name}`;
  };
  const records = [...release, ...pool.records()];
  for (const family of FAMILIES) {
    const rows = [];
    for (const record of records.filter(r => r.model === family)) {
      const clean = cleanRecord(record);
      const print = sha256(clean.messages.map(m => m.content).join("\n"));
      if (!clean.messages.length || seen.has(print)) continue;
      seen.add(print);
      clean.id = String(clean.id);
      clean.content_hash = await contentHash(clean.messages);
      rows.push(clean);
    }
    if (!rows.length) continue;
    prints.push(...rows.map(r => ({ id: r.id, content_hash: r.content_hash })));
    rows.sort((a, b) => b.quality_score - a.quality_score);
    const documents = [];
    for (let i = 0; i * SHARD < rows.length; i++) {
      const part = rows.slice(i * SHARD, (i + 1) * SHARD), key = `${family}-${i + 1}`;
      shards[key] = await write(`${key}.json.gz`, gzipSync(JSON.stringify(part), { level: 9 }));
      documents.push(...part.map((r, n) => ({ ...indexEntry(r, key), page: i * SHARD + n < PAGES || undefined })));
    }
    const index = await write(`index-${family}.json.gz`, gzipSync(JSON.stringify({ documents }), { level: 9 }));
    models[family] = { count: documents.length, index };
    for (const d of documents) { languages[d.language] = (languages[d.language] || 0) + 1; all.push(d); }
    // Full text goes to one file per page, so crawlers get the transcript without running scripts.
    for (const r of rows.slice(0, PAGES)) {
      let room = PAGE_CHARS, truncated = false;
      const messages = [];
      for (const m of r.messages) {
        const content = m.content.slice(0, room);
        truncated ||= content.length < m.content.length;
        if (content) messages.push({ role: m.role, content });
        room -= content.length;
      }
      await writeFile(path.join(pagesRoot, `${slugOf(r.id)}.json`), JSON.stringify({ messages, truncated, source_url: r.source_url || "", license_url: r.license_url || "", content_hash: r.content_hash }));
      seo.push({ id: r.id, model: family, title: r.title, summary: r.summary, language: r.language, license: r.license, source: r.source });
    }
  }

  // A varied shelf for the home page, so it does not have to load every index.
  const titles = new Set(), perModel = {};
  const featured = [...all].sort((a, b) => weekly(b) - weekly(a)).filter(d => {
    if (titles.has(d.title) || (perModel[d.model] || 0) >= 3 || !["en", "ar"].includes(d.language)) return false;
    titles.add(d.title); perModel[d.model] = (perModel[d.model] || 0) + 1; return true;
  }).slice(0, 18);

  // Anyone can check the version: sha256sum fingerprints.txt
  const list = fingerprintList(prints), corpusVersion = await sha256Hex(list);
  await writeFile(path.join(archiveRoot, "fingerprints.txt"), list);

  const manifest = {
    corpus_version: corpusVersion,
    schema_version: "2.0.0", status: all.length ? "available" : "no-release", generated_at: new Date().toISOString(), release_tag: tag,
    assets: { shards }, checksums, models, featured, languages,
    conversation_count: all.length, message_count: all.reduce((s, d) => s + d.message_count, 0),
    project_count: all.filter(d => d.has_artifacts).length
  };
  await writeFile(path.join(archiveRoot, "manifest.json"), JSON.stringify(manifest));
  await mkdir(path.join(webRoot, ".cache"), { recursive: true });
  await writeFile(path.join(webRoot, ".cache", "seo.json"), JSON.stringify(seo));
  console.log(`ARCHIVE: version=${corpusVersion.slice(0, 12)}; conversations=${all.length}; models=${JSON.stringify(Object.fromEntries(Object.entries(models).map(([k, v]) => [k, v.count])))}; sources=${JSON.stringify([tag, ...used])}`);
}

await main();
process.exit(0); // never let a leftover socket stall the deployment
