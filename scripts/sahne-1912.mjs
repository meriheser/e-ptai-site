// One-off migration (owner order 19.12.2026): the five hand-written home pages move from the old horizontal deck
// to the cinematic scene layout (assets/sahne.css + sahne.js), with the approved videos and the current app screens.
//   node scripts/sahne-1912.mjs          patch index.html, en/, es/, ru/, ar/ in place; then run build-languages.mjs
//   node scripts/sahne-1912.mjs --dev    write .qa/dev/index.html from the Turkish page only (preview while developing)
// It refuses a page that is already patched: restore the page from git first, then run it again.
import fs from 'node:fs';
import {normalize} from './build-languages.mjs';
const V='1912c', A='/assets/img/app/', S='/assets/video/sahne/', H='/assets/video/hareket/';
const VA='muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"';
const video=(dir,n,w,h)=>`<video ${VA} width="${w}" height="${h}" poster="${dir+n}.webp"><source src="${dir+n}.mp4" type="video/mp4"></video>`;
// One showcase item. "planim" = app screen in a phone, "V:aikoc-ders" = video in a phone, "v:kamp-celik" = 3:4 video card.
// "@1" ties the item to tab pane 1 of its scene.
function item(spec,i,alt){
 const [name,pane]=spec.split('@'), st=` style="--i:${i};--a:${Math.abs(i)}"`+(pane?` data-p="${pane}"`:'');
 if(name.startsWith('V:'))return `<figure class="tel"${st}>${video(S,name.slice(2),720,1558)}</figure>`;
 if(name.startsWith('v:'))return `<figure class="kart"${st}>${video(S,name.slice(2),600,800)}</figure>`;
 return `<figure class="tel"${st}><img src="${A+name}.webp" width="750" height="1624" loading="lazy" decoding="async" alt="${alt}"></figure>`;
}
const fan=(specs,alt='',cls='')=>`<div class="vit n${specs.length}${cls}">${specs.map((s,k)=>item(s,k-(specs.length-1)/2,k===Math.floor((specs.length-1)/2)?alt:'')).join('')}</div>`;
const klip=(n,ar)=>`<figure class="klip ${ar}">${ar==='k916'?video(H,n,400,712):ar==='k21'?video(S,n,1440,720):video(S,n,600,800)}</figure>`;
const clips=JSON.parse(fs.readFileSync('assets/video/hareket/liste.json','utf8'));

