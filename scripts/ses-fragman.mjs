// Intro lesson fragment: joins approved coach recordings into one file per language and writes the captions into assets/yol.js.
// A language appears only when every recording it needs exists. Run: node scripts/ses-fragman.mjs <folder with <lang>/female/<key>.mp3>
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const src=process.argv[2];if(!src)throw Error('folder missing');
// g: silence before the line; r: second counted from the start of the squats ("basla": squat 1 starts here, one squat = 3.1 s, as in yol.js)
const TR=[['talk-greetFirst-1',{g:.1}],['lesson-view-ok',{g:.35}],['go-1',{g:.4,basla:1.6}],['cue-sitLower',{r:.2}],['lesson-praise-1',{r:3.7}],['count-2',{r:5.6}],['cue-chestUp',{r:6.6}],['count-3',{r:8.7}],['cue-good',{r:9.7}]];
const YEREL=[['coach-lesson-intro',{g:.1}],['teach-squat.stance',{g:.4}],['coach-set-start',{g:.5,basla:.8}],['coach-rep-partial',{r:.2}],['teach-squat.trunk',{r:4.4}],['teach-squat.knees',{r:7.2}]];
const sayi=x=>+x.toFixed(2),out={};
for(const l of ['tr','en','es','ru','ar','de','fr','pt','it','pl','zh','ja','id']){
 const dir=`${src}/${l}/female/`,plan=l==='tr'?TR:YEREL;if(!fs.existsSync(dir+'liste.json')||!plan.every(([k])=>fs.existsSync(dir+k+'.mp3')))continue;
 const metin=Object.fromEntries(JSON.parse(fs.readFileSync(dir+'liste.json','utf8')).map(x=>[x.anahtar,x.metin]));
 let son=0,bas=0;const alt=[];
 for(const [k,o] of plan){
  const s=+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',dir+k+'.mp3']),t=o.r===undefined?son+o.g:bas+o.r;
  if(t<son)throw Error(`${l}: ${k} starts before the previous line ends (${t.toFixed(2)} < ${son.toFixed(2)})`);
  if(o.basla)bas=t+o.basla;son=t+s;alt.push([sayi(t),metin[k]]);
 }
 const f=alt.map(([t],i)=>`[${i}]aresample=44100,aformat=channel_layouts=mono,adelay=${Math.round(t*1000)}[a${i}]`).join(';')+';'+alt.map((_,i)=>`[a${i}]`).join('')+`amix=inputs=${alt.length}:normalize=0,apad=pad_dur=0.5[o]`;
 fs.mkdirSync('assets/ses',{recursive:true});
 execFileSync('ffmpeg',['-v','error','-y',...plan.flatMap(([k])=>['-i',dir+k+'.mp3']),'-filter_complex',f,'-map','[o]','-map_metadata','-1','-ac','1','-b:a','96k',`assets/ses/koc-${l}.mp3`]);
 out[l]={basla:sayi(bas),alt};console.log(l,son.toFixed(1)+' s');
}
const js=fs.readFileSync('assets/yol.js','utf8'),yeni=js.replace(/var FRAGMAN=.*/,()=>'var FRAGMAN='+JSON.stringify(out)+'; // scripts/ses-fragman.mjs yazar');
if(!/var FRAGMAN=/.test(js))throw Error('FRAGMAN line missing in yol.js');
fs.writeFileSync('assets/yol.js',yeni);
