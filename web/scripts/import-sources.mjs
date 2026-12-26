// Turns public datasets into archive records. Pure functions plus two streaming importers.
import { Readable } from "node:stream";
import { createGunzip } from "node:zlib";
import { familyOf } from "../src/lib/families.mjs";

const EXT = { python: "py", py: "py", javascript: "js", js: "js", typescript: "ts", ts: "ts", tsx: "tsx", jsx: "jsx", html: "html", css: "css", json: "json", bash: "sh", sh: "sh", sql: "sql", java: "java", kotlin: "kt", cpp: "cpp", c: "c", go: "go", rust: "rs", php: "php", yaml: "yml", markdown: "md", svg: "svg" };
const EXPLICIT = /\b(porn|nsfw|erotic|erotica|hentai|incest|loli|shota|sex (story|scene|roleplay)|jailbreak|DAN mode)\b/i;

export function extractArtifacts(messages) {
  const files = [];
  for (const m of messages) {
    if (m.role !== "assistant") continue;
    for (const match of String(m.content).matchAll(/```([\w+#-]*)[^\n]*\n([\s\S]*?)```/g)) {
      const code = match[2];
      if (code.split("\n").length < 4 || files.length >= 20) continue;
      const language = match[1].toLowerCase() || "text";
      files.push({ filename: `file-${files.length + 1}.${EXT[language] || "txt"}`, language, content: code });
    }
  }
  return files;
}

export function classify(messages, artifacts) {
  const ask = messages.filter(m => m.role === "user").map(m => m.content).join(" ").slice(0, 4000);
  const tags = [];
  if (artifacts.length || /\b(code|function|script|error|bug|python|javascript|sql)\b|كود|برمج/i.test(ask)) tags.push("programming");
  if (artifacts.some(a => /^(html|css|jsx|tsx|svg|vue)$/.test(a.language)) || /\b(website|landing page|ui|design)\b|تصميم|موقع/i.test(ask)) tags.push("design-frontend");
  if (/\b(research|analy[sz]e|compare|explain|summari[sz]e)\b|حلل|اشرح|قارن|بحث/i.test(ask)) tags.push("research-analysis");
  if (/^\s*(you are|act as)\b|\bprompt\b|أنت خبير|تصرف ك/i.test(ask)) tags.push("prompt-engineering");
  if (artifacts.length >= 3 && messages.length >= 4) tags.push("completed-project");
  return tags.length ? tags : ["general"];
}

export function score(record) {
  const n = record.messages.length;
  const answer = record.messages.reduce((s, m) => s + (m.role === "assistant" ? m.content.length : 0), 0);
  return Math.min(n, 24) * 3 + Math.min(record.artifacts.length, 8) * 2 + Math.min(answer / 600, 12)
    + (record.messages.some(m => m.thinking) ? 15 : 0) + (/[\u0621-\u064A]{4}/.test(record.messages[0].content) ? 30 : 0);
}

