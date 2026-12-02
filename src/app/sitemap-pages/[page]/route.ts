// GET /sitemap-pages/[page].xml — sous-sitemaps paginés (40 000 URLs/page)
// servis automatiquement dès que le catalogue dépasse SITEMAP_PAGE_SIZE.
import {
  collectSitemapEntries,
  renderUrlSetXml,
  SITEMAP_PAGE_SIZE,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ page: string }> }
) {
  const { page } = await params;
  const match = /^(\d+)\.xml$/.exec(page);
  if (!match) {
    return new Response("Not Found", { status: 404 });
  }

  const pageIndex = Number(match[1]);
  if (!Number.isSafeInteger(pageIndex) || pageIndex < 0) {
    return new Response("Not Found", { status: 404 });
  }

  const collection = await collectSitemapEntries();
  const start = pageIndex * SITEMAP_PAGE_SIZE;
  const slice = collection.entries.slice(start, start + SITEMAP_PAGE_SIZE);
  if (slice.length === 0) {
    return new Response("Not Found", { status: 404 });
  }

  const xml = renderUrlSetXml(slice);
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
