export interface ArchiveMessage { role: string; content: string; thinking?: string; links?: string[] }
export interface ArchiveConversation {
  id: string; slug?: string; model: string; model_label?: string; title: string; summary: string; shard?: string;
  source: string; source_url?: string; language?: string; tags: string[];
  page?: boolean; content_hash?: string; source_record_id?: string; license?: string; license_url?: string; code_block_count?: number;
  message_count: number; quality_score: number; has_artifacts?: boolean; has_thinking?: boolean;
  messages: ArchiveMessage[]; artifacts?: { filename: string; language: string; content: string }[];
}
export interface ArchiveManifest {
  corpus_version?: string; schema_version: string; status?: "available" | "no-release"; generated_at: string;
  assets: { shards: Record<string, string> }; checksums: Record<string, string>;
  models: Record<string, { count: number; index: string }>; featured: ArchiveConversation[];
  languages: Record<string, number>; conversation_count: number; message_count: number; project_count: number;
}
const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export { base };

let manifestPromise: Promise<ArchiveManifest> | undefined;
export function loadManifest(): Promise<ArchiveManifest> {
  return manifestPromise ??= fetch(base + "archive/manifest.json").then(response => {
    if (!response.ok) throw new Error(`Archive manifest unavailable (HTTP ${response.status}).`);
    return response.json() as Promise<ArchiveManifest>;
  });
}

async function verifyReleaseAsset(url: string, blob: Blob, manifest: ArchiveManifest): Promise<void> {
  const assetName = decodeURIComponent(new URL(url, window.location.origin).pathname.split("/").pop() || "");
  const expected = manifest.checksums?.[assetName];
  if (!expected) throw new Error("No checksum for " + assetName);
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  const actual = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
  if (actual !== expected.toLowerCase()) throw new Error("SHA-256 verification failed for " + assetName);
}

async function gzJson<T>(url: string, manifest: ArchiveManifest): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Archive file unavailable (HTTP ${response.status}).`);
  let payload: Blob = await response.blob();
  // Some hosts decompress .gz in transit; only the stored bytes can be checksummed.
  const magic = new Uint8Array(await payload.slice(0, 2).arrayBuffer());
  if (magic[0] === 0x1f && magic[1] === 0x8b) {
    await verifyReleaseAsset(url, payload, manifest);
    if (!("DecompressionStream" in globalThis)) throw new Error("This browser cannot decompress the archive.");
    payload = await new Response(payload.stream().pipeThrough(new DecompressionStream("gzip"))).blob();
  }
  return JSON.parse(await payload.text()) as T;
}

const cache = new Map<string, Promise<ArchiveConversation[]>>();
export async function loadModel(model: string): Promise<ArchiveConversation[]> {
  const manifest = await loadManifest();
  const entry = manifest.models[model];
  if (!entry) return [];
  if (!cache.has(model)) cache.set(model, gzJson<{ documents: ArchiveConversation[] }>(entry.index, manifest).then(d => d.documents));
  return cache.get(model)!;
}
export async function loadAll(): Promise<ArchiveConversation[]> {
  const manifest = await loadManifest();
  const lists = await Promise.all(Object.keys(manifest.models).map(loadModel));
  return lists.flat().sort((a, b) => b.quality_score - a.quality_score);
}
export async function loadConversation(entry: ArchiveConversation): Promise<ArchiveConversation> {
  if (entry.messages?.length) return entry;
  const manifest = await loadManifest();
  const asset = manifest.assets.shards[entry.shard || ""];
  if (!asset) throw new Error("Conversation shard is missing.");
  const found = (await gzJson<ArchiveConversation[]>(asset, manifest)).find(row => row.id === entry.id);
  if (!found) throw new Error("Conversation is not in its shard.");
  return { ...entry, ...found };
}
/** Finds an id (or legacy source id) without downloading every index when the id tells us nothing. */
export async function findEntry(id: string): Promise<ArchiveConversation | undefined> {
  const manifest = await loadManifest();
  const hit = manifest.featured.find(d => d.id === id);
  if (hit) return hit;
  for (const model of Object.keys(manifest.models)) {
    const found = (await loadModel(model)).find(d => d.id === id || d.source_record_id === id);
    if (found) return found;
  }
}
