import * as cheerio from 'cheerio';
import { eq } from 'drizzle-orm';
import { db, sqlite } from '../src/lib/db';
import { articles } from '../src/lib/db/schema';
import { processArticleForStorage } from '../src/lib/article-processor';

function cleanLegacyContent(html: string): string {
  // 1. Strip any hardcoded localhost URLs so image paths stay domain-agnostic relative paths
  let cleaned = html.replace(/https?:\/\/localhost:\d+\//gi, '/');

  const $ = cheerio.load(cleaned, null, false);

  // 2. Unwrap backtick-escaped WordPress HTML inside <code> tags (e.g. <code>&lt;mark ...&gt;The Night Manager&lt;/mark&gt;</code>)
  $('code').each((_, el) => {
    const $code = $(el);
    const inner = $code.html() || '';
    if (inner.includes('&lt;mark') || inner.includes('<mark')) {
      const stripped = inner
        .replace(/&lt;\/?(?:mark|strong|b|em|i|span)\b[\s\S]*?&gt;/gi, '')
        .replace(/<\/?(?:mark|strong|b|em|i|span)\b[^>]*>/gi, '');
      $code.replaceWith(stripped);
    }
  });

  // 3. Unwrap all WordPress <mark> highlight tags while preserving inner text/links
  $('mark').each((_, el) => {
    const $mark = $(el);
    $mark.replaceWith($mark.html() || $mark.text());
  });

  // 4. Remove empty photo wrappers or dead blob: images
  $('img[src^="blob:"]').each((_, el) => {
    const $img = $(el);
    const $single = $img.closest('.editorial-photo-single');
    if ($single.length > 0) {
      $single.remove();
    } else {
      $img.remove();
    }
  });
  $('.editorial-photo-single').each((_, el) => {
    const $div = $(el);
    if ($div.find('img[src]').length === 0) {
      $div.remove();
    }
  });

  cleaned = $.html();
  return cleaned;
}

export function repairAllArticles() {
  const rows = db.select().from(articles).all();
  let fixedCount = 0;

  for (const row of rows) {
    const cleanedHtml = cleanLegacyContent(row.htmlContent);
    const { sanitizedContent, tocJson, readingTime } = processArticleForStorage(cleanedHtml);

    if (
      cleanedHtml !== row.htmlContent ||
      sanitizedContent !== row.sanitizedContent ||
      tocJson !== row.tocJson
    ) {
      db.update(articles)
        .set({
          htmlContent: cleanedHtml,
          sanitizedContent,
          tocJson,
          readingTime,
        })
        .where(eq(articles.id, row.id))
        .run();
      fixedCount++;
    }
  }

  sqlite.pragma('wal_checkpoint(TRUNCATE)');
  console.log(`[repair] Checked ${rows.length} articles; updated ${fixedCount} articles cleanly.`);
}

if (require.main === module || process.argv[1]?.endsWith('fix-article-content.ts')) {
  repairAllArticles();
}
