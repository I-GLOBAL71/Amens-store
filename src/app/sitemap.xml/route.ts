// GET /sitemap.xml — sitemap dynamique complet d'amens.store (XML 1.0 strict,
// échappement & -> &amp;, images WebP vérifiées, auto-index > 40 000 URLs).
import {
  buildPrimarySitemapXml,
  collectSitemapEntries,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const collection = await collectSitemapEntries();
  const xml = buildPrimarySitemapXml(collection);

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": collection.degraded
        ? "no-store"
        : "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
