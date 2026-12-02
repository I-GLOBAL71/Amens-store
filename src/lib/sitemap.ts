// Générateur dynamique et XML-sûr du sitemap d'amens.store.
//
// Pourquoi un générateur dédié plutôt que le sérialiseur par défaut de Next.js :
//   1. Les URLs canoniques de la plateforme portent des paramètres de requête
//      (?v=blog&silo=…, ?v=article&slug=…). Next.js 16 injecte `item.url` tel quel
//      dans <loc> sans échapper `&` en `&amp;`, ce qui rend le XML invalide pour
//      Google Search Console. Ici chaque <loc> et <image:loc> est strictement échappé.
//   2. Couverture dynamique complète depuis PostgreSQL/SQLite : accueil, vues
//      principales, silos actifs, et tous les articles publiés avec <lastmod> réel
//      et <image:image> vérifiée.
//   3. Passage automatique en <sitemapindex> (/sitemap-pages/[page].xml) si le
//      catalogue dépasse 40 000 URLs (limite Google : 50 000 URLs / fichier).

import { existsSync } from "node:fs";
import path from "node:path";
import manifest from "../../public/img/blog/manifest.json";
import { db } from "@/lib/db";
import { coverFileSlug, getArticleCoverUrl, type CoverEntry } from "@/lib/article-image";
import { ANGLES } from "@/lib/pipeline/types";
import { SITE_URL } from "@/lib/site";

export const SITEMAP_PAGE_SIZE = 40_000;

export type SitemapChangeFreq =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency?: SitemapChangeFreq;
  priority?: number;
  images?: string[];
}

export interface SitemapCollection {
  entries: SitemapEntry[];
  degraded: boolean;
  generatedAt: Date;
}

const DAILY_SILOS = new Set(["pannes", "promos"]);

/** Échappe strictement une chaîne pour l'insertion dans un nœud texte XML 1.0. */
export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function maxDate(dates: Array<Date | null | undefined>): Date | undefined {
  let latest: Date | undefined;
  for (const d of dates) {
    if (!d || Number.isNaN(d.getTime())) continue;
    if (!latest || d.getTime() > latest.getTime()) latest = d;
  }
  return latest;
}

function hasVerifiedArticleCover(slug: string): boolean {
  const entry = (manifest as Record<string, CoverEntry>)[slug];
  if (entry) return true;
  const localPath = path.join(process.cwd(), "public", "img", "blog", `${coverFileSlug(slug)}.webp`);
  return existsSync(localPath);
}

/** Collecte dynamiquement toutes les URLs indexables de la plateforme. */
export async function collectSitemapEntries(baseUrl = SITE_URL): Promise<SitemapCollection> {
  const base = baseUrl.replace(/\/$/, "");
  const generatedAt = new Date();
  const entries: SitemapEntry[] = [];
  const seen = new Set<string>();

  const pushUnique = (entry: SitemapEntry) => {
    if (seen.has(entry.url)) return;
    seen.add(entry.url);
    entries.push(entry);
  };

  try {
    const [articles, latestUptime, latestPrice, latestCitation] = await Promise.all([
      db.article.findMany({
        where: { status: "published" },
        orderBy: [{ updatedAt: "desc" }, { publishedAt: "desc" }],
        select: {
          slug: true,
          silo: true,
          updatedAt: true,
          publishedAt: true,
        },
      }),
      db.laboUptime.findFirst({
        orderBy: { lastCheckAt: "desc" },
        select: { lastCheckAt: true },
      }),
      db.priceHistory.findFirst({
        orderBy: { captureAt: "desc" },
        select: { captureAt: true },
      }),
      db.aiCitation.findFirst({
        orderBy: { checkedAt: "desc" },
        select: { checkedAt: true },
      }),
    ]);

    const siloLatest = new Map<string, Date>();
    const siloCounts = new Map<string, number>();
    let latestArticleDate: Date | undefined;

    for (const a of articles) {
      const mod = maxDate([a.updatedAt, a.publishedAt]);
      latestArticleDate = maxDate([latestArticleDate, mod]);
      siloCounts.set(a.silo, (siloCounts.get(a.silo) ?? 0) + 1);
      if (mod) {
        siloLatest.set(a.silo, maxDate([siloLatest.get(a.silo), mod]) ?? mod);
      }
    }

    const latestLaboDate = maxDate([
      latestUptime?.lastCheckAt,
      latestPrice?.captureAt,
      latestCitation?.checkedAt,
    ]);
    const latestPriceDate = latestPrice?.captureAt;
    const latestPromoDate = maxDate([latestPriceDate, siloLatest.get("promos")]);
    const latestHomeDate = maxDate([latestArticleDate, latestLaboDate]);

    // 1. Pages principales (canoniques alignés sur page.tsx)
    pushUnique({
      url: `${base}/`,
      lastModified: latestHomeDate ?? generatedAt,
      changeFrequency: "daily",
      priority: 1.0,
    });
    pushUnique({
      url: `${base}/?v=blog`,
      lastModified: latestArticleDate ?? generatedAt,
      changeFrequency: "daily",
      priority: 0.9,
    });
    pushUnique({
      url: `${base}/?v=labo`,
      lastModified: latestLaboDate ?? generatedAt,
      changeFrequency: "daily",
      priority: 0.8,
    });
    pushUnique({
      url: `${base}/?v=promos`,
      lastModified: latestPromoDate ?? generatedAt,
      changeFrequency: "daily",
      priority: 0.8,
    });
    pushUnique({
      url: `${base}/?v=outils`,
      lastModified: latestPriceDate ?? generatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    });

    // 2. Silos actifs du blog (uniquement ceux ayant >= 1 article publié pour éviter tout soft-404)
    const knownSilos = ANGLES.map((a) => a.silo);
    const allSilos = new Set<string>([...knownSilos, ...siloCounts.keys()]);
    for (const silo of allSilos) {
      const count = siloCounts.get(silo) ?? 0;
      if (count === 0) continue;
      pushUnique({
        url: `${base}/?v=blog&silo=${encodeURIComponent(silo)}`,
        lastModified: siloLatest.get(silo) ?? latestArticleDate,
        changeFrequency: DAILY_SILOS.has(silo) ? "daily" : "weekly",
        priority: 0.7,
      });
    }

    // 3. Tous les articles publiés + couverture WebP vérifiée
    for (const a of articles) {
      const mod = maxDate([a.updatedAt, a.publishedAt]);
      const images = hasVerifiedArticleCover(a.slug) ? [getArticleCoverUrl(a.slug)] : undefined;
      pushUnique({
        url: `${base}/?v=article&slug=${encodeURIComponent(a.slug)}`,
        lastModified: mod,
        changeFrequency: DAILY_SILOS.has(a.silo) ? "daily" : "weekly",
        priority: 0.8,
        ...(images ? { images } : {}),
      });
    }

    return { entries, degraded: false, generatedAt };
  } catch {
    // Repli gracieux si la BDD est momentanément indisponible : les vues de base
    // restent indexables et la réponse sera marquée no-store.
    pushUnique({ url: `${base}/`, changeFrequency: "daily", priority: 1.0 });
    pushUnique({ url: `${base}/?v=blog`, changeFrequency: "daily", priority: 0.9 });
    pushUnique({ url: `${base}/?v=labo`, changeFrequency: "daily", priority: 0.8 });
    pushUnique({ url: `${base}/?v=promos`, changeFrequency: "daily", priority: 0.8 });
    pushUnique({ url: `${base}/?v=outils`, changeFrequency: "weekly", priority: 0.7 });
    for (const a of ANGLES) {
      pushUnique({
        url: `${base}/?v=blog&silo=${encodeURIComponent(a.silo)}`,
        changeFrequency: DAILY_SILOS.has(a.silo) ? "daily" : "weekly",
        priority: 0.7,
      });
    }
    return { entries, degraded: true, generatedAt };
  }
}

