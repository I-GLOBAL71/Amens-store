import { describe, expect, it } from "bun:test";
import { db } from "../src/lib/db";
import {
  buildPrimarySitemapXml,
  collectSitemapEntries,
  escapeXml,
  renderUrlSetXml,
  type SitemapEntry,
} from "../src/lib/sitemap";
import { GET as getSitemapXml } from "../src/app/sitemap.xml/route";
import { GET as getSitemapPage } from "../src/app/sitemap-pages/[page]/route";
import { SITE_URL } from "../src/lib/site";

describe("Sitemap dynamique amens.store (/sitemap.xml)", () => {
  it("échappe strictement les caractères XML spéciaux dans les URLs à paramètres", () => {
    const raw = "https://www.amens.store/?v=article&slug=ia-automatisation%2Fn8n%2Fhostinger";
    const escaped = escapeXml(raw);
    expect(escaped).toBe(
      "https://www.amens.store/?v=article&amp;slug=ia-automatisation%2Fn8n%2Fhostinger"
    );
    expect(escapeXml(`a<b&c>d"e'f`)).toBe("a&lt;b&amp;c&gt;d&quot;e&apos;f");
  });

  it("couvre dynamiquement les vues publiques, les silos actifs et 100 % des articles publiés", async () => {
    const [published, drafts, collection] = await Promise.all([
      db.article.findMany({
        where: { status: "published" },
        select: { slug: true, silo: true },
      }),
      db.article.findMany({
        where: { status: { not: "published" } },
        select: { slug: true },
      }),
      collectSitemapEntries(),
    ]);

    expect(collection.degraded).toBe(false);
    const urls = collection.entries.map((e) => e.url);

    // Unicité absolue
    expect(new Set(urls).size).toBe(urls.length);

    // Vues publiques canoniques
    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).toContain(`${SITE_URL}/?v=blog`);
    expect(urls).toContain(`${SITE_URL}/?v=labo`);
    expect(urls).toContain(`${SITE_URL}/?v=promos`);
    expect(urls).toContain(`${SITE_URL}/?v=outils`);

    // Exclusions strictes : pas de studio, pas de brouillons
    expect(urls.some((u) => u.includes("v=studio"))).toBe(false);
    for (const d of drafts) {
      expect(urls.some((u) => u.includes(encodeURIComponent(d.slug)))).toBe(false);
    }

    // Tous les articles publiés + leurs silos sont présents
    const activeSilos = new Set(published.map((a) => a.silo));
    for (const silo of activeSilos) {
      expect(urls).toContain(`${SITE_URL}/?v=blog&silo=${encodeURIComponent(silo)}`);
    }
    for (const art of published) {
      const expectedUrl = `${SITE_URL}/?v=article&slug=${encodeURIComponent(art.slug)}`;
      const entry = collection.entries.find((e) => e.url === expectedUrl);
      expect(entry).toBeDefined();
      expect(entry?.lastModified).toBeInstanceOf(Date);
      expect(entry?.images?.length ?? 0).toBeGreaterThan(0);
    }
  }, 15_000);

  it("produit un XML 1.0 valide sans esperluette non échappée via GET /sitemap.xml", async () => {
    const res = await getSitemapXml();
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("application/xml");
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex");

    const xml = await res.text();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(xml).toContain("<image:loc>");

    // Vérifier qu'aucun `&` brut (non suivi de amp;/lt;/gt;/quot;/apos;) ne subsiste dans le XML
    const unescapedAmp = xml.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g);
    expect(unescapedAmp).toBeNull();
  }, 15_000);

  it("bascule automatiquement en <sitemapindex> au-delà du seuil et sert /sitemap-pages/[page].xml", async () => {
    const fakeEntries: SitemapEntry[] = Array.from({ length: 5 }, (_, i) => ({
      url: `${SITE_URL}/?v=article&slug=test-${i}`,
      lastModified: new Date("2026-12-01T10:00:00.000Z"),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const indexXml = buildPrimarySitemapXml(
      { entries: fakeEntries, degraded: false, generatedAt: new Date("2026-12-01T10:00:00.000Z") },
      SITE_URL,
      2
    );
    expect(indexXml).toContain("<sitemapindex");
    expect(indexXml).toContain(`${SITE_URL}/sitemap-pages/0.xml`);
    expect(indexXml).toContain(`${SITE_URL}/sitemap-pages/1.xml`);
    expect(indexXml).toContain(`${SITE_URL}/sitemap-pages/2.xml`);

    const directXml = renderUrlSetXml(fakeEntries.slice(0, 2));
    expect(directXml).toContain("<urlset");
    expect(directXml).toContain("test-0");
    expect(directXml).toContain("test-1");

    const pageRes = await getSitemapPage(new Request(`${SITE_URL}/sitemap-pages/0.xml`), {
      params: Promise.resolve({ page: "0.xml" }),
    });
    expect(pageRes.status).toBe(200);
    expect(pageRes.headers.get("Content-Type")).toContain("application/xml");

    const badRes = await getSitemapPage(new Request(`${SITE_URL}/sitemap-pages/999.xml`), {
      params: Promise.resolve({ page: "999.xml" }),
    });
    expect(badRes.status).toBe(404);
  }, 15_000);
});
