import { base, loadManifest, loadAll, loadModel, findEntry, type ArchiveConversation, type ArchiveManifest } from "./archive";
import { mountReader } from "./reader";
import { h, icon, logo, models, modelOf, categories, store, button, FAVORITES, RECENT } from "./ui";
import { t, uiLang } from "./i18n";
import { fetchRows, SOURCES, PAGE_SIZE, type SourceKey } from "./live";

export const normalize = (s: string) =>
  s.normalize("NFKC").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

const LANG_NAMES: Record<string, string> = { ar: "العربية", en: "English", zh: "中文", ru: "Русский", und: "—" };
const categoryOf = (d: ArchiveConversation) => ["completed-project", "design-frontend", "research-analysis", "prompt-engineering", "programming"].find(c => d.tags?.includes(c)) ?? "programming";
const route = (path: string) => base + (location.pathname.slice(base.length).match(/^(ar|en)\//)?.[0] ?? "") + path;
const nf = (n: number) => n.toLocaleString("en");

/* ---------- Opening conversations ---------- */
const live = new Map<string, ArchiveConversation>();
async function resolve(id: string): Promise<ArchiveConversation | undefined> {
  if (live.has(id)) return live.get(id);
  const match = /^live:(wildchat|tca):(\d+)$/.exec(id);
  if (match) return (await fetchRows(match[1] as SourceKey, Number(match[2]), 1)).rows[0];
  return findEntry(id);
}
const setParam = (id: string | null, push: boolean) => {
  const url = new URL(location.href);
  if (id) url.searchParams.set("id", id); else url.searchParams.delete("id");
  history[push ? "pushState" : "replaceState"]({}, "", url);
};
const notFound = (host: HTMLElement, close?: () => void) => {
  host.dataset.ticket = "";
  host.replaceChildren(h("div", { class: "reader-empty" }, icon("search"), h("p", {}, t("This conversation is not in the current archive.")),
    close && h("button", { type: "button", class: "btn primary", onclick: close }, t("Close"))));
};

function modalReader() {
  const dialog = document.getElementById("reader") as HTMLDialogElement;
  const host = h("div", { class: "chat-view" });
  dialog.replaceChildren(host);
  let list: ArchiveConversation[] = [], pushed = false;
  const show = async (entry: ArchiveConversation | undefined, id: string) => {
    if (!dialog.open) dialog.showModal();
    if (!entry) return notFound(host, () => dialog.close());
    const at = list.findIndex(d => d.id === id);
    await mountReader(host, entry, {
      onClose: () => dialog.close(),
      onStep: at < 0 ? undefined : step => { const d = list[at + step]; if (d) { setParam(d.id, false); void show(d, d.id); } }
    });
  };
  const openId = async (id: string) => {
    if (!dialog.open) dialog.showModal();
    try { await show(list.find(d => d.id === id) ?? await resolve(id), id); } catch { notFound(host, () => dialog.close()); }
  };
  dialog.addEventListener("close", () => {
    host.dataset.ticket = "";
    speechSynthesis?.cancel();
    if (!new URLSearchParams(location.search).has("id")) return;
    if (pushed) { pushed = false; history.back(); } else setParam(null, false);
  });
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  addEventListener("popstate", () => {
    const id = new URLSearchParams(location.search).get("id");
    if (id) void openId(id); else if (dialog.open) { pushed = false; dialog.close(); }
  });
  return {
    openId,
    open(entry: ArchiveConversation, from: ArchiveConversation[]) { list = from; setParam(entry.id, true); pushed = true; void show(entry, entry.id); }
  };
}

/* ---------- Shared pieces ---------- */
type Open = (d: ArchiveConversation, from: ArchiveConversation[]) => void;
function card(d: ArchiveConversation, from: ArchiveConversation[], open: Open) {
  const category = categories[categoryOf(d)];
  return h("button", { type: "button", class: "chat-card", onclick: () => open(d, from), style: `--c:${modelOf(d.model).color}` },
    h("span", { class: "card-top" }, logo(d.model), h("span", {}, modelOf(d.model).name), h("span", { class: "tag", style: `--c:${category.color}` }, icon(category.icon), t(category.label))),
    h("strong", { dir: "auto" }, d.title),
    h("span", { class: "summary", dir: "auto" }, d.summary),
    h("span", { class: "card-meta" },
      h("span", {}, icon("message"), String(d.message_count)),
      !!d.code_block_count && h("span", {}, icon("code"), String(d.code_block_count)),
      d.has_artifacts && h("span", {}, icon("file"), t("Files")),
      d.has_thinking && h("span", {}, icon("brain"), t("Thinking"))));
}
function grid(rows: ArchiveConversation[], open: Open, limit = 24) {
  const wrap = h("div", { class: "cards" });
  let shown = 0;
  const more = h("button", { type: "button", class: "btn load-more", onclick: () => grow() }, t("Show more"));
  const grow = () => { wrap.append(...rows.slice(shown, shown += limit).map(d => card(d, rows, open))); more.hidden = shown >= rows.length; };
  grow();
  return h("div", {}, wrap, more);
}
const heading = (text: string, href?: string) => h("div", { class: "section-head" }, h("h2", {}, text), href && h("a", { href }, t("View all")));
const loading = () => h("div", { class: "skeleton" }, h("i"), h("i"), h("i"));
const empty = (text: string) => h("div", { class: "empty glass" }, icon("search"), h("p", {}, text));

/* ---------- Views ---------- */
async function home(root: HTMLElement, manifest: ArchiveManifest, open: Open) {
  const input = h("input", { type: "search", name: "q", dir: "auto", placeholder: t("Search a problem, technology or file…"), "aria-label": t("Search") });
  const surprise = button("dice", t("Surprise me"), async () => {
    const ids = Object.keys(manifest.models);
    const rows = await loadModel(ids[Math.floor(Math.random() * ids.length)]);
    if (rows.length) open(rows[Math.floor(Math.random() * rows.length)], rows);
  }, "btn pill");
  const showIntro = () => void import("./intro").then(m => m.openIntro()).catch(() => document.documentElement.classList.remove("intro-pending"));
  const backButton = h("button", { type: "button", class: "btn small back-intro", onclick: showIntro }, icon(uiLang() === "ar" ? "prev" : "next"), h("span", {}, t("Back")));
  const hero = h("section", { class: "hero" }, backButton,
    h("img", { class: "hero-mark", src: `${base}favicon.svg`, alt: "Codex log", width: "88", height: "88" }),
    h("h1", {}, t("Real conversations with every AI")),
    h("p", {}, t("Read the prompts, follow the fixes, take the files.")),
    h("form", { class: "searchbar glass", action: route("search/") }, icon("search"), input, h("button", { class: "btn primary" }, t("Search"))),
    surprise,
    h("div", { class: "stats" }, ...([[manifest.conversation_count, "conversations"], [manifest.message_count, "messages"], [manifest.project_count, "with files"]] as const)
      .map(([n, label]) => h("div", { class: "stat glass" }, h("b", {}, nf(n)), h("span", {}, t(label))))));

  const available = Object.keys(models).filter(id => manifest.models[id]);
  const rest = Object.keys(models).filter(id => !manifest.models[id] && id !== "other");
  const tile = (id: string, off = false) => h("a", { class: `model${off ? " off" : ""}`, href: route(`m/${id}/`), style: `--c:${models[id].color}` },
    logo(id), h("strong", {}, models[id].name), h("small", {}, off ? models[id].maker : `${nf(manifest.models[id].count)} ${t("conversations")}`));
  const modelGrid = h("div", { class: "models" }, ...available.map(id => tile(id)), ...rest.map(id => tile(id, true)));

  const liveBanner = h("a", { class: "live-banner glass", href: route("live/") }, icon("library"),
    h("span", {}, h("strong", {}, `${t("Live library")} · ${nf(SOURCES.wildchat.total + SOURCES.tca.total)}`), h("small", {}, t("Millions more, read directly from the publisher."))), icon(uiLang() === "ar" ? "next" : "prev"));
  const categoryGrid = h("div", { class: "categories" }, ...Object.entries(categories).map(([id, c]) =>
    h("a", { class: "category glass", href: route(`search/?category=${id}`), style: `--c:${c.color}` }, h("span", { class: "badge" }, icon(c.icon)), h("strong", {}, t(c.label)))));

  const recentBox = h("div");
  const picks = manifest.featured.filter(d => uiLang() === "ar" || d.language !== "ar");
  const daily = picks[Math.floor(Date.now() / 864e5) % (picks.length || 1)];
  const today = daily ? [heading(t("Conversation of the day")), h("div", { class: "today" }, card(daily, picks, open))] : [];
  const shelf = ([["file", "Built with files", "projects/"], ["message", "Longest conversations", "search/?sort=long"]] as const)
    .map(([name, label, href]) => h("a", { class: "category glass", href: route(href), style: "--c:var(--c-accent)" }, h("span", { class: "badge" }, icon(name)), h("strong", {}, t(label))));
  root.replaceChildren(hero, ...today, heading(t("Collections")), h("div", { class: "categories" }, ...shelf), heading(t("Models")), modelGrid, liveBanner, heading(t("Categories")), categoryGrid, recentBox,
    heading(t("Picked conversations"), route("search/")), grid(picks, open, 9));
  if (manifest.corpus_version) root.append(h("p", { class: "corpus" }, `${t("Archive version")} `,
    h("a", { href: `${base}archive/fingerprints.txt`, title: `SHA-256 ${manifest.corpus_version}` }, h("bdi", {}, manifest.corpus_version.slice(0, 12)))));

  if (!store.get("oa-intro-seen", 0)) showIntro();
  const recent = store.get<string[]>(RECENT, []).slice(0, 3);
  if (recent.length) {
    const found = (await Promise.all(recent.map(findEntry))).filter(Boolean) as ArchiveConversation[];
    if (found.length) recentBox.append(heading(t("Continue reading")), grid(found, open));
  }
}

async function browse(root: HTMLElement, open: Open, projects: boolean) {
  root.replaceChildren(loading());
  const docs = await loadAll();
  const hay = new Map(docs.map(d => [d, normalize(`${d.title} ${d.summary} ${d.model_label} ${d.tags.join(" ")}`)]));
  const asked = new URLSearchParams(location.search);
  const memory = `oa-filters-${projects ? "projects" : "search"}`;
  const params = asked.size ? asked : new URLSearchParams(store.get<string>(memory, ""));
  const input = h("input", { type: "search", dir: "auto", value: params.get("q") || "", placeholder: t("Search a problem, technology or file…"), "aria-label": t("Search") });
  const state: Record<string, string> = { model: params.get("model") || "", category: params.get("category") || "", language: params.get("lang") || "", sort: params.get("sort") || "quality" };
  const select = (key: string, options: [string, string][]) => {
    const el = h("select", { "aria-label": key, class: "glass" }, ...options.map(([value, text]) => h("option", { value }, text)));
    el.value = state[key]; el.onchange = () => { state[key] = el.value; render(); };
    return el;
  };
  const filters = h("div", { class: "filters" },
    select("model", [["", t("All models")], ...Object.keys(models).filter(m => docs.some(d => d.model === m)).map(m => [m, models[m].name] as [string, string])]),
    select("category", [["", t("All categories")], ...Object.entries(categories).map(([id, c]) => [id, t(c.label)] as [string, string])]),
    select("language", [["", t("All languages")], ...["ar", "en", "zh", "ru"].filter(l => docs.some(d => d.language === l)).map(l => [l, LANG_NAMES[l]] as [string, string])]),
    select("sort", [["quality", t("Top quality")], ["long", t("Longest")], ["short", t("Shortest")]]));
  const count = h("p", { class: "count" });
  const results = h("div");
  function render() {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    let rows = docs.filter(d => (!projects || d.has_artifacts) && (!state.model || d.model === state.model) && (!state.category || d.tags.includes(state.category))
      && (!state.language || d.language === state.language) && terms.every(term => hay.get(d)!.includes(term)));
    if (state.sort !== "quality") rows = [...rows].sort((a, b) => (a.message_count - b.message_count) * (state.sort === "long" ? -1 : 1));
    store.set(memory, new URLSearchParams(Object.entries({ q: input.value.trim(), model: state.model, category: state.category, lang: state.language, sort: state.sort }).filter(([, v]) => v && v !== "quality")).toString());
    count.textContent = `${nf(rows.length)} ${t("conversations")}`;
    results.replaceChildren(rows.length ? grid(rows, open) : empty(t("No results.")));
  }
  const beyond = h("a", { class: "btn pill", onclick: () => { beyond.href = `${route("live/")}?q=${encodeURIComponent(input.value.trim())}`; }, href: route("live/") }, icon("library"), h("span", {}, t("Search millions in the live library")));
  let timer = 0;
  input.oninput = () => { clearTimeout(timer); timer = window.setTimeout(render, 150); };
  root.replaceChildren(h("h1", { class: "page-title" }, projects ? t("Projects") : t("Explore")),
    h("div", { class: "searchbar glass" }, icon("search"), input), filters, count, results, beyond);
  render();
}

async function collection(root: HTMLElement, open: Open) {
  root.replaceChildren(loading());
  const found = (await Promise.all(store.get<string[]>(FAVORITES, []).map(id => resolve(id).catch(() => undefined)))).filter(Boolean) as ArchiveConversation[];
  found.forEach(d => d.id.startsWith("live:") && live.set(d.id, d));
  root.replaceChildren(h("h1", { class: "page-title" }, t("Collection")), h("p", { class: "count" }, t("Saved on this device only.")),
    found.length ? grid(found, open) : empty(t("Tap the heart inside a conversation to keep it here.")));
}

function library(root: HTMLElement, open: Open) {
  const params = new URLSearchParams(location.search);
  let source: SourceKey = params.get("source") === "wildchat" ? "wildchat" : "tca";
  let query = params.get("q") || "", family = params.get("model") || "", page = 0, request = 0, total: number = SOURCES[source].total;
  const results = h("div"), status = h("p", { class: "count" }), label = h("b");
  const input = h("input", { type: "search", dir: "auto", value: query, placeholder: t("Search millions of conversations…"), "aria-label": t("Search") });
  const size = () => (family ? 100 : PAGE_SIZE);
  const last = () => Math.max(0, Math.ceil(total / size()) - 1);
  const toggle = (text: string, on: () => boolean, run: () => void) => {
    const el = h("button", { type: "button", class: "chip", onclick: () => { run(); page = 0; void load(); } }, text);
    return { el, sync: () => el.classList.toggle("on", on()) };
  };
  const tabs = h("div", { class: "tabs" }, ...(Object.keys(SOURCES) as SourceKey[]).map(key => h("button", {
    type: "button", class: "source glass", "data-key": key, onclick: () => { source = key; family = ""; page = 0; void load(); }
  }, h("strong", {}, SOURCES[key].name), h("span", {}, `${nf(SOURCES[key].total)} ${t("conversations")}`), h("small", {}, `${SOURCES[key].note} · ${SOURCES[key].license}`))));
  // TCA-004 nests the model name, so a model chip searches its name and keeps the matching rows.
  const familyChips = ["claude", "gemini", "deepseek", "grok", "qwen", "llama", "mistral"].map(id => toggle(models[id].name, () => family === id,
    () => { family = family === id ? "" : id; query = input.value = ""; }));
  const modelRow = h("div", { class: "chips" }, ...familyChips.map(c => c.el));
  const topics = ["python", "website", "marketing", "business plan", ...(uiLang() === "ar" ? ["تصميم", "تسويق", "برمجة"] : [])].map(word => toggle(word, () => query === word,
    () => { query = input.value = query === word ? "" : word; family = ""; }));
  const go = (next: number) => { page = Math.max(0, Math.min(last(), next)); void load(); };
  const pager = h("div", { class: "pager" }, button("prev", t("Previous"), () => go(page - 1)), label, button("next", t("Next"), () => go(page + 1)),
    button("dice", t("Random page"), () => go(Math.floor(Math.random() * (last() + 1))), "btn pill"));
  const form = h("form", { class: "searchbar glass", onsubmit: (e: Event) => { e.preventDefault(); query = input.value.trim(); family = ""; page = 0; void load(); } },
    icon("search"), input, h("button", { type: "submit", class: "btn primary" }, t("Search")));
  async function load() {
    const mine = ++request;
    for (const tab of tabs.children) tab.classList.toggle("on", (tab as HTMLElement).dataset.key === source);
    [...familyChips, ...topics].forEach(c => c.sync());
    modelRow.hidden = source !== "tca";
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (family) next.set("model", family);
    if (source !== "tca") next.set("source", source);
    history.replaceState(history.state, "", `${location.pathname}${next.size ? `?${next}` : ""}`);
    status.textContent = "";
    results.replaceChildren(loading());
    try {
      const found = await fetchRows(source, page * size(), size(), family ? models[family].name : query);
      if (mine !== request) return;
      total = found.total;
      const rows = family ? found.rows.filter(d => d.model === family) : found.rows;
      rows.forEach(d => live.set(d.id, d));
      label.textContent = `${t("Page")} ${nf(page + 1)} / ${nf(last() + 1)}`;
      if (query && !family) status.textContent = `${nf(total)} ${t("results")}${found.partial ? ` · ${t("Search covers part of this dataset.")}` : ""}`;
      results.replaceChildren(rows.length ? grid(rows, open, rows.length) : empty(t("No results.")));
    } catch (error) {
      if (mine !== request) return;
      results.replaceChildren(h("div", { class: "empty glass" }, icon("search"), h("p", {}, `${t("Could not load")} (${error instanceof Error ? error.message : ""})`),
        h("button", { type: "button", class: "btn", onclick: () => void load() }, t("Try again"))));
    }
  }
  root.replaceChildren(h("h1", { class: "page-title" }, t("Live library")), h("p", { class: "count" }, `${t("Millions more, read directly from the publisher.")} ${t("These rows are not reviewed. Content is shown as published.")}`),
    form, tabs, modelRow, h("div", { class: "chips" }, ...topics.map(c => c.el)), status, results, pager);
  void load();
}

/* ---------- One model's own interface ---------- */
async function modelApp(root: HTMLElement, id: string) {
  const model = modelOf(id);
  const main = h("div", { class: "chat-view" });
  const list = h("div", { class: "side-list" });
  const search = h("input", { type: "search", dir: "auto", placeholder: t("Search"), "aria-label": t("Search") });
  const shade = h("button", { type: "button", class: "shade", "aria-label": t("Close"), onclick: () => shell.classList.remove("open") });
  const sidebar = h("aside", { class: "side" },
    h("div", { class: "side-head" }, h("a", { class: "icon-btn", href: route(""), title: t("Home"), "aria-label": t("Home") }, icon("home")), logo(id), h("strong", {}, model.name), button("x", t("Close"), () => shell.classList.remove("open"), "icon-btn side-close")),
    button("wand", t("Start with one of these"), () => { setParam(null, false); welcome(); shell.classList.remove("open"); }, "btn new-chat"),
    h("div", { class: "side-search" }, icon("search"), search), list);
  const shell = h("div", { class: `model-shell skin-${id}` }, sidebar, shade, main);
  root.replaceChildren(shell);
  list.append(loading());
  const docs = await loadModel(id);
  let rows = docs, shown = 0;
  const toggle = () => shell.classList.toggle("open");

  async function open(entry: ArchiveConversation) {
    shell.classList.remove("open");
    for (const b of list.children) b.classList.toggle("on", (b as HTMLElement).dataset.id === entry.id);
    const at = rows.findIndex(d => d.id === entry.id);
    await mountReader(main, entry, { onMenu: toggle, onStep: at < 0 ? undefined : step => { const d = rows[at + step]; if (d) { setParam(d.id, false); void open(d); } } });
    main.classList.add("chat-view", `skin-${id}`);
  }
  const pick = (d: ArchiveConversation) => { setParam(d.id, true); void open(d); };

  const more = h("button", { type: "button", class: "btn small load-more", onclick: () => grow() }, t("Show more"));
  function grow() {
    more.before(...rows.slice(shown, shown += 40).map(d => h("button", { type: "button", dir: "auto", "data-id": d.id, title: d.title, onclick: () => pick(d) }, d.title)));
    more.hidden = shown >= rows.length;
  }
  function refresh() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    rows = docs.filter(d => terms.every(term => normalize(`${d.title} ${d.summary}`).includes(term)));
    shown = 0; list.replaceChildren(more); grow();
  }
  search.oninput = refresh;

  function welcome() {
    main.dataset.ticket = "";
    main.className = `chat-view skin-${id}`;
    const starters = docs.filter(d => ["ar", "en"].includes(d.language || "")).slice(0, 40).sort(() => Math.random() - 0.5).slice(0, 4);
    main.replaceChildren(
      h("header", { class: "reader-head" }, button("menu", t("Conversation list"), toggle, "icon-btn menu-toggle"),
        h("div", { class: "reader-model" }, h("div", {}, h("strong", {}, model.name), h("small", {}, `${nf(docs.length)} ${t("conversations")}`))),
        h("div", { class: "head-actions" }, model.app && h("a", { class: "icon-btn accent", href: model.app, target: "_blank", rel: "noopener noreferrer", title: t("Open in app"), "aria-label": t("Open in app") }, icon("external")), button("theme", t("Theme"), () => document.getElementById("theme-toggle")!.click()), button("settings", t("Settings"), () => document.getElementById("settings-open")!.click()))),
      h("div", { class: "welcome" }, logo(id), h("h1", {}, docs.length ? t("How can this archive help you?") : t("No conversations for this model yet.")),
        h("div", { class: "starters" }, ...starters.map(d => h("button", { type: "button", onclick: () => pick(d) }, icon(categories[categoryOf(d)].icon), h("span", { dir: "auto" }, d.title)))),
        !docs.length && h("a", { class: "btn primary", href: route("live/") }, t("Live library"))),
      h("p", { class: "provenance" }, `${t("Read-only archive · not affiliated with")} ${model.maker}`));
  }

  refresh();
  const route_ = async () => {
    const wanted = new URLSearchParams(location.search).get("id");
    if (!wanted) return welcome();
    const entry = docs.find(d => d.id === wanted || d.source_record_id === wanted);
    if (entry) await open(entry); else { welcome(); }
  };
  addEventListener("popstate", () => void route_());
  await route_();
}

export async function startApp(root: HTMLElement) {
  const view = root.dataset.view || "home";
  try {
    if (view === "model") return await modelApp(root, root.dataset.model!);
    const manifest = await loadManifest();
    const reader = modalReader();
    const open: Open = (d, from) => reader.open(d, from);
    // Links shared before the model pages existed keep working.
    const wanted = new URLSearchParams(location.search).get("id");
    if (wanted) void reader.openId(wanted);
    if (view === "home") await home(root, manifest, open);
    else if (view === "collection") await collection(root, open);
    else if (view === "live") library(root, open);
    else await browse(root, open, view === "projects");
  } catch (error) {
    root.replaceChildren(empty(error instanceof Error ? error.message : t("Could not load")));
  }
}
