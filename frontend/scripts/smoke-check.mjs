import { readdir, readFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const distDir = path.join(root, 'dist');

const requiredFiles = [
  'index.html',
  'robots.txt',
  'sitemap.xml',
  'favicon.svg',
  'logo.svg',
  'resume.pdf',
  'diagrams/portfolio-delivery-architecture.svg',
];

for (const file of requiredFiles) {
  const fullPath = path.join(distDir, file);
  const info = await stat(fullPath);
  assert.ok(info.isFile() && info.size > 0, `Expected non-empty built file: dist/${file}`);
}

const indexHtml = await readFile(path.join(distDir, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('<link rel="canonical" href="https://jenidevops.in/" />'), 'Missing canonical link');
assert.ok(indexHtml.includes('application/ld+json'), 'Missing structured data JSON-LD');
assert.ok(indexHtml.includes('og:image'), 'Missing OpenGraph image tag');
assert.ok(indexHtml.includes('twitter:card'), 'Missing Twitter card tag');
assert.ok(indexHtml.includes('<title>'), 'Missing page title');
assert.ok(indexHtml.includes('static.cloudflareinsights.com/beacon.min.js'), 'Missing Cloudflare Web Analytics beacon');

// Validate JSON-LD parses cleanly
const jsonLdMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(jsonLdMatch, 'Could not extract JSON-LD script block');
const jsonLd = JSON.parse(jsonLdMatch[1]);
assert.ok(Array.isArray(jsonLd['@graph']) && jsonLd['@graph'].length >= 2, 'JSON-LD @graph missing expected entities');

// Phase 5D (PERF-02): Deterministic bundle-size & zero-sourcemap budgets
const indexRawBytes = Buffer.byteLength(indexHtml, 'utf8');
assert.ok(
  indexRawBytes <= 50 * 1024,
  `dist/index.html exceeds 50 KiB raw budget (${(indexRawBytes / 1024).toFixed(1)} KiB)`,
);

const assetsDir = path.join(distDir, 'assets');
const assetEntries = await readdir(assetsDir, { withFileTypes: true });
let totalJsGzipBytes = 0;

for (const entry of assetEntries) {
  if (!entry.isFile()) continue;
  assert.ok(!entry.name.endsWith('.map'), `Source map must not be shipped to production: dist/assets/${entry.name}`);

  if (entry.name.endsWith('.js')) {
    const jsBuffer = await readFile(path.join(assetsDir, entry.name));
    const gzipBytes = gzipSync(jsBuffer).length;
    totalJsGzipBytes += gzipBytes;

    if (entry.name.startsWith('index-')) {
      assert.ok(
        gzipBytes <= 25 * 1024,
        `Main JS entry ${entry.name} exceeds 25 KiB gzip budget (${(gzipBytes / 1024).toFixed(1)} KiB)`,
      );
    }
  }
}

assert.ok(
  totalJsGzipBytes <= 45 * 1024,
  `Total JS gzip exceeds 45 KiB budget (${(totalJsGzipBytes / 1024).toFixed(1)} KiB)`,
);

const robotsTxt = await readFile(path.join(distDir, 'robots.txt'), 'utf8');
assert.ok(robotsTxt.includes('Sitemap: https://jenidevops.in/sitemap.xml'), 'robots.txt missing sitemap reference');

const sitemapXml = await readFile(path.join(distDir, 'sitemap.xml'), 'utf8');
assert.ok(sitemapXml.includes('<loc>https://jenidevops.in/</loc>'), 'sitemap.xml missing root URL');

const faviconSvg = await readFile(path.join(distDir, 'favicon.svg'), 'utf8');
assert.ok(faviconSvg.includes('>JP<'), 'favicon.svg does not contain branded JP monogram');
assert.ok(!faviconSvg.includes('#863bff'), 'favicon.svg still contains default Vite purple color');

const portfolioData = await readFile(path.join(root, 'src', 'data', 'portfolioData.js'), 'utf8');
assert.ok(!portfolioData.includes('infrastructure-portfolio'), 'Found dead infrastructure-portfolio link');

console.log(
  `Smoke check passed (${requiredFiles.length} dist assets, index.html ${(indexRawBytes / 1024).toFixed(1)} KiB raw, total JS ${(totalJsGzipBytes / 1024).toFixed(1)} KiB gzip, 0 source maps).`,
);
