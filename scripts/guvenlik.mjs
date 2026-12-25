// Puts one Content-Security-Policy tag in every page: only our own files run, only our own form address is called.
// Run after any page change: node scripts/guvenlik.mjs   (check-site.mjs fails when a page is stale)
// ponytail: GitHub Pages cannot send headers, so frame-ancestors and HSTS need a proxy in front (Cloudflare).
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
export const pages=()=>execFileSync('git',['ls-files','*.html'],{encoding:'utf8'}).trim().split('\n');
const TAG=/<meta http-equiv="Content-Security-Policy" content="[^"]*">/g;
const sha=s=>`'sha256-${createHash('sha256').update(s.replace(/\r\n/g,'\n')).digest('base64')}'`;
export function secure(html){
 html=html.replace(TAG,'');
 const own=new Set(), on=new Set();
 for(const [,attr,code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))if(!/\bsrc=|ld\+json/.test(attr))own.add(sha(code));
 for(const [,code] of html.matchAll(/<[a-z][^>]*?\son[a-z]+="([^"]*)"/g))on.add(sha(code));
 const script=["'self'",...own,...(on.size?["'unsafe-hashes'",...on]:[])].join(' ');
 const csp=`default-src 'none'; script-src ${script}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src 'self'; connect-src 'self' https://svmeksnzzshnaxhmgqtg.supabase.co; form-action 'self'; base-uri 'none'`;
 const out=html.replace(/(<meta charset="[^"]*"\s*\/?>)/i,(m)=>`${m}<meta http-equiv="Content-Security-Policy" content="${csp}">`);
 if(out===html)throw Error('no charset tag');
 return out;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){let n=0;for(const f of pages()){const a=fs.readFileSync(f,'utf8'),b=secure(a);if(a!==b){fs.writeFileSync(f,b);n++}}console.log(n+' pages updated')}
