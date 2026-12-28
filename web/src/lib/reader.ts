import { contentHash } from "./fingerprint.mjs";
import { marked } from "marked";
import DOMPurify from "dompurify";
import katex from "katex";
import "katex/dist/katex.min.css";
import { loadConversation, type ArchiveConversation, type ArchiveMessage } from "./archive";
import { h, icon, logo, button, modelOf, store, toast, copyText, saveFile, FAVORITES, RECENT } from "./ui";
import { t, uiLang, LANGS } from "./i18n";
import { translate } from "./translate";

const PREVIEW_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">';
const PAGE = 30;
export const translateTarget = () => store.get<string>("oa-translate", LANGS.find(l => navigator.language.startsWith(l[0]))?.[0] ?? uiLang());

export function renderMarkdown(source: string): string {
  let html = marked.parse(source, { gfm: true, breaks: false }) as string;
  // Math only outside code: "$" is ordinary syntax in shell, JS and prices.
  html = html.split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/).map((part, i) => i % 2 ? part :
    part.replace(/\$\$([\s\S]+?)\$\$/g, (_m, tex: string) => katex.renderToString(tex, { displayMode: true, throwOnError: false }))
  ).join("");
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, FORBID_TAGS: ["style", "form", "input", "img"] });
}

function preview(lang: string, code: string) {
  const frame = h("iframe", { class: "preview-frame", sandbox: "allow-scripts", referrerpolicy: "no-referrer", title: t("Preview") });
  frame.setAttribute("sandbox", "allow-scripts");
  frame.srcdoc = PREVIEW_CSP + code;
  const box = h("dialog", { class: "sheet preview-sheet" });
  box.append(h("header", { class: "sheet-head" }, h("strong", {}, `${t("Sandboxed preview")} · ${lang}`), button("x", t("Close"), () => box.close())), frame);
  box.addEventListener("close", () => box.remove());
  document.body.append(box);
  box.showModal();
}

let highlighter: Promise<typeof import("shiki")> | null = null;
function decorateCode(root: HTMLElement) {
  for (const node of root.querySelectorAll<HTMLElement>("pre > code")) {
    const pre = node.parentElement!;
    const code = node.textContent || "";
    const lang = [...node.classList].find(c => c.startsWith("language-"))?.slice(9) || "text";
    const block = h("div", { class: "codeblock", dir: "ltr" }, h("div", { class: "code-head" }, h("span", {}, lang),
      h("div", { class: "code-tools" },
        button("copy", t("Copy"), () => void copyText(code)),
        button("download", t("Download"), () => saveFile(`snippet.${lang.replace(/\W/g, "") || "txt"}`, code)),
        /^(html|htm|svg)$/i.test(lang) && button("eye", t("Preview"), () => preview(lang, code)))));
    pre.replaceWith(block);
    block.append(pre);
    if (lang === "text") continue;
    highlighter ??= import("shiki");
    void highlighter.then(async shiki => {
      if (!(lang in shiki.bundledLanguages)) return;
      const holder = h("div");
      holder.innerHTML = DOMPurify.sanitize(await shiki.codeToHtml(code, { lang, themes: { light: "github-light", dark: "github-dark" }, defaultColor: false }));
      const painted = holder.querySelector("pre");
      if (painted) pre.replaceWith(painted);
    }).catch(() => {});
  }
}

function markdownBody(text: string) {
  const body = h("div", { class: "md", dir: "auto" });
  body.innerHTML = renderMarkdown(text);
  for (const el of body.querySelectorAll("p,li,h1,h2,h3,h4,td,blockquote")) el.setAttribute("dir", "auto");
  for (const a of body.querySelectorAll("a")) { a.target = "_blank"; a.rel = "noopener noreferrer nofollow"; }
  decorateCode(body);
  return body;
}

