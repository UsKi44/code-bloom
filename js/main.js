{
/* ?edit at the end of the address opens the editor; without it people see only the gift */
const EDIT=new URLSearchParams(location.search).has('edit'),GIFT=window.GIFT||{};
const $=i=>document.getElementById(i), stage=$('stage'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a=1,b=0)=>b+Math.random()*(a-b), TAU=Math.PI*2;

/* ---------- Flowers. Each layer is a ring of petals:
   n petals (multiple of the slider), len, wid, a0→a1 lean from upright at base→tip,
   cup = how much the sides curl in, p/q = outline, notch = split tip ---------- */
const KINDS={
 Rose:{tilt:.8,pet:8,core:0,layers:[
  {n:.4,len:.75,wid:.42,a0:-.1,a1:-.35,cup:.75,r:.06},{n:.5,len:.88,wid:.5,a0:.1,a1:-.1,cup:.65,r:.12},
  {n:.65,len:1,wid:.56,a0:.35,a1:.25,cup:.5,r:.16},{n:.8,len:1.15,wid:.6,a0:.65,a1:.75,cup:.38,r:.18},
  {n:1,len:1.3,wid:.62,a0:.95,a1:1.35,cup:.25,r:.2}],p:.45,q:6},
 Tulip:{tilt:.12,pet:6,core:.12,layers:[
  {n:.5,len:1.6,wid:.55,a0:.75,a1:-.55,cup:.45,r:.05},{n:.5,len:1.7,wid:.6,a0:.95,a1:-.5,cup:.4,r:.08,off:.5}],p:.5,q:3},
 Sakura:{tilt:.85,pet:5,core:.3,layers:[{n:1,len:1.45,wid:.68,a0:1,a1:1.4,cup:.18,r:.08}],p:.75,q:9,notch:.16},
 Lily:{tilt:.7,pet:6,core:.75,layers:[
  {n:.5,len:1.9,wid:.42,a0:.45,a1:2.2,cup:.3,r:.05},{n:.5,len:1.85,wid:.36,a0:.5,a1:2.3,cup:.3,r:.05,off:.5}],p:.6,q:2},
 Sunflower:{tilt:.95,pet:11,core:-1,layers:[
  {n:2,len:1.05,wid:.2,a0:1.25,a1:1.5,cup:.3,r:.6},{n:2,len:.9,wid:.18,a0:1,a1:1.3,cup:.3,r:.58,off:.5}],p:.4,q:2}
};
const COLS=[['Crimson','#7d0a2c','#ff4d6d','#ffd27a'],['Blush','#e0457f','#ffd0df','#ffe08a'],['Apricot','#e2562c','#ffc48f','#fff0b8'],
 ['Gold','#e07b00','#ffe04d','#8a4a1c'],['Ivory','#d9b98c','#fffaf0','#ffcf4d'],['Sky','#2a62d8','#a9dcff','#fff3b0'],['Violet','#7a35c9','#e0bcff','#ffe08a']]
 .map(([name,...c])=>({name,hex:c[1],c:c.map(h=>new THREE.Color(h))}));
const G1=new THREE.Color('#1f7a45'),G2=new THREE.Color('#8fe07a'),BROWN=new THREE.Color('#5a2a12');
const HEAD=2.7;

/* Fills N points: target position, color, letter index, size */
function build(kind,col,petals,N,bq){
 const K=bq?{...KINDS[kind],tilt:0}:KINDS[kind],V=new Float32Array(N).fill(1),P=new Float32Array(N*3),C=new Float32Array(N*3),S=new Float32Array(N),D=new Float32Array(N);
 const L=K.layers.map(l=>({...l,n:Math.max(2,Math.round(l.n*petals)),wid:l.wid*Math.min(1.35,Math.pow(K.pet/petals,.6))}));
 const area=L.reduce((s,l)=>s+l.n*l.len*l.wid*1.5,0)+(K.core<0?1.6:.3)+(bq?.35:1.5), sp=Math.sqrt(area/(N*(bq?.93:.86)));
 let i=0;const c=new THREE.Color(),ct=Math.cos(K.tilt),st=Math.sin(K.tilt);
 const put=(x,y,z,col,l,size,d,head)=>{ if(i>=N)return;
  if(head){const y2=y*ct-z*st,z2=y*st+z*ct;y=y2+(bq?0:HEAD);z=z2+(bq?0:.12)}else if(bq)V[i]=0;
  P.set([x,y,z],i*3);C.set([col.r*l,col.g*l,col.b*l],i*3);S[i]=size*sp*1.25;D[i]=d;i++};
 const petal=(l,az,o,emit)=>{const k=l.a1-l.a0||1e-3,rows=Math.max(4,Math.round(l.len/sp));
  for(let j=0;j<=rows;j++){const u=(j+.3)/(rows+.6),w=l.wid*Math.pow(u,o.p)*Math.sqrt(1-Math.pow(u,o.q)),m=Math.max(1,Math.round(2*w/sp));
   for(let h=0;h<m;h++){const v=m>1?h/(m-1)*2-1:0,uu=u*(1-(o.notch||0)*Math.exp(-((v/.28)**2))*u**3),a=l.a0+k*uu,
     cup=l.cup*v*v*w, R=(l.r||0)+(Math.cos(l.a0)-Math.cos(a))/k*l.len-Math.cos(a)*cup, H=(Math.sin(a)-Math.sin(l.a0))/k*l.len+Math.sin(a)*cup,
     x=v*w,s=Math.sin(az),q=Math.cos(az);
    emit(R*s+x*q,H,R*q-x*s,u,v)}}};
 /* petals, inner ring first */
 L.forEach((l,li)=>{const f=L.length>1?li/(L.length-1):1;
  for(let n=0;n<l.n;n++){const jit=rnd(.1,-.1),az=(n+(l.off||li*.37))/l.n*TAU+jit*.6,tone=rnd(1.06,.9);
   petal({...l,a1:l.a1+jit},az,K,(x,y,z,u,v)=>{c.copy(col.c[0]).lerp(col.c[1],Math.min(1,u**1.3*.85+Math.abs(v)**4*.35));
    put(x,y,z,c,tone*(.72+.28*f)*(.9+.12*Math.abs(v)),1.5,.35+.35*f+.2*u,1)})}});
 /* heart of the flower */
 if(K.core<0){const m=Math.round(1.5/sp/sp);for(let j=0;j<m;j++){const r=.72*Math.sqrt(j/m),a=j*2.39996;
   c.copy(BROWN).lerp(col.c[2].r>.7?col.c[2]:COLS[3].c[0],r/.72*.8+.1);put(r*Math.cos(a),.2-r*r*.3,r*Math.sin(a),c,1.1,1.5,.3,1)}}
 else if(K.core){const m=Math.round(8+K.core*14);for(let j=0;j<m;j++){const a=j/m*TAU,len=K.core*rnd(1.1,.8)+.15,q=9;
   for(let h=0;h<q;h++){const t=h/(q-1),r=.05+t*len*.45;put(r*Math.cos(a),t*len,r*Math.sin(a),col.c[2],h==q-1?1.25:.85,h==q-1?3:1.1,.8,1)}}}
 /* stem and leaves */
 if(bq){const m=N-i;for(let j=0;j<m;j++){const a=j*2.4;c.copy(G1).lerp(G2,.25+.3*Math.cos(a));put(.045*Math.cos(a),j/m,.045*Math.sin(a),c,.9,1.3,j/m*.35,0)}return{P,C,S,D,V}}
 const stem=Math.round(HEAD*.36/sp/sp);
 for(let j=0;j<stem;j++){const t=j/stem,a=j*2.4;c.copy(G1).lerp(G2,.25+.3*Math.cos(a));
  put(.055*Math.cos(a)+Math.sin(t*3.1)*.1,t*(HEAD+.04),.055*Math.sin(a)+t*t*.12,c,.95,1.4,t*.35,0)}
 for(const [y,az,s] of [[.75,1.1,1],[1.25,4.1,.8]])petal({len:1.15*s,wid:.24*s,a0:.5,a1:1.7,cup:.35,r:.05},az,{p:.6,q:1.8},(x,yy,z,u,v)=>{
   c.copy(G1).lerp(G2,Math.abs(v)<.12?.9:u*.6);put(x+.08,yy+y,z,c,.95,1.45,.2+u*.2,0)});
 /* the rest drifts around as pollen */
 while(i<N){const a=rnd(TAU),r=1.1+rnd()**2*2.6;V[i]=2;put(r*Math.cos(a),rnd(4.6,.3),r*Math.sin(a),col.c[1],rnd(.8,.3),rnd(.9,.4),rnd(),0)}
 return{P,C,S,D,V};
}

/* ---------- letters texture ---------- */
const cv=document.createElement('canvas');cv.width=cv.height=1024;const cx=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);
const U={t:{value:0},px:{value:1},map:{value:tex},len:{value:1},far:{value:9},lite:{value:0},g0:{value:new THREE.Color()},g1:{value:new THREE.Color()}};
function letters(w){w=w.trim();const s=Array.from(w?w.replace(/\s+/g,'·')+'·':'0110100<1>01{0}10=1;0+1/01#10');
 cx.clearRect(0,0,1024,1024);cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';
 cx.font='700 100px ui-monospace,Menlo,Consolas,"Noto Sans Georgian",monospace';
 s.slice(0,64).forEach((g,i)=>{const m=cx.measureText(g),w=m.width||60,up=m.actualBoundingBoxAscent,dn=m.actualBoundingBoxDescent,z=g=='·'?1:Math.min(1.7,96/Math.max(up+dn,w,1));
  cx.save();cx.translate((i%8)*128+64,(i>>3)*128+64);cx.scale(z,z);cx.fillText(g,0,g=='·'?0:(up-dn)/2);cx.restore()});U.len.value=Math.min(64,s.length);tex.needsUpdate=true}

