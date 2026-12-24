// EPtAi ana sayfa: tek zaman çizgisi (u, ekran boyu cinsinden kaydırma) kamerayı, koçu ve bütün durakları iki yönde sürer.
try{(function(){
var d=document,root=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},all=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
/* ---- her düzende çalışan parçalar ---- */
all('.faq-w').forEach(function(w){var bs=all('.faq-q button',w),a=$('.faq-a',w),src=all('.faq-src p',w);function pick(i){bs.forEach(function(b,k){b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});a.innerHTML=src[i]?src[i].innerHTML:'';a.id='sss-yanit';a.setAttribute('aria-labelledby',bs[i].id='sss-'+i);bs[i].setAttribute('aria-controls',a.id);if(innerWidth<=900)bs[i].after(a)}
 bs.forEach(function(b,i){b.addEventListener('click',function(){pick(i)});b.addEventListener('keydown',function(e){var k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();k=(i+k+bs.length)%bs.length;pick(k);bs[k].focus()})});pick(0)});
all('form.builder').forEach(function(f){var out=$('.out',f),T=[[30,30],[40,20],[45,15]];function calc(){var m=+f.elements.len.value,p=T[+f.elements.int.value];out.textContent=Math.max(3,Math.round((m*60-10+p[1])/(p[0]+p[1])))+' hareket · '+p[0]+' sn iş · '+p[1]+' sn dinlenme'}f.addEventListener('change',calc);calc()});
var az=matchMedia('(prefers-reduced-motion: reduce)').matches,canli=root.classList.contains('canli'),dur=$('.dur');
// hareketi durdur / başlat
if(sessionStorage.dur&&!az){az=true;dur.classList.add('basla');dur.setAttribute('aria-label','Hareketi başlat')}
dur.addEventListener('click',function(){if(sessionStorage.dur){delete sessionStorage.dur;return location.reload()}sessionStorage.dur=1;az=true;dur.classList.add('basla');dur.setAttribute('aria-label','Hareketi başlat');window.EYOL&&EYOL.duz()});
var oyna=function(v,a){if(a){v.muted=true;if(v.paused){var p=v.play();if(p)p.catch(function(){})}}else if(!v.paused)v.pause()};
var kay=$('#haber-ver'),alt=$('.alt-tus'),tepe=$('.tepe img');
if('IntersectionObserver'in window){
 new IntersectionObserver(function(e){$('.bar').classList.toggle('dolu',!e[0].isIntersecting)},{rootMargin:'0px 0px -90% 0px'}).observe($('#yol'));
 new IntersectionObserver(function(e){alt.classList.toggle('git',e[0].isIntersecting)},{rootMargin:'-25% 0px -25% 0px'}).observe(kay);
 if(!az){var vo=new IntersectionObserver(function(es){es.forEach(function(e){oyna(e.target,e.isIntersecting)})},{threshold:.2});all(canli?'.dizi video':'video').forEach(function(v){vo.observe(v)})}
 var tl=all('.daha-tel .tel'),st=all('.sat');if(tl.length){var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=+e.target.dataset.k;st.forEach(function(s,k){s.classList.toggle('on',k===i)});tl.forEach(function(t,k){t.classList.toggle('on',k===i)})}})},{rootMargin:'-38% 0px -58% 0px'});st.forEach(function(s){so.observe(s)})}
}
/* ---- koç: gerçek vücut takibinden eklemler ---- */
var EK=[[[.4742,.1344],[.5219,.246],[.3885,.3851],[.2612,.306],[.5969,.5097],[.519,.7035],[.5577,.9104],[.3337,.9464]],[[.4575,.1358],[.5215,.2515],[.3594,.389],[.2525,.2956],[.6067,.5134],[.51,.7018],[.5665,.91],[.3375,.9546]],[[.4465,.136],[.521,.2536],[.3646,.39],[.2433,.2996],[.6227,.5174],[.5,.7035],[.5625,.911],[.3329,.9579]],[[.4431,.1443],[.5085,.2589],[.3496,.3954],[.2375,.3041],[.6308,.5201],[.491,.7027],[.559,.9102],[.31,.9687]],[[.4331,.1494],[.5073,.2627],[.3375,.4005],[.2337,.3091],[.6327,.5212],[.4796,.7009],[.564,.9109],[.3365,.9604]],[[.4169,.1544],[.5042,.2707],[.3367,.4043],[.2298,.3115],[.6471,.524],[.4821,.7042],[.5563,.9147],[.3358,.961]],[[.4083,.1602],[.4969,.2733],[.3285,.412],[.2154,.3223],[.6596,.5244],[.4683,.7022],[.5546,.9093],[.3377,.9589]],[[.406,.1678],[.4933,.2821],[.3242,.4166],[.219,.3241],[.6583,.534],[.4615,.7041],[.56,.9138],[.3217,.9516]],[[.4125,.1764],[.4867,.2876],[.324,.4208],[.2156,.3316],[.6604,.5413],[.4575,.7069],[.5602,.9133],[.3131,.9554]],[[.3985,.1844],[.49,.2944],[.3242,.4299],[.2156,.3429],[.6754,.5457],[.4473,.7059],[.5565,.9115],[.3315,.9564]],[[.3906,.1903],[.4865,.3011],[.3192,.4365],[.2108,.3499],[.679,.5472],[.4415,.7053],[.5513,.9118],[.3256,.9515]],[[.3808,.1962],[.4881,.3091],[.3208,.4425],[.2065,.3635],[.6827,.5538],[.4375,.7083],[.5502,.9078],[.3296,.9508]],[[.3735,.2057],[.4869,.3172],[.3169,.4526],[.2052,.3641],[.6804,.5629],[.4321,.7093],[.5558,.9092],[.3425,.953]],[[.3798,.2161],[.4871,.3247],[.3158,.4601],[.2027,.3764],[.6785,.5692],[.4263,.7133],[.5569,.9139],[.3344,.9602]],[[.381,.2226],[.484,.3326],[.3083,.4708],[.186,.3801],[.6904,.5731],[.4225,.7128],[.5542,.9098],[.3523,.9651]],[[.3721,.232],[.4802,.3431],[.3127,.4799],[.1894,.3915],[.6915,.5788],[.4235,.7177],[.5544,.9106],[.3408,.9628]],[[.3769,.2398],[.4819,.3502],[.3098,.4878],[.1817,.3945],[.695,.5863],[.4112,.715],[.5538,.9132],[.329,.96]],[[.3717,.2482],[.486,.3573],[.3096,.4929],[.1862,.4019],[.6929,.5912],[.3994,.7173],[.56,.911],[.3523,.9657]],[[.3731,.256],[.4775,.3646],[.3023,.5006],[.1727,.4062],[.6979,.5965],[.4015,.7158],[.5569,.9138],[.3394,.9647]],[[.3731,.262],[.481,.3723],[.3058,.5077],[.1821,.4154],[.7071,.5994],[.4058,.7188],[.5502,.9132],[.3538,.9663]],[[.3621,.268],[.4737,.3772],[.3027,.5136],[.179,.4171],[.7052,.6049],[.3935,.7223],[.5506,.9142],[.3446,.9629]],[[.356,.2726],[.4737,.3869],[.3067,.5238],[.1794,.4313],[.7025,.6118],[.3898,.7194],[.5513,.9133],[.3538,.9688]],[[.3625,.2835],[.4746,.3931],[.3025,.5276],[.1821,.435],[.7085,.6158],[.394,.7229],[.5635,.9144],[.3544,.9708]],[[.3598,.2858],[.4783,.3999],[.3067,.5363],[.1877,.4426],[.7025,.6211],[.3904,.7262],[.5554,.9136],[.3527,.9702]],[[.3558,.2926],[.4721,.4068],[.3029,.5424],[.181,.4425],[.7092,.6265],[.386,.7264],[.5585,.9153],[.3683,.969]],[[.3592,.2975],[.4727,.4118],[.3031,.5466],[.186,.4521],[.7067,.6289],[.3906,.7251],[.5519,.9103],[.355,.9694]],[[.355,.3046],[.4706,.4175],[.3029,.5506],[.1831,.4576],[.7065,.6357],[.3869,.7257],[.5594,.9102],[.3623,.9704]],[[.3529,.3057],[.4715,.4202],[.3052,.5538],[.1806,.4609],[.7054,.6376],[.3875,.7262],[.5535,.9149],[.3438,.9659]],[[.355,.3102],[.4681,.4229],[.3052,.5579],[.1827,.4618],[.701,.6426],[.3812,.7271],[.5581,.9143],[.3594,.9674]],[[.3567,.3126],[.466,.4266],[.3063,.5611],[.1821,.4639],[.7088,.6438],[.3804,.7274],[.5513,.9097],[.3479,.958]],[[.3581,.3171],[.4713,.4281],[.3038,.5623],[.1837,.4701],[.701,.6445],[.3829,.7272],[.5548,.9135],[.3621,.9681]],[[.3502,.3178],[.47,.4301],[.2987,.5635],[.1794,.4729],[.711,.6465],[.3756,.7274],[.5573,.9118],[.3638,.9618]]],KEM=[[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[6,7]];
var tel=innerWidth<=900,koc=$('#koc'),kx=koc.getContext('2d'),kare=[],NK=EK.length,ilkCizim=false;
function kareAl(){var i=0;(function sira(){if(i>=NK)return;var k=i++,im=new Image();im.src='/assets/img/yol/lara/'+(k<10?'0':'')+k+(tel?'-t':'')+'.webp';im.decode().then(function(){return window.createImageBitmap?createImageBitmap(im):im}).then(function(b){kare[k]=b;if(!k)iste()}).catch(function(){}).then(sira)})()}
function kocCiz(f,ek,tarama){var k=Math.round(f),b=null,j=0;for(;j<NK&&!b;j++)b=kare[k-j]||kare[k+j];if(!b)return;var W=480,H=1072,P=EK[Math.max(0,Math.min(NK-1,k))];kx.clearRect(0,0,480,1200);
 kx.save();kx.translate(0,2*1040);kx.scale(1,-1);kx.globalAlpha=.13;kx.drawImage(b,0,0,W,H);kx.restore();
 var gr=kx.createLinearGradient(0,1050,0,1200);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'#000');kx.globalCompositeOperation='destination-out';kx.fillStyle=gr;kx.fillRect(0,1050,480,150);kx.globalCompositeOperation='source-over';
 kx.drawImage(b,0,0,W,H);
 if(ek>.01){kx.lineCap='round';KEM.forEach(function(e,i){var a=Math.max(0,Math.min(1,ek*8-i)),p=P[e[0]],q=P[e[1]];if(a<=0)return;kx.globalAlpha=a;kx.beginPath();kx.moveTo(p[0]*W,p[1]*H);kx.lineTo((p[0]+(q[0]-p[0])*a)*W,(p[1]+(q[1]-p[1])*a)*H);kx.strokeStyle='rgba(0,245,122,.28)';kx.lineWidth=13;kx.stroke();kx.strokeStyle='#00F57A';kx.lineWidth=4.5;kx.stroke()});
  P.forEach(function(p,i){var a=Math.max(0,Math.min(1,ek*8-i+1));kx.globalAlpha=a*.35;kx.fillStyle='#00F57A';kx.beginPath();kx.arc(p[0]*W,p[1]*H,17,0,7);kx.fill();kx.globalAlpha=a;kx.fillStyle='#fff';kx.beginPath();kx.arc(p[0]*W,p[1]*H,8,0,7);kx.fill()});kx.globalAlpha=1}
 if(tarama>0&&tarama<1){var y=40+tarama*1010,g=kx.createLinearGradient(0,y-90,0,y);g.addColorStop(0,'rgba(0,245,122,0)');g.addColorStop(1,'rgba(0,245,122,.5)');kx.globalCompositeOperation='source-atop';kx.fillStyle=g;kx.fillRect(0,y-90,480,90);kx.globalCompositeOperation='source-over';kx.fillStyle='#fff';kx.shadowColor='#00F57A';kx.shadowBlur=26;kx.fillRect(20,y-1.5,440,3);kx.shadowBlur=0}
 if(!ilkCizim){ilkCizim=true;koc.style.visibility='visible';$('.koc-ilk').style.visibility='hidden'}}