export function makeRecord({ id, label, messages, source, sourceUrl, sourceId, license, licenseUrl }) {
  const clean = (messages || []).filter(m => typeof m.content === "string" && m.content.trim() && ["user", "assistant"].includes(m.role));
  if (clean.length < 2 || clean[0].role !== "user") return null;
  const size = clean.reduce((s, m) => s + m.content.length, 0);
  if (size < 200 || size > 150000 || clean.some(m => m.role === "user" && EXPLICIT.test(m.content))) return null;
  const artifacts = extractArtifacts(clean);
  const record = {
    id, slug: id, model: familyOf(label), model_label: label || "", title: "", summary: "", messages: clean, artifacts,
    source, source_url: sourceUrl || "", source_record_id: sourceId, license: license || "", license_url: licenseUrl || "",
    tags: classify(clean, artifacts), message_count: clean.length, has_artifacts: artifacts.length > 0,
    code_block_count: clean.reduce((s, m) => s + (m.content.match(/```/g)?.length || 0), 0) >> 1
  };
  record.quality_score = score(record);
  return record;
}

export function fromTca(row) {
  const s = row.sources?.[0] || {};
  return makeRecord({
    id: `tca-${row.conversation_id}`, label: s.model, messages: row.messages, source: s.dataset || "TCA-004",
    sourceUrl: s.source_url, sourceId: s.source_record_id, license: s.license, licenseUrl: s.license_url
  });
}

/** Keeps only the best `limit` records per model, in bounded memory. */
export function collector(limit) {
  const groups = new Map();
  const trim = list => { list.sort((a, b) => b.quality_score - a.quality_score); list.length = Math.min(list.length, limit); };
  return {
    add(record) {
      if (!record) return;
      let list = groups.get(record.model);
      if (!list) groups.set(record.model, list = []);
      list.push(record);
      if (list.length >= limit * 2) trim(list);
    },
    records() { return [...groups.values()].flatMap(list => { trim(list); return list; }); }
  };
}

/** JSON Lines split on "\n" only: node:readline also splits on U+2028, which JSON strings may contain raw. */
export async function* jsonLines(stream) {
  const decoder = new TextDecoder();
  let rest = "";
  for await (const chunk of stream) {
    const parts = (rest + decoder.decode(chunk, { stream: true })).split("\n");
    rest = parts.pop();
    for (const line of parts) if (line.trim()) yield line;
  }
  rest += decoder.decode();
  if (rest.trim()) yield rest;
}

export async function importTca(url, add) {
  const abort = new AbortController();
  const response = await fetch(url, { signal: AbortSignal.any([abort.signal, AbortSignal.timeout(8 * 60_000)]) });
  if (!response.ok) throw new Error(`TCA-004 HTTP ${response.status}`);
  let n = 0, bad = 0;
  try {
  for await (const line of jsonLines(Readable.fromWeb(response.body).pipe(createGunzip()))) {
    let row;
    try { row = JSON.parse(line); } catch { bad++; continue; }
    add(fromTca(row));
    n++;
  }
  } finally { abort.abort(); } // a half-read download would keep the build alive
  if (bad) console.warn("TCA_BAD_LINES", bad);
  return n;
}

/** Minimal streaming RFC 4180 parser: yields one object per row. */
export async function* csvRows(stream) {
  const decoder = new TextDecoder();
  let field = "", row = [], quoted = false, pending = false, header = null;
  const finish = () => {
    row.push(field); field = "";
    const out = row; row = [];
    if (!header) { header = out; return null; }
    return Object.fromEntries(header.map((key, i) => [key, out[i] ?? ""]));
  };
  for await (const chunk of stream) {
    const text = decoder.decode(chunk, { stream: true });
    for (const c of text) {
      if (pending) { pending = false; if (c === '"') { field += '"'; continue; } quoted = false; }
      if (quoted) { if (c === '"') pending = true; else field += c; continue; }
      if (c === '"' && !field) quoted = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n") { const r = finish(); if (r) yield r; }
      else if (c !== "\r") field += c;
    }
  }
  if (field || row.length) { const r = finish(); if (r) yield r; }
}

/** ShareChat (CC BY-NC 4.0, gated): only runs when the owner accepted the terms and set HF_TOKEN. */
export async function importShareChat(platform, token, add, flagged, maxRows = 120000) {
  const root = "https://huggingface.co/datasets/sharechat-corpus/ShareChat";
  const response = await fetch(`${root}/resolve/main/data/${platform}.csv`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`ShareChat ${platform} HTTP ${response.status}`);
  let current = null, messages = [], rows = 0;
  const flush = () => {
    if (current && !flagged.has(current)) add(makeRecord({
      id: `sc-${platform}-${current}`, label: platform.startsWith("grok") ? "grok" : platform, messages, source: "ShareChat",
      sourceUrl: root, sourceId: current, license: "CC-BY-NC-4.0", licenseUrl: "https://creativecommons.org/licenses/by-nc/4.0/"
    }));
    messages = [];
  };
  for await (const r of csvRows(response.body)) {
    if (r.conversation_id !== current) { flush(); current = r.conversation_id; if (rows >= maxRows) { current = null; break; } }
    rows++;
    const links = [...new Set(`${r.links || ""} ${r.source || ""}`.match(/https?:\/\/[^\s"',\]\[<>)}]+/g) || [])].slice(0, 12);
    messages.push({ role: r.role === "user" ? "user" : "assistant", content: r.plain_text, ...(r.thinking ? { thinking: r.thinking } : {}), ...(links.length ? { links } : {}) });
  }
  flush();
  return rows;
}