const VS=`attribute vec3 p1,c0,c1;attribute float s1,d,ch,hd;uniform vec3 g0,g1;uniform float lite,hs,sl,t,px,k,len,mode,far;varying vec3 vc;varying float vi,va;
void main(){float q=clamp((k*1.7-d)/.7,0.,1.);q=q*q*(3.-2.*q);vec3 e=hd>.5?p1*hs+vec3(0.,sl,0.):vec3(p1.x,p1.y*sl,p1.z);vec3 p=mix(position,e,q);float z=hd>.5?hs:1.;
 if(mode>1.5)p.y=mod(p.y-t*(.3+d*.5),9.);
 float b=sin(q*3.14159)*(1.-step(1.5,mode));float a=b*1.1;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz*(1.+b*.35);
 if(mode<.5){p.x+=sin(t*.8+p.y*.5)*.018*p.y;p.z+=cos(t*.6+p.y*.4)*.014*p.y;}
 vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float s=length(modelMatrix[0].xyz);
 gl_PointSize=max(2.,s1*s*z*px/-m.z);vi=mod(ch,len);
 float w=pow(.5+.5*sin(t*1.3-p.y*2.2+p.x),10.);
 vc=mix(c0,c1,q)*(1.+w*.28*(1.-step(.5,mode)));va=mode<.5?clamp(1.+(far+m.z)*.1,.4,1.1):1.;if(hd>1.5&&lite>.5)gl_Position=vec4(9.,9.,9.,1.);if(mode>.5)vc=mix(g0,g1,c1.r);if(mode>1.5)gl_PointSize*=smoothstep(far*.75,far,-m.z);}`;
