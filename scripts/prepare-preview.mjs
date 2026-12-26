import { url, base, publish } from './pages.mjs';
import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const html = await readFile('dist/index.html', 'utf8');
const hashes = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(([, attributes, content]) => !/\bsrc=/.test(attributes) && content.trim())
  .map(([, , content]) => `'sha256-${createHash('sha256').update(content).digest('base64')}'`);
const configured = html.includes('data-form-id=');
const csp = `default-src 'self'; script-src 'self' ${hashes.join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-src 'none'; connect-src 'self'${configured ? ' https://formspree.io' : ''}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`;
if (!publish) await writeFile('dist/_headers', `/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: ${csp}\n`);
assert.equal((html.match(/<h1\b/g) || []).length, 1, 'Exactly one primary heading');
assert.equal((html.match(/<section\b/g) || []).length, 6, 'Six homepage sections');
for (const id of ['home','about','experience','skills','projects','contact']) assert.ok(html.includes(`id="${id}"`), `Section ${id} exists`);
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>id));
assert.equal(ids.size,[...html.matchAll(/\bid="([^"]+)"/g)].length,'Unique element IDs');
for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `Anchor #${id} resolves`);
assert.ok(html.includes(publish ? 'content="index, follow"' : 'content="noindex, nofollow"'));
if (publish) {
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n');
  await writeFile('dist/sitemap.xml', `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.href}</loc></url></urlset>`);
}
assert.ok(!html.includes('cdn.jsdelivr') && !html.includes('fonts.googleapis'), 'No remote runtime assets');
if (html.includes('/Harshvarddhan_Tiwari_Resume.pdf')) {
  const pdf=await readFile('dist/Harshvarddhan_Tiwari_Resume.pdf');
  assert.equal(pdf.subarray(0,5).toString(), '%PDF-', 'Resume PDF signature');
  assert.ok(pdf.toString('latin1').includes('%%EOF'), 'Resume PDF trailer');
  assert.match(html, /download="Harshvarddhan_Tiwari_Resume.pdf"/, 'Meaningful resume download filename');
}
const localAssets = [...html.matchAll(/(?:src|href)="(\/[^"#?]+)(?:\?[^"#]*)?"/g)].map(([, path]) => path);
for (const [,set] of html.matchAll(/srcset="([^"]+)"/g)) {
  for (const item of set.split(',')) localAssets.push(item.trim().split(' ')[0]);
}
async function checkAsset(path) {
  assert.ok(path.startsWith(base), 'Outside Pages base: ' + path);
  await stat(join('dist', path.slice(base.length)));
}
for (const path of new Set(localAssets)) await checkAsset(path);
async function walk(dir) { const entries = await readdir(dir, {withFileTypes: true}); return (await Promise.all(entries.map(async entry => entry.isDirectory() ? walk(join(dir,entry.name)) : join(dir,entry.name)))).flat(); }
const files=await walk('dist');
assert.ok(!files.some(file => /\.(?:ts|astro|map|jpg)$/.test(file)), 'No source files, source maps or original photo published');
for (const file of files.filter(f=>f.endsWith('.css'))) {
  for (const [,path] of (await readFile(file,'utf8')).matchAll(/url\(["']?(\/[^"')]+)/g)) await checkAsset(path);
}
assert.ok(!files.includes('dist/CNAME'));
const assets = await Promise.all(files.filter(file=>/\.(?:js|css|woff2|webp)$/.test(file)).map(async file=>({file,bytes:(await stat(file)).size})));
console.log('Static checks passed: six sections, one H1, resolving anchors/assets, no remote runtime assets or source leakage.');
console.table(assets);
