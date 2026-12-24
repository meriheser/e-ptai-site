// Salon kamerası: her sayfa yan yana dizilmiş gerçek ölçülü bir salon. Kamera duvarları keserek yana kayar, durunca salonun içine süzülür.
// Birimler metre: göz yüksekliği 1, salon genişliği 6.8, iki salon arası 7.2 (0.4 duvar). Bütün oda karelerinin kaçış noktası aynı (0.5011, 0.4873).
// resmi ana iş parçacığını durdurmadan çözer
window.EResim=async src=>{if(!window.createImageBitmap){const im=new Image();im.src=src;await im.decode();return im}const r=await fetch(src);if(!r.ok)throw Error(src+' '+r.status);return createImageBitmap(await r.blob())};
window.EKamera=function(cv,oda,tel){
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`#define NN ${tel?9:15}
precision highp float;uniform vec2 R,O,Y;uniform float S,Z,K,G,V,M,X,C,T;uniform vec3 FA,FB;uniform sampler2D A,B;
const float ZE=26.4,W=3.4,CE=1.72,AR=7.2;
float ayna(float v){return abs(mod(v+1.,2.)-1.);}
vec3 oku(float b,vec2 p){vec3 f=b<.5?FA:FB;p.x*=f.x;vec2 u=vec2(mix(.5011,.5,step(1.01,K))+p.x*K,.4873+p.y*1.77778);u=vec2(ayna(u.x),ayna(u.y));return (b<.5?texture2D(A,u).rgb:texture2D(B,u).rgb)*(b<.5?FA.y:FB.y);}
// q: göz (salon içi), d: ışın; duvar önü kesik: C uzaklığında duvarların kesiti görünür
vec3 sahne(vec2 p){
 float s=sin(X),c=cos(X);vec3 d=vec3(p.x*c+s,p.y,c-p.x*s);vec3 q=vec3(O,Z);
 float ty=d.y>0.?(1.-q.y)/d.y:(-CE-q.y)/min(d.y,-1e-5);
 float to=max(0.,(C-q.z)/d.z);float t=min(ty,to);vec3 P=q+d*t;
 float n=floor(P.x/AR+.5),b=abs(n-Y.x)<.5?0.:1.,x=P.x-n*AR;
 if(ty<=to)return oku(b,vec2(clamp(x,-W,W),P.y)/max(P.z,1.6));
 float px=1.4*to/S,dd=abs(abs(x)-W),yak=smoothstep(0.,1.2,C-q.z);
 vec3 isik=(vec3(.62,1.,.80)*(1.-smoothstep(.016-px*.2,.016+px,dd))+vec3(0.,.96,.48)*(.3*exp(-dd*18.)+.09*exp(-dd*4.)))*yak;
 if(abs(x)>W)return isik*.9;
 float a=(ZE-P.z)/d.z,k;vec3 r=vec3(x,P.y,P.z);
 k=((d.x>0.?W:-W)-r.x)/(abs(d.x)<1e-5?1e-5:d.x);if(k>0.)a=min(a,k);
 k=((d.y>0.?1.:-CE)-r.y)/(abs(d.y)<1e-5?1e-5:d.y);if(k>0.)a=min(a,k);
 r+=d*a;return oku(b,r.xy/r.z)+isik;}
// hareket azaltılmışken: iki salon yerinde, biri ötekine erir
vec3 dur(vec2 p,float b){vec3 d=vec3(p,1.);float a=(ZE-Z),k;k=W/max(abs(d.x),1e-5);a=min(a,k);k=(d.y>0.?1.:CE)/max(abs(d.y),1e-5);a=min(a,k);vec3 r=vec3(0.,0.,Z)+d*a;return oku(b,r.xy/max(r.z,1.));}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/S;p.y=-p.y;vec3 c=vec3(0.);
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(T>=0.)c=mix(dur(p,0.),dur(p,1.),T);
 else if(M<.002)c=sahne(p);else{for(int i=0;i<NN;i++)c+=sahne(p+vec2(M*((float(i)+n)/float(NN)-.5),0.));c/=float(NN);}
 float l=max(c.r,max(c.g,c.b));c=c*smoothstep(.03,.46,l)*1.12;
 float ys=clamp((c.g-c.r)*3.,0.,1.);c.b*=mix(1.,.72,ys*step(c.r,.6));c.r*=mix(1.,.8,ys*step(c.r,.6));
 vec2 v=gl_FragCoord.xy/R-.5;c*=1.-V*dot(v,v)*1.5;c+=(n-.5)/160.*step(.004,l);
 gl_FragColor=vec4(c*G,1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const la=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
const U={};for(const n of ['R','O','Y','S','Z','K','G','V','M','X','C','T','FA','FB','A','B'])U[n]=gl.getUniformLocation(pr,n);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
const hata=oda.map(()=>0),doku=oda.map(()=>null),siyah=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,siyah);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));
const yukle=async i=>{if(i<0||i>=oda.length||doku[i])return;doku[i]=siyah;let bm;try{bm=await EResim(oda[i])}catch(e){if(++hata[i]>2)cv.dispatchEvent(new Event('odayok'));else setTimeout(()=>{doku[i]=null},1500);throw e}const t=gl.createTexture();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,bm);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);bm.close&&bm.close();doku[i]=t};
return{ARA:7.2,KES:tel?11:6.8,yukle,hazir:i=>!!doku[i]&&doku[i]!==siyah,
 // a/b: iki salonun [oda, yön, ışık] değeri; x: gözün yeri (0 = a'nın ortası, ±7.2 = b), z: içeri ilerleme, yaw: bakış, s: 1 birim kaç piksel, eri: 0..1 erime (yoksa kamera kayar)
 ciz(a,b,{x=0,z=0,yaw=0,s,hiz=0,vin=.9,eri=-1}){gl.viewport(0,0,cv.width,cv.height);[a,b].forEach((o,i)=>{gl.activeTexture(i?gl.TEXTURE1:gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,doku[o[0]]||siyah)});
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.S,s);gl.uniform1f(U.Z,z);gl.uniform1f(U.K,tel?1820/1024:1);gl.uniform2f(U.O,x,0);gl.uniform1f(U.X,yaw);gl.uniform2f(U.Y,0,0);gl.uniform1f(U.C,this.KES);
  gl.uniform3f(U.FA,a[1],a[2],0);gl.uniform3f(U.FB,b[1],b[2],0);gl.uniform1f(U.T,eri);gl.uniform1f(U.G,1);gl.uniform1f(U.V,vin);gl.uniform1f(U.M,hiz);gl.drawArrays(gl.TRIANGLES,0,3)}}};