const FS=`precision highp float;uniform sampler2D map;uniform float mode;varying vec3 vc;varying float vi,va;
void main(){float i=floor(vi+.5);vec2 c=vec2(mod(i,8.),floor(i/8.));vec2 u=(c+gl_PointCoord)/8.;
 float a=texture2D(map,vec2(u.x,1.-u.y)).a;a=smoothstep(.15,.6,a);
 if(mode>.5){if(a<.05)discard;gl_FragColor=vec4(vc,a);return;}
 float e=length(gl_PointCoord-.5);if(e>.5)discard; /* a dim disc behind each letter gives the petals body */
 gl_FragColor=vec4(vc*va*mix(.42,1.12,a),1.);}`;

const R=new THREE.WebGLRenderer({antialias:true,alpha:true});$('stage').prepend(R.domElement);const el=R.domElement;
el.setAttribute('role','img');el.setAttribute('aria-label','A 3D flower made of glowing letters');
const gardenG=new THREE.Group(),bqG=new THREE.Group();
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,60);

function cloud(from,b,mode){const N=b.S.length,g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(a,s));
 A('position',from.P,3);A('p1',b.P,3);A('c0',from.C,3);A('c1',b.C,3);A('s1',b.S,1);A('d',b.D,1);A('hd',b.V||new Float32Array(N).fill(1),1);A('ch',Float32Array.from({length:N},(_,i)=>i%6720),1);
 const m=new THREE.Points(g,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,uniforms:{...U,hs:{value:1},sl:{value:0},k:{value:mode?1:0},mode:{value:mode}}}));
 m.frustumCulled=false;(mode?scene:gardenG).add(m);return m}
scene.add(gardenG,bqG);
const scatter=(N,f)=>{const P=new Float32Array(N*3),C=new Float32Array(N*3),S=new Float32Array(N),D=new Float32Array(N);
 for(let i=0;i<N;i++){const[p,c,s]=f(i);P.set(p,i*3);C.set(c,i*3);S[i]=s;D[i]=rnd()}return{P,C,S,D}};

/* ground of code, and slow rain behind */
const ground=scatter(3200,i=>{const r=.25+Math.sqrt(i/3200)*7.5,a=i*2.39996,l=1-r/7.8;return[[r*Math.cos(a),0,r*Math.sin(a)],[l,l,l],.13]});
cloud(ground,ground,1);
const rain=scatter(700,i=>{const a=rnd(TAU),r=rnd(10,5);return[[Math.round(r*Math.cos(a)*2)/2,rnd(9),Math.round(r*Math.sin(a)*2)/2],[.85,.85,.85],.17]});
cloud(rain,rain,2);