var sayac=$('.sayac'),sN=$('.n',sayac),sL=all('line',sayac),ses=$('.ses'),soz=$('.soz'),dal=all('.dalga i');
var sSon=0;function say(n){if(sSon!==n){sSon=n;sN.textContent=n;sL.forEach(function(l,k){l.classList.toggle('on',k<n*6)})}}
say(7);
function sabit(){var im0=$('.koc-ilk');im0.decode?im0.decode().then(function(){kare[0]=im0;kocCiz(0,1,0)}).catch(function(){}):0;if(!$('script[src*=yol-halka]')){var hs0=d.createElement('script');hs0.src='/assets/yol-halka.js?v=2412';d.head.append(hs0)}var kac=0,sy=setInterval(function(){if(window.HGL)try{var c0=$('#halkalar'),b=c0.getContext('2d');HGL(b,3,true,1,2,[14,-3,176,176],RENKLER.e[3],{f:[.69,.44,.64,.64],d:[0,0,0,0],n:[9,9,9,9]});if(b.getImageData(320,60,1,1).data[3]){$('.uc').classList.add('cizili');kac=99}}catch(e){kac=99}if(++kac>40)clearInterval(sy)},250);}
if(az||!canli){sabit();return}

/* ---- canlı yolculuk ---- */
var ilk=all('#yol *').map(function(e){return[e,e.getAttribute('style'),e.children.length?null:e.textContent]}),bitti=0;
// sade düzene dönüş: hareket azaltma, ekran kartı kaybı, hata ya da ziyaretçinin isteği
function duz(){if(bitti)return;bitti=1;cancelAnimationFrame(istek);var k=null;Object.keys(D).forEach(function(n){if(D[n]._g)k=D[n]});var ic=scrollY<yol.offsetTop+yol.offsetHeight-innerHeight/2;
 root.classList.remove('canli');et.forEach(function(e){e._c&&e._c.remove();e._n&&e._n.remove()});ilk.forEach(function(a){a[1]===null?a[0].removeAttribute('style'):a[0].setAttribute('style',a[1]);if(a[2]!==null)a[0].textContent=a[2]});
 $('.bar').classList.remove('ilk');if(ic&&k)k.scrollIntoView();all('video').forEach(function(v){if(az)v.pause();else if(vo)vo.observe(v)});sSon=0;say(7);sabit()}
