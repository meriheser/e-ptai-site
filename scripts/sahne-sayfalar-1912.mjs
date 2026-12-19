// One-off (owner order 19.12.2026): Spor Hocası and Spor Salonu pages move to the scene look of the home page.
// Run once on the five hand-written languages, then `node scripts/build-languages.mjs` regenerates the other eight.
// Texts stay word for word; only the move count follows the home page (1000).
import fs from 'node:fs';
const V='1912c';
const pages=['spor-hocalari','spor-salonlari','en/trainers','en/gyms','es/entrenadores','es/gimnasios','ru/trainers','ru/gyms','ar/trainers','ar/gyms'];
const must=(s,r,f)=>{const m=s.match(r);if(!m)throw Error(f+': not found '+r);return m;};
for(const p of pages){
 const f=p+'/index.html';let h=fs.readFileSync(f,'utf8');
 if(h.includes('class="sahne pp"'))throw Error(f+' is already patched; restore it from git first');
 const gym=/clips\/deadlift/.test(h), ekran=gym?'salonlar':'olustur', klip=gym?'goblet-squat':'machine-shoulder-press';
 h=h.replace(/<link rel="stylesheet" href="\/assets\/site\.css[^>]*>/,`<script>document.documentElement.classList.add('js')</script>\n<link rel="stylesheet" href="/assets/sahne.css?v=${V}">`)
  .replace(/href="\/assets\/pages\.css[^"]*"/,`href="/assets/pages.css?v=${V}"`)
  .replace(/<script defer src="\/assets\/(?:halka|pages)\.js[^>]*><\/script>\s*/g,'')
  .replace(/<script defer src="\/assets\/site\.js[^>]*><\/script>/,`<script defer src="/assets/sahne.js?v=${V}" onerror="document.documentElement.classList.remove('js')"></script>`)
  .replace(/<meta charset="utf-8">(?![\s\S]*eptai-yazi\.css)/,m=>m+'\n<link rel="stylesheet" href="/assets/eptai-yazi.css?v=1912b">')
  .replace('<body class="pp">','<body class="sahne pp">');
 must(h,/sahne\.css/,f);must(h,/sahne\.js/,f);must(h,/class="sahne pp"/,f);
 // hero: heading on its own full-width line, then text beside the showcase (current app screen + approved move clip)
 const vis=must(h,/<div class="p-vis">[\s\S]*?<\/figure><\/div>/,f)[0];
 const lab=must(vis,/aria-label="([^"]*)"/,f)[1], cap=must(vis,/<figcaption class="note">([^<]*)<\/figcaption>/,f)[1];
 h=h.replace(vis,()=>`<div class="p-vis"><div class="vit n2"><figure class="tel" style="--i:-0.5;--a:0.5"><img src="/assets/img/app/${ekran}.webp" width="750" height="1624" decoding="async" alt=""></figure><figure class="tel" style="--i:0.5;--a:0.5"><video muted loop playsinline preload="none" disablepictureinpicture width="400" height="712" poster="/assets/video/hareket/${klip}.webp" aria-label="${lab}"><source src="/assets/video/hareket/${klip}.mp4" type="video/mp4"></video></figure></div><p class="note">${cap}</p></div>`);
 const bas=must(h,/<div class="p-text">(<span class="eyebrow">[^<]*<\/span><h1>[\s\S]*?<\/h1>)/,f);
 h=h.replace(bas[0],()=>`<div class="p-bas">${bas[1]}</div><div class="p-text">`);
 // old move thumbnails out; section headings become one-line scene headings
 h=h.replace(/<div class="mv" aria-hidden="true">(?:<img[^>]*>)*<\/div>/g,'');
 h=h.replace(/(<div class="p-head">|<section class="p-close"[^>]*><div class="p-wrap">)<h2>/g,'$1<h2 class="bas">');
 h=h.replace(/370’ten/g,'1000’den').replace(/\b370\b/g,'1000');
 for(const x of ['/assets/img/moves/','/assets/img/clips/','site.css','halka.js','class="mv"','370'])if(h.includes(x))throw Error(f+': still has '+x);
 fs.writeFileSync(f,h);console.log('patched',f);
}
// the same number in the translation source, so the build keys still match
for(const f of ['scripts/source-2411.json',...fs.readdirSync('scripts/i18n').filter(n=>n.endsWith('.txt')).map(n=>'scripts/i18n/'+n)]){
 const s=fs.readFileSync(f,'utf8'),t=s.replace(/(?<!^|[\d.,])370(?![\d.,])/gm,'1000');if(t!==s){fs.writeFileSync(f,t);console.log('number',f);}
}