/* ---------- state ---------- */
const st={mode:'bouquet',kind:'Rose',col:0,pet:8,word:'',msg:'',paper:0,bq:[],name:'',bg:'#4a1530'},NK=Object.keys(KINDS),MAX=24,BIG=innerWidth<700?11000:15000;let big,bigK=0,garden=[];
const skyStart=b=>({P:b.P.map((v,i)=>i%3==1?rnd(9,4):Math.round((v*1.6+rnd(1.5,-1.5))*4)/4),C:b.C.map(v=>v*.5)});
function bloom(fresh){const b=build(st.kind,COLS[st.col],st.pet,BIG);let from;
 if(big&&!fresh){const g=big.geometry.attributes,k=bigK;from={P:new Float32Array(BIG*3),C:new Float32Array(BIG*3)};
  for(let i=0;i<BIG;i++){let q=Math.min(1,Math.max(0,(k*1.7-g.d.array[i])/.7));q=q*q*(3-2*q);
   for(let j=i*3;j<i*3+3;j++){from.P[j]=g.position.array[j]*(1-q)+g.p1.array[j]*q;from.C[j]=g.c0.array[j]*(1-q)+g.c1.array[j]*q}}}
 else from=skyStart(b);
 if(big){gardenG.remove(big);big.geometry.dispose();big.material.dispose()}
 big=cloud(from,b,0);bigK=calm?1:0}
function plant(x,z,kind,col){const r=Math.hypot(x,z)||1,f=r<1.25?1.25/r:r>5.2?5.2/r:1;
 const names=Object.keys(KINDS);kind=kind||names[Math.random()*names.length|0];col=col??(Math.random()*COLS.length|0);
 const b=build(kind,COLS[col],KINDS[kind].pet,1700),from={P:b.P.map((v,i)=>i%3==1?0:v*.25),C:b.C.map(v=>v*.3)};
 const m=cloud(from,b,0);m.position.set(x*f,0,z*f);m.scale.setScalar(rnd(.48,.32));m.rotation.y=Math.atan2(cam.position.x,cam.position.z)+rnd(.6,-.6);
 m.k=calm?1:0;garden.push(m);if(garden.length>36)uproot(garden.shift())}
const uproot=m=>{if(!m)return;m.parent?.remove(m);m.geometry.dispose();m.material.dispose()};

/* ---------- bouquet: st.bq is a list of [kind, color]; the first sits in the middle, the rest spiral out ---------- */
const PAPER=[['Blush paper','#f0b3c3','#c2184b'],['Ivory paper','#f3e8d3','#b8863b'],['Kraft paper','#b98757','#f3e8d3'],['Plum paper','#6b3a78','#f0b3c3']].map(([name,a,b])=>({name,hex:a,a:new THREE.Color(a),b:new THREE.Color(b)}));
/* Ready recipes: flowers as kind letter (R T S L U=sunflower) + color number */
const RECIPES=[['Rose evening',0,'R0 R1 R0 L1 R1 S1 R0 L4 S1 R0 S4 R1 S1'],['Spring morning',1,'T3 T1 S4 T6 S1 T2 S5 T1 S4 T3 T6 S1 T2'],
 ['Summer field',2,'U3 S4 U3 S5 U2 T0 S4 U3 S5 T2 S4 U3'],['Lilac hour',3,'R6 L6 R1 S6 R4 S5 L6 R6 S4 R1 S6 T6 S5'],
 ['White silk',1,'L4 R4 R1 S4 R4 L4 S1 R4 S4 R1 S4 R4'],['Sunset',2,'R2 L2 R0 R3 S2 R2 T0 S3 R2 T2 S3 R0 S2'],['Blue garden',1,'R5 S4 R4 S5 L5 S6 R5 S4 T5 S5 R4 S6 T5']]
 .map(([name,paper,f])=>({name,paper,f:f.split(' ').map(x=>['RTSLU'.indexOf(x[0]),+x[1]])}));
const FN=innerWidth<700?2300:3600,LEAN=.14,WIDE=.98,FACE=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.08);let bq=[],wrap;
const FULL=22; /* flowers in a Surprise me bouquet */
bqG.position.set(0,1.02,-.2);bqG.rotation.x=LEAN;
function slot(i,n){const w=Math.min(WIDE,.3*Math.sqrt(n)),ph=n<2?0:w*Math.sqrt(i/(n-.55)),th=i*2.39996-3.3;
 return{hs:Math.min(.64,2.2/Math.sqrt(n)),sl:2.12-ph*.2+(i%2?.1:0),q:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)).applyQuaternion(FACE)),w}}
function stalk([k,c],delay){const b=build(NK[k],COLS[c],KINDS[NK[k]].pet,FN,true);
 const m=cloud({P:b.P.map((v,i)=>i%3==1?rnd(5.5,3):v*1.5+rnd(1.2,-1.2)),C:b.C.map(v=>v*.5)},b,0);bqG.add(m);m.rotY=rnd(TAU);m.k=calm?1:-delay;return m}
