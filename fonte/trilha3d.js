
// Cena 3D da trilha. Gera ../trilha3d.js com: npx esbuild fonte/trilha3d.js --bundle --minify --format=iife --outfile=trilha3d.js
import * as T from 'three';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,C=c=>new T.Color(c);
const WK=[['Floresta','🌲'],['Lago','🏞️'],['Outono','🍂'],['Neve','❄️']],N=28,STEP=7;
let list=[],at=0,sel=-1,mode=2,here=false,open=false,cb={},host=null,paused=true;
let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){window.Trilha3D={erro:true};throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene();S.fog=new T.Fog('#fff',30,130);const cam=new T.PerspectiveCamera(48,1,.1,700);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const px=z=>5*Math.sin(z*.055)+2.6*Math.sin(z*.021+1),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},dz=i=>-i*STEP;
const bio=z=>{const b=(-z/STEP+.65)/7,w=[0,0,0,0];let k=Math.min(3,Math.max(0,Math.floor(b))),f=b-k;w[k]=1;if(k<3&&f>.92){const t=sm(.92,1,f);w[k]=1-t;w[k+1]=t}return w};
const hgt=(x,z)=>{const d=Math.abs(x-px(z)),w=bio(z),n=1.6+1.5*Math.sin(x*.21+z*.13)+1.2*Math.sin(z*.19-x*.11);
 const h=Math.max(-.2,sm(3.4,17,d)*n)+sm(20,75,d)*(13+w[3]*16+w[2]*5+8*Math.sin(x*.07+z*.045)+5*Math.sin(z*.11+x*.03));
 const lake=-1.9*sm(5.6,9,d)+sm(36,78,d)*(17+6*Math.sin(x*.07+z*.045));return h*(1-w[1])+lake*w[1]};
