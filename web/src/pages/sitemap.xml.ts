import fs from "node:fs";
import { FAMILIES } from "../lib/families.mjs";

export function GET({ site }: { site: URL }) {
  const origin = site.origin + import.meta.env.BASE_URL.replace(/\/?$/, "/");
  let rows: any[] = [];
  try { rows = JSON.parse(fs.readFileSync(".cache/seo.json", "utf8")); } catch { /* no data */ }
  const paths = ["", "ar/", "en/", "about/", "privacy/", "developers/", "projects/", "search/", "live/", "archive/", ...FAMILIES.filter(m => rows.some(r => r.model === m)).map(m => `archive/${m}/`), ...FAMILIES.map(m => `m/${m}/`), ...rows.map(r => `c/${r.id.replace(/[^\w-]/g, "-")}/`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p => `<url><loc>${origin}${p}</loc></url>`).join("")}</urlset>`, { headers: { "Content-Type": "application/xml" } });
}