const aim=(m,s,f)=>{const u=m.material.uniforms;u.hs.value+=(s.hs-u.hs.value)*f;u.sl.value+=(s.sl-u.sl.value)*f;m.quaternion.slerp(s.q,f)};
function fill(){bq.forEach(uproot);const n=st.bq.length;bq=st.bq.map((x,i)=>{const m=stalk(x,i*.13);aim(m,slot(i,n),1);return m});if(wrap)wrap.k=calm?1:-.2}
function add(x){if(st.bq.length>=MAX)return tell('The bouquet is full: '+MAX+' flowers. Tap one to swap it.');
 st.bq.push(x);const m=stalk(x,0);bq.push(m);aim(m,slot(bq.length-1,bq.length),1);st.name='';tell()}
function swap(i,x){uproot(bq[i]);st.bq[i]=x;bq[i]=stalk(x,0);aim(bq[i],slot(i,bq.length),1);st.name='';tell()}
let lastR=-1;function auto(){let i;do i=Math.random()*RECIPES.length|0;while(i==lastR);use(i)}
function use(i){lastR=i;const q=RECIPES[i];st.bq=Array.from({length:FULL},(_,i)=>[...q.f[i%q.f.length]]);st.paper=q.paper;st.name=q.name;paint();fill();sync();tell()}

/* paper cone, ribbon, cut stems and leaves */
{const P=[],C=[],S=[],D=[],T=[],put=(x,y,z,c,l,s,d,tag=0)=>{P.push(x,y,z);C.push(c.r*l,c.g*l,c.b*l);S.push(s);D.push(d);T.push(tag,l)},c=new THREE.Color(),W=new THREE.Color('#fff6ee');
 const sp=innerWidth<700?.058:.046,A=WIDE+.1;
 for(let t=.12;t<2.35;t+=sp)for(let a=0,m=Math.ceil(TAU*(.1+t*Math.sin(A))/sp);a<m;a++){const th=a/m*TAU,back=(1-Math.cos(th))/2,edge=1.6+.12*back+.07*Math.sin(th*7);if(t>edge)continue;
  const fold=Math.sin(th*11+t*1.2),r=.1+t*Math.sin(A)*(1+.05*fold*t);put(r*Math.sin(th),t*Math.cos(A)*(1-.03*fold),r*Math.cos(th),W,(.74+.2*fold)*(t>edge-sp*1.6?1.25:1),sp*1.75,t*.25,1)}
 for(let y=-.13;y<.16;y+=.04)for(let a=0;a<40;a++){const th=a/40*TAU;put(.215*Math.sin(th),y,.215*Math.cos(th),W,.85+.15*Math.sin(th*3),.07,.5,2)}
 for(const g of[-1,1]){for(let j=0;j<=34;j++)for(let w=-2;w<=2;w++){const a=j/34*Math.PI;put(g*.62*Math.sin(a)*(1-.25*Math.cos(a)),.2*Math.sin(2*a)+.12*Math.sin(a)+w*.012,.27+w*.05+.1*Math.sin(a),W,.75+.3*Math.cos(a)*g*.6+.1*(w==2),.075,.6+j/90,2)}
  for(let j=0;j<=24;j++)for(let w=-2;w<=2;w++){const u=j/24;put(g*(.05+.34*u+.05*Math.sin(u*7))+w*.036,-.85*u,.27+.12*Math.sin(u*5),W,.8+.2*Math.sin(u*7),.07,.7+u*.3,2)}}
 for(let i=0;i<13;i++){const th=i*2.4,r=.3*Math.sqrt(i/13);for(let j=0;j<110;j++){const u=j/110,a=j*2.4;c.copy(G1).lerp(G2,.25+.3*Math.cos(a));put(r*(.4+u)*Math.sin(th)+.036*Math.cos(a),-u*(.82+.1*Math.sin(i*5)),r*(.4+u)*Math.cos(th)+.036*Math.sin(a),c,.85,.055,u*.3)}}
 /* a cushion of leaves under the flowers, so no bare stems show from any side */
 for(let j=0,m=Math.round(TAU*2.6*(1-Math.cos(WIDE+.08))/sp/sp);j<m;j++){const h=1-(j+.5)/m*(1-Math.cos(WIDE+.08)),q=Math.sqrt(1-h*h),th=j*2.39996,b=Math.sin(th*9+h*31)*Math.sin(h*47),L=1.66+.09*b;
  c.copy(G1).lerp(G2,.12+.3*Math.max(0,b));put(q*Math.sin(th)*L,h*L,q*Math.cos(th)*L,c,.72+.25*b,sp*1.7,.3+.3*q)}
 const v=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 for(let i=0;i<20;i++){const th=i*TAU/20+.1*(i%3),ph=WIDE+.02+.1*(i%2);v.set(Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th));e1.crossVectors(up,v).normalize();e2.crossVectors(v,e1);
  for(let j=0;j<24;j++)for(let h=-4;h<=4;h++){const u=j/23,w=.2*Math.sin(Math.PI*u**.8),L=1.45+u*.85,x=h/4*w;c.copy(G1).lerp(G2,h?u*.5:.85);put(v.x*L+e1.x*x-e2.x*u*u*.25,v.y*L+e1.y*x-e2.y*u*u*.25,v.z*L+e1.z*x-e2.z*u*u*.25,c,.9,.066,.3+u*.3)}}
 const b={P:new Float32Array(P),C:new Float32Array(C),S:new Float32Array(S),D:new Float32Array(D)};wrap=cloud({P:b.P.map((v,i)=>i%3==1?v-rnd(1.5):v*2.2),C:b.C.map(v=>v*.3)},b,0);wrap.k=0;wrap.tag=T;bqG.add(wrap)}
