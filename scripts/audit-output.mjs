import { url } from './pages.mjs';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { budgetRanges, budgetCurrency } from '../src/data/contact.ts';
const html=await readFile('dist/index.html','utf8');
const text=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ');
for(const phrase of ['Design preview','local demo','Preview enquiry','Preview controls','Simulate a response','Complete local preview','Preview form','Homepage design prototype']) assert.ok(!text.includes(phrase),'No development UI: '+phrase);
assert.match(html,/<form[^>]*method="dialog"/);
assert.ok(!/id="budget-range"[^>]*required/.test(html),'Budget stays optional');
assert.match(html,/<button[^>]*type="submit"[^>]*disabled[^>]*>Send enquiry/);
const dialog=html.match(/<dialog\b[^>]*id="contact-dialog"[^>]*>([\s\S]*?)<\/dialog>/)?.[1];
assert.ok(dialog,'Contact dialog exists');
const configured = dialog.includes('data-form-id=');
if (configured) {
  assert.match(dialog, /data-form-id="[a-z0-9]{8}"/);
  assert.match(dialog, /name="_gotcha" hidden tabindex="-1" autocomplete="off" aria-hidden="true"/);
}
assert.equal(dialog.includes('Online submission is disabled.'), !configured);
assert.equal(dialog.includes('name="_gotcha"'), configured);
assert.equal(dialog.includes('Formspree processes'), configured);
for(const phrase of ['Fields marked * are required. Budget is optional.','Online enquiries are currently unavailable.','The tools I use across different parts of development.'])assert.ok(!text.includes(phrase),'Removed text absent: '+phrase);
assert.ok(dialog.includes('mailto:harshk915@gmail.com')&&!dialog.includes('contact-email-link')&&!dialog.includes('contact-availability'),'No redundant popup links/banner');
assert.match(dialog,/Optional · USD/);
assert.ok(!/INR|₹/.test(dialog),'No INR in enquiry form');
const options=[...dialog.match(/<select id="budget-range"[^>]*>([\s\S]*?)<\/select>/)[1].matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)];
assert.deepEqual(options.map(m=>m[2]),[...budgetRanges]);
assert.equal(options[0][1],'','Not sure yet defaults to optional empty value');
assert.equal(budgetCurrency,'USD');
assert.ok(html.includes('/_astro/harsh-avatar.'),'Optimized original avatar emitted');
assert.ok(!html.includes('/_astro/portrait.')&&!html.includes('/_astro/harsh.'),'Photographs not referenced by hero');
const social=html.match(/<nav class="social-links"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
assert.ok(social,'Social navigation exists');
assert.equal((social.match(/<a /g)||[]).length,4);
for(const destination of ['mailto:harshk915@gmail.com','https://linkedin.com/in/iharshtiwari','https://github.com/harshvarddhantiwari','https://x.com/imharshhub'])assert.ok(social.includes(destination));
assert.ok(html.includes(`rel="canonical" href="${url.href}"`));
assert.ok(html.includes(`property="og:url" content="${url.href}"`));
assert.doesNotMatch(html, /harshtiwari[.](codes|me)\b/i);
for(const [,attrs] of html.matchAll(/<a\b([^>]*)>/g))if(/target="_blank"/.test(attrs))assert.ok(/rel="[^"]*noopener/.test(attrs),'New tabs protect opener');
for(const [,id] of html.matchAll(/(?:aria-labelledby|aria-describedby)="([^"]+)"/g))for(const ref of id.split(' '))assert.ok(html.includes(`id="${ref}"`),'Accessible reference resolves: '+ref);
// Build validates CSS syntax. This complementary check uses Node built-ins only.
for(const file of ['src/styles/global.css','src/styles/portfolio.css','src/styles/hero.css']) {
  const css=(await readFile(file,'utf8')).replace(/\/\*[\s\S]*?\*\//g,'');
  for(const [,declarations] of css.matchAll(/[^{}]+\{([^{}]*)\}/g)) {
    const seen=new Set();
    for(const [,property] of declarations.matchAll(/(?:^|;)\s*([\w-]+)\s*:/g)) {
      assert.ok(!seen.has(property),'Duplicate CSS property: '+property);seen.add(property);
    }
  }
}
async function walk(path){const entries=await readdir(path,{withFileTypes:true});return(await Promise.all(entries.map(e=>e.isDirectory()?walk(join(path,e.name)):join(path,e.name)))).flat();}
const files=await walk('dist');
assert.ok(!files.some(f=>/\/_astro\/harsh\./.test(f)),'Unused full-size photograph is not published');
assert.ok(!files.some(f=>/(?:\.env|\.git|node_modules|\/docs\/|\/tests\/|\/review\/|package-lock|\.map$)/.test(f)),'No private/development files in published output');
const sensitive=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\bAKIA[0-9A-Z]{16}\b/,/\b(?:sk_live_|re_)[A-Za-z0-9]{24,}\b/,/\bgh[pousr]_[A-Za-z0-9]{30,}\b/];
let hits=0;
for(const file of files.filter(f=>/\.(html|css|js|json|txt|svg)$/.test(f))){const source=await readFile(file,'utf8');if(sensitive.some(pattern=>pattern.test(source)))hits++;}
assert.equal(hits,0,'Secret-pattern matches (values are never printed)');
console.log('PASS: clean UI, guarded submission, four socials, USD, SEO URLs, accessible references, CSS declarations, publication boundary and secret-pattern scan.');
console.log('NOT RUN: browser interactions, visual rendering, assistive technology, Lighthouse and live delivery.');