var cv=$('#oda'),K=null;try{K=window.EKamera&&EKamera(cv,['koc','salon','dovus','mutfak','pist'].map(function(x){return'/assets/img/yol/'+x+(tel?'-t':'')+'.webp'}),tel)}catch(e){}
if(!K){root.classList.remove('canli');all('.yol video').forEach(function(v){vo&&vo.observe(v)});return}
var yol=$('#yol'),perde=$('.perde'),SON=16.3,ORT=8.0;
// [u, derinlik]: duraklarda yavaş, kapılarda hızlı; aradaki eğri tekdüze ve kırıksız (PCHIP)
var ZK=[[0,0],[.5,.22],[3,.62],[3.45,2.1],[4.1,26.4],[5.1,tel?34:32],[5.9,36.2],[7.4,39.4],[8,49.4],[10.1,60.4],[10.7,72.4],[12.9,74.2],[13.5,95.4],[14.9,97.6],[16.3,99.4]],
 XK=tel?[[0,0],[.5,0],[1,.34],[2.5,.34],[2.8,0],[3.4,0],[16.3,0]]:[[0,0],[.45,0],[1.05,.92],[3.4,.92],[3.85,0],[5,0],[5.55,.1],[5.95,0],[6.4,-.78],[7.4,-.78],[7.8,0],[16.3,0]];
