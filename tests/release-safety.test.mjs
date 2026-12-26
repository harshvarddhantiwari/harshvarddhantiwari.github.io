import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('contact UI starts disabled and delegates transport only to the guarded delivery module',async()=>{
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
  for(const url of ['https://x.com/imharshhub','https://linkedin.com/in/iharshtiwari','https://github.com/harshvarddhantiwari'])assert.ok(profile.includes(url));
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

test('December experience order, concurrent roles and project links', async () => {
  const { experiences, projects, technologyGroups } = await import('../src/data/portfolio.ts');
  assert.deepEqual(experiences.map(e => e.organization), [
    'Prague Clinics', 'Freelance', 'Zeominds IT Solutions Pvt Ltd', 'Eternal (Zomato)',
  ]);
  assert.deepEqual(experiences.filter(e => e.dates.endsWith('Present')).map(e => e.role),
    ['Web Developer', 'Independent Web Developer']);
  assert.ok(experiences.every(e => e.specialization && e.location));
  const tools = technologyGroups.flatMap(group => group.items.map(([name]) => name));
  assert.equal(new Set(tools).size, tools.length);
  for (const name of ['Astro', 'TypeScript', 'GitHub Actions', 'GitHub Pages']) assert.ok(tools.includes(name));
  const portfolio = projects.find(project => project.title === 'Personal Portfolio Website');
  assert.ok(portfolio.links.some(link => link.href === 'https://harshvarddhantiwari.github.io/'));
});
