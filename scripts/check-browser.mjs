// Run against an isolated headless Chrome started with --remote-debugging-port=9223 --autoplay-policy=no-user-gesture-required (and without --hide-scrollbars).
// No dependencies; all waitlist responses are mocked, so no signup is sent.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {langs,routes} from './build-languages.mjs';
const root=process.cwd(),qa=path.join(root,'.qa');fs.mkdirSync(qa,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
await new Promise(resolve=>server.listen(+(process.env.QA_PORT||4173),'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+(process.env.QA_PORT||4173);
const targets=await(await fetch('http://127.0.0.1:'+(process.env.CDP_PORT||9223)+'/json')).json();
const target=targets.find(t=>t.type==='page');assert.ok(target,'No isolated Chrome target');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
let sequence=0,current='',errors=[];const pending=new Map();
ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push({route:current,error:m.params.exceptionDetails.text,detail:m.params.exceptionDetails.exception?.description});else if(m.method==='Log.entryAdded'&&/Content.Security.Policy/i.test(m.params.entry.text))errors.push({route:current,error:m.params.entry.text.slice(0,300)});});
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Log.enable');await cdp('Network.enable');
await cdp('Network.setBlockedURLs',{urls:['https://*']});
await cdp('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('e-intro','1');if(!window.name.includes('sesli'))sessionStorage.sessiz=1}catch{}"}); // quiet, except in soundAndArrows
await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
async function visit(route,width,height){
 current=`${route} ${width}x${height}`;
 await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<980});
 await cdp('Page.navigate',{url:origin+route});
 for(let i=0;i<100;i++){if(await evaluate(`location.pathname===${JSON.stringify(route)}&&document.readyState==='complete'`))break;await delay(50);if(i===99)throw Error('Load timed out '+current);}
 await evaluate('document.fonts.ready.then(()=>true)');
 const layout=await evaluate(`(()=>{
  const d=document.documentElement,m=document.querySelector('.language-menu');
  m.open=true;const r=m.querySelector('nav').getBoundingClientRect();
  const result={width:innerWidth,scroll:d.scrollWidth,left:r.left,right:r.right,links:m.querySelectorAll('a').length,clipped:[...document.querySelectorAll('.hs>main>section,.hs>.foot')].filter(p=>p.scrollHeight>p.clientHeight+3&&getComputedStyle(p).overflowY==='hidden').map(p=>p.id)};
  m.open=false;document.querySelectorAll('video').forEach(v=>v.pause());return result;
 })()`);
 assert.ok(layout.scroll<=width+1,current+' horizontal overflow '+JSON.stringify(layout));
 assert.ok(layout.left>=-1&&layout.right<=width+1,current+' menu off-screen '+JSON.stringify(layout));
 assert.equal(layout.links,13,current+' languages');assert.deepEqual(layout.clipped,[],current+' clipped content');
 if(route===routes[documentLang(route)][0]){
  const interaction=await evaluate(`(async()=>{
   const b=document.querySelector('.builder'),out=b.querySelector('.out');b.elements.len.value='45';b.dispatchEvent(new Event('change',{bubbles:true}));
   const builder=out.textContent&&!/[{}]/.test(out.textContent);
   const tabs=[...document.querySelectorAll('.faq-q button')],answers=[...document.querySelectorAll('.faq-src p')];let faq=tabs.length===8||document.querySelectorAll('.soru h3').length===8&&[...document.querySelectorAll('.soru p')].every(p=>p.textContent.trim());tabs.forEach((t,i)=>{t.click();if(document.querySelector('.faq-a').textContent!==answers[i].textContent)faq=false;});
   const f=document.querySelector('.wl-form'),msg=f.querySelector('.wl-msg');f.elements.email.value='invalid';f.dispatchEvent(new Event('submit',{cancelable:true}));const invalid=msg.textContent===f.dataset.bad;
   f.elements.email.value='qa@example.invalid';f.elements.consent.checked=false;f.dispatchEvent(new Event('submit',{cancelable:true}));const consent=msg.textContent===f.dataset.need;
   let payload;window.fetch=async(u,options)=>{payload=JSON.parse(options.body);return {ok:true};};f.elements.consent.checked=true;f.dispatchEvent(new Event('submit',{cancelable:true}));await new Promise(r=>setTimeout(r,20));
   const success=msg.textContent===f.dataset.ok,locale=payload.p_locale;
   window.fetch=async()=>{throw Error('mock failure')};f.elements.email.value='qa@example.invalid';f.elements.consent.checked=true;f.dispatchEvent(new Event('submit',{cancelable:true}));await new Promise(r=>setTimeout(r,20));
   const failure=msg.textContent===f.dataset.err;msg.textContent='';return {builder,faq,invalid,consent,success,failure,locale};
  })()`);
  for(const key of ['builder','faq','invalid','consent','success','failure'])assert.ok(interaction[key],current+' '+key);
  assert.ok(['tr','en','es','ru','ar'].includes(interaction.locale),current+' backend locale');
 }
}
function documentLang(route){return langs.find(l=>routes[l].includes(route));}
// Turkish homepage (owner order 24.12.2026): sideways pages that advance by themselves. Everything below runs on /, no signup is sent.
const mouse=(type,x,y,extra={})=>cdp('Input.dispatchMouseEvent',{type,x,y,...extra});
const key=k=>cdp('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:k}).then(()=>cdp('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:k}));
const swipe=async(x1,x2,y=400)=>{await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y}]});for(let i=1;i<=6;i++){await cdp('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/6,y}]});await delay(16);}await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
async function home(query,width,height,motion='reduce',base='/'){
 current=`${base}${query} ${width}x${height} ${motion}`;
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:motion}]});
 await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900});
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:width<900});
 await cdp('Page.navigate',{url:'about:blank'});await cdp('Page.navigate',{url:origin+base+query});
 for(let i=0;i<120;i++){if(await evaluate(`location.pathname==='${base}'&&document.readyState==='complete'`))break;await delay(50);if(i===119)throw Error('Load timed out '+current);}
 await evaluate('document.fonts.ready.then(()=>true)');
 assert.ok(await evaluate('!!window.EYOL'),current+': sideways pages are not running (EYOL missing)');
}
const at=()=>evaluate('EYOL.simdi()'),until=async(x,why,ms=6000)=>{for(let t=0;t<ms;t+=50){if(await evaluate(x))return;await delay(50);}throw Error(current+': '+why);};
// 1) no vertical scroll, nothing cut: every text box, button and field of every page sits inside the page area
async function fit(sizes=[[1440,900],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[375,667],[360,640],[320,568]],base='/'){
 const bad=[],rows=[];
 for(const [w,h] of sizes){
  await home('',w,h,'reduce',base);const n=await evaluate('EYOL.ID.length');let tight=1e9,where='';
  for(let i=0;i<n;i++)for(const open of [0,1]){
   const r=await evaluate(`(async()=>{EYOL.git(${i},{an:1});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const s=document.getElementById(EYOL.ID[${i}]),dt=s.querySelector('details');
    if(${open}){if(!dt)return null;dt.open=true;await new Promise(r=>setTimeout(r,60))}
    const W=document.documentElement.clientWidth,H=innerHeight,ust=document.querySelector('.bar').getBoundingClientRect().bottom-14,d=document.querySelector('.alt-tus'),alt=d&&d.checkVisibility({visibilityProperty:true})?d.getBoundingClientRect().top+2:document.querySelector('.ray').getBoundingClientRect().top+4,out=[];
    const add=(b,t,tag)=>{if(b.width<1||b.height<1)return;out.push([Math.min(b.left,W-b.right),Math.min(b.top-ust,alt-b.bottom),t,tag])};
    const gor=e=>{if(!e.checkVisibility())return false;for(let x=e;x&&x!==s.parentElement;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05||x.matches('.wl-hp,[data-tasar],.ft:not([data-on])'))return false}return true};
    const k=document.createTreeWalker(s,4);while(k.nextNode()){const e=k.currentNode.parentElement;if(!k.currentNode.data.trim()||e.closest('noscript,style,svg')||!gor(e))continue;const g=document.createRange();g.selectNodeContents(k.currentNode);for(const b of g.getClientRects())add(b,k.currentNode.data.trim().slice(0,30),e.closest('h1,h2,h3')?'h':'t')}
    for(const e of s.querySelectorAll('a,button,input:not(.wl-hp),summary,.tel,.kapi'))if(gor(e))add(e.getBoundingClientRect(),e.className||e.tagName,'k');
    const x=[...s.querySelectorAll('*')].filter(e=>gor(e)&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+2).map(e=>e.className);
    if(dt)dt.open=false;return {id:s.id,kes:[...s.querySelectorAll('.serit .pano')].filter(e=>{const b=e.getBoundingClientRect(),g=e.parentElement.getBoundingClientRect();return getComputedStyle(e.querySelector('video')).objectFit!=='contain'||Math.abs(b.width/b.height-384/516)>.03||b.width<74||b.left<g.left-1||b.right>g.right+1||b.top<g.top-1||b.bottom>g.bottom+1||(f=>f.left<b.left+3||f.right>b.right-3)(e.querySelector('figcaption').getBoundingClientRect())}).length,ince:Math.min(999,...[...s.querySelectorAll('.kapi')].filter(gor).map(e=>e.getBoundingClientRect().height)),out,x,z:+getComputedStyle(s).getPropertyValue('--z')||1,scroll:document.documentElement.scrollHeight>H+1||s.scrollHeight>s.clientHeight+2,wide:document.documentElement.scrollWidth>W}})()`);
   if(!r)continue;
   if(r.scroll||r.wide||r.x.length)bad.push(`${base} ${w}x${h} ${r.id}${open?' details':''}: scrolls ${r.x}`);
   if(r.kes)bad.push(`${base} ${w}x${h} ${r.id}: ${r.kes} move cards cut the picture or are too small`);
   if(r.ince<110)bad.push(`${base} ${w}x${h} ${r.id}: picture only ${r.ince.toFixed(0)}px high`);
   if(r.z<(w<360||open?.6:.9))bad.push(`${base} ${w}x${h} ${r.id}${open?' details':''}: text shrunk to ${r.z}`);
   for(const [x,y,t,tag] of r.out){if(x<(tag==='h'?19.5:tag==='t'?7:-1)||y<-1)bad.push(`${base} ${w}x${h} ${r.id}${open?' details':''}: "${t}" side ${x.toFixed(1)} vertical ${y.toFixed(1)}`);if(y<tight){tight=y;where=r.id;}}
  }
  rows.push(`${base} ${String(w).padStart(5)}x${h} | ${n} pages | tightest vertical room ${tight.toFixed(1)}px (${where})`);
 }
 console.log(rows.join('\n'));if(base==='/'){assert.deepEqual(bad,[],'Cut or scrolling pages');console.log('PASS pages fit without vertical scrolling');}return bad;
}
// 2) pages move by themselves, wait where they must, and answer every kind of input
async function walk(){
 for(const [q,motion,w,h] of [['','reduce',1440,900],['?hareket=tam','reduce',390,844],['','no-preference',1440,900]]){
  await home(q,w,h,motion);const n=await evaluate('EYOL.ID.length');
  assert.equal(await evaluate(`document.documentElement.classList.contains('az')`),motion==='reduce'&&!q,current+' reduced mode');
  await evaluate(`Object.keys(EYOL.SAYFA).forEach(k=>EYOL.SAYFA[k][0]=.4)`);
  await until('EYOL.simdi()===1','does not advance by itself',12000);await evaluate(`EYOL.git(${n-1},{an:1})`);
  await until('EYOL.simdi()===0','does not return to the start after the last page',12000);
  const waits=async(set,why,free)=>{await evaluate(set);await delay(150);const s=await at();await delay(1500);assert.equal(await at(),s,current+' must wait: '+why);await evaluate(free);await until(`EYOL.simdi()!==${s}`,'stays stuck after '+why,12000);};
  await waits(`document.querySelector('.language-menu').open=true`,'language menu open',`document.querySelector('.language-menu').open=false`);
  await waits(`document.querySelector('.dur:not(.ses-ust)').click()`,'pause button',`document.querySelector('.dur:not(.ses-ust)').click()`);
  await waits(`EYOL.git('kas-haritasi',{an:1});document.querySelector('#kas-haritasi details').open=true`,'details open',`document.querySelector('#kas-haritasi details').open=false`);
  await waits(`EYOL.git('haber-ver',{an:1});document.querySelector('#wl-email').focus()`,'form field focused',`document.activeElement.blur()`);
  await waits(`EYOL.git('haber-ver',{an:1});document.querySelector('#wl-email').value='qa@'`,'half filled form',`document.querySelector('#wl-email').value=''`);
  await waits(`EYOL.git('sss',{an:1});document.querySelector('#sss .soru').dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse'}))`,'question being read',`document.querySelector('#sss .soru').dispatchEvent(new PointerEvent('pointerout',{bubbles:true,pointerType:'mouse',relatedTarget:document.body}))`);
  await evaluate(`Object.keys(EYOL.SAYFA).forEach(k=>EYOL.SAYFA[k][0]=600);EYOL.git(0,{an:1})`);await delay(200);
  await key('ArrowRight');await until('EYOL.simdi()===1&&!EYOL.gecis()','arrow key');await key('ArrowLeft');await until('EYOL.simdi()===0&&!EYOL.gecis()','arrow key back');
  if(w>900){await delay(1300);await mouse('mouseWheel',700,450,{deltaX:0,deltaY:120});await until('EYOL.simdi()===1&&!EYOL.gecis()','mouse wheel');}
  else{await swipe(320,60);await until('EYOL.simdi()===1&&!EYOL.gecis()','swipe left');await swipe(60,320);await until('EYOL.simdi()===0&&!EYOL.gecis()','swipe right');await swipe(320,60);await until('EYOL.simdi()===1&&!EYOL.gecis()','swipe');}
  await evaluate(`(()=>{const r=document.querySelector('.ray input');r.value=5;r.dispatchEvent(new Event('input',{bubbles:true}))})()`);await until('EYOL.simdi()===5&&!EYOL.gecis()','page rail');
  await evaluate(`document.querySelector('a[href="#haber-ver"]').click()`);await until(`EYOL.ID[EYOL.simdi()]==='haber-ver'&&location.hash==='#haber-ver'`,'pre-registration link');
  await evaluate('history.back()');await until('EYOL.simdi()===5&&!EYOL.gecis()','back button');
  await evaluate(`EYOL.git(0,{an:1});const son=[...document.querySelectorAll('.ray button')].pop();son.click();setTimeout(()=>son.click(),60)`);await until('EYOL.simdi()===2&&!EYOL.gecis()','two quick clicks move two pages');
  await evaluate(`EYOL.git('kas-haritasi',{an:1});document.querySelector('#kas-haritasi summary').focus()`);await key('ArrowRight');await until(`!EYOL.gecis()&&EYOL.ID[EYOL.simdi()]!=='kas-haritasi'`,'arrow from inside a page');
  assert(await evaluate(`document.getElementById(EYOL.ID[EYOL.simdi()]).contains(document.activeElement)`),current+' keyboard focus must follow to the new page');
  assert.equal(await evaluate(`new Set(['sss','sss-2','sss-3','sss-4'].map(i=>getComputedStyle(document.querySelector('#'+i+' .b')).fontSize)).size`),1,current+' the four question pages need one title size');
  await home('#beslenme',w,h,motion);await until(`EYOL.ID[EYOL.simdi()]==='beslenme'`,'direct address with #');
  console.log(`PASS self-moving pages: ${q||'plain'} ${motion} ${w}x${h}`);
 }
}
// 3) the phone row turns by itself and the phone in the middle plays; 4) language menu with flags on a pure black ground
async function rowAndFlags(){
 for(const [w,h,motion] of [[1440,900,'reduce'],[390,844,'no-preference']]){
  await home('',w,h,motion);await evaluate(`EYOL.git('ekranlar',{an:1})`);const seen=new Set();
  for(let t=0;t<16;t++){const m=await evaluate(`(()=>{const c=innerWidth/2,f=[...document.querySelectorAll('.ft')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>[e,e.getBoundingClientRect()]),o=f.sort((a,b)=>Math.abs(a[1].left+a[1].width/2-c)-Math.abs(b[1].left+b[1].width/2-c))[0][0],v=o.querySelector('video');return {ad:o.querySelector('figcaption').textContent,play:!v.paused&&v.readyState>1,dur:v.duration,n:f.length}})()`);if(m.play)seen.add(m.ad);if(m.play)assert.ok(m.dur>=8,current+' clip shorter than 8 s: '+m.ad);if(w>900)assert.ok(m.n>=5,current+' five phones side by side');await delay(600);}
  assert.ok(seen.size>=3,current+' phone row does not turn with playing screens: '+[...seen]);
 }
 for(const [w,h] of [[375,667],[1440,900]]){
  await home('',w,h);
  const m=await evaluate(`(()=>{const m=document.querySelector('.language-menu');m.open=true;const n=m.querySelector('.langs'),a=[...n.querySelectorAll('a')],b=n.getBoundingClientRect(),s=getComputedStyle(n);return {n:a.length,flags:a.filter(x=>{const f=x.querySelector('svg.bayrak use'),r=x.querySelector('svg.bayrak')?.getBoundingClientRect();return f&&r.width>=16&&x.querySelector('svg.bayrak').getAttribute('aria-hidden')==='true'}).length,chosen:!!m.querySelector('summary svg.bayrak use'),bg:s.backgroundColor,rows:a.map(x=>getComputedStyle(x).backgroundColor).filter(c=>!/rgba\\(0, 0, 0, 0\\)|rgb\\(0, 0, 0\\)/.test(c)),inside:a.every(x=>{const r=x.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}),cut:n.scrollHeight>n.clientHeight+1}})()`);
  assert.deepEqual(m,{n:13,flags:13,chosen:true,bg:'rgb(0, 0, 0)',rows:[],inside:true,cut:false},current+' language menu');
 }
 console.log('PASS phone row turns and plays, 13 flags, black menu');
}
// Arrows under the phones step one screen each way; the sound button starts the coach (or the music), holds the page while the coach speaks, and stops everything.
async function soundAndArrows(){
 const on=`[...document.querySelectorAll('.ft')].findIndex(f=>f.hasAttribute('data-on'))`,click=(s,i=0)=>evaluate(`document.querySelectorAll('${s}')[${i}].click()`);
 const A='EYOL.ses().a';
 for(const l of ['tr','ar','en']){
  await evaluate(`window.name='sesli';sessionStorage.removeItem('sessiz')`);await home('?hareket=tam',390,844,'no-preference',routes[l][0]);const voice=l!=='en';
  await until(`!${A}.paused&&${A}.currentTime>.3`,'site must open with sound',8000);
  assert.equal(await evaluate('EYOL.ses().mod'),voice?'koc':'muzik',current+' coach first, then music');
  if(voice){assert.ok(await evaluate('EYOL.bekle()'),current+' page must wait for the coach');assert.equal(await evaluate(`document.querySelector('#giris .soz').textContent`),await evaluate('EYOL.ses().fr.alt[0][1]'),current+' caption');await evaluate(`${A}.dispatchEvent(new Event("ended"));0`);await until(`EYOL.ses().mod==='muzik'&&!${A}.paused&&${A}.loop`,'music does not follow the coach',8000);}
  await click('.dur:not(.ses-ust)');assert.ok(await evaluate(A+'.paused'),current+' pause stops the sound');await click('.dur:not(.ses-ust)');await until(`!${A}.paused`,'sound does not come back',4000);
  await click('.ses-ust');assert.deepEqual(await evaluate(`[${A}.paused,EYOL.ses().mod]`),[true,''],current+' sound off');assert.equal(await evaluate('sessionStorage.sessiz'),'1');
  await evaluate(`EYOL.git('ekranlar',{an:1})`);await until(on+'===0','first screen',4000);
  await click('.ft-ok button',1);await until(on+'===1','next arrow',1500);await click('.ft-ok button',0);await click('.ft-ok button',0);await until(on+`===${await evaluate(`document.querySelectorAll('.ft').length`)}-1`,'previous arrow wraps',1500);
 }
 await evaluate(`window.name=''`);
 const copy=await evaluate(`['#giris p','#wl-email'].map(q=>{const e=new Event('copy',{bubbles:true,cancelable:true}),x=document.querySelector(q);x.dispatchEvent(e);return e.defaultPrevented+getComputedStyle(x).userSelect}).join()`);assert.equal(copy,'truenone,falsetext','copy protection: page text locked, e-mail field free');
 console.log('PASS coach voice, music and phone arrows');
}
// Trainers, gyms and legal pages: nothing wider than the screen, every heading at least 16px from both sides and never cut.
async function inner(ls){
 const bad=[];
 for(const l of ls)for(const r of routes[l].slice(1))for(const [w,h] of [[1440,900],[768,1024],[390,844],[320,568]]){
  await visit(r,w,h);
  const x=await evaluate(`(()=>{const W=document.documentElement.clientWidth,o=[];for(const e of document.querySelectorAll('h1,h2,h3,p,li,.sub a')){if(!e.checkVisibility()||e.closest('table,.tablo,.language-menu'))continue;const g=document.createRange();g.selectNodeContents(e);for(const b of g.getClientRects())if(b.width>1&&(b.left<15||b.right>W-15)){o.push(e.tagName+' '+e.textContent.slice(0,30)+' '+b.left.toFixed()+'/'+(W-b.right).toFixed());break}}return o})()`);
  if(x.length)bad.push(current+': '+x.slice(0,3).join(' | '));
  const legal=/privacy|terms|delete|gizlilik|kosul|silme/.test(r),k=await evaluate(`(()=>{const p=document.querySelector('main p')||document.querySelector('p'),e=new Event('copy',{bubbles:true,cancelable:true});p.dispatchEvent(e);return e.defaultPrevented&&getComputedStyle(p).userSelect==='none'})()`);if(k===legal)bad.push(current+(legal?': legal text must stay copyable':': text can be copied'));
 }
 assert.deepEqual(bad,[],'Inner pages');console.log('PASS inner pages fit: '+ls.join(' '));
}
let checks=0;
try{
 // The page guard must stop foreign code and foreign addresses. Example hosts do not exist, nothing leaves the computer.
 await cdp('Network.setBlockedURLs',{urls:[]});await visit('/',390,844);
 const guard=await evaluate(`(async()=>{const v=[];document.addEventListener('securitypolicyviolation',e=>v.push(e.effectiveDirective));const s=document.createElement('script');s.textContent='window.__kotu=1';document.head.append(s);const x=document.createElement('script');x.src='https://kotu.example/x.js';document.head.append(x);try{const q=new XMLHttpRequest();q.open('GET','https://kotu.example/');q.send()}catch{}await new Promise(r=>setTimeout(r,400));return [window.__kotu===undefined,...v.sort()].join(' ')})()`);
 assert.equal(guard,'true connect-src script-src-elem script-src-elem','page guard');errors=[];
 await cdp('Network.setBlockedURLs',{urls:['https://*']});console.log('PASS page guard stops foreign code and addresses');
 if(!process.env.YALNIZ||/sayfa/.test(process.env.YALNIZ))await fit();
 const pick=process.env.DILLER?process.env.DILLER.split(','):langs;
 if(!process.env.YALNIZ||/evler/.test(process.env.YALNIZ)){const bad=[];for(const l of pick)if(l!=='tr')bad.push(...await fit([[1440,900],[1024,768],[390,844],[360,640],[320,568]],routes[l][0]));assert.deepEqual(bad,[],'Cut or scrolling pages');console.log('PASS homepages fit: '+pick.join(' '));}
 if(!process.env.YALNIZ||/ic/.test(process.env.YALNIZ))await inner(pick);
 if(!process.env.YALNIZ||/gez/.test(process.env.YALNIZ))await walk();
 if(!process.env.YALNIZ||/sira/.test(process.env.YALNIZ))await rowAndFlags();
if(!process.env.YALNIZ||/sesler/.test(process.env.YALNIZ))await soundAndArrows();
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 if(process.env.YALNIZ&&!/diller/.test(process.env.YALNIZ))process.exit(errors.length?(console.log(errors),1):0);
 for(const l of langs){for(const r of routes[l]){await visit(r,375,812);checks++;}console.log(`PASS mobile: ${l} (6 pages)`);}
 for(const l of langs){await visit(routes[l][0],320,568);checks++;}
 console.log('PASS small phones: all 13 homepages at 320x568');
 for(const l of ['de','fr','pt','it','pl','zh','ja','id','ar']){await visit(routes[l][0],1440,900);checks++;}
 for(const [l,w,h,f] of [['de',375,812,0],['ja',375,812,0],['ar',375,812,0],['zh',375,812,3],['de',1440,900,0]]){
  await visit(routes[l][f],w,h);await evaluate("document.querySelector('.wl-form')?.reset();document.activeElement?.blur();document.querySelector('.hero')?.scrollIntoView({behavior:'instant',inline:'start',block:'start'});document.querySelector('.language-menu').open=true");await delay(100);
  const shot=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(qa,`${l}-${w}-${f}.png`),Buffer.from(shot.data,'base64'));
 }
 assert.deepEqual(errors,[],'Browser exceptions');
 fs.writeFileSync(path.join(qa,'browser-results.json'),JSON.stringify({checks,errors,screenshots:5},null,2));
 console.log(`PASS: ${checks} viewport/page checks; FAQ, class builder and mocked form validation/success/error; no uncaught exceptions. Screenshots: .qa/`);
}finally{ws.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