function egri(T){var n=T.length,h=[],m=[],s=[],i;for(i=0;i<n-1;i++){h[i]=T[i+1][0]-T[i][0];s[i]=(T[i+1][1]-T[i][1])/h[i]}m[0]=0;m[n-1]=0;for(i=1;i<n-1;i++)m[i]=s[i-1]*s[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/s[i-1]+(h[i]+2*h[i-1])/s[i]);
 return function(u){if(u<=T[0][0])return T[0][1];if(u>=T[n-1][0])return T[n-1][1];for(i=0;u>T[i+1][0];)i++;var t=(u-T[i][0])/h[i],a=t*t,b=a*t;return(2*b-3*a+1)*T[i][1]+(b-2*a+t)*h[i]*m[i]+(3*a-2*b)*T[i+1][1]+(b-a)*h[i]*m[i+1]}}
var Z=egri(ZK),X=egri(XK),yum=function(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},pen=function(u,a,b,f){return yum(a,a+f,u)*(1-yum(b-f,b,u))};
var vw,vh,S,H,oran=1,dpr;
function olc(){if(bitti)return;vw=perde.clientWidth;vh=perde.clientHeight;S=Math.max(vw,vh*1.7778);H=(yol.offsetHeight-vh)/SON;dpr=Math.min(window.devicePixelRatio||1,1.5)*oran;var w=Math.round(vw*dpr),h=Math.round(vh*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}son.z=-1;iste()}
function stil(e,o,t){var g=o<.004;if(e._o!==o){e._o=o;e.style.opacity=o;e.style.pointerEvents=o<.5?'none':''}if(!g&&e._t!==t){e._t=t;e.style.transform=t}}
// yazı durağı: girerken derinden gelir, çıkarken kameranın yanından geçer
function yazi(e,u,a,b,f){f=f||.16;var o=pen(u,a,b,f),g=yum(a,a+f*1.6,u),c=yum(b-f,b,u);stil(e,o,'translateY('+((1-g)*34-c*26).toFixed(1)+'px) scale('+(.95+.05*g+.05*c).toFixed(4)+')')}
var D={};all('.durak').forEach(function(e){D[e.dataset.d]=e});var A={};Object.keys(D).forEach(function(k){A[k]=all('.adim',D[k])});
var fig=$('.figur'),h1=all('h1 span'),gs=$('.g-sol'),kt=$('.koc-tel'),pano=all('.pano'),anit=$('.anit'),kapi=all('.kapi'),hey=$('.heykel'),kas=all('.kas'),gun=all('.hafta li'),tara=$('.tara'),isin=$('.isin'),et=all('.et'),kc=$('.kcal .n'),cl=all('.cent line'),sof=all('.sofra li'),uc=$('.uc'),hl=$('#halkalar'),hx=hl.getContext('2d'),deg=$('.deger'),dg=all('.deger .n'),halt=$('.halter'),pl=all('.pl'),hs=$('.halter .n'),rt=$('.rutbe'),mer=$('.merdiven'),ml=all('li',mer);
var PZ=tel?[27.6,29.4,31.2,33,34.8,36.6]:[29.4,31,32.6,34.2,35.8,37.4],KZ=[54.6,59.3,63.6],RUT=ml.map(function(l){return l.textContent}),ESK=[0,60,140,230,330,440],TB=[.22,.5,.2,.6,.82,.82,.68],TBY=[.24,.42,.62,.18,.3,.53,.79],GR=[6,120,248,40,80,11,95];
if(tel){kapi[1].style.width='calc(var(--s)*.334)';kapi[1].style.height='calc(var(--s)*.578)'}
// etiket çizgileri: yazıdan besinin üstüne
function etiket(){var r=tara.offsetWidth;et.forEach(function(e,i){var s=e.classList.contains('s'),y=parseFloat(getComputedStyle(e).getPropertyValue('--t'))*r+10,x0=s?-(tel?6:22):r+(tel?6:22),px=r*(.06+.88*TB[i]),py=r*(.06+.88*TBY[i]),L=Math.hypot(px-x0,py-y),a=Math.atan2(py-y,px-x0),ex=s?e.offsetWidth+(tel?2:4):-(tel?2:4);
 e.style.setProperty('--l',L+'px');if(!e._c){e._c=d.createElement('i');e._n=d.createElement('i');e.append(e._c);tel||e.append(e._n)}e._c.style.cssText='position:absolute;left:'+ex+'px;top:10px;width:'+L+'px;height:1.5px;background:#F4F8FF;box-shadow:0 0 6px rgba(0,245,122,.9);transform-origin:0 50%;transform:rotate('+a+'rad)';e._n.style.cssText='position:absolute;width:9px;height:9px;border-radius:9px;background:#fff;box-shadow:0 0 10px #00F57A;left:'+(ex+Math.cos(a)*L-4.5)+'px;top:'+(10+Math.sin(a)*L-4.5)+'px';if(tel)e._c.style.display='none'})}