function paint(){const p=PAPER[st.paper],a=wrap.geometry.attributes.c1;for(let i=0;i<a.count;i++){const g=wrap.tag[i*2],l=wrap.tag[i*2+1],c=g==1?p.a:g==2?p.b:0;if(c)a.setXYZ(i,c.r*l,c.g*l,c.b*l)}a.needsUpdate=true}
/* background: everything is worked out from one color; light ones get dark text and dark letters */
const BGS=[['Wine','#4a1530'],['Midnight','#16305e'],['Forest','#14402f'],['Violet','#3f2466'],['Black','#1d1b20'],['Blush','#ffd3dc'],['Sky','#bfe2f7'],['Cream','#f7ead2']];
function ground2(hex){const c=new THREE.Color(hex),f=v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4,lum=k=>.2126*f(k.r)+.7152*f(k.g)+.0722*f(k.b),light=lum(c)>.24,W=new THREE.Color('#fff');
 const a=c.clone(),b=c.clone(),e=c.clone();if(light){a.lerp(W,.45);b.lerp(W,.12);e.multiplyScalar(.9)}else{b.multiplyScalar(.56);e.multiplyScalar(.3)}
 U.lite.value=light?1:0;U.g0.value.copy(e);U.g1.value.copy(c);if(light)U.g1.value.multiplyScalar(.55);else U.g1.value.setRGB(Math.min(1,c.r*1.6+.13),Math.min(1,c.g*1.6+.13),Math.min(1,c.b*1.6+.13));
 const y=stage.style,q=k=>'#'+k.getHexString();y.setProperty('--b1',q(a));y.setProperty('--b2',q(b));y.setProperty('--b3',q(e));y.setProperty('--on',lum(b)>.18?'#1d0a13':'#fff4f7')}
let quiet=false;const tell=x=>$('hint').textContent=x||(st.mode=='garden'?'Drag to turn it. Tap to plant a flower.':(st.name?st.name+', ':'')+st.bq.length+(st.bq.length==1?' flower':' flowers')+'. Tap to swap.');
function pick(x,y){let best=-1,bd=1e9;const v=new THREE.Vector3(),c=new THREE.Vector3();bq.forEach((m,i)=>{const u=m.material.uniforms;v.set(0,u.sl.value+.25*u.hs.value,0);m.localToWorld(v);const d=v.distanceTo(cam.position);c.copy(v).project(cam);
  const far=Math.hypot((c.x*.5+.5)*W-x,(.5-c.y*.5)*H-y)/(u.hs.value*1.05*H/(2*Math.tan(cam.fov*Math.PI/360))/d);if(far<1&&d+far*.6<bd){bd=d+far*.6;best=i}});return best}
function mode(m){st.mode=m;gardenG.visible=m=='garden';bqG.visible=m!='garden';document.querySelectorAll('[data-for]').forEach(e=>e.hidden=e.dataset.for!=m);
 if(m=='garden'){st.pet=KINDS[st.kind].pet;bloom(!big);if(!garden.length)seed()}else if(!bq.length&&st.bq.length)fill();sync();tell()}

/* ---------- camera and touch ---------- */
let yaw=0,pitch=.13,dist=9.2,vy=0,drag=null;const pts=new Map(),ray=new THREE.Raycaster();
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1)drag={x:e.clientX,y:e.clientY,far:0};else if(drag)drag.far=99});
el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
 if(pts.size==2){const o=[...pts].find(([i])=>i!=e.pointerId)[1],a=Math.hypot(p[0]-o[0],p[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);zoom(a/Math.max(b,1))}
 else{yaw-=dx*.007;vy=-dx*.007;pitch=Math.min(1.25,Math.max(.04,pitch+dy*.005));if(drag)drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))}
 p[0]=e.clientX;p[1]=e.clientY});
