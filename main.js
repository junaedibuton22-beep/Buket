import * as THREE from './vendor/three.module.min.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),$=s=>document.querySelector(s);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>cl((t-a)/(b-a)),ez=x=>x*x*(3-2*x),lerp=(a,b,u)=>a+(b-a)*u;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const Y=V(0,1,0);

/* ---------- renderer, scene, light ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
let dpr=Math.min(devicePixelRatio,mobile?1.75:2);
renderer.setPixelRatio(dpr);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,60);
function canvasTex(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
scene.background=canvasTex(8,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#10050b');g.addColorStop(.55,'#3a1325');g.addColorStop(1,'#150610');x.fillStyle=g;x.fillRect(0,0,w,h)});
{const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene();
 es.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),new THREE.MeshBasicMaterial({color:0x3a1626,side:THREE.BackSide})));
 const box=(c,i,p,s)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(...s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(...p);m.lookAt(0,0,0);es.add(m)};
 box(0xffd9c4,14,[5,6,5],[6,6]);box(0xff8fb0,6,[-6,2,-4],[5,8]);box(0xffffff,3,[0,8,0],[6,6]);
 scene.environment=pm.fromScene(es,.04).texture}
const key=new THREE.SpotLight(0xffe2cf,520,0,.5,.7,2);key.position.set(4.5,7.5,6);key.target.position.set(0,1.8,0);
key.castShadow=true;key.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);key.shadow.bias=-.001;key.shadow.normalBias=.05;
scene.add(key,key.target);
const rim=new THREE.DirectionalLight(0xff9db8,1.6);rim.position.set(-4,3,-5);scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffd8e4,0x3a1020,.35));

/* ---------- shader patch: bentuk kelopak dua keadaan (tertutup -> mekar) ---------- */
const HEAD='attribute vec3 aPosO;attribute vec3 aNormO;attribute float aOpen;';
function patch(m,head,pos,nrm){m.onBeforeCompile=s=>{if(m.userData.u)Object.assign(s.uniforms,m.userData.u);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+head).replace('#include <begin_vertex>',pos);
 if(nrm)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',nrm)};return m}
const POS='vec3 transformed=mix(position,aPosO,aOpen);',NRM='vec3 objectNormal=normalize(mix(normal,aNormO,aOpen));';

function petalGeo(P){const nS=20,nT=12,build=k=>{const p=[],uv=[],ix=[];
 for(let i=0;i<=nS;i++)for(let j=0;j<=nT;j++){const s=i/nS,t=j/nT*2-1;
  let hw=P.W*(.18+.82*Math.pow(Math.sin(Math.min(s/P.pk,1)*1.5708),.8));
  if(s>P.pk)hw*=Math.pow(Math.sqrt(1-Math.pow((s-P.pk)/(1-P.pk),2)),P.tp);
  const x=t*hw;
  const z=-(k?P.cO:P.cC)*x*x/P.W+(k?P.bO:P.bC)*s*s+(k?P.lip*Math.pow(Math.max(s-.55,0)/.45,2)+P.fr*Math.sin(s*11+t*2.5)*Math.abs(t)*s:0);
  p.push(x,s-.12*Math.abs(z)*s,z);uv.push(j/nT,s)}
 for(let i=0;i<nS;i++)for(let j=0;j<nT;j++){const a=i*(nT+1)+j;ix.push(a,a+1,a+nT+1,a+1,a+nT+2,a+nT+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
 const g=build(0),o=build(1);g.setAttribute('aPosO',o.attributes.position);g.setAttribute('aNormO',o.attributes.normal);return g}

/* ---------- tekstur prosedural ---------- */
const roseTex=canvasTex(128,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff');g.addColorStop(.55,'#f3d9df');g.addColorStop(1,'#9c556a');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(110,30,60,.13)';for(let i=0;i<16;i++){x.beginPath();x.moveTo(w/2+(rnd()-.5)*14,h);x.lineTo(i*w/15,0);x.stroke()}});
const lilyTex=canvasTex(128,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ffeaf1');g.addColorStop(.5,'#ff7aa8');g.addColorStop(1,'#ffeaf1');x.fillStyle=g;x.fillRect(0,0,w,h);
 const v=x.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(255,255,255,.5)');v.addColorStop(.7,'rgba(255,255,255,0)');v.addColorStop(.88,'rgba(228,236,130,.9)');x.fillStyle=v;x.fillRect(0,0,w,h);
 x.fillStyle='#a3204f';for(let i=0;i<46;i++){x.beginPath();x.arc(w/2+(rnd()-.5)*w*.5,h*(.3+rnd()*.5),1.3+rnd()*1.4,0,7);x.fill()}});
const leafTex=canvasTex(64,128,(x,w,h)=>{x.fillStyle='#cfcfcf';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2,0);x.stroke();x.lineWidth=1;
 for(let i=1;i<9;i++){const y=h-i*h/9;x.beginPath();x.moveTo(w/2,y);x.lineTo(0,y-18);x.moveTo(w/2,y);x.lineTo(w,y-18);x.stroke()}});

/* ---------- kolam instance (satu draw call untuk banyak kelopak/daun) ---------- */
function pool(geo,mat,max){const m=new THREE.InstancedMesh(geo,mat,max);m.count=0;m.n=0;m.max=max;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
 m.o=new Float32Array(max);m.oa=new THREE.InstancedBufferAttribute(m.o,1);geo.setAttribute('aOpen',m.oa);
 m.customDepthMaterial=patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),HEAD,POS);
 m.setColorAt(0,new THREE.Color());scene.add(m);return m}
const physMat=(map,extra)=>patch(new THREE.MeshPhysicalMaterial({map,side:2,roughness:.52,sheen:1,sheenRoughness:.4,sheenColor:new THREE.Color(0xffc4d6),...extra}),HEAD,POS,NRM);
const rosePool=pool(petalGeo({W:.6,pk:.6,tp:1,cC:1.9,cO:1.3,bC:-.7,bO:.15,lip:.5,fr:.09}),physMat(roseTex),460);
const lilyPool=pool(petalGeo({W:.26,pk:.45,tp:2.2,cC:2.5,cO:1,bC:-.3,bO:.9,lip:.5,fr:.12}),physMat(lilyTex,{roughness:.45}),60);
const leafPool=pool(petalGeo({W:.32,pk:.45,tp:1.7,cC:2,cO:.7,bC:.1,bO:-.55,lip:0,fr:0}),patch(new THREE.MeshStandardMaterial({map:leafTex,side:2,roughness:.55}),HEAD,POS,NRM),200);

/* ---------- bunga ---------- */
const flowers=[],parts=[],tmp=M4(),tmp2=M4(),sv=V(1,1,1);
function addPart(p,f,m,sc,col,g0,g1,o0,o1,tl){const i=p.n++;p.setColorAt(i,col);parts.push({p,i,f,m,sc,g0,g1,o0,o1,tl})}
const stemMat=()=>patch(new THREE.MeshStandardMaterial({color:0x4d7a3c,roughness:.6}),'attribute float aT;attribute vec3 aC;uniform float uG;uniform vec3 uTip;',
 'vec3 off=(position-aC)*clamp((uG-aT)*14.,0.,1.)*(1.-.3*aT);vec3 transformed=(aT<=uG?aC:uTip)+off;');
const green=new THREE.Color(0x4f8a45),sage=new THREE.Color(0x86a07a);

function mkFlower(o){
 const f={...o,G:M4(),sp0:o.hero?0:.55+rnd()*.3};
 f.ax.normalize();
 const q=new THREE.Quaternion().setFromUnitVectors(Y,f.ax),Tm=M4().compose(f.hp,q,V(1,1,1)),R=f.R;
 const c0=V((rnd()-.5)*.08,-.4,(rnd()-.5)*.08),c3=f.hp.clone().addScaledVector(f.ax,-.05);
 const cv=new THREE.CubicBezierCurve3(c0,V(c0.x,.9,c0.z),c3.clone().addScaledVector(f.ax,-1.1),c3);
 const sg=new THREE.TubeGeometry(cv,40,o.hero?.03:.022,6),aT=[],aC=[];
 for(let i=0;i<=40;i++){const p=cv.getPointAt(i/40);for(let j=0;j<=6;j++){aT.push(i/40);aC.push(p.x,p.y,p.z)}}
 sg.setAttribute('aT',new THREE.Float32BufferAttribute(aT,1));sg.setAttribute('aC',new THREE.Float32BufferAttribute(aC,3));
 const sm=stemMat();sm.userData.u={uG:{value:0},uTip:{value:new THREE.Vector3()}};
 const dm=patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),'attribute float aT;attribute vec3 aC;uniform float uG;uniform vec3 uTip;',
  'vec3 off=(position-aC)*clamp((uG-aT)*14.,0.,1.)*(1.-.3*aT);vec3 transformed=(aT<=uG?aC:uTip)+off;');dm.userData.u=sm.userData.u;
 const stem=new THREE.Mesh(sg,sm);stem.customDepthMaterial=dm;stem.castShadow=stem.receiveShadow=true;stem.frustumCulled=false;stem.matrixAutoUpdate=false;scene.add(stem);
 f.stem=stem;f.cv=cv;
 // daun sepanjang batang
 [.4,.58,.74,.88].forEach((u,k)=>{const pt=cv.getPointAt(u),tg=cv.getTangentAt(u),a=rnd()*6.28,out=V(Math.cos(a),0,Math.sin(a));
  const dir=tg.clone().multiplyScalar(.35).addScaledVector(out,.75).addScaledVector(Y,.25).normalize();
  const qq=new THREE.Quaternion().setFromAxisAngle(dir,rnd()*6.28).multiply(new THREE.Quaternion().setFromUnitVectors(Y,dir));
  const L=(o.hero?.5:.38)*(.8+rnd()*.3),g0=u*.95;
  addPart(leafPool,f,M4().compose(pt,qq,V(1,1,1)),[L,L,L],green,g0,g0+.3,g0+.1,g0+.8)});
 // dasar bunga + kelopak sepal
 f.rec=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshStandardMaterial({color:0x4f8a45,roughness:.6}));f.rec.matrixAutoUpdate=false;f.rec.castShadow=true;scene.add(f.rec);
 f.recM=M4().compose(f.hp.clone().addScaledVector(f.ax,-.03),q,V(R*.24,R*.2,R*.24));
 for(let k=0;k<5;k++){const m=Tm.clone().multiply(M4().makeRotationY(k*1.2566)).multiply(tmp.makeTranslation(0,-.02,R*.08));
  addPart(leafPool,f,m,[R*.2,R*.7,R*.7],green,.85,1.1,1.6,2.6,[.35,2.2])}
 // kelopak
 const lily=o.lily;let idx=0;
 const rings=lily?[[3,1.5,.06,1.15,.9],[3,1.35,.06,.85,1.05]]:[[3,.55,.03,.08],[4,.78,.05,.26],[5,1,.08,.5],[6,1.2,.1,.78],[7,1.4,.12,1.1]];
 rings.forEach((r,l)=>{const n=r[0],L=rings.length;
  for(let k=0;k<n;k++){const az=lily?l*1.047+k*2.094:idx*2.39996+l*.5,len=R*r[1];idx++;
   const base=Tm.clone().multiply(M4().makeRotationY(az)).multiply(tmp.makeTranslation(0,lily?0:.01*R,(lily?.04:.018*(1+l*1.4))*R/.3*.3));
   const c=new THREE.Color(lily?0xffffff:o.col).multiplyScalar(lily?1:.78+.22*l/(L-1));
   const g0=1+.07*l,og=lily?1.5+l*.25+k*.08:1.4+(L-1-l)*.14+k*.03;
   addPart(lily?lilyPool:rosePool,f,base,lily?[len,len*1.1,len]:[len,len,len],c,g0,g0+.4,og,og+(lily?1:.9),[r[2],r[3]])}});
 flowers.push(f);return f}