function dunya(e,x,y,z,cz,cx,rot,w,h,yakin,uzak){var m=z-cz,o=yum(yakin*.45,yakin,m)*(1-yum(uzak-2,uzak,m));if(o<.004){if(e._v!==0){e._v=0;e.style.visibility='hidden'}return 0}e._v=1;e.style.visibility='visible';e.style.opacity=o;var u=S/3;e.style.transform='translate3d('+((x-cx)*u-w/2).toFixed(1)+'px,'+(y*u-h/2).toFixed(1)+'px,'+(S-m*u).toFixed(1)+'px) rotateY('+rot+'deg)';return o}
function gor(k,a){var e=D[k];if(e._g!==a){e._g=a;e.classList.toggle('gor',a);if(!a)all('video',e).forEach(function(v){oyna(v,0)})}return a}
var son={z:-1,u:-1,f:-1,n:-1},hedef=0,u=0,faz=7,onceki=0,istek=0,hizli=0,topl=0,adet=0,hglYuk=0;
function iste(){if(!istek&&!bitti)istek=requestAnimationFrame(function(t){try{kur(t)}catch(e){console.error(e);duz()}})}
function kur(t){istek=0;var dt=Math.min(.05,(t-onceki)/1000||.016),ara=t-onceki;onceki=t;
 hedef=Math.max(0,Math.min(SON,-yol.getBoundingClientRect().top/H));var fark=hedef-u;if(Math.abs(fark)>3)u=hedef-Math.sign(fark)*3;u+=(hedef-u)*(1-Math.exp(-dt*9));if(Math.abs(hedef-u)<.0004)u=hedef;
 var z=Z(u),x=X(u),vz=(z-(son.z<0?z:son.z))/dt;hizli+=(Math.min(.16,Math.max(0,Math.abs(vz)-9)*.0032)-hizli)*.35;if(hizli<.004)hizli=0;
 // oda dokuları: yalnız gereken iki oda, bir sonraki önceden
 var od=Math.max(0,Math.min(4,Math.floor((z-3.4)/23)));if(K.hazir(0)||od>0){K.yukle(od).catch(function(){});K.yukle(od+1).catch(function(){})}
 var ic=u<SON-.02||hedef<SON;
 if(z!==son.z||hizli||son.kirli){K.ciz(z,S*dpr,{x:x,hiz:hizli,vin:tel?.55:.9,isik:1-.3*pen(u,.5,3.7,.4)-.45*pen(u,3.9,7.7,.4)-.5*pen(u,10.6,13.1,.4)-.55*pen(u,13.4,16.6,.3)});son.kirli=!K.hazir(od);if(K.hazir(0)&&!cv._h){cv._h=1;cv.classList.add('hazir')}}
 /* giriş + AI Koç */
 var gk=u<4.05,ust=u<.3;if(son.ust!==ust){son.ust=ust;$('.bar').classList.toggle('ilk',ust)}D.giris.style.clipPath=gk?'':'inset(100%)';
 if(gk){var m=(tel?5.7:4.3)-z,bo=(tel?5.7:4.3)/m,gc=1-yum(.12,.5,u),kd=Math.max(0,Math.min(1,(u-.5)/.4));
  // koç durağında tekrarları kaydırma sürer, girişte kendisi yapar
  faz+=dt/3.1*(1-kd*.75);var P=faz+Math.max(0,u-.6)*2.2,kr=P-Math.floor(P),f=(.5-.5*Math.cos(kr*6.28318))*(NK-1),n=Math.floor(P)%12+1;
  fig.style.transform='translate(calc('+(tel?-50:-52)+'% + '+(-x*S/m).toFixed(1)+'px),-100%) translateY('+((tel?-.03*vh*0:0)+1.045*S*(1/m-1/(tel?5.7:4.3))).toFixed(1)+'px) scale('+bo.toFixed(4)+')';fig.style.transformOrigin='50% 100%';fig.style.opacity=yum(.7,1.7,m);
  kocCiz(f,1,pen(u,.62,1.35,.02)?(u-.62)/.73:0);say(n);
  var asagi=kr<.5;if(soz._a!==asagi){soz._a=asagi;soz.textContent=asagi?'Daha derine in':'Tam böyle, devam'}
  dal.forEach(function(b,i){b.style.transform='scaleY('+(.22+.78*Math.abs(Math.sin(t*.006+i*1.7)*Math.sin(t*.0023+i))).toFixed(3)+')'});
  D.giris.style.setProperty('--gc',gc);stil(h1[0],gc,'translateX('+(-(1-gc)*90)+'px)');stil(h1[1],gc,'translateX('+((1-gc)*90)+'px)');stil(gs,gc,'translateX('+(-(1-gc)*60)+'px)');
  // sayaç ve söz: girişten koça taşınır, sırası gelince büyür
  var c2=pen(u,1.28,2.02,.14),c3=yum(2,2.14,u),kalan=1-yum(2.66,2.85,u);
  if(tel){var ty=-.02*vh*0;stil(sayac,kalan,'translateX('+(kd*0).toFixed(1)+'px) scale('+(1+.38*c2).toFixed(3)+')');sayac.style.transformOrigin='100% 40%';stil(ses,kalan,'scale('+(1+.18*c3).toFixed(3)+')')}
  else{var sx=vw*.56-(vw/2+S*.105),sy=vh*.56-vh*.44;stil(sayac,kalan,'translate('+(sx*yum(.5,1,u)).toFixed(1)+'px,'+(sy*yum(.5,1,u)).toFixed(1)+'px) scale('+(1+.45*c2).toFixed(3)+')');sayac.style.transformOrigin='0 0';
   stil(ses,kalan*(1-c2),'translate('+((sx+210)*yum(.5,1,u)-c3*260).toFixed(1)+'px,'+((vh*.56+64-(vh*.44+200))*yum(.5,1,u)).toFixed(1)+'px) scale('+(1+.8*c3).toFixed(3)+')');ses.style.transformOrigin='0 50%';if(c3>.01)sayac.style.opacity=sayac._o=kalan*(1-c3)}
 }
 if(gor('koc',u>.5&&u<3.75)){yazi(A.koc[0],u,.58,1.32);yazi(A.koc[1],u,1.28,2.02);yazi(A.koc[2],u,1.98,2.7);yazi(A.koc[3],u,2.66,3.6);
  var q=pen(u,2.68,3.58,.2),qi=yum(2.68,3,u);stil(kt,q,tel?'translate(-50%,'+((1-qi)*60)+'px)':'translate(0,-50%) perspective(1400px) translateX('+((1-qi)*120).toFixed(1)+'px) rotateY('+((1-qi)*-28+6).toFixed(2)+'deg)');if(tel)fig.style.opacity=1-yum(2.62,2.82,u)}
 /* hareketler: klipler koridorun iki yanında, kamera aralarından yürür */
 var pw=S*(tel?.22:.447),ph=S*(tel?.296:.6),aw=S*(tel?.185:.27);
 if(gor('hareket',u>3.7&&u<6.9)){pano.forEach(function(e,i){var s=i%2?1:-1,o=dunya(e,s*(tel?.06:1.72),tel?.16:.06,PZ[i],z,x,-s*(tel?9:38),pw,ph,tel?3:1.15,14)*(1-yum(5.2,5.5,u))*(tel&&i?yum(PZ[i-1]-2.5,PZ[i-1]-1.8,z):1);e.style.opacity=o;oyna($('video',e),o>.02&&PZ[i]-z<9)});
  dunya(anit,tel?0:-.98,tel?.17:.06,39.9,z,x,tel?0:12,aw,aw*2.165,1.6,6.4);anit.style.opacity=pen(u,5.15,6.2,.2);
  yazi(A.hareket[0],u,4,5.3);yazi(A.hareket[1],u,5.36,6.24)}
 /* program: heykelin kasları gün gün yanar */
 if(gor('program',u>6&&u<7.95)){var hz=Math.max(43.2-z,tel?4.5:1),hp=S/hz,hb=(tel?1.38:1.8)*hp/800,ho=pen(u,6.1,7.66,.24)*yum(1,2.2,43.2-z);hey.style.visibility=ho>.004?'visible':'hidden';hey.style.opacity=ho;hey.style.transform='translate('+(vw/2-x*hp-216*hb*(300/432)*1.44).toFixed(1)+'px,'+(vh/2+hp*(tel?.72:1.02)-800*hb*(300/432)*1.44).toFixed(1)+'px) scale('+(hb*1.44).toFixed(4)+')';
  var g=Math.max(0,Math.min(4,Math.floor((u-6.3)/.24)));gun.forEach(function(e,i){e.classList.toggle('on',i===g)});kas.forEach(function(e,i){e.style.opacity=yum(.0,.1,u-6.28-[0,1,3,4][i]*.24)*(i===[0,1,-1,2,3][g]?1:.16)});yazi(A.program[0],u,6.2,7.7)}
 /* dövüş, kadın, kamp: perdelerin içinden geçilir */
 if(gor('dovus',u>7.6&&u<10.65)){var kw=S*.44,kh=S*.76;for(var i=0;i<3;i++){var o2=dunya(kapi[i],0,[.2,.5,.24][i],KZ[i],z,0,0,tel&&i===1?kw*.76:kw,tel&&i===1?kh*.76:kh,i<2?1.7:.5,14);if(i&&o2){o2*=yum(KZ[i-1]-1.9,KZ[i-1]-.7,z);kapi[i].style.opacity=o2}var v=$('video',kapi[i]);if(v)oyna(v,o2>.02)}
  yazi(A.dovus[0],u,7.95,8.72,.12);yazi(A.dovus[1],u,8.72,9.5,.12);yazi(A.dovus[2],u,9.5,10.45,.12)}
 /* mutfak: ışın geçtikçe besinler adını söyler */
 if(gor('mutfak',u>10.6&&u<13.25)){var gi=yum(10.65,11,u),tr=Math.max(0,Math.min(1,(u-11)/.75)),ik=yum(11.95,12.18,u);if(!tara._e){tara._e=1;etiket()}
  stil(tara,gi*(1-ik),'scale('+(.6+.4*gi-.3*ik).toFixed(4)+') translateY('+(-ik*vh*.2).toFixed(1)+'px)');isin.style.transform='translateY('+(tr*tara.offsetHeight*1.02).toFixed(1)+'px)';isin.style.opacity=tr>0&&tr<1?1:0;var tp=0;et.forEach(function(e,i){var a=yum(0,.1,tr-TBY[i]);e.style.opacity=a;tp+=GR[i]*a});tp=String(Math.round(tp));if(kc.textContent!==tp)kc.textContent=tp;cl.forEach(function(l,k){var a=k/72;a=a>.5?1-a:a;l.classList.toggle('on',a*2<tr)});
  yazi(A.mutfak[0],u,10.85,12.08);yazi(A.mutfak[1],u,12.14,13.12);sof.forEach(function(e,i){var a=yum(12.18+i*.08,12.5+i*.08,u),c=1-yum(12.95,13.12,u);stil(e,a*c,tel?'translateX('+((1-a)*(i%2?90:-90)).toFixed(1)+'px)':'translate('+((1-a)*(i-1)*160).toFixed(1)+'px,'+((1-a)*120).toFixed(1)+'px)')})}
 /* üç ışık halkası */
 if(!hglYuk&&u>2){hglYuk=1;var sc=d.createElement('script');sc.src='/assets/yol-halka.js?v=2412';d.head.append(sc)}
 if(gor('halka',u>13.2&&u<15.25)){var dl=yum(13.55,14.5,u),gc2=yum(14.72,15.15,u),o3=yum(13.3,13.55,u)*(1-yum(14.95,15.15,u));stil(uc,o3,'scale('+(.72+.28*yum(13.3,13.9,u)+gc2*gc2*5).toFixed(4)+')');
  if(window.HGL&&o3>.004)try{HGL(hx,3,true,Math.max(.02,dl),t/1000,[14,-3,176,176],RENKLER.e[3],{f:[.69,.44,.64,.64],d:[0,0,0,0],n:[9,9,9,9]})}catch(e){}
  yazi(A.halka[0],u,13.5,14.86);stil(deg,pen(u,13.6,14.86,.16),'none');stil($('.not',D.halka),pen(u,13.6,14.86,.16),'none');dg.forEach(function(e){var v=+e.dataset.son*dl;v=v>100?Math.round(v).toLocaleString('tr-TR'):e.dataset.son==='1.6'?v.toFixed(1).replace('.',','):Math.round(v);if(e.textContent!==v+'')e.textContent=v})}
 /* güç skoru: plakalar takıldıkça skor çıkar */
 if(gor('guc',u>14.8)){var go=yum(14.95,15.15,u),gp=Math.max(0,Math.min(1,(u-15.1)/.95));stil(halt,go,'scale('+(.8+.2*go).toFixed(4)+')');pl.forEach(function(e,i){var k=i%5,a=yum(k*.17,k*.17+.22,gp),y=i<5?-1:1;e.style.opacity=a;e.style.translate=((1-a)*y*vw*.3).toFixed(1)+'px 0'});
  var sk=Math.round(506*yum(0,1,gp)),ri=0;if(hs.textContent!=sk){hs.textContent=sk;ESK.forEach(function(e,i){if(sk>=e)ri=i});rt.textContent=RUT[ri];ml.forEach(function(l,i){l.classList.toggle('on',i<=ri)})}
  yazi(A.guc[0],u,14.98,17.4);stil(mer,yum(15.1,15.3,u),'none');stil($('.not',D.guc),yum(15.1,15.3,u),'none')}
 son.z=z;son.u=u;
 // yavaş aygıtta çözünürlük bir basamak iner
 if(ara>0&&ara<200){topl+=ara;if(++adet>=45){if(topl/adet>24&&oran>.5){oran*=.8;olc()}topl=adet=0}}
 if(u!==hedef||hizli||son.kirli||(ic&&(gk||(u>13.2&&u<15.2))))iste()}
