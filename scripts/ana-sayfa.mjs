// Builds the 12 other homepages from the approved Turkish one (index.html, K-0420): same markup, other words.
// Words: scripts/i18n/ana/<lang>.json, keyed by the Turkish text. Run: node scripts/ana-sayfa.mjs && node scripts/guvenlik.mjs
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {langs,routes,navigation,links,label} from './build-languages.mjs';
export const body=()=>{const h=fs.readFileSync('index.html','utf8');return h.slice(h.indexOf('<body'))};
export const has=s=>/\p{L}/u.test(s);
// Every visible text and spoken label; scripts, styles, svg and the language menu are left alone.
export function walk(html,t){
 return html.split(/(<details class="language-menu">[\s\S]*?<\/details>|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]*>)/).map(p=>{
  if(/^<(details class="language|script|style)/.test(p))return p;
  if(p.startsWith('<'))return p.replace(/ (alt|aria-label|data-ok|data-bad|data-need|data-err|data-soz|placeholder|title)="([^"]*)"/g,(a,k,v)=>has(v)?` ${k}="${(k==='data-soz'?v.split('|').map(t).join('|'):t(v)).replace(/"/g,'&quot;')}"`:a);
  const s=p.trim();return has(s)?p.replace(s,()=>t(s)):p;
 }).join('');
}
export function keys(){const k=new Set();walk(body(),s=>(k.add(s),s));return [...k]}
// Width of a headline in average letters (Manrope 800): the one-line size in yol.css is calculated from it.
export const tart=s=>[...s.replace(/&\w+;/g,'x')].reduce((n,c)=>n+(/[\u3000-\u9fff\uff00-\uffef]/.test(c)?1.75:/[mwMWжшщюыфмЖШЩЮЫФМ@%]/.test(c)?1.55:/[ilIjıíìî.,:;'’! ]/.test(c)?.47:/[rtf]/.test(c)?.68:/[\u0400-\u04ff]/.test(c)?1.1:/\p{Lu}/u.test(c)?1.2:1),0);
export const en=s=>Math.ceil(Math.max([...s.replace(/&\w+;/g,'x')].length,tart(s)*1.22));
const BLOK='<link rel="preload" as="image" href="/assets/img/yol/koc.webp"',LD='<script type="application/ld+json">';
export function build(l){
 const tr=fs.readFileSync('index.html','utf8'),file=routes[l][0].slice(1)+'index.html',map=JSON.parse(fs.readFileSync(`scripts/i18n/ana/${l}.json`,'utf8'));
 const t=s=>{if(!map[s])throw Error(`${l}: missing "${s}"`);return map[s]};
 let h=walk(body(),t);
 h=h.replace(/(<(?:h2|h3|p|div)\b[^>]*style="--n:)\d+("[^>]*>)([^<]*)/g,(a,x,y,s)=>x+Math.max(5,en(s))+y+s);
 h=h.replace(/<h1 class="b"><span>(.*?)<\/span> <span>(.*?)<\/span>/,(a,x,y)=>`<h1 class="b" style="--y:${Math.min(1,9.9/Math.max(tart(x),tart(y))).toFixed(3)};--t:${Math.min(1,(l==='ar'?17:18.5)/(tart(x)+tart(y)+.47)).toFixed(3)}"><span>${x}</span> <span>${y}</span>`);
 const say=(n,k)=>new Intl.NumberFormat(l+'-u-nu-latn',k).format(n);
 h=h.replace('>6.240<',`>${say(6240)}<`).replace('>1,6<',`>${say(1.6,{minimumFractionDigits:1})}<`);
 h=h.replace(/data-locale="tr"/,`data-locale="${langs.indexOf(l)<5?l:'en'}"`); // the waitlist server knows only the first five
 h=links(h,'index.html',l).replace(/<details class="language-menu">[\s\S]*?<\/details>/,navigation(l,0,label(l))); // menu last: its links go to other languages
 let head=fs.readFileSync(file,'utf8');head=head.slice(0,head.indexOf('<body'));
 const a=head.indexOf(BLOK);
 head=head.slice(0,a)+tr.slice(tr.indexOf(BLOK),tr.indexOf(LD))+head.slice(head.indexOf(LD));
 fs.writeFileSync(file,head.replace(/languages\.css\?v=\d+/,tr.match(/languages\.css\?v=\d+/)[0])+h);
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){if(process.argv[2]==='--keys')console.log(JSON.stringify(keys(),null,1));else{const ls=process.argv[2]?process.argv.slice(2):langs.slice(1);ls.forEach(build);console.log(ls.length+' homepages')}}
