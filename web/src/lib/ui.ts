import search from "lucide-static/icons/search.svg?raw";
import home from "lucide-static/icons/house.svg?raw";
import layers from "lucide-static/icons/layers.svg?raw";
import heart from "lucide-static/icons/heart.svg?raw";
import library from "lucide-static/icons/library-big.svg?raw";
import settings from "lucide-static/icons/settings.svg?raw";
import theme from "lucide-static/icons/sun-moon.svg?raw";
import x from "lucide-static/icons/x.svg?raw";
import copy from "lucide-static/icons/copy.svg?raw";
import link from "lucide-static/icons/link.svg?raw";
import download from "lucide-static/icons/download.svg?raw";
import eye from "lucide-static/icons/eye.svg?raw";
import route from "lucide-static/icons/route.svg?raw";
import panel from "lucide-static/icons/panel-right.svg?raw";
import menu from "lucide-static/icons/menu.svg?raw";
import prev from "lucide-static/icons/chevron-right.svg?raw";
import next from "lucide-static/icons/chevron-left.svg?raw";
import file from "lucide-static/icons/file-code-2.svg?raw";
import code from "lucide-static/icons/code-xml.svg?raw";
import message from "lucide-static/icons/message-circle.svg?raw";
import external from "lucide-static/icons/external-link.svg?raw";
import send from "lucide-static/icons/arrow-up-right.svg?raw";
import user from "lucide-static/icons/user-round.svg?raw";
import palette from "lucide-static/icons/palette.svg?raw";
import chart from "lucide-static/icons/chart-column.svg?raw";
import wand from "lucide-static/icons/wand-sparkles.svg?raw";
import box from "lucide-static/icons/box.svg?raw";
import dice from "lucide-static/icons/dices.svg?raw";
import languages from "lucide-static/icons/languages.svg?raw";
import volume from "lucide-static/icons/volume-2.svg?raw";
import share from "lucide-static/icons/share-2.svg?raw";
import brain from "lucide-static/icons/brain.svg?raw";
import globe from "lucide-static/icons/globe.svg?raw";
import arrowHome from "lucide-static/icons/arrow-right-from-line.svg?raw";
import openai from "@lobehub/icons-static-svg/icons/openai.svg?raw";
import claude from "@lobehub/icons-static-svg/icons/claude-color.svg?raw";
import gemini from "@lobehub/icons-static-svg/icons/gemini-color.svg?raw";
import grok from "@lobehub/icons-static-svg/icons/grok.svg?raw";
import deepseek from "@lobehub/icons-static-svg/icons/deepseek-color.svg?raw";
import qwen from "@lobehub/icons-static-svg/icons/qwen-color.svg?raw";
import perplexity from "@lobehub/icons-static-svg/icons/perplexity-color.svg?raw";
import meta from "@lobehub/icons-static-svg/icons/meta-color.svg?raw";
import mistral from "@lobehub/icons-static-svg/icons/mistral-color.svg?raw";
import kimi from "@lobehub/icons-static-svg/icons/kimi-color.svg?raw";
import copilot from "@lobehub/icons-static-svg/icons/copilot-color.svg?raw";
import zhipu from "@lobehub/icons-static-svg/icons/zhipu-color.svg?raw";
import { t } from "./i18n";

export const icons = { search, home, layers, heart, library, settings, theme, x, copy, link, download, eye, route, panel, menu, prev, next, file, code, message, external, send, user, palette, chart, wand, box, dice, languages, volume, share, brain, globe, arrowHome };
export type IconName = keyof typeof icons;