const C=V(0,2.5,0),Rd=1.1,cols=[0xe5527d,0xf4b8c8,0xc4204f,0xf7dccf,0xe98aa6],N=13;
mkFlower({hero:1,R:.32,col:0xdc3b69,T0:0,sp:1.1,hp:C.clone().add(V(0,Rd,0)),ax:V(0,1,0)});
for(let i=1;i<=N;i++){const ph=lerp(.4,1.38,Math.sqrt(i/N)),th=i*2.39996+.5,d=V(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)),lily=i%3==2;
 mkFlower({R:lily?.42:.26+rnd()*.06,lily,col:cols[i%5],T0:3.1+(i-1)*.45,sp:.75,hp:C.clone().addScaledVector(d,Rd),ax:d.clone().add(V(0,.25,0))})}
// daun hijau di tepi buket
const gf={T0:5.8,sp:1,G:M4(),ax:V(0,1,0),sp0:0,greens:1};flowers.push(gf);
for(let i=0;i<18;i++){const ph=lerp(1.25,1.9,rnd()),th=i*2.4+rnd(),d=V(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)),ax=d.clone().multiplyScalar(.8).add(V(0,.3,0)).normalize();
 const qq=new THREE.Quaternion().setFromAxisAngle(ax,rnd()*6.28).multiply(new THREE.Quaternion().setFromUnitVectors(Y,ax)),L=.5+rnd()*.25,g0=i/18*3.2;
 addPart(leafPool,gf,M4().compose(C.clone().addScaledVector(d,Rd-.1),qq,V(1,1,1)),[L,L,L],sage,g0,g0+.8,g0+.3,g0+1.3)}

