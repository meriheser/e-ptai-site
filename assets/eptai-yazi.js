/* eptai-yazi.css kurallarını her yazıya uygular (uygulamadaki Tx neon() ile aynı mantık). Simge fontu (I) ve SVG atlanır. */
(()=>{const V=getComputedStyle(document.documentElement),ANA=V.getPropertyValue('--neon-ana'),IK=V.getPropertyValue('--neon-ikincil');
const rgb=c=>{const m=c.match(/[\d.]+/g)||[];return{r:+m[0],g:+m[1],b:+m[2],a:m[3]===undefined?1:+m[3]}};
const zemin=e=>{for(;e;e=e.parentElement){const c=rgb(getComputedStyle(e).backgroundColor);if(c.a>.5)return(c.r+c.g+c.b)/3}return 255};
function uygula(){oklar();document.querySelectorAll('body *').forEach(e=>{
 if(e.closest('svg')||/^(SCRIPT|STYLE|IMG|VIDEO|IFRAME|CANVAS)$/.test(e.tagName))return;
 const yazi=[...e.childNodes].map(n=>n.nodeType===3?n.textContent:'').join('').trim();if(!yazi)return;
 const cs=getComputedStyle(e);if(/(^|,)\s*"?I"?\s*(,|$)/.test(cs.fontFamily))return;
 e.style.fontFamily='M,sans-serif';
 const w=+cs.fontWeight,s=parseFloat(cs.fontSize),c=rgb(cs.color),z=zemin(e);
 if(s<=15&&cs.letterSpacing==='normal'&&yazi.length>1&&(cs.textTransform==='uppercase'||yazi===yazi.toLocaleUpperCase('tr')&&/\p{L}/u.test(yazi)))e.style.letterSpacing='1.5px';
 if(s>=20&&w>=800&&cs.letterSpacing==='normal')e.style.letterSpacing='.2px';
 if(c.r>235&&c.g>235&&c.b>235&&c.a>.9&&z<90)e.style.textShadow=(w>=700||s>=16)?ANA:IK;
 else if(c.r<70&&c.g<70&&c.b<70&&z>200){e.style.color='#0A0A0C';e.style.textShadow='none';e.style.webkitTextStroke='0'}
})}
/* yön okları: tek path'li, iki çizgili küçük svg ( > < ˅ ) */
function oklar(){document.querySelectorAll('svg').forEach(v=>{const p=v.querySelectorAll('path,polyline');if(p.length!==1||v.children.length!==1)return;const r=v.getBoundingClientRect();if(!r.width||r.width>26||r.height>26)return;
 const d=p[0].getAttribute('d')||'M'+(p[0].getAttribute('points')||'');const nok=(d.match(/-?[\d.]+/g)||[]).length;if(nok!==6||/[aAcCqQsSzZhHvV]/.test(d))return;
 v.classList.add('yon-ok');v.classList.toggle('acik',zemin(v)>200)})}
let z;const tetik=()=>{clearTimeout(z);z=setTimeout(uygula,60)};
addEventListener('load',()=>{uygula();new MutationObserver(m=>{if(m.some(x=>x.type==='childList'||x.attributeName==='class'))tetik()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})});
})();
