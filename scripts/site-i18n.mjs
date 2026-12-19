import fs from 'node:fs';
export const sourceFiles=['en/index.html','en/trainers/index.html','en/gyms/index.html','delete-account/index.html'];
export const keys=fs.existsSync('scripts/source-2411.json')?JSON.parse(fs.readFileSync('scripts/source-2411.json','utf8')):[];
export const invariant=s=>!/[A-Za-z]/.test(s)||/^(Android|Lara · Lukas|EPtAi|EPt|E-PtAi|E-Pt|E-|PtAi|Ai|AI|Lara|Lukas|Alp|Zeynep|Mila|Defne|Yuna|Selin|Ece|App Store|Google Play|Apple Music|Spotify|YouTube Music|TR|EN|ES|RU|AR|Fitness|Yoga|Pilates|Cardio|Titan|Hercules|Granite|min|kg|kcal|&rlm;\.)$/.test(s)||/^[\d\s.,+/→-]+(?:kg|L)$/.test(s)||/^(WhatsApp \+|destek@|Granola Kozmetik|©|https?:|e-ptai\.com)/.test(s);
export function transform(html,translate) {
 // Language navigation is rebuilt independently, and executable code is never translated.
 html=html.replace(/<details class="language-menu">[\s\S]*?<\/details>/g,'<!-- languages -->');
 html=html.replace(/<section\b[^>]*id="(?:kayitlar|kesfet|yeni)"[\s\S]*?<\/section>\s*/g,'');
 html=html.replace(/<nav\b[^>]*aria-label="Language"[^>]*>[\s\S]*?<\/nav>/g,'<!-- languages -->');
 return html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[^]*?-->|<[^>]*>)/gi).map(part=>{
  if(/^<script/i.test(part)) {
   if(!part.includes('application/ld+json')) return part;
   return part.replace(/>([\s\S]*?)<\/script>/,(_,body)=>{
    const data=JSON.parse(body);
    const walk=obj=>{for(const k in obj){if(typeof obj[k]==='object'&&obj[k])walk(obj[k]); else if(['name','description'].includes(k)&&typeof obj[k]==='string')obj[k]=translate(obj[k]);}};
    walk(data);return '>'+JSON.stringify(data)+'</script>';
   });
  }
  if(/^<(style|!--)/i.test(part))return part;
  if(part.startsWith('<')) return part.replace(/\b(alt|aria-label|aria-roledescription|data-play|data-pause|data-on|data-off|data-out|placeholder|title|content)="([^"]*)"/g,(all,key,value)=>{
   if(key==='content'&&!/\b(?:name="description"|property="og:(?:title|description|image:alt)")/.test(part))return all;
   return `${key}="${translate(value)}"`;
  });
  const text=part.trim();return text?part.replace(text,translate(text)):part;
 }).join('');
}
for(const file of sourceFiles)transform(fs.readFileSync(file,'utf8'),s=>{s=s.replace(/EPtAi/g,'E-PtAi');if(!invariant(s)&&!keys.includes(s))keys.push(s);return s;});
if(process.argv.includes('--extract')) {
 fs.writeFileSync('scripts/source-2411.json',JSON.stringify(keys,null,2)+'\n');
 console.log(keys.map((s,i)=>`${i}\t${s}`).join('\n'));
}
