// Salon kamerası: beş oda gerçek derinlikte bir hacme oturur, kamera kapılardan geçer.
// Birimler metre: göz yüksekliği 1, oda genişliği 6.8, iki kapı arası 23. Bütün oda karelerinin kaçış noktası aynı (0.5011, 0.4873).
// resmi ana iş parçacığını durdurmadan çözer
window.EResim=async src=>{if(!window.createImageBitmap){const im=new Image();im.src=src;await im.decode();return im}const r=await fetch(src);if(!r.ok)throw Error(src+' '+r.status);return createImageBitmap(await r.blob())};
window.EKamera=function(cv,oda,tel){
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;uniform vec2 R;uniform float S,Z,K,B1,G,V,M;uniform vec2 O,Q;uniform sampler2D A,B;
const float ZE=26.4,W=3.4,CE=1.72,GI=3.4;
vec3 oku(sampler2D t,vec2 p){vec2 u=vec2(.5011,.4873)+vec2(p.x,p.y*1.77778);u.x=(u.x-.5011)*K+mix(.5011,.5,step(1.01,K));return texture2D(t,u).rgb;}
float cizgi(float d,float w,float px){return 1.-smoothstep(w-px*.2,w+px,d);}
vec3 odaciz(sampler2D t,vec3 d,float z,out vec3 P,out float son){
 float a=1e6,k;son=0.;
 if(abs(d.x)>1e-5){k=((d.x>0.?W:-W)-O.x)/d.x;if(k>0.)a=min(a,k);}
 if(abs(d.y)>1e-5){k=((d.y>0.?1.:-CE)-O.y)/d.y;if(k>0.)a=min(a,k);}
 k=ZE-z;if(k<a){a=k;son=1.;}
 P=vec3(O,z)+d*a;return P.z<.02?vec3(0.):oku(t,P.xy/P.z);}
vec3 sahne(vec3 d){vec3 P;float son;vec3 c=odaciz(A,d,Z,P,son);if(son<.5)return c;
 float px=1.2*(ZE-Z)/S;vec2 e=P.xy;float hx=.862,ht=-.745;
 if(abs(e.x)<hx&&e.y>ht){vec3 P2;float s2;c=odaciz(B,d,Z-ZE+GI,P2,s2)*B1;}
 vec2 q=vec2(abs(e.x)-hx,ht-e.y);float dd=e.y>ht?abs(q.x):(abs(e.x)<hx?abs(q.y):length(q));
 float yak=smoothstep(14.,5.,ZE-Z);c=mix(c,vec3(.62,1.,.80),cizgi(dd,.018,px)*yak);
 return c+vec3(0.,.96,.48)*yak*(.34*exp(-dd*16.)+.1*exp(-dd*4.));}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/S;p.y=-p.y;p+=Q;vec3 c=vec3(0.);
 float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 if(M<.004)c=sahne(vec3(p,1.));else{for(int i=0;i<6;i++)c+=sahne(vec3(p*(1.+M*((float(i)+n)/6.-.5)),1.));c/=6.;}
 float l=max(c.r,max(c.g,c.b));c=c*smoothstep(.03,.46,l)*1.12;
 float ys=clamp((c.g-c.r)*3.,0.,1.);c.b*=mix(1.,.72,ys*step(c.r,.6));c.r*=mix(1.,.8,ys*step(c.r,.6));
 vec2 v=gl_FragCoord.xy/R-.5;c*=1.-V*dot(v,v)*1.5;c+=(n-.5)/160.*step(.004,l);
 gl_FragColor=vec4(c*G,1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const la=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
const U={};for(const n of 'RSZKGVMOQAB')U[n]=gl.getUniformLocation(pr,n);U.B1=gl.getUniformLocation(pr,'B1');gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
const hata=oda.map(()=>0),doku=oda.map(()=>null),siyah=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,siyah);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));
const yukle=async i=>{if(i<0||i>=oda.length||doku[i])return;doku[i]=siyah;let bm;try{bm=await EResim(oda[i])}catch(e){if(++hata[i]>2)cv.dispatchEvent(new Event('odayok'));else setTimeout(()=>{doku[i]=null},1500);throw e}const t=gl.createTexture();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,bm);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);bm.close&&bm.close();doku[i]=t};
return{ODA:23,yukle,hazir:i=>!!doku[i]&&doku[i]!==siyah,
 // z: baştan toplam yol, s: 1 birim (odak) kaç piksel, x/y: gözün yeri, qx/qy: bakış kayması, hiz: bulanıklık
 ciz(z,s,{x=0,y=0,qx=0,qy=0,isik=1,vin=.9,hiz=0}={}){const i=Math.max(0,Math.min(oda.length-1,Math.floor((z-3.4)/23))),yz=z-i*23;
  gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,doku[i]||siyah);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,doku[i+1]||siyah);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.S,s);gl.uniform1f(U.Z,yz);gl.uniform1f(U.K,tel?1820/1024:1);gl.uniform2f(U.O,x,y);gl.uniform2f(U.Q,qx,qy);
  gl.uniform1f(U.B1,Math.min(1,Math.max(0,(yz-4)/8)));gl.uniform1f(U.G,isik);gl.uniform1f(U.V,vin);gl.uniform1f(U.M,hiz);gl.drawArrays(gl.TRIANGLES,0,3)}}};
