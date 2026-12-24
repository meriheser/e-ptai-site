// Uygulamanın mühürlü ışık halkası (planim-halka-isik-MUHURLU-2212.js), çizimi değiştirilmeden; yalnız derleme beklemesiz yapıldı (hazır olana dek çizmez, kaydırma takılmaz).
// Planım halkaları, 2. tur: çizgi değil ışık. Her piksel halkaya uzaklığından hesaplanır (tek WebGL tuvali, iki tema).
const HADI=['Beyaz neon','Tutulma','Cam kanal','İpek ışık','Gezegenler'];
// [ad, siyah tema (dış, orta, iç halkanın baş ve uç rengi), beyaz tema]
window.RENKLER={k:[
 ['Gün batımı',['#FF298F','#CC4DDB','#FF4033','#FF8066','#FFBD4D','#FF7A1A'],['#FF298F','#CC4DDB','#FF4033','#FF8066','#FFBD4D','#FF7A1A']],
 ['Mor ve mercan',['#9A5CFF','#D04FE0','#FF3F98','#FF5F7E','#FF8A6B','#FFB08F'],['#8A48F5','#C23AD6','#FF3F98','#F2486C','#FF7A50','#F0803F']],
 ['Gül altını',['#FF7F9E','#E0507A','#FFB294','#F0805C','#FFE6C2','#F2B870'],['#E0506F','#B8355A','#F07A55','#D8552F','#E0A040','#C07818']],
 ['Orkide ve buz',['#FF4FC3','#B04BFF','#A98BFF','#6F5CFF','#9FEBFF','#4FB8FF'],['#F03AB0','#9A38F0','#8A6BFF','#5B45F0','#1FB4E8','#1E7FE0']]],
e:[
 ['Turkuaz ve mavi',['#1FE8DC','#08A8F0','#4F9BFF','#2A50FF','#DDF6FF','#7CC8FF'],['#08C2C0','#0A8FE0','#3F8AFF','#2246F0','#45BDF5','#2A86E0']],
 ['Ateş',['#FF3020','#FF5A1F','#FF8A00','#FFA31A','#FFE11A','#FFC21A'],['#F02818','#F0501A','#FF8A00','#F07800','#F2B400','#E08A00']],
 ['Okyanus ve bakır',['#18D8F0','#1E6BFF','#FF8238','#F0501A','#FFE3B8','#FFB45C'],['#0ABAD8','#1A5CF0','#FF7A30','#E0480F','#E8A23C','#C97A12']],
 ['Çelik',['#F2F7FF','#86ACE6','#7FA8FF','#3A62F0','#4BE3D0','#13A7A0'],['#6C8FC4','#24406F','#4F82FF','#2A4FE0','#12B5A5','#0A7F86']]]};
