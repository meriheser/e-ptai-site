// EPtAi ana sayfa: her durak tam ekran bir sayfa. Sayfalar yana, kendiliğinden geçer; kamera salondan salona duvarların arasından kayar.
try{(function(){
/* ---- ayar tablosu: sayfa -> [okuma süresi (sn), salon, içeri bakış (m)] ---- */
var SAYFA={giris:[7,'koc',1],ekranlar:[32,'salon',2.2],'ai-koc':[6,'koc',2],'koc-sayar':[6,'koc',3],'koc-ses':[6,'koc',1.4],'koc-tarz':[11,'koc',2.4],'canli-koc':[13,'koc',1.8],
 hareketler:[8,'salon',1.2],'hareket-form':[7,'salon',3],plan:[10,'salon',2],dovus:[6,'dovus',2.2],'kadinlara-ozel':[5,'dovus',1.2],kamplar:[9,'dovus',3],
 beslenme:[12,'mutfak',1.6],'ne-yesem':[10,'mutfak',2.8],'saat-widget':[8,'pist',1.4],motivasyon:[9,'pist',2.6],kesfet:[8,'koc',1.6],
 'kas-haritasi':[10,'salon',1.4],'takip-dersi':[10,'koc',2.6],'kendi-programin':[8,'salon',3],ligler:[13,'pist',2],ogun:[10,'mutfak',2],'gunluk-antrenman':[9,'salon',1.8],kayitlar:[10,'dovus',1.6],
 dersler:[11,'salon',2.4],uyelik:[15,'koc',2],neler:[14,'koc',3],'haber-ver':[14,'pist',2],sss:[17,'koc',1.4],'sss-2':[14,'koc',2.6],'sss-3':[12,'koc',1.4],'sss-4':[12,'koc',2.6],
 'spor-hocasi':[11,'salon',2],'spor-salonu':[13,'dovus',2],yasal:[14,'salon',1.2]};
var EKRAN=2.6,GECIS=1.35,ERIME=.6,SORU=20; // telefon sırasında bir ekran, kamerayla geçiş, azaltılmış harekette geçiş, dokunulan soruyu okuma payı (sn)

var d=document,root=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},all=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
/* ---- her düzende çalışan parçalar; sözler sayfadan gelir: 0 başlat, 1 övgü, 2 sayfalar, 3 önceki, 4 sonraki, 5 sayfa, 6 yasal, 7 önceki ekran, 8 sonraki ekran, 9 koçu dinle, 10 müziği aç, 11 sesi kapat ---- */
var SOZ=$('#yol').dataset.soz.split('|');
all('form.builder').forEach(function(f){var out=$('.out',f),kalip=out.textContent,T=[[30,30],[40,20],[45,15]];function calc(){var m=+f.elements.len.value,p=T[+f.elements.int.value];var v=[Math.max(3,Math.round((m*60-10+p[1])/(p[0]+p[1]))),p[0],p[1]];out.textContent=kalip.replace(/\d+/g,function(){return v.shift()})}f.addEventListener('change',calc);calc()});
var canli=root.classList.contains('canli'),az=root.classList.contains('az'),dur=$('.dur'),durdu=false;try{durdu=!!sessionStorage.dur}catch(e){}
var oyna=function(v,a){if(a&&!durdu){v.muted=true;if(v.paused){var p=v.play();if(p)p.catch(function(){})}}else if(!v.paused)v.pause()};
function durYaz(){dur.classList.toggle('basla',durdu);dur._ad=dur._ad||dur.getAttribute('aria-label');dur.setAttribute('aria-label',durdu?SOZ[0]:dur._ad)}
durYaz();dur.addEventListener('click',function(){durdu=!durdu;try{durdu?sessionStorage.dur=1:delete sessionStorage.dur}catch(e){}durYaz();window.EYOL?EYOL.durum():all('video').forEach(function(v){var q=v.getBoundingClientRect();oyna(v,q.bottom>0&&q.top<innerHeight)})});
var yum=function(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---- koç: gerçek vücut takibinden eklemler ---- */
var EK=[[[.4742,.1344],[.5219,.246],[.3885,.3851],[.2612,.306],[.5969,.5097],[.519,.7035],[.5577,.9104],[.3337,.9464]],[[.4575,.1358],[.5215,.2515],[.3594,.389],[.2525,.2956],[.6067,.5134],[.51,.7018],[.5665,.91],[.3375,.9546]],[[.4465,.136],[.521,.2536],[.3646,.39],[.2433,.2996],[.6227,.5174],[.5,.7035],[.5625,.911],[.3329,.9579]],[[.4431,.1443],[.5085,.2589],[.3496,.3954],[.2375,.3041],[.6308,.5201],[.491,.7027],[.559,.9102],[.31,.9687]],[[.4331,.1494],[.5073,.2627],[.3375,.4005],[.2337,.3091],[.6327,.5212],[.4796,.7009],[.564,.9109],[.3365,.9604]],[[.4169,.1544],[.5042,.2707],[.3367,.4043],[.2298,.3115],[.6471,.524],[.4821,.7042],[.5563,.9147],[.3358,.961]],[[.4083,.1602],[.4969,.2733],[.3285,.412],[.2154,.3223],[.6596,.5244],[.4683,.7022],[.5546,.9093],[.3377,.9589]],[[.406,.1678],[.4933,.2821],[.3242,.4166],[.219,.3241],[.6583,.534],[.4615,.7041],[.56,.9138],[.3217,.9516]],[[.4125,.1764],[.4867,.2876],[.324,.4208],[.2156,.3316],[.6604,.5413],[.4575,.7069],[.5602,.9133],[.3131,.9554]],[[.3985,.1844],[.49,.2944],[.3242,.4299],[.2156,.3429],[.6754,.5457],[.4473,.7059],[.5565,.9115],[.3315,.9564]],[[.3906,.1903],[.4865,.3011],[.3192,.4365],[.2108,.3499],[.679,.5472],[.4415,.7053],[.5513,.9118],[.3256,.9515]],[[.3808,.1962],[.4881,.3091],[.3208,.4425],[.2065,.3635],[.6827,.5538],[.4375,.7083],[.5502,.9078],[.3296,.9508]],[[.3735,.2057],[.4869,.3172],[.3169,.4526],[.2052,.3641],[.6804,.5629],[.4321,.7093],[.5558,.9092],[.3425,.953]],[[.3798,.2161],[.4871,.3247],[.3158,.4601],[.2027,.3764],[.6785,.5692],[.4263,.7133],[.5569,.9139],[.3344,.9602]],[[.381,.2226],[.484,.3326],[.3083,.4708],[.186,.3801],[.6904,.5731],[.4225,.7128],[.5542,.9098],[.3523,.9651]],[[.3721,.232],[.4802,.3431],[.3127,.4799],[.1894,.3915],[.6915,.5788],[.4235,.7177],[.5544,.9106],[.3408,.9628]],[[.3769,.2398],[.4819,.3502],[.3098,.4878],[.1817,.3945],[.695,.5863],[.4112,.715],[.5538,.9132],[.329,.96]],[[.3717,.2482],[.486,.3573],[.3096,.4929],[.1862,.4019],[.6929,.5912],[.3994,.7173],[.56,.911],[.3523,.9657]],[[.3731,.256],[.4775,.3646],[.3023,.5006],[.1727,.4062],[.6979,.5965],[.4015,.7158],[.5569,.9138],[.3394,.9647]],[[.3731,.262],[.481,.3723],[.3058,.5077],[.1821,.4154],[.7071,.5994],[.4058,.7188],[.5502,.9132],[.3538,.9663]],[[.3621,.268],[.4737,.3772],[.3027,.5136],[.179,.4171],[.7052,.6049],[.3935,.7223],[.5506,.9142],[.3446,.9629]],[[.356,.2726],[.4737,.3869],[.3067,.5238],[.1794,.4313],[.7025,.6118],[.3898,.7194],[.5513,.9133],[.3538,.9688]],[[.3625,.2835],[.4746,.3931],[.3025,.5276],[.1821,.435],[.7085,.6158],[.394,.7229],[.5635,.9144],[.3544,.9708]],[[.3598,.2858],[.4783,.3999],[.3067,.5363],[.1877,.4426],[.7025,.6211],[.3904,.7262],[.5554,.9136],[.3527,.9702]],[[.3558,.2926],[.4721,.4068],[.3029,.5424],[.181,.4425],[.7092,.6265],[.386,.7264],[.5585,.9153],[.3683,.969]],[[.3592,.2975],[.4727,.4118],[.3031,.5466],[.186,.4521],[.7067,.6289],[.3906,.7251],[.5519,.9103],[.355,.9694]],[[.355,.3046],[.4706,.4175],[.3029,.5506],[.1831,.4576],[.7065,.6357],[.3869,.7257],[.5594,.9102],[.3623,.9704]],[[.3529,.3057],[.4715,.4202],[.3052,.5538],[.1806,.4609],[.7054,.6376],[.3875,.7262],[.5535,.9149],[.3438,.9659]],[[.355,.3102],[.4681,.4229],[.3052,.5579],[.1827,.4618],[.701,.6426],[.3812,.7271],[.5581,.9143],[.3594,.9674]],[[.3567,.3126],[.466,.4266],[.3063,.5611],[.1821,.4639],[.7088,.6438],[.3804,.7274],[.5513,.9097],[.3479,.958]],[[.3581,.3171],[.4713,.4281],[.3038,.5623],[.1837,.4701],[.701,.6445],[.3829,.7272],[.5548,.9135],[.3621,.9681]],[[.3502,.3178],[.47,.4301],[.2987,.5635],[.1794,.4729],[.711,.6465],[.3756,.7274],[.5573,.9118],[.3638,.9618]]],KEM=[[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[6,7]];
var tel=innerWidth<=900,koc=$('#koc'),kx=koc.getContext('2d'),kare=[],NK=EK.length,ilkCizim=false,iste=function(){};
function kareAl(){var i=0;(function sira(){if(i>=NK)return;var k=i++;EResim('/assets/img/yol/lara/'+(k<10?'0':'')+k+(tel?'-t':'')+'.webp').then(function(b){kare[k]=b;if(!k)iste()}).catch(function(){}).then(sira)})()}
function kocCiz(f,ek,tarama){var k=Math.round(f),b=null,j=0;for(;j<NK&&!b;j++)b=kare[k-j]||kare[k+j];if(!b)return;var W=480,H=1072,P=EK[Math.max(0,Math.min(NK-1,k))];kx.clearRect(0,0,480,1200);
 kx.save();kx.translate(0,2*1040);kx.scale(1,-1);kx.globalAlpha=.13;kx.drawImage(b,0,0,W,H);kx.restore();
 var gr=kx.createLinearGradient(0,1050,0,1200);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'#000');kx.globalCompositeOperation='destination-out';kx.fillStyle=gr;kx.fillRect(0,1050,480,150);kx.globalCompositeOperation='source-over';
 kx.drawImage(b,0,0,W,H);
 if(ek>.01){kx.lineCap='round';KEM.forEach(function(e,i){var a=Math.max(0,Math.min(1,ek*8-i)),p=P[e[0]],q=P[e[1]];if(a<=0)return;kx.globalAlpha=a;kx.beginPath();kx.moveTo(p[0]*W,p[1]*H);kx.lineTo((p[0]+(q[0]-p[0])*a)*W,(p[1]+(q[1]-p[1])*a)*H);kx.strokeStyle='rgba(0,245,122,.28)';kx.lineWidth=13;kx.stroke();kx.strokeStyle='#00F57A';kx.lineWidth=4.5;kx.stroke()});
  P.forEach(function(p,i){var a=Math.max(0,Math.min(1,ek*8-i+1));kx.globalAlpha=a*.35;kx.fillStyle='#00F57A';kx.beginPath();kx.arc(p[0]*W,p[1]*H,17,0,7);kx.fill();kx.globalAlpha=a;kx.fillStyle='#fff';kx.beginPath();kx.arc(p[0]*W,p[1]*H,8,0,7);kx.fill()});kx.globalAlpha=1}
 if(tarama>0&&tarama<1){var y=40+tarama*1010,g=kx.createLinearGradient(0,y-90,0,y);g.addColorStop(0,'rgba(0,245,122,0)');g.addColorStop(1,'rgba(0,245,122,.5)');kx.globalCompositeOperation='source-atop';kx.fillStyle=g;kx.fillRect(0,y-90,480,90);kx.globalCompositeOperation='source-over';kx.fillStyle='#fff';kx.shadowColor='#00F57A';kx.shadowBlur=26;kx.fillRect(20,y-1.5,440,3);kx.shadowBlur=0}
 if(!ilkCizim){ilkCizim=true;koc.style.visibility='visible';$('.koc-ilk').style.visibility='hidden'}}
var sayac=all('.sayac').map(function(e){return{n:$('.n',e),l:all('line',e)}}),soz=all('.soz'),derin=soz[0].textContent,dal=all('.dalga i'),sSon=0;
function say(n){if(sSon!==n){sSon=n;sayac.forEach(function(s){s.n.textContent=n;s.l.forEach(function(l,k){l.classList.toggle('on',k<n*6)})})}}
say(7);
function halkaYukle(){if(!$('script[src*=yol-halka]')){var h=d.createElement('script');h.src='/assets/yol-halka.js?v=2412';h.onload=function(){iste()};d.head.append(h)}}
var hx=$('#halkalar').getContext('2d'),dg=all('.deger .n');
function halka(dl,t){if(window.HGL)try{HGL(hx,3,true,Math.max(.02,dl),t,[14,-3,176,176],RENKLER.e[3],{f:[.69,.44,.64,.64],d:[0,0,0,0],n:[9,9,9,9]});return hx.getImageData(320,60,1,1).data[3]}catch(e){}return 0}
if(!canli){// düz sayfa: kısa ekran
 var im0=$('.koc-ilk');im0.decode&&im0.decode().then(function(){kare[0]=im0;kocCiz(0,1,0)}).catch(function(){});halkaYukle();var kac=0,sy=setInterval(function(){if(halka(1,2)){$('.uc').classList.add('cizili');kac=99}if(++kac>40)clearInterval(sy)},250);
 if('IntersectionObserver'in window){var vo=new IntersectionObserver(function(es){es.forEach(function(e){oyna(e.target,e.isIntersecting&&!az)})},{threshold:.2});all('video').forEach(function(v){vo.observe(v)})}
 return}

/* ---- sayfalar ---- */
var yol=$('#yol'),S=all('main>.s,.yol>.s'),ID=S.map(function(s){return s.id}),N=S.length,ODA=['koc','salon','dovus','mutfak','pist'],cv=$('#oda'),K=null;
try{K=window.EKamera&&EKamera(cv,ODA.map(function(x){return'/assets/img/yol/'+x+(tel?'-t':'')+'.webp'}),tel)}catch(e){console.error(e)}
var odaNo=function(i){return ODA.indexOf(SAYFA[ID[i]][1])},oda=function(i){return[odaNo(i),i%2?-1:1,S[i].classList.contains('yazi')?.34:.78]};
var vw,vh,s1,dpr,oran=1,sim=0,g=null,surukle=null,gecen=0,kalan=0,istek=0,onceki=0,kirli=true,oku=0,bekledi=false,topl=0,adet=0,faz=.2;
var fig=$('.figur'),sahne=d.createElement('div');sahne.className='sahne';sahne.append(fig);yol.insertBefore(sahne,yol.children[2]);
var KOC={giris:tel?[0,-168,.57]:[-.004,.985,.86],'ai-koc':tel?[0,-122,.56]:[.24,.975,.84],'koc-sayar':tel?[-.1,-122,.56]:[-.24,.975,.84],'koc-ses':tel?[0,-168,.55]:[.24,.975,.84]}; // koçun yeri: [ortadan yatay (ekran eni), ayak (ekran boyu ya da alttan piksel), boy]
// sayfa göstergesi: yerli kaydırıcı, üstünde kayan neon çizgi
var ray=d.createElement('nav');ray.className='ray';ray.setAttribute('aria-label',SOZ[2]);
ray.innerHTML='<button type="button" aria-label="'+SOZ[3]+'"><svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><div class="ray-c"><i></i><input type="range" min="0" max="'+(N-1)+'" step="1" value="0" aria-label="'+SOZ[5]+'"></div><button type="button" aria-label="'+SOZ[4]+'"><svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
$('.bar').after(ray);var rc=$('.ray-c'),ri=$('i',rc),rr=$('input',rc),rb=all('button',ray),alt=$('.alt-tus');
var baslik=function(i){var h=$('h1,h2,h3',S[i]);return h?h.textContent:S[i].getAttribute('aria-label')||SOZ[6]};
function rayYaz(i){var w=rc.clientWidth,p=Math.max(26,w/N);ri.style.setProperty('--pw',p+'px');ri.style.transform='translateX('+((w-p)*i/(N-1)).toFixed(1)+'px)';rr.value=i;rr.setAttribute('aria-valuetext',(i+1)+' / '+N+', '+baslik(i))}

/* sığdırma: bir sayfa alışılmadık küçük ekranda taşarsa içeriği ölçeklenir, hiçbir satır kesilmez */
function tasar(s){var a=s.getBoundingClientRect(),c=getComputedStyle(s),ust=a.top+parseFloat(c.paddingTop)-2,al=a.bottom-parseFloat(c.paddingBottom)+2;
 return[].some.call(s.children,function(k){var r=k.getBoundingClientRect();if(!r.height||getComputedStyle(k).position==='absolute')return false;if(r.top<ust||r.bottom>al)return true;if(k.matches('.yelpaze,.uc'))return false;
  return all('h1,h2,h3,p,li,label,summary,button,.tel,.pano,.tabak,fieldset',k).some(function(e){var q=e.getBoundingClientRect();return q.height&&!e.closest('.kapi,.et,.ses,.sayac,[data-tasar],details:not([open])>:not(summary)')&&(q.bottom>r.bottom+9||q.top<r.top-9)})})}
function uydur(i){var s=S[i],an=vw+'x'+vh+!!$('details[open]',s);if(s._an===an)return;s._an=an;var t=s.style.transform;s.style.transform='none';all('.yz,.gr,.dip',s).forEach(function(e){e.style.transform=''});for(var z=1;z>.55;z-=.04){s.style.setProperty('--z',z.toFixed(2));if(!tasar(s))break}s.style.transform=t}

function goster(i,a){var s=S[i];if(s._g===a)return;s._g=a;s.classList.toggle('gor',a);if(a){uydur(i);gir(i)}else{all('video',s).forEach(function(v){oyna(v,0)});s._t=null}}
// sıradaki sayfanın görüntüsü geçişten önce hazır olur
function hazirla(i){var s=S[i],p=[];if(K)p.push(K.yukle(odaNo(i)).then(function(){kirli=true;iste()}).catch(function(){}));all('img[loading=lazy]',s).forEach(function(m){m.loading='eager';p.push(m.decode().catch(function(){}))});
 (i===1?[ft[0],ft[1],ft[11]].map(function(f){return $('video',f)}):all('video',s)).forEach(function(v){if(v.preload!=='auto'){v.preload='auto';v.load()}});if(ID[i]==='saat-widget')halkaYukle()}
function hazir(i){return(!K||K.hazir(odaNo(i))||!K.hazir(odaNo(sim)))&&all('img',S[i]).every(function(m){return m.complete})&&(i===1?[$('video',ft[0])]:all('video',S[i])).every(function(v){return v.readyState>2||v.error})}

/* geçiş */
var K0=7.2/6.8,duz=function(){S.forEach(function(s){s._t=null;s.style.opacity='';(s._kat||[]).forEach(function(e){e.style.transform=''})})};
function koy(i,o){var s=S[i],x=o*yolBoy;if(az){s.style.opacity=Math.max(0,1-Math.abs(o)*2);return}
 var key=x.toFixed(1);if(s._t===key)return;s._t=key;
 if(!s._kat)s._kat=[].slice.call(s.children).filter(function(e){return!e.matches('noscript')});
 s._kat.forEach(function(e,n){var y=e.classList.contains('gr')||e.classList.contains('g-sag'),k=y?1.22:e.classList.contains('dip')||e.classList.contains('not')?1.1:1;e.style.transform=o?'perspective(1500px) translate3d('+(x*k).toFixed(1)+'px,0,0) rotateY('+(-o*(y?46:18)).toFixed(2)+'deg)':''})}
function git(h,o){o=o||{};var i=typeof h==='number'?h:ID.indexOf(h);if(i<0||i>=N)return false;if(g)bitir();if(surukle)surukle=null;if(i===sim){koy(sim,0);gecen=0;return true}
 var yon=o.yon||(sim===N-1&&i===0?1:sim===0&&i===N-1?-1:i>sim?1:-1);hazirla(i);
 g={a:sim,b:i,yon:yon,p:o.p||0,p0:o.p||0,p1:1,t:0,s:az?ERIME:o.p?GECIS*.6:GECIS};goster(i,true);ciz2();if(o.an){g.p=1;bitir()}else{rayYaz(i);iste()}return true}
function ciz2(){koy(g.a,-g.p*g.yon);koy(g.b,(1-g.p)*g.yon)}
function bitir(){var e=g;g=null;var i=e.p1?e.b:e.a,j=e.p1?e.a:e.b;if(az)S[i].style.opacity=S[j].style.opacity='';goster(j,false);koy(i,0);var od=S[j].contains(d.activeElement);S[j].inert=true;S[i].inert=false;if(od)odak(i);if(e.p1){sim=i;gecen=0;kalan=0;oku=0;bekledi=false}rayYaz(sim);alt.classList.toggle('git',S[sim].matches('.yazi,.d-sira'));kirli=true;hazirla((sim+1)%N);iste()}
function odak(i){var b=$('h1,h2,h3',S[i]);if(b){b.tabIndex=-1;b.focus({preventScroll:true})}}
var yolBoy=0;
function olc(){vw=yol.clientWidth;vh=yol.clientHeight;s1=Math.max(vw,vh*1.7778);yolBoy=Math.max(vw*1.12,Math.min(s1*K0,vw*(tel?1.25:1.6)));if(K){dpr=Math.min(window.devicePixelRatio||1,tel?1.25:1.5)*oran;var w=Math.round(vw*dpr),h=Math.round(vh*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
 S.forEach(function(s,i){s._an=0;if(s._g)uydur(i)});sira.olc();etiketli=0;rayYaz(g?g.b:sim);kirli=true;iste()}

/* bekleme: ziyaretçi bir şeyle uğraşırken sayfa kaçmaz */
var form=$('.wl-form'),menu=$('.language-menu');
function bekle(){if(durdu||mod==='koc'||d.hidden||g||surukle||menu.open||$('details[open]',S[sim]))return true;var f=d.activeElement;if(f&&ray.contains(f)&&f.matches(':focus-visible'))return true;
 if(f&&S[sim].contains(f)&&(f.matches('input:not([type=radio]),textarea,select')||f.matches(':focus-visible')))return true;
 if(ID[sim]==='haber-ver'&&(form.elements.email.value||form.elements.consent.checked||$('.wl-btn',form).disabled))return true;
 return oku>performance.now()}
all('.soru').forEach(function(q){q.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')oku=1/0});q.addEventListener('pointerout',function(e){if(e.pointerType==='mouse'&&!q.contains(e.relatedTarget))oku=0});q.addEventListener('click',function(){if(oku!==1/0)oku=performance.now()+SORU*1e3})});

/* ---- telefon sırası ---- */
var ft=all('.ft'),sira={yer:0,git:0,bas:0,olc:function(){var k=$('.yelpaze'),h=k.clientHeight||vh*.7,w=vw,th=Math.min(h*(tel?.9:.87)-4,720,w*(tel?1.52:.5));k.style.setProperty('--th',th+'px');this.w=th*600/1300;this.ust=Math.max(0,(h-th-52)/2);this.son=null;sok.style.top=(this.ust+th+14+$('figcaption',ft[0]).offsetHeight/2-22).toFixed(1)+'px'},
 koy:function(y){if(this.son===y)return;this.son=y;var w=this.w,M=ft.length;ft.forEach(function(e,i){var o=((i-y)%M+M*1.5)%M-M/2,a=Math.abs(o),v=a<(tel?1.95:2.95);if(e._v!==v){e._v=v;e.style.visibility=v?'visible':'hidden'}if(!v)return;
  var i1=Math.min(a,1),x=Math.sign(o)*(i1*w*(tel?.86:.94)+Math.max(0,a-1)*w*.72),ol=1-.2*i1-Math.max(0,a-1)*.13;e.style.zIndex=20-Math.round(a*2);e.style.opacity=1-yum(tel?1.3:2.1,tel?1.9:2.9,a);
  e.style.transform='translate3d(calc(-50% + '+x.toFixed(1)+'px),'+(sira.ust+a*4).toFixed(1)+'px,'+(-a*90).toFixed(0)+'px) rotateY('+(-Math.sign(o)*(i1*22+Math.max(0,a-1)*6)).toFixed(2)+'deg) scale('+ol.toFixed(4)+')'})},
 ad:-1,kare:function(){var M=ft.length,z=saat[sim],n=Math.floor(z/EKRAN),r=z-n*EKRAN,e=az?.35:.85,y=n+(r>EKRAN-e?yum(EKRAN-e,EKRAN,r):0),o=Math.round(y)%M;
  if(this.ad!==o){this.ad=o;ft.forEach(function(f,i){f.toggleAttribute('data-on',i===o)});[1,2].forEach(function(k){var v=$('video',ft[(o+k)%M]);if(v.preload!=='auto'){v.preload='auto';v.load()}})}
  var iki=y>n?(n+1)%M:-1;ft.forEach(function(f,i){var v=$('video',f);oyna(v,i===n%M||i===iki)});this.koy(y%M)}};

// altındaki ileri geri tuşları: kendi kendine geçiş sürer, dokunulan ekran tam süresini alır
var sok=d.createElement('div');sok.className='ft-ok';sok.innerHTML=[7,8].map(function(n){return '<button type="button" aria-label="'+SOZ[n]+'"><svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>'}).join('');$('.yelpaze').append(sok);
sira.git=function(yon){var M=ft.length,z=saat[sim]||0,n=Math.floor(z/EKRAN),r=z-n*EKRAN,e=az?.35:.85;if(r>EKRAN-e)n++; // geçiş sürerken basılırsa yarım kalmaz
 n+=yon;if(n<0)n+=M;if(yon>0&&!az&&!durdu){saat[sim]=n*EKRAN-e*.8}else saat[sim]=n*EKRAN;gecen=Math.min(gecen,SAYFA.ekranlar[0]-6);kirli=true;if(durdu)sira.kare();iste()};
all('button',sok).forEach(function(b,i){b.addEventListener('click',function(){sira.git(i?1:-1)})});

/* ---- ses: önce koçun ders fragmanı, bitince kısık müzik (K-0324). Tarayıcı sesi yalnız dokununca açar; tek <audio>, iPhone izni için aynı kalır ---- */
var FRAGMAN={"tr":{"basla":8.48,"alt":[[0.1,"Selam, ben Lara. İlk dersimiz, hadi güzel başlayalım!"],[5.45,"Seni görüyorum."],[6.88,"Başla, 1. set"],[8.68,"Biraz daha alçal, uylukların yere paralel olsun"],[12.18,"Tam böyle, devam"],[14.08,"2"],[15.08,"Göğsünü dik tut"],[17.18,"3"],[18.18,"Harika form"]]},"ar":{"basla":6.15,"alt":[[0.1,"مرحباً، لنبدأ معاً."],[2.7,"القدمان بعرض الكتفين"],[5.35,"نبدأ."],[6.35,"بقيت في المنتصف. أنزل الورك قليلاً بعد."],[10.55,"ابقِ صدرك مرفوعًا"],[13.35,"لا تدع ركبتيك تنحنيان للداخل"]]}}; // scripts/ses-fragman.mjs yazar
var fr=FRAGMAN[root.lang],ses=new Audio(),mod='',soz0=$('#giris .soz'),pill=d.createElement('button'),hop=d.createElement('button'),IK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.2v5.6h3.6L12.4 19V5L7.6 9.2z"/><path class="c" d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"/></svg>';
(function(){var p=$('#giris .ses');pill.type=hop.type='button';pill.className='ses ses-tus';hop.className='dur ses-ust';hop.innerHTML=IK;pill.innerHTML='<span class="ses-ik">'+IK+'</span>';while(p.firstChild)pill.append(p.firstChild);p.replaceWith(pill);dur.before(hop)})();
function sesYaz(){var ad=SOZ[mod?11:fr?9:10];soz0._a=null;soz0.textContent=mod==='muzik'?derin:SOZ[fr?9:10];pill.classList.toggle('acik',!!mod);hop.classList.toggle('acik',!!mod);pill.setAttribute('aria-label',ad);hop.setAttribute('aria-label',ad);pill._ad=''}
function cal(m){mod=m;ses.src='/assets/ses/'+(m==='koc'?'koc-'+root.lang:'muzik')+'.mp3';ses.loop=m==='muzik';sesYaz();var p=ses.play();if(p)p.catch(function(){if(mod===m&&!durdu&&!d.hidden)sus()});iste()}
function sus(){mod='';ses.pause();sesYaz();iste()}
function sessiz(v){try{v?sessionStorage.sessiz=1:delete sessionStorage.sessiz}catch(e){}}
function basla(){cal(fr&&ID[sim]==='giris'&&!g?'koc':'muzik')}
function sesTik(){sessiz(mod);if(mod)return sus();if(durdu)dur.click();basla()}
pill.addEventListener('click',sesTik);hop.addEventListener('click',sesTik);
ses.addEventListener('ended',function(){if(mod==='koc')cal('muzik')});ses.addEventListener('error',function(){if(mod==='koc')cal('muzik');else if(mod)sus()});
function sesDur(){if(mod){if(durdu||d.hidden)ses.pause();else if(ses.paused){var p=ses.play();if(p)p.catch(function(){})}}}
d.addEventListener('visibilitychange',sesDur);
// koç konuşurken: söylediği söz yazılır, tekrar sayacı onun "başla"sıyla başlar; sayfadan çıkılırsa söz kesilir, müziğe geçilir
function sesKare(){if(mod!=='koc')return;if(ID[g&&g.p>.5?g.b:sim]!=='giris'){cal('muzik');return}
 var t=ses.currentTime,s='';fr.alt.forEach(function(a){if(t>=a[0]-.05)s=a[1]});if(!pill._ad||pill._ad!==s){pill._ad=s;soz0.textContent=s||SOZ[9]}faz=t<fr.basla?0:(t-fr.basla)/3.1}
sesYaz();
/* site sesle açılır (sahip 25.12). Tarayıcı izin vermezse ses, ziyaretçinin ilk dokunuşunda ya da tuşunda başlar; sesi kapatana yeniden açılmaz */
var DOK=['pointerup','touchend','click','keydown'];
function ac(e){var s=1;try{s=sessionStorage.sessiz}catch(x){}
 if(s||e&&e.target.closest&&e.target.closest('.ses-tus,.dur'))birakSes(); // ses düğmesi kendi işini yapar
 else if(!mod&&!durdu&&!d.hidden)basla()}
function acil(){ac()}
function birakSes(){DOK.forEach(function(n){d.removeEventListener(n,ac,true)});d.removeEventListener('visibilitychange',acil)}
ses.addEventListener('playing',birakSes);DOK.forEach(function(n){d.addEventListener(n,ac,true)});d.addEventListener('visibilitychange',acil);

/* ---- sayfa içi hareketler (t: sayfada geçen saniye) ---- */
var tara=$('.tara'),isin=$('.isin'),et=all('.et'),kc=$('.kcal .n'),cl=all('.cent line'),kas=all('.kas'),gun=all('.hafta li'),pl=all('.pl'),hs=$('.halter .n'),rt=$('.rutbe'),ml=all('.merdiven li'),etiketli=0;
dg.forEach(function(e){e._ay=(e.textContent.match(/\D/)||[''])[0]});
var RUT=ml.map(function(l){return l.textContent}),ESK=[0,60,140,230,330,440],TB=[.22,.5,.2,.6,.82,.82,.68],TBY=[.24,.42,.62,.18,.3,.53,.79],GR=[6,120,248,40,80,11,95];
// etiket çizgileri: yazıdan besinin üstüne
function etiket(){var r=tara.offsetWidth;et.forEach(function(e,i){var s=e.classList.contains('so'),y=parseFloat(getComputedStyle(e).getPropertyValue('--t'))*r+10,x0=s?-22:r+22,px=r*(.06+.88*TB[i]),py=r*(.06+.88*TBY[i]),L=Math.hypot(px-x0,py-y),a=Math.atan2(py-y,px-x0),ex=s?e.offsetWidth+4:-4;
 if(!e._c){e._c=d.createElement('i');e._n=d.createElement('i');e.append(e._c,e._n)}e._c.style.cssText='position:absolute;left:'+ex+'px;top:10px;width:'+L+'px;height:1.5px;background:#F4F8FF;box-shadow:0 0 6px rgba(0,245,122,.9);transform-origin:0 50%;transform:rotate('+a+'rad)';e._n.style.cssText='position:absolute;width:9px;height:9px;border-radius:9px;background:#fff;box-shadow:0 0 10px #00F57A;left:'+(ex+Math.cos(a)*L-4.5)+'px;top:'+(10+Math.sin(a)*L-4.5)+'px';if(tel)e._c.style.display=e._n.style.display='none'})}
var IC={
 plan:function(t){var n=Math.floor(Math.max(0,t-.5)/1.5)%5;gun.forEach(function(e,i){e.classList.toggle('on',i===n)});kas.forEach(function(e,i){e.style.opacity=i===[0,1,-1,2,3][n]?1:.14})},
 beslenme:function(t){var p=Math.max(0,Math.min(1,(t-.7)/2.6)),k=0;if(!etiketli){etiketli=1;etiket()}isin.style.transform='translateY('+(p*tara.offsetHeight*1.02).toFixed(1)+'px)';isin.style.opacity=p>0&&p<1?1:0;et.forEach(function(e,i){var a=yum(0,.1,p-TBY[i]);e.style.opacity=a;k+=GR[i]*a});k=String(Math.round(k));if(kc.textContent!==k)kc.textContent=k;cl.forEach(function(l,i){var a=i/72;a=a>.5?1-a:a;l.classList.toggle('on',a*2<p)})},
 'saat-widget':function(t,an){var l=yum(.2,2.2,t);halka(l,an/1000);dg.forEach(function(e){var v=+e.dataset.son*l;v=v>100?String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g,e._ay):e.dataset.son==='1.6'?v.toFixed(1).replace('.',e._ay):Math.round(v);if(e.textContent!==v+'')e.textContent=v})},
 motivasyon:function(t){var p=Math.max(0,Math.min(1,(t-.4)/3.4)),k=Math.round(506*yum(0,1,p)),r=0;pl.forEach(function(e,i){var n=i%5,a=yum(n*.17,n*.17+.22,p);e.style.opacity=a;e.style.translate=((1-a)*(i<5?-1:1)*vw*.3).toFixed(1)+'px 0'});if(hs.textContent!=k||!t){hs.textContent=k;ESK.forEach(function(e,i){if(k>=e)r=i});rt.textContent=RUT[r];ml.forEach(function(l,i){l.classList.toggle('on',i<=r)})}},
 ekranlar:function(){sira.kare()}};
function gir(i){var id=ID[i];if(id==='ekranlar'){sira.olc();sira.koy(0);$('video',ft[0]).currentTime=0}if(IC[id]&&id!=='ekranlar')IC[id](0,0)}
function kocYer(i){var k=KOC[ID[i]];return k&&(k[1]<0?[k[0],1+k[1]/vh,k[2]]:k)}
function kocYaz(t,dt){var a=g?g.a:sim,b=g?g.b:sim,p=g?g.p:0,A=kocYer(a),B=kocYer(b);if(!A&&!B){if(sahne._g!==0){sahne._g=0;sahne.style.display='none'}return}sahne._g=1;sahne.style.display='';
 var q=A&&B?[0,1,2].map(function(k){return A[k]+(B[k]-A[k])*(az?+(p>.5):yum(0,1,p))}):A||B,h=vh*q[2],w=h*480/1072,x=vw/2+q[0]*vw-w*.52,o=1;
 if(!(A&&B)){var u=(A?-p:1-p)*g.yon;if(az)o=1-Math.abs(u);else x+=u*yolBoy*1.35}
 fig.style.transform='translate3d('+x.toFixed(1)+'px,'+(vh*q[1]-h).toFixed(1)+'px,0) scale('+(w/200).toFixed(4)+')';fig.style.opacity=o;
 if(!durdu&&mod!=='koc')faz+=dt/3.1;sesKare();var kr=faz-Math.floor(faz),id=ID[p>.5?b:a];kocCiz((.5-.5*Math.cos(kr*6.28318))*(NK-1),1,id==='ai-koc'&&!g?(gecen-.3)/1.8:0);say(Math.floor(faz)%12+1);
 var as=kr<.5;if(soz._a!==as){soz._a=as;soz.forEach(function(e){if(e!==soz0||mod==='muzik')e.textContent=as?derin:SOZ[1]})}
 dal.forEach(function(b,i){b.style.transform='scaleY('+(durdu?.5:.22+.78*Math.abs(Math.sin(t*.006+i*1.7)*Math.sin(t*.0023+i))).toFixed(3)+')'})}

/* ---- kare ---- */
iste=function(){if(!istek&&!d.hidden)istek=requestAnimationFrame(function(t){try{kur(t)}catch(e){console.error(e)}})};
function kur(t){istek=0;var ara=t-onceki,dt=Math.max(0,Math.min(.05,ara/1000||.016));onceki=t;
 if(g&&!surukle){g.t+=dt/g.s;var e=Math.min(1,g.t);e=g.p0?1-Math.pow(1-e,3):e<.5?4*e*e*e:1-Math.pow(2-2*e,3)/2;var pp=g.p;g.p=g.p0+(g.p1-g.p0)*e;g.v=(g.p-pp)/dt;ciz2();if(g.t>=1)bitir()}
 var id=ID[sim],b=bekle(),sure=SAYFA[id][0];
 if(!durdu&&!g&&!surukle){if(b)bekledi=true;else{if(bekledi){bekledi=false;gecen=Math.min(gecen,id==='ekranlar'?sure-6:3)}gecen+=dt}}
 // sayfadaki hareket bekleme sırasında da sürer, sayaç durur
 ic(sim,t,dt);if(g)ic(g.b,t,dt);
 var dolu=Math.min(1,gecen/sure);ri.style.setProperty('--dol',dolu.toFixed(4));
 if(!b&&!g&&!surukle&&gecen>=sure){kalan+=dt;var n=(sim+1)%N;if(hazir(n)||kalan>4)git(n)}
 kocYaz(t,dt);kameraYaz(t);
 // yavaş aygıtta çözünürlük bir basamak iner
 if(ara>0&&ara<200){topl+=ara;if(++adet>=45){if(topl/adet>24&&oran>.5&&K){oran*=.8;dpr*=.8;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);kirli=true}topl=adet=0}}
 if(!durdu||g||kirli)iste()}
var saat={};
function ic(i,t,dt){var id=ID[i],s=S[i];if(!saat[i]||!s._basla){s._basla=1;saat[i]=0}if(!durdu&&(id!=='ekranlar'||i===sim))saat[i]+=dt;if(id!=='ekranlar')all('video',s).forEach(function(v){oyna(v,1)});else if(i!==sim){oyna($('video',ft[0]),1);return}if(IC[id])IC[id](durdu&&saat[i]<4?9:saat[i],t)}
var goster0=goster;goster=function(i,a){if(!a)S[i]._basla=0;goster0(i,a)};
function kameraYaz(t){if(!K){kirli=false;return}var i=sim,A=oda(i);if(!K.hazir(A[0])&&!K.hazir(odaNo(g?g.b:i))){kirli=false;return}
 var ice=function(n){var z=SAYFA[ID[n]][2];return az?z*.6:z*.55+z*.6*yum(0,1,Math.min(1,(n===sim?gecen:0)/SAYFA[ID[n]][0]))};
 if(g){var y=g.yon,p=g.p,B=oda(g.b);if(az)K.ciz(A,B,{s:s1*dpr,z:ice(i)*(1-p)+ice(g.b)*p,eri:p,vin:tel?.55:.9});
  else{var e=yum(0,.42,p),f=yum(.58,1,p),z=ice(g.a)*(1-e)+ice(g.b)*f;var ters=y<0;K.ciz(ters?B:A,ters?A:B,{s:s1*dpr,x:ters?7.2*(1-p):7.2*p,z:z,yaw:y*.2*Math.sin(Math.PI*p),hiz:surukle?0:Math.min(.075,Math.abs(g.v||0)*.036),vin:tel?.55:.9})}}
 else if(kirli||!az&&!durdu)K.ciz(A,A,{s:s1*dpr,z:ice(i),x:az||durdu?0:Math.sin(t*.00031)*.05,vin:tel?.55:.9});
 kirli=false;if(!cv._h){cv._h=1;cv.classList.add('hazir')}}

/* ---- elle geçiş: ok, teker, parmak, gösterge, bağlantı ---- */
function kom(y){git(((g&&g.p1?g.b:sim)+y+N)%N,{yon:y});duy()}
var duyur=d.createElement('p');duyur.className='duyur';duyur.setAttribute('role','status');ray.append(duyur);
function duy(){if(d.activeElement!==rr)duyur.textContent=rr.getAttribute('aria-valuetext')}
rb[0].addEventListener('click',function(){kom(-1)});rb[1].addEventListener('click',function(){kom(1)});rr.addEventListener('input',function(){git(+rr.value)});
d.addEventListener('keydown',function(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return;if(e.key==='Escape'&&menu.open){menu.open=false;$('summary',menu).focus();return}
 var y={ArrowRight:1,ArrowDown:1,PageDown:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];if(e.key===' '&&!e.target.closest('button,a,summary,details'))y=e.shiftKey?-1:1;if(menu.open&&menu.contains(e.target))return;
 if(y){e.preventDefault();if(!g)kom(y)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();git(e.key==='Home'?0:N-1);duy()}});
var tk=0,tg=0;yol.addEventListener('wheel',function(e){if(e.ctrlKey)return;e.preventDefault();var n=performance.now(),y=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY,yeni=n-tk>180||n-tg>1700;tk=n;if(menu.open||g||!yeni||Math.abs(y)<6)return;tg=n;kom(y>0?1:-1)},{passive:false});
yol.addEventListener('touchstart',function(e){if(e.touches.length>1||g||e.target.closest('input')){birak(e);return}var p=e.touches[0];surukle={x:p.clientX,y:p.clientY,t:e.timeStamp,dx:0,dy:0}},{passive:true});
yol.addEventListener('touchmove',function(e){var q=surukle;if(!q||e.touches.length>1)return;var p=e.touches[0];q.dx=p.clientX-q.x;q.dy=p.clientY-q.y;if(!q.yon){if(Math.hypot(q.dx,q.dy)<10)return;q.yon=Math.abs(q.dx)>=Math.abs(q.dy)?'x':'y'}if(q.yon!=='x')return;
 var y=q.dx<0?1:-1,h=(sim+y+N)%N,pr=Math.min(.95,Math.abs(q.dx)/yolBoy);if(!g||g.b!==h){if(g){goster(g.b,false)}g={a:sim,b:h,yon:y,p:0,p0:0,p1:0,t:0,s:GECIS};hazirla(h);goster(h,true)}g.p=pr;ciz2();iste()},{passive:true});
function birak(e){var q=surukle;surukle=null;if(!q)return;var hiz=Math.abs(q.dx)/Math.max(1,e.timeStamp-q.t),tamam=e.type==='touchend'&&(Math.abs(q.dx)>vw*.22||Math.abs(q.dx)>30&&hiz>.35);
 if(g){g.p0=g.p||.001;g.p1=tamam?1:0;g.t=0;g.s=(az?.3:.75);if(tamam)rayYaz(g.b);iste()}else if(e.type==='touchend'&&q.yon==='y'&&Math.abs(q.dy)>50)kom(q.dy<0?1:-1)}
yol.addEventListener('touchend',birak);yol.addEventListener('touchcancel',birak);
menu.addEventListener('toggle',iste);d.addEventListener('pointerdown',function(e){if(menu.open&&!menu.contains(e.target))menu.open=false});
all('details',yol).forEach(function(x){x.addEventListener('toggle',function(){S[sim]._an=0;uydur(sim)})});
var hedef=function(h){h=h.replace(/^#/,'');try{h=decodeURIComponent(h)}catch(e){}if(ID.indexOf(h)>=0)return h;var e=h&&d.getElementById(h),s=e&&e.closest('.s');return s?s.id:''};
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]'),h=a&&hedef(a.hash);if(!h)return;e.preventDefault();history.replaceState({sayfa:sim},'');git(h);history.pushState({sayfa:ID.indexOf(h)},'',a.hash);d.getElementById(h).inert=false;odak(ID.indexOf(h))});
addEventListener('popstate',function(e){var i=e.state&&typeof e.state.sayfa==='number'?e.state.sayfa:hedef(location.hash)||0;git(i)});
addEventListener('pagehide',function(){history.replaceState({sayfa:sim},'');cancelAnimationFrame(istek);istek=0});addEventListener('pageshow',function(e){if(e.persisted){onceki=performance.now();olc()}});
d.addEventListener('visibilitychange',function(){if(!d.hidden){onceki=performance.now();iste()}else all('video').forEach(function(v){v.pause()})});
addEventListener('resize',function(){if((innerWidth<=900)!==tel&&!form.elements.email.value){history.replaceState({sayfa:sim},'');return location.reload()}olc()});
if(K){var kapat=function(){K=null;cv.classList.remove('hazir')};cv.addEventListener('webglcontextlost',kapat);cv.addEventListener('odayok',kapat)}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',function(e){if(/[?&]hareket=tam/.test(location.search))return;if(g)bitir();az=e.matches;root.classList.toggle('az',az);duz();olc()});

/* ---- başla ---- */
S.forEach(function(s){s.inert=true});var st=history.state,ilk=st&&typeof st.sayfa==='number'&&st.sayfa<N?st.sayfa:Math.max(0,ID.indexOf(hedef(location.hash)));
window.EYOL={ID:ID,ses:function(){return{mod:mod,a:ses,fr:fr}},SAYFA:SAYFA,git:git,simdi:function(){return sim},gecis:function(){return!!g},bekle:bekle,duz:function(){},durum:function(){sesDur();all('video',S[sim]).forEach(function(v){oyna(v,1)});kirli=true;iste()}};
olc();sim=ilk;S[ilk].inert=false;goster(ilk,true);koy(ilk,0);rayYaz(ilk);alt.classList.toggle('git',S[ilk].matches('.yazi,.d-sira'));hazirla(ilk);iste();
if(K)K.yukle(odaNo(ilk)).then(function(){kirli=true;iste()}).catch(function(){});kareAl();setTimeout(function(){hazirla((sim+1)%N)},300);
if(d.fonts)d.fonts.ready.then(olc);
ac();
})()}catch(e){document.documentElement.classList.remove('canli');console.error(e)}