const zoom=f=>dist=Math.min(15,Math.max(4,dist*f));
el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
el.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);drag=null});
el.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(!drag||pts.size)return;
 if(drag.far<10&&st.mode!='garden'){if(!quiet){const r=el.getBoundingClientRect(),i=pick(e.clientX-r.left,e.clientY-r.top);if(i>=0)swap(i,[NK.indexOf(st.kind),st.col])}}
 else if(drag.far<10){const r=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
  const h=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3());
  if(h&&h.length()<9)plant(h.x,h.z);else{const a=rnd(TAU),q=rnd(4.5,1.6);plant(q*Math.cos(a),q*Math.sin(a))}}
 drag=null});

/* ---------- controls ---------- */
$('kinds').innerHTML=Object.keys(KINDS).map(k=>`<button class="b" data-k="${k}">${k}</button>`).join('');
$('paper').innerHTML=PAPER.map((p,i)=>`<button data-p="${i}" aria-label="${p.name}" title="${p.name}"><i style="background:${p.hex}"></i></button>`).join('');
$('cols').innerHTML=COLS.map((c,i)=>`<button data-c="${i}" aria-label="${c.name}" title="${c.name}"><i style="background:${c.hex}"></i></button>`).join('');
function sync(){document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==st.kind));
 document.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==st.col));document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b==st.bg));$('bgany').value=st.bg;document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p==st.paper));document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==st.mode));
 if(EDIT)try{localStorage.setItem('codebloom',JSON.stringify(st))}catch{}
 $('pet').value=st.pet;if($('word').value!=st.word)$('word').value=st.word;if($('msg').value!=st.msg)$('msg').value=st.msg}
$('kinds').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k){st.kind=k;st.pet=KINDS[k].pet;sync();if(st.mode=='garden')bloom()}};
$('cols').onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(c){st.col=+c;sync();if(st.mode=='garden')bloom()}};
let wait;$('pet').oninput=e=>{st.pet=+e.target.value;clearTimeout(wait);wait=setTimeout(bloom,120)};
$('word').oninput=e=>{st.word=e.target.value;letters(st.word);sync()};
$('msg').oninput=e=>{st.msg=e.target.value;sync()};
$('paper').onclick=e=>{const p=e.target.closest('[data-p]')?.dataset.p;if(p){st.paper=+p;paint();sync()}};
$('bgs').innerHTML='<p>Background</p>'+BGS.map(([n,h])=>`<button data-b="${h}" aria-label="${n}" title="${n}"><i style="background:${h}"></i></button>`).join('')+'<label title="Any color"><i></i><input type="color" id="bgany" aria-label="Any background color"></label>';
const bgOpen=o=>{$('bgs').hidden=!o;$('bgb').setAttribute('aria-expanded',o)},setBg=h=>{st.bg=h;ground2(h);sync()};
$('bgb').onclick=()=>bgOpen($('bgs').hidden);$('bgs').onclick=e=>{const h=e.target.closest('[data-b]')?.dataset.b;if(h)setBg(h)};$('bgany').oninput=e=>setBg(e.target.value);
addEventListener('keydown',e=>{if(e.key=='Escape')bgOpen(false)});el.addEventListener('pointerdown',()=>bgOpen(false));
$('seg').onclick=e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(m&&m!=st.mode)mode(m)};
$('auto').onclick=auto;$('add').onclick=()=>{add([NK.indexOf(st.kind),st.col]);sync()};
$('pop').onclick=()=>{if(!bq.length)return;uproot(bq.pop());st.bq.pop();st.name='';tell();sync()};
$('again').onclick=()=>bloom(true);$('undo').onclick=()=>uproot(garden.pop());
let noteTimer;function note(on){clearTimeout(noteTimer);$('note').classList.remove('on');$('note').textContent=st.msg||'';if(on)noteTimer=setTimeout(()=>$('note').classList.add('on'),calm?0:4200)}
$('hide').onclick=()=>{quiet=!quiet;bgOpen(false);for(const i of['panel','head','seg','bgb','share'])$(i).hidden=quiet;$('hide').textContent=quiet?'Edit':'Gift view';$('hide').setAttribute('aria-expanded',!quiet);
 note(quiet);if(quiet)st.mode=='garden'?bloom(true):fill()};
$('copy').onclick=async()=>{const {mode,kind,col,pet,word,msg,paper,bq,bg}=st,text='/* The gift. Paste new settings from the editor (index.html?edit) over this whole file. */\nwindow.GIFT = '+
  JSON.stringify({message:msg,mode,word,bg,paper,bq,kind,col,pet},null,1).replace(/\[\s+(\d+),\s+(\d+)\s+\]/g,'[$1, $2]')+';\n';
 try{await navigator.clipboard.writeText(text);$('copy').textContent='Copied. Paste into js/gift.js'}catch{prompt('Copy this into js/gift.js',text)}
 setTimeout(()=>$('copy').textContent='Copy gift settings',3500)};