/* ---------- pembungkus kertas ---------- */
const NJ=72,NI=20;
function mkSheet(col,rough){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((NJ+1)*(NI+1)*3),3));const ix=[];
 for(let i=0;i<NI;i++)for(let j=0;j<NJ;j++){const a=i*(NJ+1)+j;ix.push(a,a+NJ+1,a+1,a+1,a+NJ+1,a+NJ+2)}g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:rough,side:2}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.visible=false;scene.add(m);return m}
function fillSheet(m,k,pr,R,top){const a=m.geometry.attributes.position,W=6.2832*1.12*pr,th0=k*1.1;let n=0;
 for(let i=0;i<=NI;i++)for(let j=0;j<=NJ;j++){const s=i/NI,th=th0+j/NJ*W;
  const r=(.07+(R-.07)*Math.pow(s,1.3))*(1+(1-pr)*.5*s)*(1+.08*s*Math.sin(th*7+s*2.4+k));
  const y=-.1+(top+.1)*s+s*s*.12*Math.sin(th*3+k*2)*(s>.7?1:.3);a.setXYZ(n++,r*Math.cos(th),y,r*Math.sin(th))}
 a.needsUpdate=true;m.geometry.computeVertexNormals()}
const paperOut=mkSheet(0xe9a3b6,.8),paperIn=mkSheet(0xfbeee6,.7);

