// 19.12.2026 redesign: markup-only patch for every page (text, alt, aria stay word for word, so the language build keys still match).
// New CSS/JS carry the look; here only the asset links get a version and the ring script is added next to site.js.
import fs from 'node:fs';import path from 'node:path';
const V='1912';let n=0;
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(['.git','.claude','scripts','assets','node_modules'].includes(e.name))continue;const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name==='index.html')patch(p)}}
function patch(f){
  let h=fs.readFileSync(f,'utf8'),o=h;
  h=h.replace(/href="\/assets\/(languages|legal|pages|site)\.css(?:\?v=\d+)?"/g,(m,a)=>`href="/assets/${a}.css?v=${V}"`);
  h=h.replace(/src="\/assets\/(site|pages|waitlist)\.js(?:\?v=\d+)?"/g,(m,a)=>`src="/assets/${a}.js?v=${V}"`);
  if(/\/assets\/site\.js/.test(h)&&!/halka\.js/.test(h))h=h.replace(/<script defer src="\/assets\/site\.js/,`<script defer src="/assets/halka.js?v=${V}"></script>\n<script defer src="/assets/site.js`);
  h=h.replace('color:#00F57A','color:#fff');
  // legal pages carried their old cyan theme inline; they now use the shared legal.css
  h=h.replace(/<style>:root\{--bg:#050E10[\s\S]*?<\/style>/,`<link rel="stylesheet" href="/assets/legal.css?v=${V}">`);
  // gym section: the weight room photo sits dimmed behind the text (decorative, no alt text)
  if(!/gym-room\.webp/.test(h))h=h.replace('<section class="sec pg" id="spor-salonu">','<section class="sec pg cine" id="spor-salonu"><img class="cine-bg" src="/assets/img/gym-room.webp" alt="" aria-hidden="true" width="941" height="1672" loading="lazy" decoding="async">');
  if(h!==o){fs.writeFileSync(f,h);n++}
}
walk('.');console.log('patched',n);
