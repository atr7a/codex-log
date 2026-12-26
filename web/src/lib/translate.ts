// Free Google Translate endpoint; only used when the reader asks for a translation.
async function piece(text: string, target: string): Promise<string> {
  const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&dt=t&tl=" + encodeURIComponent(target === "zh" ? "zh-CN" : target) + "&q=" + encodeURIComponent(text);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Translation HTTP ${response.status}`);
  const data = await response.json();
  return data[0].map((part: [string]) => part[0] || "").join("");
}
function chunks(text: string, max = 1200): string[] {
  const out: string[] = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf("\n", max);
    if (cut < max / 2) cut = rest.lastIndexOf(" ", max);
    if (cut < max / 2) cut = max;
    out.push(rest.slice(0, cut)); rest = rest.slice(cut);
  }
  if (rest) out.push(rest);
  return out;
}
/** Translates prose and leaves fenced code exactly as written. */
export async function translate(text: string, target: string): Promise<string> {
  const parts = text.split(/(```[\s\S]*?```)/g);
  const done: string[] = [];
  for (const part of parts) {
    if (!part || part.startsWith("```") || !part.trim()) { done.push(part); continue; }
    for (const c of chunks(part)) {
      const lead = c.match(/^\s*/)![0], tail = c.match(/\s*$/)![0];
      done.push(lead + await piece(c.trim(), target) + tail);
    }
  }
  return done.join("");
}