/* ---------- pita ---------- */
const bow=new THREE.Group(),ribMat=new THREE.MeshStandardMaterial({color:0xfff2f2,roughness:.32,metalness:.05});
const band=new THREE.Mesh(new THREE.TorusGeometry(.17,.025,8,40),ribMat);band.rotation.x=Math.PI/2;band.position.y=.2;
const loopC=new THREE.CatmullRomCurve3([V(0,0,0),V(.16,.1,0),V(.36,.13,0),V(.43,0,0),V(.36,-.13,0),V(.16,-.1,0)],true);
for(const sx of [1,-1]){const l=new THREE.Mesh(new THREE.TubeGeometry(loopC,40,.034,6,true),ribMat);l.scale.set(sx,1,.3);l.position.set(0,.2,.19);l.castShadow=true;bow.add(l);
 const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0,0,0),V(sx*.1,-.25,0),V(sx*.2,-.5,0)),20,.034,6),ribMat);tail.scale.z=.3;tail.position.set(0,.2,.2);bow.add(tail)}
const knot=new THREE.Mesh(new THREE.SphereGeometry(.06,12,10),ribMat);knot.position.set(0,.2,.2);bow.add(knot);bow.add(band);bow.visible=false;scene.add(bow);

/* ---------- kilau debu ---------- */
const NP=mobile?160:320,sp=new Float32Array(NP*3),spd=[],sparkG=new THREE.BufferGeometry();
for(let i=0;i<NP;i++){sp.set([(rnd()-.5)*5,rnd()*5,(rnd()-.5)*5],i*3);spd.push(.12+rnd()*.3)}
sparkG.setAttribute('position',new THREE.BufferAttribute(sp,3));
const sparks=new THREE.Points(sparkG,new THREE.PointsMaterial({size:.07,map:canvasTex(32,32,(x,w)=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,200,215,.6)');g.addColorStop(1,'rgba(255,200,215,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffc9d8}));
sparks.frustumCulled=false;scene.add(sparks);

/* ---------- kamera: [waktu, azimut°, elevasi°, jarak(x fit), target y] ---------- */
const KEYS=[[-1,10,3,.5,.5],[0,14,3,.5,.6],[1.5,24,6,.55,2],[3.4,44,10,.36,3.35],[6,70,12,.6,2.8],[8.5,110,12,.9,2.3],[10.5,170,13,1.05,2],[12.5,250,14,1.1,1.75],[15,345,12,1.08,1.7],[16,380,12,1.08,1.7]];
const cr=(a,b,c,d,u)=>.5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
function camAt(t){let i=1;while(i<KEYS.length-2&&t>KEYS[i+1][0])i++;const k=KEYS,u=cl((t-k[i][0])/(k[i+1][0]-k[i][0]));return[1,2,3,4].map(j=>cr(k[i-1][j],k[i][j],k[i+1][j],k[i+2][j],u))}
let fit=8;
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 const th=Math.tan(camera.fov*.00872665);fit=Math.max(5.4/2/th,3.5/2/(th*camera.aspect))}
addEventListener('resize',resize);resize();

