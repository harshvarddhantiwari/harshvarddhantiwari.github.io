import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('contact UI is unavailable by default with no simulated or network transport',async()=>{
  const source=await read('src/components/ContactDialog.astro');
  assert.match(source,/<form[^>]*method="dialog"/);
  assert.match(source,/<button[^>]*type="submit"[^>]*disabled[^>]*>Send enquiry/);
  assert.match(source,/event\.preventDefault\(\)/);
  assert.match(source,/mailto:.*profile.publicEmail/);
  assert.doesNotMatch(source,/contact-email-link|contact-availability|Fields marked \*/);
  assert.doesNotMatch(source,/fetch\(|XMLHttpRequest|sendBeacon|setTimeout|demo-result|preview-controls|demo-complete|Message sent|Preview enquiry/);
});
test('approved social destinations are centralized and rendered together',async()=>{
  const profile=await read('src/data/profile.ts'),contact=await read('src/components/ContactSection.astro');
  for(const url of ['https://x.com/imharshhub','https://www.linkedin.com/in/iharshtiwari/','https://github.com/harshvarddhantiwari'])assert.ok(profile.includes(url));
  assert.equal((contact.match(/<a href=/g)||[]).length,4);
  for(const key of ['publicEmail','linkedin','github','x'])assert.ok(contact.includes('profile.'+key));
});
test('brand updated only in monogram and native vector favicon',async()=>{
  assert.match(await read('src/components/GlassNavigation.astro'),/class="monogram" aria-hidden="true">ht\.<\/span>/);
  assert.match(await read('public/favicon.svg'),/<svg.*viewBox="0 0 64 64"/);
});
test('dark atmosphere has no fixed-height clipping and no section canvas override',async()=>{
  const css=await read('src/styles/portfolio.css');
  assert.match(css,/\[data-theme='dark'\] \.page-ambient\s*\{[^}]*height:auto;[^}]*max-height:none;/);
  assert.match(css,/ellipse 700px 600px[^}]*transparent 100%/);
});
