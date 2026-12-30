import { readFile, stat } from 'node:fs/promises';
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

const robotsTxt = await readFile(path.join(distDir, 'robots.txt'), 'utf8');
assert.ok(robotsTxt.includes('Sitemap: https://jenidevops.in/sitemap.xml'), 'robots.txt missing sitemap reference');

const sitemapXml = await readFile(path.join(distDir, 'sitemap.xml'), 'utf8');
assert.ok(sitemapXml.includes('<loc>https://jenidevops.in/</loc>'), 'sitemap.xml missing root URL');

const faviconSvg = await readFile(path.join(distDir, 'favicon.svg'), 'utf8');
assert.ok(faviconSvg.includes('>JP<'), 'favicon.svg does not contain branded JP monogram');
assert.ok(!faviconSvg.includes('#863bff'), 'favicon.svg still contains default Vite purple color');

const portfolioData = await readFile(path.join(root, 'src', 'data', 'portfolioData.js'), 'utf8');
assert.ok(!portfolioData.includes('infrastructure-portfolio'), 'Found dead infrastructure-portfolio link');

console.log(`Smoke check passed (${requiredFiles.length} dist assets + metadata + JSON-LD + beacon + data checks).`);
