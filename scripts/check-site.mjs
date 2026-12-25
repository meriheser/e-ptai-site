import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {langs,routes} from './build-languages.mjs';
import {keys,invariant} from './site-i18n.mjs';
import {pages,secure} from './guvenlik.mjs';
const base='https://www.e-ptai.com';
let count=0;
for(const l of langs)for(let f=0;f<6;f++){
 const route=routes[l][f], file=route.slice(1)+'index.html', html=fs.readFileSync(file,'utf8');
 assert.match(html,new RegExp(`<html lang="${l}" dir="${l==='ar'?'rtl':'ltr'}">`),file);
 assert.equal((html.match(/rel="canonical"/g)||[]).length,1,file+' canonical count');
 assert.ok(html.includes(`rel="canonical" href="${base+route}"`),file);
 assert.equal((html.match(/href="\/assets\/languages.css(?:\?v=\d+)?"/g)||[]).length,1,file+' CSS count');
 const head=html.split('</head>')[0];
 for(const a of langs)assert.ok(head.includes(`hreflang="${a}" href="${base+routes[a][f]}"`),file+' alternate '+a);
 assert.ok(head.includes(`hreflang="x-default" href="${base+routes.tr[f]}"`),file);
 const menu=html.match(/<details class="language-menu">[\s\S]*?<\/details>/g)||[];
 assert.equal(menu.length,1,file+' menu count');
 assert.equal((menu[0].match(/<a /g)||[]).length,13,file+' menu size');
 for(const a of langs)assert.ok(menu[0].includes(`href="${routes[a][f]}" lang="${a}"`),file+' menu '+a);
 assert.equal((menu[0].match(/aria-current="page"/g)||[]).length,1,file+' current language');
 for(const m of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)){
  const href=m[1];if(/^(mailto:|tel:|data:)/.test(href))continue;
  const url=new URL(href,base+route);if(url.origin!==base)continue;
  const target=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  assert.ok(fs.existsSync(target),`${file}: missing ${target}`);
 }
 for(const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){
  const json=JSON.parse(m[1]);assert.ok(m[1].includes(`"inLanguage":"${l}"`),file+' JSON language');
  const web=json['@graph']?.find(n=>n['@type']==='WebSite')||json;assert.equal(web.url,base+route,file+' JSON URL');
 }
 assert.doesNotMatch(html,/<section\b[^>]*id="market"|Coming soon|yakında satışa|not available yet|program disappears when completed/i,file);
 if(langs.indexOf(l)>=5&&[3,4].includes(f)){
  assert.ok(html.includes(`href="${routes.en[f]}" lang="en"`),file+' binding version');
  assert.equal((html.match(/<p>/g)||[]).length,2,file+' short legal page');
 }
 if(f===0){
  assert.ok(/1[.,\s\u00a0\u202f]?000/.test(html),file+' video count');assert.ok(/id="gunluk-antrenman"/.test(html),file+' daily training');
  assert.match(html,/data-locale="(?:tr|en|es|ru|ar)"/); // server only accepts these values
  for(const attr of ['ok','bad','need','err'])assert.match(html,new RegExp(`data-${attr}="[^"]+"`));
 }
 count++;
}
const xml=fs.readFileSync('sitemap.xml','utf8');
assert.equal((xml.match(/<url>/g)||[]).length,78);
assert.equal((xml.match(/<xhtml:link /g)||[]).length,78*14);
for(const l of langs)for(const route of routes[l])assert.ok(xml.includes(`<loc>${base+route}</loc>`));
for(const l of langs.slice(5)){
 const rows=fs.readFileSync(`scripts/i18n/${l}.txt`,'utf8').trim().split(/\r?\n/),seen=new Set();
 for(const row of rows){
  const [,id,text]=row.match(/^(\d+) (.+)$/)||[];assert.ok(text,l+' invalid row');assert.ok(!seen.has(id),l+' duplicate '+id);seen.add(id);
  const source=keys[Number(id)];assert.ok(source,l+' unknown key '+id);
  if(source.length>25)assert.notEqual(text,source,`${l}:${id} English text retained`);
  for(const p of source.match(/\{\w+\}/g)||[])assert.ok(text.includes(p),`${l}:${id} missing ${p}`);
  for(const n of source.match(/\d+(?:[.,]\d+)*/g)||[])assert.ok(text.includes(n),`${l}:${id} missing number ${n}`);
 }
 for(let i=0;i<keys.length;i++)if(!invariant(keys[i]))assert.ok(seen.has(String(i)),`${l}: untranslated ${i}`);
}
// All homepages (owner orders 24 and 25.12.2026, K-0402, K-0420): only sealed app screens, flags in the language menu, no price, no old app picture.
for(const l0 of langs){
 const html=fs.readFileSync(routes[l0][0].slice(1)+'index.html','utf8'),src=JSON.parse(fs.readFileSync('scripts/ekran-kaynak.json','utf8'));
 assert.doesNotMatch(html,/\/assets\/(?:img\/app|img\/yol\/ekran|video\/sahne)\//,l0+' homepage still shows an old app screen');
 const used=[...new Set([...html.matchAll(/\/assets\/video\/ekran\/([\w-]+)\.(?:mp4|webp)/g)].map(m=>m[1]))];
 assert.ok(used.length>=12,'fewer than 12 sealed screens on the homepage: '+used.length);
 for(const u of used)assert.match(src[u]||'',/-MUHURLU-\d{4}/,'screen without a sealed source: '+u);
 for(const m of html.matchAll(/<(?:video|img)\b[^>]*class="[^"]*\btel\b[^>]*>/g))assert.match(m[0],/\/assets\/video\/ekran\//,'phone without a sealed screen: '+m[0].slice(0,120));
 assert.equal((html.match(/<figure class="ft"/g)||[]).length>=12,true,'phone row needs at least 12 screens');
 const flags=fs.readFileSync('assets/bayrak.svg','utf8');
 for(const l of langs)for(const f of [0,1,3]){const menu=fs.readFileSync(routes[l0][f].slice(1)+'index.html','utf8').match(/<details class="language-menu">[\s\S]*?<\/details>/)[0];assert.match(menu,new RegExp(`<a [^>]*lang="${l}"[^>]*><svg class="bayrak"[^>]*aria-hidden="true"[^>]*><use href="/assets/bayrak\\.svg#${l}"`),'flag missing: '+l);assert.ok(flags.includes(`id="${l}"`),'flag drawing missing: '+l);}
 assert.doesNotMatch(html.replace(/<script[\s\S]*?<\/script>/g,''),/\d+(?:[.,]\d+)?\s?(?:TL|₺|€|\$)/,l0+' price on the homepage');
}
for(const f of pages()){const h=fs.readFileSync(f,'utf8');assert.ok(secure(h)===h,f+' page guard is stale: run node scripts/guvenlik.mjs')}
assert.ok(fs.readFileSync('index.html','utf8').includes(`connect-src 'self' ${new URL(fs.readFileSync('assets/waitlist.js','utf8').match(/https:[^']+/)[0]).origin};`),'page guard blocks the waitlist address');
// The Turkish promise requested by the brief and all media files stay unchanged.
assert.ok(fs.readFileSync('index.html','utf8').includes("1000'den fazla hareket videosu"));
const changed=execFileSync('git',['-c','safe.directory='+process.cwd(),'-c','core.safecrlf=false','diff','--name-only','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim().split(/\r?\n/);
// 19.12.2026 scene layout (owner order): audio and fonts stay untouched; the old lesson demo, old clips, old screens and the invented names are gone from every page; headings and logo carry the emerald neon.
assert.ok(!changed.some(p=>/\.(mp3|wav|ogg|woff2)$/.test(p)&&!p.startsWith('assets/ses/')),'audio or font changed');
const gone=/\bVector\b|ai-lesson-demo|vector\.webp|\/assets\/img\/(?:clips|moves|tr|en|es|ru|ar)\/|Gemini|site\.css|halka\.js/;
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.name.startsWith('.')||['scripts','assets','node_modules'].includes(e.name))continue;const p=d+'/'+e.name;if(e.isDirectory())walk(p);else if(e.name==='index.html'){const m=fs.readFileSync(p,'utf8').match(gone);assert.ok(!m,p+' still has '+(m&&m[0]));}}})('.');
assert.ok(!/\bVector\b/.test(fs.readFileSync('scripts/source-2411.json','utf8')),'source still has Vector');
assert.ok(/--g:#00F57A/.test(fs.readFileSync('assets/yol.css','utf8')),'emerald neon token missing');
console.log(`PASS: ${count} pages, 13 languages, 78 sitemap URLs, reciprocal alternates, menus, local links, metadata, legal notices, translation coverage, numbers and media invariants (19.12 redesign).`);