/* ---------- share links: the whole gift travels in the part after #, so no server is needed.
   #g= is base64url of [version, garden?, kind, color, petals, paper, background, bouquet as digit pairs, word, message] ---------- */
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const pack=()=>b64(JSON.stringify([1,st.mode=='garden'?1:0,NK.indexOf(st.kind),st.col,st.pet,st.paper,st.bg.slice(1),st.bq.map(x=>x.join('')).join(''),st.word,st.msg]));
function unpack(){const g=new URLSearchParams(location.hash.slice(1)).get('g');if(!g)return null;
 try{const[v,m,k,col,pet,paper,bg,bq,word,msg]=JSON.parse(unb64(g));if(v!==1)return null;
  return{mode:m?'garden':'bouquet',kind:NK[k],col,pet,paper,bg:'#'+bg,bq:(String(bq).match(/\d\d/g)||[]).map(x=>[+x[0],+x[1]]),word,msg}}catch{return null}}
$('link').onclick=async()=>{const url=location.href.split(/[?#]/)[0]+'#g='+pack(),b=$('link');
 if(location.protocol=='file:')tell('This link only opens on this computer. Put the site online, for example on GitHub Pages, to share it.');
 try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:document.title,url});return}
  await navigator.clipboard.writeText(url);b.textContent='Link copied'}catch(e){if(e.name=='AbortError')return;prompt('Copy this link',url)}
 setTimeout(()=>b.textContent='Share link',3500)};
addEventListener('hashchange',()=>location.reload());

/* ---------- run ---------- */
let W=0,H=0;const ro=new ResizeObserver(()=>{W=stage.clientWidth;H=stage.clientHeight;const d=Math.min(devicePixelRatio||1,2);
 R.setPixelRatio(d);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();U.px.value=H*d/(2*Math.tan(cam.fov*Math.PI/360))});ro.observe(stage);
let last=0;function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!calm)U.t.value+=dt;
 if(big){bigK=Math.min(1,bigK+dt/3.2);big.material.uniforms.k.value=bigK}
 if(bqG.visible){const n=bq.length,f=1-Math.exp(-dt*5);bq.forEach((m,i)=>{m.k=Math.min(1,m.k+dt/2.2);m.material.uniforms.k.value=Math.max(0,m.k);aim(m,slot(i,n),calm?1:f)});
  wrap.k=Math.min(1,wrap.k+dt/2);wrap.material.uniforms.k.value=Math.max(0,wrap.k);wrap.material.uniforms.sl.value=0;const w=.5+.5*Math.min(1,.3*Math.sqrt(n)/WIDE);wrap.scale.x+=(w-wrap.scale.x)*f;wrap.scale.z=wrap.scale.x}
 for(const m of garden){m.k=Math.min(1,m.k+dt/1.8);m.material.uniforms.k.value=m.k}
 if(!pts.size){vy*=.94;yaw+=vy+(calm?0:Math.cos(U.t.value*.3)*dt*.16)}
 const fit=dist*Math.max(1,.78/Math.max(.3,W/H));
 U.far.value=fit;cam.position.set(Math.sin(yaw)*Math.cos(pitch)*fit,1.95+Math.sin(pitch)*fit,Math.cos(yaw)*Math.cos(pitch)*fit);cam.lookAt(0,1.95,0);
 R.render(scene,cam);requestAnimationFrame(frame)}
const seed=()=>[[-2.1,1.1,'Tulip',3],[2.2,.9,'Sakura',1],[-3,-1.6,'Sunflower',3],[2.9,-1.7,'Lily',4],[.9,2.3,'Tulip',6],[-1.2,2.5,'Sakura',5]].forEach(a=>plant(...a));
/* a shared link wins, then (in the editor) the last bouquet you worked on, then js/gift.js */
function start(d){d=unpack();if(!d){d=GIFT;if(EDIT)try{d=JSON.parse(localStorage.getItem('codebloom'))||GIFT}catch{}}
 if(KINDS[d?.kind]&&COLS[d.col]&&PAPER[d.paper]&&Array.isArray(d.bq)&&d.bq.every(x=>NK[x[0]]&&COLS[x[1]]))Object.assign(st,{mode:d.mode,kind:d.kind,col:+d.col,pet:Math.min(14,Math.max(4,+d.pet||8)),paper:+d.paper,bg:d.bg,name:d.name||'',bq:d.bq.slice(0,MAX),word:String(d.word||'').slice(0,40),msg:String(d.msg??d.message??'').slice(0,200)});
 if(!/^#[0-9a-f]{6}$/i.test(st.bg))st.bg=BGS[0][1];ground2(st.bg);
 letters(st.word);if(!st.bq.length)use(0);else paint();mode(st.mode=='garden'?'garden':'bouquet');quiet=!EDIT;if(quiet)note(true);requestAnimationFrame(frame)}
start();
}