var acik=true;function hepsi(){acik=!d.hidden;if(acik){onceki=performance.now();iste()}}
d.addEventListener('visibilitychange',hepsi);
addEventListener('scroll',function(){iste();var r=kay.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)tepe.style.setProperty('--ty',(1.5-.5*Math.max(0,Math.min(1,1-r.top/innerHeight))).toFixed(4))},{passive:true});
var gen=innerWidth;addEventListener('resize',function(){if(tel&&innerWidth===gen&&Math.abs(innerHeight-vh)<140)return;if(bitti)return;if((innerWidth<=900)!==tel){if($('#wl-email').value)return duz();sessionStorage.eyol=son.u;history.scrollRestoration='manual';return location.reload()}gen=innerWidth;olc();tara._e=0});
/* bağlantılar ve klavye: durağın kendi zamanına git */
yol.addEventListener('focusin',function(e){if(D.giris.contains(e.target)&&u>.3)git('giris',1)});
addEventListener('hashchange',function(){git(location.hash.slice(1),1)});
var DUR={giris:0,'ai-koc':.95,hareketler:4.45,plan:6.6,dovus:8.35,beslenme:11.85,'saat-widget':14.55,motivasyon:16.2};
function git(id,an){if(bitti||!(id in DUR))return false;scrollTo({top:yol.offsetTop+DUR[id]*H,behavior:an?'auto':'smooth'});return true}
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a&&git(a.getAttribute('href').slice(1))){e.preventDefault();history.replaceState(null,'',a.getAttribute('href'));var hd=d.getElementById(a.hash.slice(1));if(hd){hd.tabIndex=-1;hd.focus({preventScroll:true})}}});
olc();K.yukle(0).then(function(){son.kirli=true;iste()}).catch(function(){});kareAl();
var es=sessionStorage.eyol;if(es){delete sessionStorage.eyol;if(es<SON)scrollTo(0,yol.offsetTop+es*H);addEventListener('load',function(){setTimeout(function(){history.scrollRestoration='auto'},500)})}
var h0=location.hash.slice(1);if(h0&&!es){if(!git(h0,1)){var he=d.getElementById(h0);he&&he.scrollIntoView()}u=Math.max(0,Math.min(SON,-yol.getBoundingClientRect().top/H))}
if(document.fonts)document.fonts.ready.then(function(){tara._e=0;iste()});
cv.addEventListener('webglcontextlost',duz);cv.addEventListener('odayok',duz);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',function(e){if(e.matches){az=true;duz()}});
window.EYOL={duz:duz,u:function(){return u},git:function(v){scrollTo(0,yol.offsetTop+v*H)},DUR:DUR,z:Z};
})()}catch(e){document.documentElement.classList.remove('canli');console.error(e)}