interface Model { name: string; maker: string; logo: string; color: string; app: string; query?: string }
export const models: Record<string, Model> = {
  chatgpt: { name: "ChatGPT", maker: "OpenAI", logo: openai, color: "#10a37f", app: "https://chatgpt.com/", query: "https://chatgpt.com/?q=" },
  claude: { name: "Claude", maker: "Anthropic", logo: claude, color: "#d97757", app: "https://claude.ai/new", query: "https://claude.ai/new?q=" },
  gemini: { name: "Gemini", maker: "Google", logo: gemini, color: "#3b82f6", app: "https://gemini.google.com/app" },
  deepseek: { name: "DeepSeek", maker: "DeepSeek", logo: deepseek, color: "#4d6bfe", app: "https://chat.deepseek.com/" },
  grok: { name: "Grok", maker: "xAI", logo: grok, color: "#8b8f98", app: "https://grok.com/", query: "https://grok.com/?q=" },
  perplexity: { name: "Perplexity", maker: "Perplexity AI", logo: perplexity, color: "#20b8cd", app: "https://www.perplexity.ai/", query: "https://www.perplexity.ai/search?q=" },
  qwen: { name: "Qwen", maker: "Alibaba", logo: qwen, color: "#7c5cff", app: "https://chat.qwen.ai/" },
  llama: { name: "Llama", maker: "Meta", logo: meta, color: "#0866ff", app: "https://www.meta.ai/" },
  mistral: { name: "Mistral", maker: "Mistral AI", logo: mistral, color: "#fa7b17", app: "https://chat.mistral.ai/chat", query: "https://chat.mistral.ai/chat?q=" },
  kimi: { name: "Kimi", maker: "Moonshot AI", logo: kimi, color: "#1f8bff", app: "https://www.kimi.com/" },
  copilot: { name: "Copilot", maker: "Microsoft", logo: copilot, color: "#2aa3d9", app: "https://copilot.microsoft.com/" },
  glm: { name: "GLM / Z.ai", maker: "Zhipu AI", logo: zhipu, color: "#3859ff", app: "https://chat.z.ai/" },
  other: { name: "Other AI", maker: "their makers", logo: box, color: "#8b7bff", app: "" }
};
export const modelOf = (id: string) => models[id] ?? models.other;

export const categories: Record<string, { label: string; icon: IconName; color: string }> = {
  "programming": { label: "Programming", icon: "code", color: "#6366f1" },
  "design-frontend": { label: "Frontend & design", icon: "palette", color: "#ec4899" },
  "research-analysis": { label: "Research", icon: "chart", color: "#14b8a6" },
  "prompt-engineering": { label: "Prompting", icon: "wand", color: "#f59e0b" },
  "completed-project": { label: "Larger builds", icon: "layers", color: "#8b5cf6" }
};

type Props = Record<string, unknown>;
/** Tiny element builder. Strings become text nodes, never HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: (Node | string | false | null | undefined)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") el.className = String(value);
    else if (key.startsWith("on")) (el as any)[key] = value;
    else el.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of children) if (child || child === "") el.append(child);
  return el;
}
/** Only for the bundled, trusted SVG strings above. */
export function icon(name: IconName): HTMLSpanElement {
  const span = h("span", { class: `icon i-${name}`, "aria-hidden": "true" });
  span.innerHTML = icons[name];
  return span;
}
export function logo(model: string): HTMLSpanElement {
  const m = modelOf(model);
  const span = h("span", { class: "logo", "aria-hidden": "true", style: `--c:${m.color}` });
  span.innerHTML = m.logo;
  return span;
}
export function button(name: IconName, label: string, onclick: (e: MouseEvent) => void, cls = "icon-btn") {
  return h("button", { type: "button", class: cls, title: label, "aria-label": label, onclick }, icon(name), cls.includes("icon-btn") ? "" : h("span", {}, label));
}

export const store = {
  get<T>(key: string, fallback: T): T {
    try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
  },
  set(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } }
};
export const FAVORITES = "oa-saved-conversations";
export const RECENT = "oa-recent";

export function toast(text: string) {
  document.querySelector(".toast")?.remove();
  const el = h("div", { class: "toast", role: "status" }, text);
  (document.querySelector("dialog[open]") ?? document.body).append(el);
  setTimeout(() => el.remove(), 2200);
}
export const copyText = (text: string) =>
  navigator.clipboard.writeText(text).then(() => toast(t("Copied")), () => undefined);
export function saveFile(name: string, data: Blob | string) {
  const url = URL.createObjectURL(typeof data === "string" ? new Blob([data], { type: "text/plain;charset=utf-8" }) : data);
  h("a", { href: url, download: name.replace(/[\/\\]+/g, "_").replace(/^\.+/, "") || "file.txt" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
