import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('hero preserves section and action contracts without a portrait card',async()=>{
 const hero=await read('src/components/HeroSection.astro');
 assert.match(hero,/id="home"[^>]*aria-labelledby="hero-title"[^>]*data-nav-section/);
 assert.match(hero,/<GlassButton href="#projects">See selected work/);
 assert.match(hero,/<GlassButton contact variant="secondary">Let’s talk/);
 assert.ok(hero.includes('I’m a web developer building thoughtful digital experiences, connecting clean interfaces with practical systems, integrations, and cloud technologies.'));
 assert.doesNotMatch(hero,/portrait-frame|portrait-caption|hero-visual|maker-note|profile\.portrait|<GlassButton[^>]*github/);
});
test('avatar is local and original photograph is not required',async()=>{
 const png=await readFile(new URL('../src/assets/harsh-avatar.png',import.meta.url));
 assert.equal(png.subarray(1,4).toString(),'PNG');
 assert.ok(!((await read('src/components/HeroSection.astro')).includes('harsh.webp')));
 const hero=await read('src/components/HeroSection.astro');
 assert.match(hero,/alt="Original illustrated avatar of Harsh Tiwari/);
 assert.match(hero,/widths=\{\[160,320,480\]\}/);
});
test('decoration is non-interactive and motion has a static alternative',async()=>{
 const icon=await read('src/components/FloatingTechIcon.astro');
 assert.match(icon,/aria-hidden="true"/);assert.doesNotMatch(icon,/tabindex|<button|<a /);
 const css=await read('src/styles/hero.css');
 assert.match(css,/pointer-events:none/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)[^{]*\{[^}]*animation:none/);
 assert.match(css,/position:static;display:flex/);
 assert.match(css,/translateY\(-5px\)/);
 assert.doesNotMatch(css,/filter:blur\((?:[3-9]\d|\d{3})px\)/);
});
