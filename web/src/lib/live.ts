// Browses datasets straight from their publisher through the Hugging Face dataset viewer API.
// Nothing is stored by this site; rows are cleaned in the browser before display.
import type { ArchiveConversation } from "./archive";
import { redact, describe, detectLanguage } from "../../scripts/archive-transform.mjs";
import { familyOf } from "./families.mjs";

export const SOURCES = {
  wildchat: { dataset: "allenai/WildChat-4.8M", name: "WildChat 4.8M", total: 3199860, license: "ODC-BY-1.0", note: "ChatGPT" },
  tca: { dataset: "TheChatArchive/TCA-004", name: "TCA-004", total: 227192, license: "Per record, non-commercial", note: "Claude · Gemini · DeepSeek · Grok · Qwen · Llama…" }
} as const;
export type SourceKey = keyof typeof SOURCES;
export const PAGE_SIZE = 12;

export function toConversation(key: SourceKey, index: number, row: any): ArchiveConversation | null {
  const origin = row.sources?.[0] || {};
  const raw = (key === "tca" ? row.messages : row.conversation) || [];
  const messages = raw.filter((m: any) => typeof m?.content === "string" && m.content).map((m: any) => ({ role: String(m.role), content: redact(m.content) }));
  if (!messages.length) return null;
  const label = key === "tca" ? origin.model : row.model;
  const { title, summary } = describe(messages[0].content, "Conversation");
  return {
    id: `live:${key}:${index}`, model: familyOf(label), model_label: label || "", title, summary, messages,
    source: key === "tca" ? origin.dataset || "TCA-004" : SOURCES[key].dataset,
    source_url: `https://huggingface.co/datasets/${SOURCES[key].dataset}`,
    license: key === "tca" ? origin.license : SOURCES[key].license,
    language: detectLanguage(messages[0].content), tags: [], message_count: messages.length, quality_score: 0
  };
}

export async function fetchRows(key: SourceKey, offset: number, length: number = PAGE_SIZE, query = ""): Promise<{ rows: ArchiveConversation[]; total: number; partial: boolean }> {
  const url = new URL(`https://datasets-server.huggingface.co/${query ? "search" : "rows"}`);
  url.search = String(new URLSearchParams({ dataset: SOURCES[key].dataset, config: "default", split: "train", offset: String(offset), length: String(length), ...(query ? { query } : {}) }));
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Hugging Face HTTP ${response.status}`);
  const data = await response.json();
  return { rows: data.rows.map((r: any) => toConversation(key, r.row_idx, r.row)).filter(Boolean), total: data.num_rows_total ?? SOURCES[key].total, partial: !!data.partial };
}