function patch(html,file){
 if(html.includes('class="sahne"'))throw Error(file+' is already patched; restore it from git first');
 const must=(s,r)=>{const m=s.match(r);if(!m)throw Error(file+': not found '+r);return m;};
 const sec=(id,cls,fn)=>{
  if(id==='81-il'&&!html.includes('id="81-il"'))return; // the league scene exists only on the Turkish page
  const m=must(html,new RegExp(`<section\\b[^>]*id="${id}"[\\s\\S]*?</section>`));let s=m[0],alt='';
  s=s.replace(/^<section class="[^"]*"/,`<section class="sec${cls?' '+cls:''}"`);
  const h=s.match(/<h2[^>]*>([\s\S]*?)<\/h2>/);
  if(h){s=s.replace(h[0],'').replace(/^<section[^>]*>/,t=>`${t}<h2 class="bas">${h[1]}</h2>`);alt=/[<"&]/.test(h[1])?'':h[1];}
  s=fn(s,alt);html=html.replace(m[0],()=>s);
 };
 const vis=(s,inner)=>{must(s,/<div class="pg-vis/);return s.replace(/<div class="pg-vis[^"]*">[\s\S]*<\/div>\s*<\/section>$/,()=>`<div class="pg-vis">${inner}</div></section>`);};

 // head and frame
 html=html.replace(/<script defer src="\/assets\/(?:eptai-yazi|halka|onay-1912)\.js[^>]*><\/script>\s*/g,'')
  .replace(/<link rel="stylesheet" href="\/assets\/onay-1912\.css[^>]*>\s*/,'')
  .replace(/<link rel="preload" href="\/assets\/video\/ai-lesson-demo[^>]*>\s*/,'')
  .replace(/<link rel="stylesheet" href="\/assets\/site\.css[^>]*>/,`<link rel="stylesheet" href="/assets/sahne.css?v=${V}">`)
  .replace(/<script defer src="\/assets\/site\.js[^>]*><\/script>/,`<script defer src="/assets/sahne.js?v=${V}" onerror="document.documentElement.classList.remove('js')"></script>`)
  .replace('<body>','<body class="sahne">')
  .replace(/<meta charset="utf-8">(?![\s\S]*eptai-yazi\.css)/,m=>m+'\n<link rel="stylesheet" href="/assets/eptai-yazi.css?v=1912b">')
  .replace(/<div class="scrollbar"[^>]*><\/div>\s*/,'');
 must(html,/sahne\.css/);must(html,/sahne\.js/);must(html,/<body class="sahne">/);

 // hero: approved welcome video, current app screens, no lesson demo
 const hero=must(html,/<section class="hero">[\s\S]*?<\/section>/)[0];
 const h1=must(hero,/<h1>[\s\S]*?<\/h1>/)[0], lead=must(hero,/<p class="lead">[\s\S]*?<\/p>/)[0], sub=must(hero,/<p class="h-sub">[\s\S]*?<\/p>/)[0];
 const get=must(hero,/<div class="getapp">[\s\S]*?<\/span><\/span>\s*<\/div>/)[0], cta=must(hero,/<a class="dl-btn"[^>]*>([^<]+)<\/a>/)[1];
 const sample=must(html,/<div class="tx mb"[^>]*>[\s\S]*?<p class="note[^"]*">([^<]+)<\/p>/)[1];
 html=html.replace(hero,()=>`<section class="hero"><div class="h-pin">
<video class="h-bg h-bg-d" ${VA} width="1280" height="720" poster="${S}vitrin-band.webp"><source src="${S}vitrin-band.mp4" type="video/mp4"></video>
<video class="h-bg h-bg-m" ${VA} width="720" height="1558" poster="${S}aikoc-kamera.webp"><source src="${S}aikoc-kamera.mp4" type="video/mp4"></video>
<div class="hero-text">${h1}${lead}${get}</div>
${fan(['planim','ozet','V:aikoc-ders','oynat','beslenme'],'',' h-fan')}
<div class="hero-alt">${sub}<p class="note">${sample}</p></div>
</div></section>`);
 html=html.replace('<div class="bar-r">',()=>`<div class="bar-r"><a class="bar-cta" href="#haber-ver">${cta}</a>`);
 must(html,/class="bar-cta"/);

 sec('hareketler','orta',s=>vis(s,
  `<div class="klipler" data-group="0">${clips.fitness.map(n=>klip(n,'k916')).join('')}</div>`+
  `<div class="klipler" data-group="1" hidden>${klip('dinlenme','k21')}</div>`+
  `<div class="klipler" data-group="2" hidden>${klip('kamp-celik','k34')}${klip('kamp-kalca','k34')}</div>`+
  `<div class="klipler" data-group="3" hidden>${clips.evde.map(n=>klip(n,'k916')).join('')}</div>`));
 sec('takip-dersi','',(s,alt)=>vis(s.replace('class="glass builder rv"','class="builder"'),fan(['oynat','listem'],alt)));
 sec('plan','rev',(s,alt)=>vis(s.replace(/<video class="cine-bg"[\s\S]*?<\/video>/,'')
  .replace(/<div class="goal rv">[\s\S]*?(<div class="twelve[\s\S]*?<\/div>)<\/div>/,'$1')
  .replace(/<figure class="clip-row rv">[\s\S]*?<\/figure>/,''),fan(['v:kamp-celik','planim','v:kamp-kardiyo'],alt)));
 sec('kendi-programin','',(s,alt)=>vis(s,fan(['olustur@0','analiz@1'],alt)));
 sec('kas-haritasi','rev',(s,alt)=>vis(s,fan(['vucut@0','olcu@1'],alt)));
 sec('motivasyon','',(s,alt)=>vis(s.replace(/<video class="cine-bg"[\s\S]*?<\/video>/,''),fan(['guc','ilerleme'],alt)));
 sec('81-il','rev',(s,alt)=>vis(s,fan(['v:lig-kardiyo','lig','v:lig-antrenman'],alt)));
 sec('beslenme','',(s,alt)=>vis(s,fan(['tabaktara@0','menu@0','ogun@1'],alt)));
 sec('gunluk-antrenman','cine alt',s=>s.replace(/^<section[^>]*>/,t=>t+`<video class="cine-bg" ${VA} width="1440" height="720" poster="${S}dinlenme.webp"><source src="${S}dinlenme.mp4" type="video/mp4"></video>`)
  .replace('<div class="pg-text"></div>','').replace('class="pg-vis free"','class="pg-text"'));
 sec('sosyal','rev',(s,alt)=>vis(s,fan(['arkadas','bitti'],alt)));
 sec('dersler','',(s,alt)=>vis(s,fan(['aikocdersici@0','ders@1','v:kamp-kalca@2'],alt)));
 sec('saat-widget','rev',(s,alt)=>vis(s.replace(/<video class="cine-bg"[\s\S]*?<\/video>/,''),fan(['adim','saat','widget'],alt)));
 sec('sss','orta',s=>s);
 sec('ai-koc','',(s,alt)=>{
  s=s.replace(/<div class="lesson-demo[^>]*>[\s\S]*?<\/button><\/div><\/div><\/div>/,'').replace(/class="glass glow price rv"/,'class="glass price"').replace(/class="glass lessons rv"/,'class="glass lessons"');
  if(/lesson-demo|<video/.test(s))throw Error(file+': ai-koc video left');
  return s.replace(/<\/section>$/,`<div class="pg-yan">${fan(['sor@0','kockonus@1'],alt)}</div></section>`);
 });
 sec('spor-hocasi','rev',(s,alt)=>vis(s,fan(['olustur'],alt)));
 sec('spor-salonu','cine',(s,alt)=>vis(s,fan(['salonlar'],alt)));
 sec('haber-ver','wl',(s,alt)=>{
  const cap=must(s,/<figcaption class="wl-cap">[\s\S]*?<\/figcaption>/)[0];
  return s.replace(/<figure class="wl-fig">[\s\S]*?<\/figure>/,()=>`<figure class="wl-fig">${item('aikocdersici',0,alt)}${cap}</figure>`).replace('class="glass wl-form rv"','class="wl-form"');
 });
 for(const old of ['ai-lesson-demo','vector.webp','/assets/img/clips/','/assets/img/moves/','class="stage"','class="goal','class="stats','class="floaters','Ahmet'])
  if(html.includes(old))throw Error(file+': old part left: '+old);
 return html;
}

if(process.argv.includes('--dev')){
 fs.mkdirSync('.qa/dev',{recursive:true});
 fs.writeFileSync('.qa/dev/index.html',normalize(patch(fs.readFileSync('index.html','utf8'),'index.html'),'tr',0,'index.html'));
 console.log('wrote .qa/dev/index.html');
}else for(const f of ['index.html','en/index.html','es/index.html','ru/index.html','ar/index.html']){
 fs.writeFileSync(f,patch(fs.readFileSync(f,'utf8'),f));console.log('patched '+f);
}