/** Sérialise un lot d'entrées en document XML `<urlset>` conforme Sitemaps 0.9 + Image 1.1. */
export function renderUrlSetXml(entries: SitemapEntry[]): string {
  const hasImages = entries.some((e) => (e.images?.length ?? 0) > 0);
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    hasImages
      ? '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
      : '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const item of entries) {
    lines.push("  <url>");
    lines.push(`    <loc>${escapeXml(item.url)}</loc>`);
    if (item.lastModified && !Number.isNaN(item.lastModified.getTime())) {
      lines.push(`    <lastmod>${item.lastModified.toISOString()}</lastmod>`);
    }
    if (item.changeFrequency) {
      lines.push(`    <changefreq>${item.changeFrequency}</changefreq>`);
    }
    if (typeof item.priority === "number") {
      lines.push(`    <priority>${item.priority.toFixed(1)}</priority>`);
    }
    if (item.images?.length) {
      for (const img of item.images) {
        lines.push("    <image:image>");
        lines.push(`      <image:loc>${escapeXml(img)}</image:loc>`);
        lines.push("    </image:image>");
      }
    }
    lines.push("  </url>");
  }

  lines.push("</urlset>");
  return lines.join("\n") + "\n";
}

/** Sérialise un `<sitemapindex>` pour les catalogues > SITEMAP_PAGE_SIZE URLs. */
export function renderSitemapIndexXml(
  chunks: { loc: string; lastModified?: Date }[]
): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const chunk of chunks) {
    lines.push("  <sitemap>");
    lines.push(`    <loc>${escapeXml(chunk.loc)}</loc>`);
    if (chunk.lastModified && !Number.isNaN(chunk.lastModified.getTime())) {
      lines.push(`    <lastmod>${chunk.lastModified.toISOString()}</lastmod>`);
    }
    lines.push("  </sitemap>");
  }

  lines.push("</sitemapindex>");
  return lines.join("\n") + "\n";
}

/** Construit le XML principal pour `/sitemap.xml` (urlset direct ou sitemapindex auto). */
export function buildPrimarySitemapXml(
  collection: SitemapCollection,
  baseUrl = SITE_URL,
  pageSize = SITEMAP_PAGE_SIZE
): string {
  const base = baseUrl.replace(/\/$/, "");
  if (collection.entries.length <= pageSize) {
    return renderUrlSetXml(collection.entries);
  }

  const totalPages = Math.ceil(collection.entries.length / pageSize);
  const chunks: { loc: string; lastModified?: Date }[] = [];
  for (let i = 0; i < totalPages; i++) {
    const slice = collection.entries.slice(i * pageSize, (i + 1) * pageSize);
    const lastMod = maxDate(slice.map((s) => s.lastModified)) ?? collection.generatedAt;
    chunks.push({
      loc: `${base}/sitemap-pages/${i}.xml`,
      lastModified: lastMod,
    });
  }
  return renderSitemapIndexXml(chunks);
}