// luz do dia: manhã, tarde, noite
const SK=[{top:'#3d8fe0',hor:'#ffe3c2',fog:'#e9dccf',hs:'#dcecff',hg:'#8b9a6d',hi:1.9,sc:'#ffe2b0',si:3.3,disc:'#fff6d8',st:0,lamp:0,cl:'#ffffff',ex:.92,sy:34,sx:-34},{top:'#5a6fd0',hor:'#ffa565',fog:'#eda27c',hs:'#ffc9a8',hg:'#7a6a68',hi:1.5,sc:'#ff9b52',si:3.8,disc:'#ffd890',st:0,lamp:.3,cl:'#ffc3a0',ex:.95,sy:15,sx:30},{top:'#070b26',hor:'#3b3670',fog:'#1f2350',hs:'#7f8fe8',hg:'#1b3a36',hi:1.6,sc:'#a9b8ff',si:2,disc:'#fff6dc',st:.85,lamp:1,cl:'#3a3f78',ex:1.25,sy:43,sx:-6}];
const CK=['top','hor','fog','hs','hg','sc','disc','cl'];SK.forEach(s=>CK.forEach(k=>s[k]=C(s[k])));const L={};for(const k in SK[mode])L[k]=CK.includes(k)?SK[mode][k].clone():SK[mode][k];
const sky=new T.Mesh(new T.SphereGeometry(420,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:L.top},b:{value:L.hor}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,pow(clamp(p.y*1.9,0.,1.),.65)),1.);\n#include <colorspace_fragment>\n}'}));S.add(sky);
const stars=(()=>{const a=[];for(let i=0;i<900;i++){const t=rnd()*6.28,y=.05+rnd()*.9,r=Math.sqrt(1-y*y);a.push(Math.cos(t)*r*400,y*400,Math.sin(t)*r*400)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({color:'#dfe4ff',size:1.7,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));S.add(p);return p})();
const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);[[0,1],[.18,.5],[.45,.14],[1,0]].forEach(([o,a])=>g.addColorStop(o,`rgba(255,255,255,${a})`));x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const glow=(c,o,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,opacity:o,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);return m};
const disc=new T.Group(),dm=new T.MeshBasicMaterial({color:'#fff',fog:false,toneMapped:false}),dg=glow('#fff',.5,95);disc.add(new T.Mesh(new T.SphereGeometry(12,32,24),dm),dg);S.add(disc);
const hemi=new T.HemisphereLight();S.add(hemi);const sun=new T.DirectionalLight();sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:110});sun.shadow.bias=-.002;S.add(sun,sun.target);
const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true,...o});
// terreno
{const g=new T.PlaneGeometry(230,340,92,170);g.rotateX(-Math.PI/2);g.translate(0,0,-130);const p=g.attributes.position,c=[],q=C('#fff'),t=C('#fff');
const G=[['#4d9a5f','#3f7d6b','#8fa7c9'],['#7dbb62','#5f9a6a','#8fb0c9'],['#d99a4a','#b8643c','#a4524a'],['#eef4ff','#c4d4f2','#ffffff']].map(a=>a.map(C));
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=hgt(x,z),w=bio(z);p.setY(i,y-.02);q.setRGB(0,0,0);w.forEach((v,k)=>{if(v){t.copy(G[k][0]).lerp(G[k][1],sm(3,14,y)).lerp(G[k][2],sm(17,27,y));if(k===1&&y<-.3)t.set('#c9b98a');q.r+=t.r*v;q.g+=t.g*v;q.b+=t.b*v}});q.multiplyScalar(.88+rnd()*.2);c.push(q.r,q.g,q.b)}
g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));m.receiveShadow=true;S.add(m);
const wg=new T.PlaneGeometry(150,58,1,1);wg.rotateX(-Math.PI/2);const wt=new T.Mesh(wg,new T.MeshStandardMaterial({color:'#3f9fd0',roughness:.12,metalness:.35,transparent:true,opacity:.86}));wt.position.set(0,-.55,-70);S.add(wt)}
{const v=[],ix=[],cl=[],n=390,A=['#c79a72','#d8bd8c','#9c6a4a','#b9c4dd'].map(C),q=C('#fff');for(let i=0;i<=n;i++){const z=26-i*.7,x=px(z),w=1.3*(1+.06*Math.sin(z*.9)+.04*Math.sin(z*1.7));v.push(x-w,.05,z,x+w,.05,z);q.setRGB(0,0,0);bio(z).forEach((k,j)=>{q.r+=A[j].r*k;q.g+=A[j].g*k;q.b+=A[j].b*k});cl.push(q.r,q.g,q.b,q.r,q.g,q.b);if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(cl,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;S.add(m)}
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),inst=(g,l,ci,sh=true)=>{if(!l.length)return;const m=new T.InstancedMesh(g,std('#fff'),l.length);l.forEach((t,i)=>{m.setMatrixAt(i,M.compose(new T.Vector3(t.x,t.y,t.z),Q.setFromEuler(E.set(0,t.r,0)),new T.Vector3(t.s,t.sy||t.s,t.s)));m.setColorAt(i,C(t.c[ci]).multiplyScalar(.9+((i*37)%20)/100))});m.castShadow=sh;m.receiveShadow=true;m.frustumCulled=false;S.add(m)};
const geo=(g,y)=>{g.translate(0,y,0);return g};
{const pine=[],round=[],rock=[];let guard=0;while(pine.length+round.length<620&&guard++<6000){const z=22-rnd()*270,o=(rnd()<.5?-1:1)*(6.2+Math.pow(rnd(),1.5)*42),x=px(z)+o,y=hgt(x,z),w=bio(z),k=w.indexOf(Math.max(...w));if(y>18||(k===1&&y<-.3))continue;const t={x,y,z,s:.8+rnd()*.85,r:rnd()*6};
if(k===0)pine.push({...t,c:['#7a5540','#2f8a5b','#3b9c67','#4bb077']});else if(k===3)pine.push({...t,c:['#6b5a5e','#8fb3c9','#cfe0f2','#ffffff']});else if(k===2){const c=['#f08a3c','#e2583a','#f6b645'][Math.floor(rnd()*3)];round.push({...t,c:['#6a4636',c]})}else round.push({...t,c:['#7a5a42','#6cb65a']})}
const tr=()=>geo(new T.CylinderGeometry(.13,.2,1,6),.5);inst(tr(),pine,0,false);[[1.25,1.9,1.6],[1,1.7,2.5],[.68,1.5,3.4]].forEach(([r,h,y],i)=>inst(geo(new T.ConeGeometry(r,h,7),y),pine,i+1));
inst(geo(new T.CylinderGeometry(.14,.22,1.9,6),.95),round,0,false);inst(geo(new T.IcosahedronGeometry(1.2,1),2.6),round,1);inst(new T.IcosahedronGeometry(.75,1).translate(.75,2,.3),round,1);
for(let i=0;i<170;i++){const z=20-rnd()*265,x=px(z)+(rnd()<.5?-1:1)*(5.4+rnd()*10),w=bio(z),k=w.indexOf(Math.max(...w));rock.push({x,y:hgt(x,z),z,s:.18+rnd()*.5,r:rnd()*6,c:[['#7f8b9a','#93a0a8','#9a6655','#dfe8f7'][k]]})}inst(new T.IcosahedronGeometry(1),rock,0);
const st=[];for(let z=20;z>-228;z-=1.15)st.push({x:px(z)+(rnd()-.5)*1.2,y:.07,z,s:.24+rnd()*.16,sy:.08,r:rnd()*6,c:['#e6d3bb']});inst(new T.DodecahedronGeometry(1),st,0,false)}
const clouds=new T.Group(),cm=new T.MeshBasicMaterial({fog:false,transparent:true,opacity:.9});for(let i=0;i<9;i++){const g=new T.Group();for(let k=0;k<4;k++){const b=new T.Mesh(new T.IcosahedronGeometry(5+rnd()*4,2),cm);b.position.set(k*7-10,rnd()*3,0);b.scale.y=.55;g.add(b)}g.position.set(-150+i*38,62+rnd()*30,-210-rnd()*60);g.scale.setScalar(.6+rnd()*.6);clouds.add(g)}S.add(clouds);
// placas
const plate=()=>{const c=document.createElement('canvas');c.width=512;c.height=176;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.renderOrder=5;m.userData={c,t,k:''};S.add(m);return m};
function write(m,a,b,col='#15281e',fg='#fff'){const k=a+b+col;if(m.userData.k===k)return;m.userData.k=k;const {c,t}=m.userData,x=c.getContext('2d');x.clearRect(0,0,512,176);x.textAlign='center';x.textBaseline='middle';x.font='600 60px system-ui,sans-serif';const w1=x.measureText(a).width;x.font='500 46px system-ui,sans-serif';const w=Math.min(504,Math.max(w1,b?x.measureText(b).width:0)+64),h=b?168:104,y=(176-h)/2;x.fillStyle=col;x.beginPath();x.roundRect(256-w/2,y,w,h,38);x.fill();x.fillStyle=fg;x.font='600 60px system-ui,sans-serif';x.fillText(a,256,b?y+56:y+55,w-40);if(b){x.font='500 46px system-ui,sans-serif';x.fillText(b,256,y+122,w-40)}t.needsUpdate=true}
// o que cada hábito faz nascer
const mt={tk:std('#7a4f45'),pk:std('#ff9ec7',{emissive:'#ff5f9f'}),pk2:std('#ffc0db',{emissive:'#ff7fb4'}),st:std('#e8a56f',{emissive:'#c4622a'}),wa:new T.MeshStandardMaterial({color:'#4fc3f7',roughness:.1,emissive:'#1f9be0'}),ri:std('#dfe6ee'),dk:std('#3b3040'),lm:new T.MeshStandardMaterial({color:'#fff0cf',emissive:'#ffa53d'}),fl:['#b18bff','#ff7ab8','#ffd84d','#7ea6ff'].map(c=>std(c,{emissive:c})),gn:std('#3f9a55')};
const gI=new T.IcosahedronGeometry(1,1),gC=new T.CylinderGeometry(1,1,1,18),gD=new T.DodecahedronGeometry(1),pool=new T.PlaneGeometry(1,1);pool.rotateX(-Math.PI/2);
const lamps=[];
const mk=[
 g=>{[[gC,mt.tk,0,.9,0,.17,1.8],[gI,mt.pk,0,2.5,0,1.15,.95],[gI,mt.pk2,.8,2.1,.3,.72],[gI,mt.pk2,-.75,2.25,-.2,.78],[gI,mt.pk,.1,3.25,0,.7]].forEach(a=>put(g,...a))},
 g=>{[[.62,.3],[.5,.78],[.37,1.18],[.25,1.5]].forEach(([s,y],i)=>put(g,gD,mt.st,(i%2?.07:-.05),y,0,s,s*.62).rotation.y=i)},
 g=>{put(g,gC,mt.ri,0,.06,0,1.28,.14);put(g,gC,mt.wa,0,.11,0,1.1,.12);[0,1,2,3,4,5,6].forEach(i=>put(g,gD,mt.ri,Math.cos(i*.9)*1.2,.12,Math.sin(i*.9)*1.2,.2+.05*(i%3)));put(g,gC,mt.gn,.35,.19,.2,.28,.03);put(g,gI,mt.fl[1],.35,.27,.2,.12)},
 g=>{const b=(w,h,d,x,y,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,0);o.castShadow=m!==mt.lm;g.add(o)};b(.13,2.3,.13,0,1.15,mt.dk);b(.75,.1,.1,.3,2.25,mt.dk);b(.36,.48,.36,.58,1.78,mt.lm);b(.44,.06,.44,.58,1.5,mt.dk);const r=new T.Mesh(new T.ConeGeometry(.38,.24,4),mt.dk);r.rotation.y=.785;r.position.set(.58,2.12,0);g.add(r);const s=glow('#ffa040',0,4.6);s.position.set(.58,1.78,0);const p=new T.Mesh(pool,new T.MeshBasicMaterial({map:tex,color:'#ff9a3c',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));p.position.set(.58,.13,0);p.scale.setScalar(7.5);g.add(s,p);lamps.push({g,s,p})},
 g=>{for(let i=0;i<11;i++){const a=i*2.4,r=.18+i*.075,h=.38+(i%4)*.13,x=Math.cos(a)*r,z=Math.sin(a)*r;put(g,gC,mt.gn,x,h/2,z,.025,h);put(g,gI,mt.fl[i%4],x,h+.08,z,.15,.12)}}];
function put(g,geo,m,x,y,z,s,sy=s){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(s,sy,s);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const OFF=[[3.3,-3],[-2.2,-.4],[-3.1,-3.1],[1.95,-.2],[2.4,1.3]],EXTRA=[[-2.5,1.7],[4.6,-.2],[-4.4,.3],[4.4,2],[-4.6,-1.6],[3.3,-1.2]],items=new Map();
function sync(now){const want=new Set();list.forEach((d,i)=>{const used={};let x=0;d.feitos.forEach(f=>{let o=OFF[f.el],k=1;if(used[f.el]){if(x>=EXTRA.length)return;o=EXTRA[x++];k=.8}used[f.el]=1;const key=i+'|'+f.id+'|'+f.el;want.add(key);let it=items.get(key);if(!it){const g=new T.Group(),sd=i%2?-1:1,z=dz(i)+o[1],xx=px(z)+o[0]*sd;mk[f.el](g);g.position.set(xx,Math.max(0,hgt(xx,z)),z);if(f.el===3&&(sd>0)===(o[0]>0))g.rotation.y=Math.PI;S.add(g);items.set(key,it={g,v:now?1:0,k})}it.t=1})});items.forEach((it,k)=>{if(!want.has(k))it.t=0})}
// marcos dos dias
const mg=std('#ffffff'),marks=[],ray=[];for(let i=0;i<N;i++){const m=new T.Mesh(gC,std('#aab2c8',{emissive:'#ffb23c',emissiveIntensity:0}));m.position.set(px(dz(i)),.1,dz(i));m.scale.set(.62,.14,.62);m.receiveShadow=true;S.add(m);const h=new T.Mesh(new T.BoxGeometry(6.5,3,4.6),new T.MeshBasicMaterial({visible:false}));h.position.set(px(dz(i)),1.4,dz(i));h.userData.i=i;S.add(h);ray.push(h);marks.push({m,p:plate()})}
// portais
const doors=[1,2,3,4].map(w=>{const i=w*7-.65,g=new T.Group(),z=dz(i);g.position.set(px(z),0,z);g.rotation.y=Math.atan2(px(z-1)-px(z+1),-2)+Math.PI;const m=std('#a9adc4');[-1,1].forEach(s=>{for(let k=0;k<4;k++){const b=new T.Mesh(new T.BoxGeometry(.95-k*.05,.98,.95),m);b.position.set(s*(2.15-k*.03),.5+k*.98,0);b.rotation.y=(k%2-.5)*.14;b.castShadow=true;g.add(b)}});[-2,-1,0,1,2].forEach(k=>{const b=new T.Mesh(new T.BoxGeometry(1.08,.85,1.05),m);b.position.set(k*1.02,4.55-Math.abs(k)*.2,0);b.rotation.z=-k*.13;b.castShadow=true;g.add(b)});
 const gm=new T.MeshBasicMaterial({color:['#8fd8ff','#ffb35c','#dff1ff','#ffe08a'][w-1],transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false});const v=new T.Mesh(new T.PlaneGeometry(3.4,3.9),gm);v.position.y=2;g.add(v);const h=new T.Mesh(new T.BoxGeometry(5.4,5,1.6),new T.MeshBasicMaterial({visible:false}));h.position.y=2.5;h.userData.w=w-1;g.add(h);ray.push(h);S.add(g);const p=plate();p.position.set(px(z),6,z);return{p,z,w}});
const H=new T.Group(),bd=new T.Group();H.add(bd);const sk=std('#f0b895',{flatShading:false}),add=(g,m,x,y,z,p=bd)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o},cap=(r,l)=>new T.CapsuleGeometry(r,l,6,14),jk=std('#7567e8',{flatShading:false}),pn=std('#39406e',{flatShading:false}),bt=std('#6b4433',{flatShading:false}),yl=std('#ffc45c',{flatShading:false}),rd=std('#f0694a',{flatShading:false});
add(cap(.27,.36),jk,0,1.02,0);add(new T.SphereGeometry(.26,24,18),sk,0,1.62,0);add(new T.SphereGeometry(.275,24,12,0,6.3,0,1.5),yl,0,1.67,0);const brim=add(new T.CylinderGeometry(.42,.44,.045,24),yl,0,1.7,0);
add(new T.TorusGeometry(.2,.075,8,20),rd,0,1.39,0).rotation.x=Math.PI/2;
add(new T.BoxGeometry(.46,.56,.26,2,2,2),rd,0,1.06,.34);add(new T.BoxGeometry(.32,.22,.1),std('#d2502f'),0,.95,.5);const roll=add(cap(.1,.42),yl,0,1.42,.34);roll.rotation.z=Math.PI/2;
const limb=(x,y,r,l,m,foot)=>{const g=new T.Group();g.position.set(x,y,0);bd.add(g);add(cap(r,l),m,0,-l/2-.05,0,g);if(foot)add(new T.BoxGeometry(.2,.15,.34),bt,0,-l-.16,-.05,g);else add(new T.SphereGeometry(.085,12,10),sk,0,-l-.15,0,g);return g};
const lg=[limb(-.13,.68,.11,.36,pn,1),limb(.13,.68,.11,.36,pn,1)],ar=[limb(-.34,1.26,.085,.32,jk),limb(.34,1.26,.085,.32,jk)];
const lamp=new T.Group();lamp.position.y=-.62;ar[1].add(lamp);add(new T.BoxGeometry(.15,.2,.15),new T.MeshBasicMaterial({color:'#ffd88a'}),0,0,0,lamp).castShadow=false;lamp.add(glow('#ffb04d',.7,1.5));H.scale.setScalar(1.12);S.add(H);

const hl=new T.PointLight('#ffb35c',14,11,1.7);S.add(hl);const pls=[0,1,2].map(()=>{const l=new T.PointLight('#ff9d42',0,15,1.6);S.add(l);return l});
const FN=still?0:110,ff=new T.BufferGeometry(),fb=[];for(let i=0;i<FN;i++)fb.push([(rnd()-.5)*26,rnd(),-rnd()*46+8,rnd()*6]);ff.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(FN*3),3));const fly=new T.Points(ff,new T.PointsMaterial({map:tex,color:'#ffe08a',size:.34,transparent:true,depthWrite:false}));fly.frustumCulled=false;S.add(fly);
// estado
const spot=()=>at-(here?.42:.87);let ft=null,me=0,foc=0,vf=0,zm=0,zt=0,follow=true,ph=0;
const lim=()=>foc=Math.min(N-.3,Math.max(-.9,foc)),far=()=>cb.longe?.(zt>.5);
const cv=R.domElement,pt=new Map();let mv=0,gap=0;
cv.onpointerdown=e=>{if(!pt.size)mv=0;pt.set(e.pointerId,[e.clientX,e.clientY]);gap=0;vf=0;try{cv.setPointerCapture(e.pointerId)}catch{}};
cv.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;const dy=e.clientY-o[1],dx=e.clientX-o[0];pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){mv+=Math.abs(dy)+Math.abs(dx);if(mv>8){follow=false;ft=null;vf=dy*(.012+zm*.035);foc+=vf;lim()}}else{mv=99;const[a,b]=[...pt.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zt=Math.min(1,Math.max(0,zt-(g-gap)*.005));gap=g;far()}};
const rc=new T.Raycaster();cv.onpointerup=e=>{pt.delete(e.pointerId);gap=0;if(mv>8)return;if(open)return cb.fecha?.();const r=cv.getBoundingClientRect();rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=rc.intersectObjects(ray)[0]?.object.userData;if(!h)return;if(h.w!==undefined)return cb.semana?.(h.w);api.dia(h.i);cb.dia?.(h.i)};
cv.onpointercancel=e=>{pt.delete(e.pointerId);gap=0};cv.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey)zt=Math.min(1,Math.max(0,zt+e.deltaY*.005));else{follow=false;ft=null;foc-=e.deltaY*.008;lim()}},{passive:false});
let oy=0;function off(k){const w=innerWidth,h=innerHeight;oy+=((open&&w<h?h*.2:h*.05)-oy)*k;cam.setViewOffset(w,h,0,oy,w,h);cam.updateProjectionMatrix()}
function size(){if(!host)return;const w=innerWidth,h=innerHeight;R.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?58:46;off(1)}addEventListener('resize',size);
const V=new T.Vector3(),W=new T.Vector3(),look=new T.Vector3();let last=0,tm=0;
function frame(dt){tm+=dt;const ez=still?1:1-Math.exp(-dt*4),et=still?1:1-Math.exp(-dt*2.2);
 const s=SK[mode];for(const k in L)CK.includes(k)?L[k].lerp(s[k],et):L[k]+=(s[k]-L[k])*et;
 R.toneMappingExposure=L.ex;S.fog.color.copy(L.fog);hemi.color.copy(L.hs);hemi.groundColor.copy(L.hg);hemi.intensity=L.hi;sun.color.copy(L.sc);sun.intensity=L.si;dm.color.copy(L.disc);dg.material.color.copy(L.disc);stars.material.opacity=L.st;stars.visible=L.st>.02;cm.color.copy(L.cl);
 mt.lm.emissiveIntensity=L.lamp*4;[mt.pk,mt.pk2,mt.st,mt.wa,...mt.fl].forEach(m=>m.emissiveIntensity=.04+L.lamp*.24);
 const goal=spot(),dl=goal-me,v=Math.sign(dl)*Math.min(Math.abs(dl),dt*(.42+Math.max(0,Math.abs(dl)-1)));me+=still?dl:v;const mo=!still&&Math.abs(dl)>.01;if(mo)ph+=dt*9;
 if(follow)foc+=(me-foc)*ez;else if(ft!==null)foc+=(ft-foc)*ez;else if(!pt.size){vf*=Math.exp(-dt*4);foc+=vf;lim()}zm+=(zt-zm)*ez;off(ez);
 const z=dz(me),x=px(z);H.position.set(x,.1,z);const tr=Math.atan2(-(px(z-.6)-x),.6)+(dl<-.01?Math.PI:0);H.rotation.y+=(tr-H.rotation.y)*(still?1:.2);const w=mo?Math.sin(ph)*.75:0;lg[0].rotation.x=w;lg[1].rotation.x=-w;ar[0].rotation.x=-w*.7;ar[1].rotation.x=w*.35-.25;bd.position.y=Math.abs(w)*.06;hl.position.set(x+.45,1.05,z-.35);hl.intensity=14*L.lamp;lamp.visible=L.lamp>.2;
 items.forEach(i=>{i.v+=(i.t-i.v)*(still?1:1-Math.exp(-dt*2.6));const k=i.v;i.g.visible=k>.01;i.g.scale.setScalar(Math.max(.001,i.k*k*(1+Math.sin(k*Math.PI)*.28)))});
 lamps.forEach(l=>{const k=l.g.scale.x*L.lamp;l.s.material.opacity=Math.min(1,k);l.p.material.opacity=k*.5});const nl=lamps.filter(l=>l.g.visible).sort((a,b)=>Math.abs(a.g.position.z-dz(foc)+5)-Math.abs(b.g.position.z-dz(foc)+5));pls.forEach((p,i)=>{const l=nl[i];if(l){p.position.copy(l.g.position);p.position.y=1.8;p.position.x+=l.g.rotation.y?-.58:.58;p.intensity=15*L.lamp*Math.max(0,1-Math.abs(l.g.position.z-dz(foc)+5)/22)}else p.intensity=0});
 const fz=dz(foc),fx=px(fz),e=zm*zm*(3-2*zm);V.set(px(fz+7)*.75+fx*.25+1.1,3.7,fz+8);W.set(fx+7,36,fz+38);V.lerp(W,e);V.y=Math.max(V.y,hgt(V.x,V.z)+1.8);cam.position.copy(V);look.set(px(fz-6),1.6,fz-6);W.set(fx,0,fz-3);look.lerp(W,e);cam.lookAt(look);S.fog.near=26+e*45;S.fog.far=125+e*120;
 sky.position.copy(cam.position);stars.position.copy(cam.position);clouds.position.set(cam.position.x+Math.sin(tm*.02)*12,cam.position.y-6,cam.position.z);disc.position.set(cam.position.x+L.sx,cam.position.y+L.sy,cam.position.z-250);sun.target.position.set(fx,0,fz-6);sun.position.set(fx+(mode===0?-22:18),mode===1?22:36,fz-28);
 marks.forEach((m,i)=>{const k=list[i]?.feitos.length?1:0;m.m.material.color.set(k?'#ffc45c':i===at?'#ffffff':list[i]?.falhou?'#6f7488':'#aab2c8');m.m.material.emissiveIntensity=k*L.lamp*.7;m.p.visible=(i<=at&&(zm>.35||i===sel))&&Math.abs(i-foc)<13;if(m.p.visible){write(m.p,i===at?'Hoje':'Dia '+(i+1),'',k?'#f6cd78':'#15281e',k?'#3a2200':'#fff');const q=1.5+zm*3;m.p.scale.set(q,q*.344,1);m.p.position.set(m.m.position.x,1+zm*1.4,m.m.position.z+.4)}});
 doors.forEach(d=>{const near=sm(10,16,cam.position.z-d.z)*(zm>.5||d===doors.find(o=>cam.position.z-o.z>10)?1:0),q=Math.max(3.2,(cam.position.z-d.z)*.15);d.p.visible=near>.01&&cam.position.z-d.z<120;if(d.p.visible){d.w<4?write(d.p,WK[d.w][1]+' '+WK[d.w][0],'Semana '+(d.w+1)):write(d.p,'🎁 Fim do mês','Recompensa','#ffc45c','#3a2200');d.p.material.opacity=near;d.p.scale.set(q,q*.344,1);d.p.position.y=5.7+q*.1}});
 const b=bio(fz-8),cold=b[3],fall=b[3]+b[2],a=ff.attributes.position;fb.forEach((f,i)=>{let zz=((f[2]-fz)%54+54)%54;zz=fz+8-zz;const y=fall>.5?7-((f[1]*7+tm*(cold>.5?.7:.45))%7):.5+f[1]*3.4+Math.sin(tm*.9+f[3]*2)*.45;a.setXYZ(i,px(zz)+f[0]+Math.sin(tm*.6+f[3])*1.1,y,zz)});a.needsUpdate=true;fly.material.color.set(cold>.5?'#ffffff':b[2]>.5?'#ff9a4a':'#ffe08a');fly.material.blending=T.NormalBlending;fly.material.opacity=fall>.5?.95:.25+L.lamp*.6;
 R.render(S,cam)}