/* ---------- pembaruan seluruh adegan pada waktu t (detik, skala 0..15) ---------- */
const flower0=flowers[0];
function update(t){
 const g=ez(seg(t,9.4,11.6)),tw=(1-g)*.9;
 for(const f of flowers){f.G.makeRotationY(tw);if(!f.hero&&!f.greens)f.G.multiply(tmp.makeRotationAxis(V(f.ax.z,0,-f.ax.x).normalize(),(1-g)*f.sp0));
  if(f.stem){const lf=(t-f.T0)/f.sp,u=ez(seg(lf,0,1)),uu=f.stem.material.userData.u;uu.uG.value=u;uu.uTip.value.copy(f.cv.getPointAt(Math.max(u,.001)));
   f.stem.matrix.copy(f.G);f.stem.visible=lf>0;
   f.rec.matrix.copy(f.G).multiply(f.recM).scale(sv.set(1,1,1).multiplyScalar(Math.max(1e-4,ez(seg(lf,.8,1.05)))));}}
 for(const p of parts){const f=p.f,lf=(t-f.T0)/f.sp,gr=Math.max(1e-4,ez(seg(lf,p.g0,p.g1))),o=ez(seg(lf,p.o0,p.o1));
  tmp.copy(f.G).multiply(p.m);if(p.tl)tmp.multiply(tmp2.makeRotationX(lerp(p.tl[0],p.tl[1],o)));
  tmp.scale(sv.set(p.sc[0]*gr,p.sc[1]*gr,p.sc[2]*gr));p.p.setMatrixAt(p.i,tmp);p.p.o[p.i]=o}
 for(const p of [rosePool,lilyPool,leafPool]){p.count=p.n;p.instanceMatrix.needsUpdate=true;p.oa.needsUpdate=true;if(p.instanceColor)p.instanceColor.needsUpdate=true}
 // kertas
 const pr=ez(seg(t,10.4,12.3));paperOut.visible=paperIn.visible=pr>.01;
 if(pr>.01){const top=lerp(.3,2.05,pr);fillSheet(paperOut,0,pr,1.2,top);fillSheet(paperIn,1,pr,1.28,top+.14)}
 // pita
 const bp=seg(t,12,12.9);bow.visible=bp>0;const bs=bp<=0?0:1+Math.sin(bp*3.1416)*.25-(1-ez(bp))*1;bow.scale.setScalar(Math.max(1e-3,ez(bp)*(1+.18*Math.sin(bp*3.14))));
 // debu
 const sa=sparks.geometry.attributes.position;for(let i=0;i<NP;i++){const y=(sp[i*3+1]+t*spd[i])%5;sa.setXYZ(i,sp[i*3]+Math.sin(t*.7+i)*.15,y-.5,sp[i*3+2])}
 sa.needsUpdate=true;sparks.material.opacity=.35+.4*seg(t,0,1.5);
 // kamera
 const c=camAt(t),az=c[0]*.017453,el=c[1]*.017453,d=c[2]*fit;
 camera.position.set(Math.sin(az)*Math.cos(el)*d,c[3]+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);camera.lookAt(0,c[3],0);
 rim.intensity=1.4+.4*Math.sin(t*2);
 $('#fade').style.opacity=Math.max(seg(t,14.65,15),1-seg(t,0,.3)).toFixed(3);
}

