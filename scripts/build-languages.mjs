import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {keys,transform,invariant,sourceFiles} from './site-i18n.mjs';
export const langs=['tr','en','es','ru','ar','de','fr','pt','it','pl','zh','ja','id'];
export const names=['Türkçe','English','Español','Русский','العربية','Deutsch','Français','Português','Italiano','Polski','中文','日本語','Bahasa Indonesia'];
export const families=['home','trainers','gyms','privacy','terms','delete-account'];
export const routes={
 tr:['/','/spor-hocalari/','/spor-salonlari/','/gizlilik/','/kullanim-kosullari/','/hesap-silme/'],
 en:['/en/','/en/trainers/','/en/gyms/','/privacy/','/terms/','/delete-account/'],
 es:['/es/','/es/entrenadores/','/es/gimnasios/','/es/privacy/','/es/terms/','/es/delete-account/']
};
for(const l of langs.slice(3))routes[l]=[`/${l}/`,...families.slice(1).map(p=>`/${l}/${p}/`)];
const base='https://www.e-ptai.com';
const extras=JSON.parse(fs.readFileSync('scripts/i18n/extras.json','utf8'));
const updates=JSON.parse(fs.readFileSync('scripts/i18n/app-updates.json','utf8'));
const common=JSON.parse(fs.readFileSync('scripts/i18n/common.json','utf8'));
const fileFor=r=>r.slice(1)+'index.html';
const esc=s=>s.replace(/&(?!(?:\w+|#\d+|#x[\da-f]+);)/gi,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
export function alternatives(f){return langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${base+routes[l][f]}">`).join('\n')+`\n<link rel="alternate" hreflang="x-default" href="${base+routes.tr[f]}">`;}
function navigation(l,f,label){return `<details class="language-menu"><summary aria-label="${esc(label)}" title="${esc(label)}"><span lang="${l}">${names[langs.indexOf(l)]}</span> ▾</summary><nav class="langs" aria-label="${esc(label)}">${langs.map((a,i)=>`<a href="${routes[a][f]}" lang="${a}" hreflang="${a}"${a==='ar'?' dir="rtl"':''}${a===l?' aria-current="page"':''}>${names[i]}</a>`).join('')}</nav></details>`;}
function links(html,source,l){return html.replace(/(<a\b[^>]*\bhref=")([^"]+)(")/g,(all,a,href,z)=>{
 if(/^(#|mailto:|tel:)/.test(href))return all;
 const u=new URL(href,base+'/'+source);
 if(u.origin!==base)return all;
 const family=Object.values(routes).flatMap(rs=>rs.map((r,i)=>[r,i])).find(([r])=>r===u.pathname)?.[1];
 return family===undefined?all:a+routes[l][family]+u.search+u.hash+z;
 });}
export function normalize(html,l,f,source){
 html=links(html,source,l);
 if(f===0){
  html=html.replace(/<section\b[^>]*id="(?:kayitlar|kesfet|yeni)"[\s\S]*?<\/section>\s*/g,'');
  const c=updates[l];
  // 19.12.2026 scene layout: three short news scenes side by side, each under a current app screen.
  const panel=(id,offset,img)=>`<section class="sec uc" id="${id}"><figure class="tel"><img src="/assets/img/app/${img}.webp" width="750" height="1624" loading="lazy" decoding="async" alt=""></figure><h2 class="bas">${esc(c[offset])}</h2><ul class="rows">${c.slice(offset+1,offset+4).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>`;
  html=html.replace(/<section\b(?=[^>]*id="sosyal")/,panel('yeni',8,'su')+panel('kayitlar',0,'gunluk')+panel('kesfet',4,'salonlar')+'\n<section');
 }
 html=html.replace(/<link\b[^>]*(?:rel="canonical"|hreflang="[^"]+"|href="\/assets\/languages.css(?:\?[^"]*)?")[^>]*>\s*/g,'');
 html=html.replace('</head>',`<link rel="canonical" href="${base+routes[l][f]}">\n${alternatives(f)}\n<link rel="stylesheet" href="/assets/languages.css?v=1912">\n</head>`);
 html=html.replace(/<html\b[^>]*>/,`<html lang="${l}" dir="${l==='ar'?'rtl':'ltr'}">`);
 let label=extras[l]?.[0]||({tr:'Dil',en:'Language',es:'Idioma',ru:'Язык',ar:'اللغة'})[l];
 html=html.replace(/<!-- languages -->|<nav\b(?=[^>]*(?:class="langs"|aria-label="(?:Language|Dil|Idioma|Язык|اللغة)"))[^>]*>[\s\S]*?<\/nav>/g,navigation(l,f,label));
 // A rerun replaces the whole language menu, not just its inner nav.
 html=html.replace(/(<meta property="og:url" content=")[^"]+/,`$1${base+routes[l][f]}`);
 return html;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 for(const l of langs.slice(5)){
  const rows=fs.readFileSync(`scripts/i18n/${l}.txt`,'utf8').trim().split(/\r?\n/);
  const map=new Map(rows.map(row=>{const m=row.match(/^(\d+) (.+)$/);if(!m)throw Error(row);return [Number(m[1]),m[2]];}));
  const extra=extras[l];
  function translate(s){s=s.replace(/EPtAi/g,'E-PtAi');const word=common.keys.indexOf(s);if(word>=0)return esc(common[l][word]);if(invariant(s))return s;const i=keys.indexOf(s);if(!map.has(i))throw Error(`${l}: missing ${i}: ${s}`);return esc(map.get(i));}
  for(const [i,source] of sourceFiles.entries()){
   const f=i===3?5:i;
   let html=transform(fs.readFileSync(source,'utf8'),translate);
   html=html.replace(/data-(ok|bad|need|err)="[^"]*"/g,(_,k)=>`data-${k}="${esc(extra[({ok:3,bad:4,need:5,err:6})[k]])}"`);
   // The waitlist backend accepts the original launch locales; keep its English fallback.
   html=html.replace(/"inLanguage":"en"/g,`"inLanguage":"${l}"`);
   html=html.replace(/"url":"https:\/\/www.e-ptai.com\/en\/[^\"]*"/g,`"url":"${base+routes[l][f]}"`);
   html=html.replace(/(<meta property="og:locale" content=")en_US/,`$1${({de:'de_DE',fr:'fr_FR',pt:'pt_PT',it:'it_IT',pl:'pl_PL',zh:'zh_CN',ja:'ja_JP',id:'id_ID'})[l]}`);
   html=html.replace(/(<p class="note cap-n">)[\s\S]*?(<\/p>)/,'$1'+esc(extra[7])+'$2');
   html=html.replace(' · Privacy Policy: e-ptai.com/privacy',' · '+map.get(165)+': e-ptai.com/privacy');
   html=normalize(html,l,f,source).replace(/E-PtAi/g,'EPtAi');
   const file=fileFor(routes[l][f]);fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});fs.writeFileSync(file,html);
  }
  for(const f of [3,4]){
   const title=translate(f===3?'Privacy Policy':'Terms of Use');
   const html=`<!doctype html>\n<html lang="${l}" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | E-PtAi</title><link rel="icon" href="/assets/img/icon-64.png"><link rel="stylesheet" href="/assets/legal.css?v=1912"></head><body><header><a class="brand" href="/${l}/">EPt<span>Ai</span></a><!-- languages --></header><main><h1>${title}</h1><p>${esc(extra[1])}</p><p><a href="${routes.en[f]}" lang="en">${esc(extra[2])}</a></p></main><footer><a href="/${l}/">${translate('Home')}</a><a href="${routes[l][5]}">${translate('Delete Account')}</a><a href="mailto:destek@e-ptai.com" dir="ltr">destek@e-ptai.com</a><a href="https://wa.me/905303648925" dir="ltr">WhatsApp +90 530 364 89 25</a></footer></body></html>`;
   // The binding English link deliberately stays English.
   const final=normalize(html,l,f,fileFor(routes[l][f])).replace(/E-PtAi/g,'EPtAi').replace(`<a href="${routes[l][f]}" lang="en">`,`<a href="${routes.en[f]}" lang="en">`);
   fs.mkdirSync(fileFor(routes[l][f]).replace(/\/index.html$/,''),{recursive:true});fs.writeFileSync(fileFor(routes[l][f]),final);
  }
 }
 for(const l of langs.slice(0,5))for(let f=0;f<6;f++){
  const file=fileFor(routes[l][f]);let html=fs.readFileSync(file,'utf8');
  // Strip an earlier generated menu so reruns are idempotent.
  html=html.replace(/<details class="language-menu">[\s\S]*?<\/details>/g,'<!-- languages -->');
  fs.writeFileSync(file,normalize(html,l,f,file));
 }
 const urls=[];
 for(let f=0;f<6;f++)for(const l of langs){const alts=alternatives(f).replace(/<link /g,'<xhtml:link ').replace(/>/g,'/>');urls.push(`  <url>\n    <loc>${base+routes[l][f]}</loc>\n${alts.split('\n').map(t=>'    '+t).join('\n')}\n  </url>`);}
 fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
 console.log('Generated 48 localized pages; normalized 30 originals; sitemap: 78 URLs.');
}