let idle=0;const wake=()=>idle=0;['pointerdown','pointermove','keydown'].forEach(e=>addEventListener(e,wake,{passive:true}));
// Sem toque por 45 s, a cena congela para poupar bateria
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(document.hidden||paused)return;idle+=dt;if(idle>45)return;frame(dt)}
const HATS=['#ffc45c','#ff7a59','#6fd0a0','#8fb8ff','#ff8fbd','#f4efe2'];
const api=window.Trilha3D={
 abre(el,c){host=el;cb=c;el.append(cv);size()},
 // dias: [{feitos:[{id,el}],falhou}], hoje: posição de 0 a 27
 dados(d,hoje,hora,trilha){const first=!list.length,jump=first||Math.abs(hoje-at)>3;list=d;at=hoje;mode=hora;here=!!d[hoje]?.feitos.length;yl.color.set(HATS[trilha%HATS.length]);sync(first);if(jump){me=spot();foc=me;for(const k in L){const v=SK[mode][k];CK.includes(k)?L[k].copy(v):L[k]=v}}wake()},
 dia(i){sel=i;follow=i===at;ft=follow?null:i-.42;zt=0;far();wake()},
 hoje(){sel=-1;follow=true;ft=null;zt=0;far();wake()},
 alto(v){zt=v?1:0;far();wake()},
 lista(v){open=v;wake()},pausa(v){paused=v;wake()},quadros(n){for(let i=0;i<n;i++)frame(.04)}
};
if(!window.__teste3d)requestAnimationFrame(loop);
