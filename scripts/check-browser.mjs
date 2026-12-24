// Run against an isolated headless Chrome started with --remote-debugging-port=9223 (and without --hide-scrollbars).
// No dependencies; all waitlist responses are mocked, so no signup is sent.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {langs,routes} from './build-languages.mjs';
const root=process.cwd(),qa=path.join(root,'.qa');fs.mkdirSync(qa,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));
const origin='http://127.0.0.1:4173';
const targets=await(await fetch('http://127.0.0.1:'+(process.env.CDP_PORT||9223)+'/json')).json();
const target=targets.find(t=>t.type==='page');assert.ok(target,'No isolated Chrome target');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
let sequence=0,current='',errors=[];const pending=new Map();
ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push({route:current,error:m.params.exceptionDetails.text,detail:m.params.exceptionDetails.exception?.description});});
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');
await cdp('Network.setBlockedURLs',{urls:['https://*']});
await cdp('Page.addScriptToEvaluateOnNewDocument',{source:"sessionStorage.setItem('e-intro','1');"});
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
   const tabs=[...document.querySelectorAll('.faq-q button')],answers=[...document.querySelectorAll('.faq-src p')];let faq=true;tabs.forEach((t,i)=>{t.click();if(document.querySelector('.faq-a').textContent!==answers[i].textContent)faq=false;});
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
// Headline fit: the real text box of every h1/h2/h3 on the camera-walk homepage keeps 20px on both sides of the visible content width.
// 431 has a real 15px scrollbar (content 416), so vw/innerWidth based sizes fail here. Centred headlines need equal margins (the desktop h1 is split around the coach on purpose).
async function headlines(){
 const bad=[],rows=[];
 for(const motion of ['no-preference','reduce'])for(const [w,bar] of [[320],[360],[375],[390],[431,1],[416],[430],[480],[600],[640],[768],[900],[1024],[1440]]){
  current=`/ headlines ${w} ${motion}`;
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:motion}]});
  await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:812,deviceScaleFactor:1,mobile:!bar&&w<980});
  await cdp('Page.navigate',{url:origin+'/?w='+w+motion});
  for(let i=0;i<100;i++){if(await evaluate(`location.search===${JSON.stringify('?w='+w+motion)}&&document.readyState==='complete'`))break;await delay(50);if(i===99)throw Error('Load timed out '+current);}
  const r=await evaluate(`document.fonts.ready.then(()=>{
   const st=document.createElement('style');st.textContent='.adim,h1 span{transform:none!important}';document.head.append(st);
   const W=document.documentElement.clientWidth,out=[...document.querySelectorAll('main h1,main h2,main h3')].filter(e=>e.offsetParent).map(e=>{const b=[],k=document.createTreeWalker(e,4);while(k.nextNode())if(k.currentNode.data.trim()){const g=document.createRange();g.selectNodeContents(k.currentNode);b.push(...g.getClientRects())}
    return {t:e.textContent.trim(),c:getComputedStyle(e).textAlign==='center'&&!(e.tagName==='H1'&&W>900),l:Math.min(...b.map(x=>x.left)),r:W-Math.max(...b.map(x=>x.right)),n:new Set(b.map(x=>Math.round(x.top/4))).size}});
   return {W,I:innerWidth,live:document.documentElement.classList.contains('canli'),out}})`);
  if(bar)assert.ok(r.W<r.I,current+' needs a real scrollbar: start Chrome without --hide-scrollbars');
  assert.equal(r.live,motion==='no-preference',current+' layout');assert.ok(r.out.length>20,current+' headline count');
  const f=r.out.filter(x=>x.l<19.5||x.r<19.5||x.c&&Math.abs(x.l-x.r)>1||x.n>1);
  for(const x of f)bad.push(`${r.W}${r.live?'':' static'} "${x.t}" left ${x.l.toFixed(1)} right ${x.r.toFixed(1)} lines ${x.n}`);
  const h=r.out[0],m=r.out.slice(1).reduce((a,x)=>Math.min(x.l,x.r)<Math.min(a.l,a.r)?x:a);
  rows.push(`${String(r.W).padStart(5)} ${r.live?'motion':'static'} | h1 ${h.l.toFixed(1)} / ${h.r.toFixed(1)} | tightest other ${Math.min(m.l,m.r).toFixed(1)} "${m.t}" | ${r.out.length} headlines, ${f.length} bad`);
 }
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 console.log(rows.join('\n'));assert.deepEqual(bad,[],'Headlines outside the 20px side margins');console.log('PASS headlines');
}
let checks=0;
try{
 await headlines();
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