/* ---------- audio (Web Audio) & jam animasi ---------- */
const AC=window.AudioContext||window.webkitAudioContext;
let ac,buf,gain,src,t0=0,D=15.07,mode='idle',muted=false,pt0=0,frozen=null;
const q=new URLSearchParams(location.search);if(q.has('t'))frozen=parseFloat(q.get('t'));
async function loadAudio(){try{ac=new AC();const r=await fetch('audio/lagu.mp3');buf=await ac.decodeAudioData(await r.arrayBuffer());D=buf.duration;gain=ac.createGain();gain.connect(ac.destination)}catch(e){buf=null;toast('Musik tidak dapat dimuat. Buka lewat server web agar suara aktif.')}}
function toast(m){const e=$('#toast');e.textContent=m;e.hidden=false;setTimeout(()=>e.hidden=true,4500)}
function play(){if(buf){if(src){try{src.stop()}catch(e){}}src=ac.createBufferSource();src.buffer=buf;src.loop=true;src.connect(gain);src.start();t0=ac.currentTime}pt0=performance.now();mode='run'}
function now(){if(mode!=='run')return 0;if(buf)return(((ac.currentTime-t0-(ac.outputLatency||0))%D)+D)%D;return((performance.now()-pt0)/1000)%D}
function setMute(m){muted=m;if(gain)gain.gain.value=m?0:1;const b=$('#mute');b.textContent=m?'Unmute':'Mute';b.setAttribute('aria-label',m?'Nyalakan suara':'Matikan suara')}
const ready=loadAudio();
$('#go').onclick=async()=>{await ready;if(ac)await ac.resume();play();$('#start').classList.add('hide');$('#ui').hidden=false};
$('#again').onclick=async()=>{if(ac)await ac.resume();play()};
$('#mute').onclick=()=>setMute(!muted);
if(frozen!==null){$('#start').classList.add('hide');}

/* ---------- loop render ---------- */
let acc=0,nf=0,last=performance.now();
function frame(){requestAnimationFrame(frame);const tn=now(),t=(frozen!==null?frozen:tn)*15/D;update(t);renderer.render(scene,camera);
 const n=performance.now();acc+=n-last;last=n;if(++nf==90){if(acc/90>26&&dpr>1){dpr=Math.max(1,dpr-.25);renderer.setPixelRatio(dpr)}acc=nf=0}}
window.__bouquet={update:t=>{frozen=t*D/15}};
frame();