/** Reasoning kept by the source, either as its own field or as a leading <think> block. */
function splitThinking(m: ArchiveMessage) {
  const tagged = /^\s*<(think|thinking)>([\s\S]*?)<\/\1>/i.exec(m.content);
  return tagged ? { thinking: tagged[2], text: m.content.slice(tagged[0].length) } : { thinking: m.thinking || "", text: m.content };
}
const linksOf = (m: ArchiveMessage, text: string) => [...new Set([...(m.links || []), ...(text.replace(/```[\s\S]*?```/g, "").match(/https?:\/\/[^\s"'`<>)\]}]+/g) || [])])].slice(0, 8);
const hostname = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

function markdownExport(c: ArchiveConversation) {
  return `# ${c.title}\n\n${c.source} · ${c.license}\n${c.source_url || ""}\n\n` + c.messages.map(m => `## ${m.role}\n\n${m.content}`).join("\n\n");
}
const shareUrlOf = (c: ArchiveConversation) => c.id.startsWith("live:")
  ? `${location.origin}${location.pathname}?id=${encodeURIComponent(c.id)}`
  : `${location.origin}${import.meta.env.BASE_URL.replace(/\/?$/, "/")}${c.page ? `c/${c.id.replace(/[^\w-]/g, "-")}/` : `m/${c.model}/?id=${encodeURIComponent(c.id)}`}`;

function openInApp(c: ArchiveConversation) {
  const model = modelOf(c.model);
  const first = c.messages.find(m => m.role === "user")?.content || c.title;
  if (model.query && first.length < 1500) return void window.open(model.query + encodeURIComponent(first), "_blank", "noopener");
  void navigator.clipboard.writeText(first).then(() => toast(t("First prompt copied. Paste it there.")), () => undefined);
  window.open(model.app || c.source_url || "https://huggingface.co/", "_blank", "noopener");
}

export interface ReaderOptions { onClose?: () => void; onStep?: (step: number) => void; onMenu?: () => void }

export async function mountReader(host: HTMLElement, entry: ArchiveConversation, options: ReaderOptions = {}) {
  const ticket = String(Math.random());
  host.dataset.ticket = ticket;
  host.className = `chat-view skin-${entry.model}`;
  host.replaceChildren(h("div", { class: "reader-empty" }, h("span", { class: "spinner" }), h("p", {}, t("Loading…"))));
  let c: ArchiveConversation;
  try { c = await loadConversation(entry); }
  catch (error) {
    if (host.dataset.ticket === ticket) host.replaceChildren(h("div", { class: "reader-empty" }, h("p", {}, error instanceof Error ? error.message : t("Could not load")),
      options.onClose && h("button", { type: "button", class: "btn", onclick: options.onClose }, t("Close"))));
    return;
  }
  if (host.dataset.ticket !== ticket) return;
  const model = modelOf(c.model);
  const shareUrl = shareUrlOf(c);
  if (!c.id.startsWith("live:")) store.set(RECENT, [c.id, ...store.get<string[]>(RECENT, []).filter(x => x !== c.id)].slice(0, 9));
  speechSynthesis?.cancel();

  const favorite = button("heart", t("Favorite"), () => {
    const saved = store.get<string[]>(FAVORITES, []);
    const has = saved.includes(c.id);
    store.set(FAVORITES, has ? saved.filter(x => x !== c.id) : [...saved, c.id]);
    favorite.classList.toggle("on", !has);
    toast(has ? t("Removed") : t("Saved"));
  });
  favorite.classList.toggle("on", store.get<string[]>(FAVORITES, []).includes(c.id));

  const menu = h("div", { class: "menu", hidden: true });
  const item = (name: Parameters<typeof icon>[0], label: string, run: () => void) =>
    h("button", { type: "button", onclick: () => { menu.hidden = true; run(); } }, icon(name), label);
  const base = (c.id.replace(/\W+/g, "-")).slice(0, 60);
  menu.append(
    item("share", t("Share"), () => void (navigator.share ? navigator.share({ title: c.title, url: shareUrl }).catch(() => {}) : copyText(shareUrl))),
    item("link", t("Copy link"), () => void copyText(shareUrl)),
    item("copy", t("Copy") + " Markdown", () => void copyText(markdownExport(c))),
    item("download", "Markdown", () => saveFile(`${base}.md`, markdownExport(c))),
    item("download", "TXT", () => saveFile(`${base}.txt`, c.messages.map(m => `[${m.role}]\n${m.content}`).join("\n\n"))),
    item("download", "JSON", () => saveFile(`${base}.json`, JSON.stringify(c, null, 2))),
    item("download", "ZIP", async () => {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      zip.file("conversation.md", markdownExport(c));
      (c.artifacts || []).forEach((a, i) => zip.file(`files/${i + 1}-${a.filename.replace(/[\/\\]+/g, "_")}`, a.content));
      saveFile(`${base}.zip`, await zip.generateAsync({ type: "blob" }));
    }));

  const thread = h("div", { class: "thread" });
  const scroller = h("div", { class: "reader-scroll" });
  const progress = h("i", { class: "progress" });
  scroller.onscroll = () => { progress.style.inlineSize = `${100 * scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight)}%`; };

  let translating = false;
  const texts: { body: HTMLElement; original: string; translated?: Record<string, string> }[] = [];
  async function applyTranslation() {
    const target = translateTarget();
    for (const item of texts) {
      if (!translating || host.dataset.ticket !== ticket) return;
      if (item.body.dataset.lang === target) continue;
      item.translated ??= {};
      item.translated[target] ??= await translate(item.original, target);
      if (!translating) return;
      const next = markdownBody(item.translated[target]);
      next.className = item.body.className; next.dataset.lang = target;
      item.body.replaceWith(next); item.body = next;
    }
  }
  const translateName = () => `${t("Translate")} · ${LANGS.find(l => l[0] === translateTarget())?.[1] || ""}`;
  const translateButton = button("languages", translateName(), () => {
    translating = !translating;
    translateButton.classList.toggle("on", translating);
    translateButton.title = translating ? t("Original text") : translateName();
    translateButton.setAttribute("aria-label", translateButton.title);
    if (translating) {
      toast(t("Translation sends the text to Google Translate."));
      void applyTranslation().catch(() => { translating = false; translateButton.classList.remove("on"); toast(t("Translation failed")); });
    } else for (const item of texts) {
      const next = markdownBody(item.original);
      next.className = item.body.className;
      item.body.replaceWith(next); item.body = next;
    }
  });
  const appButton = button("external", t("Open in app"), () => openInApp(c), "icon-btn accent");

  let shown = 0;
  const more = h("button", { type: "button", class: "btn load-more", onclick: () => { grow(shown + PAGE); if (translating) void applyTranslation().catch(() => toast(t("Translation failed"))); } });
  function grow(target: number) {
    for (; shown < Math.min(target, c.messages.length); shown++) more.before(bubble(c.messages[shown], shown));
    more.hidden = shown >= c.messages.length;
    more.textContent = `${t("Show more")} (${c.messages.length - shown})`;
  }
  const jump = (i: number) => {
    grow(i + 1);
    side.classList.remove("open");
    thread.querySelector(`[data-index="${i}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  function bubble(m: ArchiveMessage, i: number) {
    const role = String(m.role).toLowerCase();
    const mine = role === "user";
    const { thinking, text } = mine ? { thinking: "", text: m.content } : splitThinking(m);
    const body = markdownBody(text || "");
    texts.push({ body, original: text || "" });
    const links = mine ? [] : linksOf(m, text || "");
    const card = h("article", { class: `msg ${mine ? "user" : "bot"}`, "data-index": i, "data-role": role });
    const actions = h("div", { class: "msg-actions" },
      button("copy", t("Copy"), () => void copyText(m.content)),
      !mine && button("volume", t("Read aloud"), () => {
        if (speechSynthesis.speaking) return speechSynthesis.cancel();
        const current = card.querySelector<HTMLElement>(".msg-main > .md")!;
        const speech = new SpeechSynthesisUtterance((current.innerText || "").slice(0, 3000));
        speech.lang = current.dataset.lang || (c.language && c.language !== "und" ? c.language : "en");
        speechSynthesis.speak(speech);
      }),
      mine && button("message", t("Show reply"), () => {
        grow(i + 3);
        for (let n = card.nextElementSibling as HTMLElement | null; n?.classList.contains("msg") && n.dataset.role !== "user"; n = n.nextElementSibling as HTMLElement | null) n.classList.toggle("peek");
      }, "icon-btn reply"));
    if ((text || "").length > 2500) {
      body.classList.add("folded");
      const unfold = h("button", { type: "button", class: "btn small", onclick: () => { card.querySelector(".folded")?.classList.remove("folded"); unfold.remove(); } }, t("Show full message"));
      actions.prepend(unfold);
    }
    card.append(
      h("span", { class: "avatar" }, mine ? icon("user") : logo(c.model)),
      h("div", { class: "msg-main" },
        h("span", { class: "who" }, mine ? t("User") : c.model_label || model.name),
        thinking && h("details", { class: "thinking" }, h("summary", {}, icon("brain"), t("Thinking")), markdownBody(thinking)),
        links.length > 0 && h("div", { class: "cites" }, h("b", {}, icon("globe"), t("Sources")), ...links.map((url, n) =>
          h("a", { href: url, target: "_blank", rel: "noopener noreferrer nofollow" }, h("i", {}, String(n + 1)), hostname(url)))),
        body, actions));
    return card;
  }

  const questions = c.messages.map((m, i) => ({ m, i })).filter(x => x.m.role === "user");
  const files = c.artifacts || [];
  const side = h("aside", { class: "reader-side" },
    h("h3", {}, t("Questions"), h("b", {}, String(questions.length))),
    h("ol", { class: "toc" }, ...questions.map(q => h("li", {}, h("button", { type: "button", dir: "auto", onclick: () => jump(q.i) }, q.m.content.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\s+/g, " ").trim().slice(0, 70) || "…")))),
    h("h3", {}, t("Files"), h("b", {}, String(files.length))),
    h("ul", { class: "files" }, ...files.map(a => h("li", {}, icon("file"), h("span", { dir: "ltr" }, a.filename),
      button("copy", t("Copy"), () => void copyText(a.content)),
      button("download", t("Download"), () => saveFile(a.filename, a.content)),
      /^(html|htm|svg)$/i.test(a.language) && button("eye", t("Preview"), () => preview(a.language, a.content))))));

  const journey = button("route", t("Prompt journey"), () => {
    const on = thread.classList.toggle("journey");
    journey.classList.toggle("on", on);
    side.classList.remove("open");
    if (on) grow(c.messages.length);
  }, "chip");
  side.prepend(h("div", { class: "chips" }, journey,
    c.source_url?.startsWith("https://") && h("a", { class: "chip", href: c.source_url, target: "_blank", rel: "noopener noreferrer nofollow" }, icon("external"), h("span", {}, t("Original source")))));

  // Attribution stays with every conversation (the licenses require it), but below it, not above.
  thread.append(more);
  // The fingerprint is recomputed here from the original text on screen, not just echoed.
  const proof = c.content_hash && h("button", { type: "button", class: "fingerprint", title: `SHA-256 ${c.content_hash}`,
    onclick: () => void copyText(c.content_hash!) }, h("bdi", {}, `SHA-256 ${c.content_hash.slice(0, 12)}…`), h("span", {}));
  if (proof) void contentHash(c.messages).then(actual => {
    const ok = actual === c.content_hash;
    proof.classList.add(ok ? "ok" : "bad");
    proof.lastElementChild!.textContent = ok ? `✓ ${t("Matches the archived text")}` : `✗ ${t("Does not match the archived text")}`;
  }).catch(() => {});
  scroller.append(thread, h("p", { class: "provenance" }, h("bdi", {}, `${c.source} · ${c.license || ""}`), " · ", `${t("Read-only archive · not affiliated with")} ${model.maker}`), proof || "");

  host.replaceChildren(
    h("header", { class: "reader-head" },
      options.onClose ? button("x", t("Close"), options.onClose) : options.onMenu && button("menu", t("Conversation list"), options.onMenu, "icon-btn menu-toggle"),
      h("div", { class: "reader-model" }, logo(c.model), h("div", {}, h("strong", {}, model.name), h("small", {}, `${c.message_count} ${t("messages")}`))),
      h("div", { class: "head-actions" },
        options.onStep && button("prev", t("Previous"), () => options.onStep!(-1), "icon-btn nav-step"),
        options.onStep && button("next", t("Next"), () => options.onStep!(1), "icon-btn nav-step"),
        translateButton, appButton, favorite,
        button("home", t("Home"), () => { location.href = `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}${location.pathname.includes("/ar/") ? "ar/" : ""}`; }),
        button("download", t("Export"), () => { menu.hidden = !menu.hidden; })),
      menu, progress),
    h("div", { class: "reader-body" }, scroller, side));
  const sideItem = item("panel", `${t("Questions")} · ${t("Files")}`, () => side.classList.toggle("open"));
  sideItem.className = "side-toggle";
  menu.append(sideItem);
  scroller.onclick = () => side.classList.remove("open");
  grow(PAGE);
}