window.HGL=(()=>{const c=document.createElement('canvas'),g=c.getContext('webgl',{preserveDrawingBuffer:true,antialias:false,alpha:false});if(!g)return()=>{};c.addEventListener('webglcontextlost',()=>window.EYOL&&EYOL.duz());
const V='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',F=`precision highp float;
uniform vec2 R;uniform vec4 cam;uniform float S,B,K,t;uniform vec3 P[6];uniform vec4 FL,DL,NB;float sc(vec4 v,int i){return i==0?v.x:i==1?v.y:i==2?v.z:v.w;}const float T=6.2831853;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float g(float d,float s){d/=s;return exp(-d*d);}
vec3 C0(int i){return i==0?P[0]:i==1?P[2]:i==2?P[4]:vec3(.55,.95,1.);}
vec3 C1(int i){return i==0?P[1]:i==1?P[3]:i==2?P[5]:vec3(.10,.34,1.);}
vec3 kat(vec3 b,vec3 c,float L,float H,float I){
 if(B>.5)return b+c*L+vec3(1.)*H+c*I;
 vec3 m=mix(c,c*c,.35)*.97;b*=exp(-(1.-m)*(L*.80+I*1.5));return mix(b,m*.86,clamp(H*1.05,0.,1.));}
// ışık alan küre; hk>0 ise eğik halkası da var
vec3 gez(vec3 b,vec2 p,vec2 o,float Q,vec3 k1,vec3 k2,float to,float hk){vec2 v=p-o;float l=length(v);if(l>Q*3.+10.)return b;
 vec3 ld=normalize(vec3(-.62,-.62,.48));float at=max(0.,dot(v/max(l,.001),normalize(ld.xy)))*.7+.3;
 b=kat(b,k1,.75*exp(-max(l-Q,0.)/2.6)*at*(1.-smoothstep(8.,14.,l-Q)),0.,0.);
 float ce=cos(-.42),se=sin(-.42);vec2 e=vec2(v.x*ce-v.y*se,(v.x*se+v.y*ce)/.27);float el=length(e)/Q;
 float hb=hk*smoothstep(1.38,1.48,el)*(1.-smoothstep(1.98,2.10,el))*(.55+.45*smoothstep(.03,.07,abs(el-1.76)));
 vec3 hr=B>.5?mix(k1,vec3(1.),.55):k1*.80;if(e.y<0.)b=mix(b,hr,hb*.85);
 float ka=smoothstep(Q+.35,Q-.35,l);if(ka>0.){vec2 u=v/Q;float z=sqrt(max(0.,1.-dot(u,u)));vec3 N=vec3(u,z);float di=clamp(dot(N,ld)*1.12+.10,0.,1.);
  float en=u.y*ce+u.x*.42;float tx=n(vec2(en*4.6+to,(u.x+t*.22)*1.5+to))*.65+n(vec2(en*11.,(u.x+t*.22)*3.+to))*.35;
  vec3 c=mix(k1,k2,smoothstep(.25,.75,tx));c=B>.5?c*(di*1.25+.03):mix(c*c*.42,min(c*1.12,vec3(1.)),di);
  c+=vec3(1.)*(pow(1.-z,2.6)*di*.55+pow(max(0.,dot(N,normalize(ld+vec3(0,0,1)))),26.)*.45);b=mix(b,min(c,vec3(1.)),ka);}
 if(e.y>=0.)b=mix(b,hr,hb*.92);return b;}
void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;vec2 p=cam.xy+uv*cam.zw;vec3 col=vec3(1.-B);
 for(int i=0;i<4;i++){vec2 c=vec2(i==3?274.:102.,85.);float r=i==0?64.:i==1?48.5:i==2?33.:64.;float f=sc(FL,i),D=sc(DL,i),nb=sc(NB,i);
  vec2 v=p-c;float q=length(v);if(q>r+26.||q<r-24.)continue;
  float a=atan(v.x,-v.y)/T;a=a<0.?a+1.:a;float e=max(f*K,.0005);
  vec2 bas=vec2(0.,-r),uc=vec2(sin(e*T),-cos(e*T))*r;float db=length(v-bas),du=length(v-uc),d,z;
  if(a<=e){d=abs(q-r);z=a;}else if(du<db){d=du;z=e;}else{d=db;z=0.;}
  float s=q-r,w=mix(clamp(z/f,0.,1.),.5-.5*cos(a*T),max(D,smoothstep(.70,.97,f)));vec3 k=mix(C0(i),C1(i),smoothstep(0.,1.,w));
  float pen=1.-smoothstep(11.,21.,d),pt=1.-smoothstep(11.,21.,abs(s));
  float ak=fract(t*.16+float(i)*.13)*1.7-.35,nab=1.+.55*g(w-ak,.10)+(nb<1.4?2.6*g(min(a,1.-a)*2.-nb,.13)*(1.4-nb):0.);
  float L=0.,H=0.,I=0.;
  if(S<.5){ // beyaz neon: yazılarla aynı, beyaz öz + renkli ışık
   I=g(s,.55)*.30;H=smoothstep(1.55,.55,d)*.95;L=(1.15*g(d,2.3)+.55*exp(-d/3.6)+.15*exp(-d/9.))*nab*pen;
  }else if(S<1.5){ // tutulma: keskin iç kenar, ışık yalnız dışa
   float ic=s<0.?exp(s/.42):1.;float yn=n(v/q*26.+t*.10)*.6+n(v/q*70.-t*.07)*.4;float ds=max(s,0.);
   float ka=a<=e?smoothstep(0.,.09,a):exp(-(a-e)*T*r/3.2);ka=mix(ka,1.,D);
   float par=(1.1*exp(-ds/2.1)+.62*exp(-ds/(3.2+4.6*yn)))*(1.-smoothstep(8.,14.5,ds));
   L=par*ic*ka*nab;H=g(s-.35,.62)*(a<=e?.25+.75*ka:ka)*.95;I=g(s,.45)*.22;
   H+=(g(du,2.)*1.1+.35*exp(-du/2.2)*pen)*(1.-D);L+=.8*exp(-du/3.6)*pen*(1.-D);
  }else if(S<2.5){ // cam kanal: menüdeki cam, içinde ışık
   float ke=abs(abs(s)-5.1),y=a*T;float pr=pow(max(0.,cos(y+.85)),6.)+.6*pow(max(0.,cos(y+.85+3.14159)),8.);
   float cz=g(ke,.52);I=cz*.22;H=cz*pr*.75;
   float ici=smoothstep(3.6,2.7,d);L=ici*(.95+.25*g(s+1.,1.8))*nab+.55*exp(-max(d-3.,0.)/2.6)*pen+.16*exp(-max(d-3.,0.)/7.)*pen;
   H+=ici*(.72*g(s+.9,1.05)+.10);
  }else if(S<3.5){ // ipek ışık: birbirine sarılan ince ışık telleri, uçlarda tek noktaya iner
   float u=a<=e?a:-1.;float gen=5.6*mix(smoothstep(0.,.07,u)*smoothstep(0.,.07,e-u),1.,D);float sm=0.;
   if(u>=0.)for(int j=0;j<7;j++){float fj=float(j);float o=gen*sin(fj*.90+a*T*(i==2?3.:i==1?4.:5.)+t*(.35+.05*fj))*(1.-.09*fj);sm+=g(s-o,.50);}
   L=sm*.62+(.42*exp(-max(abs(s)-gen*.6,0.)/3.4)*(u>=0.?1.:exp(-min(db,du)/1.8))+.12*exp(-d/8.))*nab*pen;H=max(0.,sm-1.05)*.42+(g(du,1.7)+g(db,1.2)*.7)*(1.-D);I=g(s,.5)*.24;
  }
  if(S>3.5){ // gezegenler: ışık izi başta ince, gezegene doğru parlar
   float iz=mix(.22+.78*w*w,1.,D);I=g(s,.5)*.36;H=smoothstep(1.35,.45,d)*.9*iz;L=(1.0*g(d,2.)+.42*exp(-d/3.2)+.10*exp(-d/8.))*iz*pen;}
  col=kat(col,k,L,H*(nab*.25+.75),I*pt);}
 // su: yüzey ışır, derine indikçe zemine karışır
 {vec2 v=p-vec2(274.,85.);float q=length(v),ys=50.-FL.w*100.+(1.-K)*50.;float cam2=1.-smoothstep(47.,50.,q);
  if(cam2>0.){float dal=1.7*sin(v.x*.075+t*1.5)+.9*sin(v.x*.13-t*1.05),dl2=1.9*sin(v.x*.06-t*1.1+1.7);float dy=v.y-ys-dal,dy2=v.y-ys-dl2;
   float al=smoothstep(-.6,.6,dy);float ışık=n(vec2(v.x*.07+t*.12,v.y*.05-t*.18))*.5+.5;
   float yaz=1.-.72*smoothstep(34.,20.,abs(v.x));float ku=sqrt(max(0.,1.-v.x*v.x/2500.));
   float L=al*(.62*exp(-dy/15.)+.20*exp(-dy/40.))*ışık*1.25+smoothstep(-.6,.6,dy2)*(1.-al)*.20;float H=g(dy,.75)*.85*yaz*ku;L+=.55*exp(-abs(dy)/3.2)*yaz*ku;
   vec3 k=B>.5?mix(vec3(.12,.72,1.),vec3(.08,.22,.95),clamp(dy/42.,0.,1.)):mix(vec3(.10,.68,.96),vec3(.30,.66,1.),clamp(dy/42.,0.,1.));col=kat(col,k,L*cam2,H*cam2,0.);}
  if(S>3.5){float ay=max(0.,dot(v/max(q,.001),normalize(vec2(-.7,-.7))));col=kat(col,vec3(.25,.75,1.),(g(q-50.,1.)*.9+.35*exp(-max(q-50.,0.)/3.)*step(50.,q)*(1.-smoothstep(9.,14.,q-50.)))*ay,g(q-50.,.6)*ay*.5,0.);}}

 float dt=(h(gl_FragCoord.xy)-.5)/255.;if(B>.5)col=vec3(1.)-exp(-col*1.35);
 if(S>3.5)for(int i=0;i<4;i++){vec2 c=vec2(i==3?274.:102.,85.);float r=i==0?64.:i==1?48.5:i==2?33.:64.,f=sc(FL,i),y=f*K*T;vec2 o=c+vec2(sin(y),-cos(y))*r;
  col=gez(col,p,o,i==0?7.8:i==1?6.6:i==2?6.:7.6,C0(i),i==3?vec3(.08,.30,.95):C1(i)*.62,float(i)*7.3,i==0?1.:0.);
  if(i==0||i==3){float j=t*.16+float(i)*1.3;vec2 m=c+vec2(sin(j),-cos(j))*76.;col=gez(col,p,m,2.9,i==0?mix(P[4],vec3(1.),.25):vec3(.82,.92,1.),i==0?P[5]*.8:vec3(.42,.58,.85),3.1,0.);j=-t*.11+3.6+float(i);m=c+vec2(sin(j),-cos(j))*74.;col=gez(col,p,m,1.8,vec3(.95,.93,1.),vec3(.6,.58,.75),9.,0.);}}
 if(B>.5){float en=max(col.r,max(col.g,col.b));col=en<.004?vec3(0.):col+dt;}else col=min(col.r,min(col.g,col.b))>.996?vec3(1.):col+dt;
 gl_FragColor=vec4(col,1.);}`.replace(/ışık/g,'isik');
const sh=(y,s)=>{const o=g.createShader(y);g.shaderSource(o,s);g.compileShader(o);return o},p=g.createProgram();
g.attachShader(p,sh(g.VERTEX_SHADER,V));g.attachShader(p,sh(g.FRAGMENT_SHADER,F.replace(/\/\/[^\n]*/g,'')));g.linkProgram(p);const ek=g.getExtension('KHR_parallel_shader_compile');let hazir=0;const hazirla=()=>{if(ek&&!g.getProgramParameter(p,ek.COMPLETION_STATUS_KHR))return 0;g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);return 1};
const yer={},U=n=>n in yer?yer[n]:yer[n]=g.getUniformLocation(p,n);
return (x,stil,koyu,k,t,cam=[0,0,375,168],pal=RENKLER.k[0],D={f:[.62,.314,.64,.64],d:[0,0,0,0],n:[9,9,9,9]})=>{if(!hazir&&!(hazir=hazirla()))return;const W=x.canvas.width,H=x.canvas.height;if(c.width!=W||c.height!=H){c.width=W;c.height=H}g.viewport(0,0,W,H);
 g.uniform2f(U('R'),W,H);g.uniform4f(U('cam'),...cam);g.uniform1f(U('S'),stil);g.uniform1f(U('B'),koyu?1:0);g.uniform1f(U('K'),k);g.uniform1f(U('t'),t);g.uniform4fv(U('FL'),D.f);g.uniform4fv(U('DL'),D.d);g.uniform4fv(U('NB'),D.n);g.uniform3fv(U('P'),pal[koyu?1:2].flatMap(h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255)));g.drawArrays(g.TRIANGLES,0,3);x.drawImage(c,0,0)}})();
