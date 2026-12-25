// Shared mesh helpers, the room, the robot, and the web pieces.
const T=THREE, K={wall:0xf4dfae,teal:0x2a9d8f,deep:0x1c5f63,wood:0xc98f5e,dark:0x24404a,ink:0x18303a,cream:0xfff1d6,coral:0xff7b54,sun:0xffc94d,grey:0x9fb0b3,green:0x3f9b57,white:0xffffff};
const mat=(c,o={})=>{const m=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),flatShading:!o.smooth,roughness:.8});if(o.glow)m.emissive=new T.Color(c).convertSRGBToLinear().multiplyScalar(o.glow);return m};
const put=(g,geo,c,x=0,y=0,z=0,o)=>{const m=new T.Mesh(geo,c.isMaterial?c:mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const B=(g,w,h,d,x,y,z,c,o)=>put(g,new T.BoxGeometry(w,h,d),c,x,y,z,o);
const Y=(g,a,b,h,n,x,y,z,c,o)=>put(g,new T.CylinderGeometry(a,b,h,n),c,x,y,z,o);
const O=(g,r,x,y,z,c,o={})=>put(g,o.low?new T.IcosahedronGeometry(r,1):new T.SphereGeometry(r,18,14),c,x,y,z,{smooth:!o.low,...o});
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g};
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.redraw=f=>{(f||draw)(c.getContext('2d'),w,h);t.needsUpdate=true};t.redraw();return t}
const flat=t=>new T.MeshBasicMaterial({map:t});
const F=(s,w=700)=>`${w} ${s}px "Baloo 2","Be Vietnam Pro",sans-serif`;
function wrap(x,s,l,t,w,h){let a='';for(const k of s.split(' ')){if(x.measureText(a+k).width>w&&a){x.fillText(a,l,t);t+=h;a=''}a+=k+' '}x.fillText(a,l,t);return t+h}
const SCR={x:2,y:2.05,z:-4.86,w:4.4,h:2.475}, textures=[];

function buildRoom(S){
 const r=grp(S);
 B(r,12,.2,10,0,-.1,0,K.wood);for(let i=0;i<9;i++)B(r,.02,.01,10,-5.2+i*1.3,.004,0,0xa87043);
 B(r,14,.2,8,0,-.12,9,0x6f8f86);
 B(r,12,3.8,.2,0,1.9,-5,K.wall);B(r,12,1,.06,0,.5,-4.88,K.teal);
 B(r,.2,3.8,10,6,1.9,0,K.wall);B(r,.06,1,10,5.88,.5,0,K.teal);
 B(r,.2,1.1,10,-6,.55,0,K.teal);B(r,.2,.6,10,-6,3.5,0,K.wall);[-5,-1.7,1.7,5].forEach(z=>B(r,.2,2.2,.5,-6,2.1,z,K.wall));
 const sky=tex(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fd8ee');g.addColorStop(1,'#e9f8e4');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#79bd84';x.beginPath();x.ellipse(60,130,90,30,0,0,7);x.ellipse(200,130,90,42,0,0,7);x.fill()});
 const s=put(r,new T.PlaneGeometry(11,4),flat(sky),-7.2,2,0);s.rotation.y=Math.PI/2;s.castShadow=false;
 [-3.35,0,3.35].forEach(z=>{B(r,.08,2.2,.06,-5.95,2.1,z,K.cream);B(r,.08,.06,2.9,-5.95,2.1,z,K.cream)});
 [-3.6,3.6].forEach(x=>B(r,4.8,3.8,.2,x,1.9,5,K.deep));B(r,2.4,1.1,.2,0,3.25,5,K.deep);
 B(r,.14,2.75,.34,-1.22,1.37,5,K.sun);B(r,.14,2.75,.34,1.22,1.37,5,K.sun);B(r,2.58,.14,.34,0,2.75,5,K.sun);
 const sg=tex(1024,240,(x,w,h)=>{x.fillStyle='#fff8e8';x.fillRect(0,0,w,h);x.fillStyle='#10292e';x.font=F(180);x.textAlign='center';x.fillText('STEM LAB',w/2,180)});textures.push(sg);
 B(r,2.9,.72,.1,0,3.33,5.16,K.coral);const sm=put(r,new T.PlaneGeometry(2.72,.6),flat(sg),0,3.33,5.22);sm.castShadow=false;
 [-2.6,2.6].forEach(x=>{Y(r,.32,.24,.5,8,x,.25,6,K.coral);for(let i=0;i<5;i++)O(r,.28,x+Math.cos(i*1.3)*.2,.75+i*.13,6+Math.sin(i*1.3)*.2,K.green,{low:1})});
 const doors=[-1,1].map(d=>{const p=grp(r,d*1.14,0,5);B(p,1.12,2.66,.1,-d*.57,1.34,0,K.teal);B(p,.6,1,.12,-d*.57,1.8,0,0xbfeaf0);B(p,.06,.5,.2,-d*1.02,1.2,0,K.sun);return p});
 // screen wall
 B(r,SCR.w+.3,SCR.h+.3,.12,SCR.x,SCR.y,SCR.z-.04,K.ink);B(r,SCR.w+.5,.16,.4,SCR.x,.7,-4.7,K.dark);[-1.9,1.9].forEach(x=>B(r,.16,.7,.3,SCR.x+x,.33,-4.65,K.dark));
 // robotics table
 const t=grp(r,-2.6,0,-1.2);B(t,3.1,.12,1.35,0,.84,0,0xe8b57c);B(t,2.9,.12,1.15,0,.72,0,K.deep);[[-1.35,-.5],[1.35,-.5],[-1.35,.5],[1.35,.5]].forEach(p=>B(t,.13,.72,.13,p[0],.36,p[1],K.ink));
 Y(t,.52,.58,.08,12,0,.94,.05,K.ink);Y(t,.46,.46,.02,12,0,.99,.05,K.sun);
 const tb=grp(t,1.02,1.14,.02);tb.rotation.set(-.3,-.35,0);B(tb,.56,.4,.03,0,0,0,K.ink);const tt=tex(280,200,(x,w,h)=>{x.fillStyle='#2a9d8f';x.fillRect(0,0,w,h);x.fillStyle='#fff8e8';x.font=F(44);x.fillText('EdTech',24,58);[['#ffc94d',190],['#ff7b54',130],['#fff8e8',230]].forEach((b,i)=>{x.fillStyle=b[0];x.fillRect(24,84+i*34,b[1],22)})});textures.push(tt);const tp=put(tb,new T.PlaneGeometry(.5,.34),flat(tt),0,0,.02);tp.castShadow=false;B(t,.3,.05,.2,1.02,.92,-.06,K.dark);
 [[K.coral,0],[K.teal,.08],[K.sun,.16]].forEach((b,i)=>{const m=B(t,.46,.07,.32,-1.12,.94+b[1],-.3,b[0]);m.rotation.y=i*.2});
 B(t,.42,.05,.26,-.98,.925,.32,K.green);B(t,.12,.05,.12,-1.02,.97,.32,K.ink);B(t,.06,.05,.16,-.86,.97,.32,K.sun);
 [[.72,.42,K.coral],[.88,.42,K.sun],[.8,.42,K.teal]].forEach((b,i)=>B(t,.15,.15,.15,b[0],i==2?1.05:.9+.075,b[1],b[2]));
 const ge=put(t,new T.TorusGeometry(.12,.045,6,10),K.grey,1.25,.95,.42);ge.rotation.x=Math.PI/2;
 // pegboard and shelves behind the table
 B(r,3.2,1.5,.08,-3,2.15,-4.86,0xdca36a);[[-4.1,2.4],[-3.5,2.1],[-2.9,2.45],[-2.3,2.1]].forEach((p,i)=>{B(r,.09,.55,.07,p[0],p[1],-4.78,[K.coral,K.teal,K.sun,K.deep][i]);B(r,.24,.15,.09,p[0],p[1]+.3,-4.78,K.grey)});
 B(r,3.2,.08,.45,-3,1.15,-4.68,K.ink);for(let i=0;i<11;i++)B(r,.13,.32+(i*7%4)*.05,.26,-4.4+i*.17,1.38,-4.68,[K.coral,K.cream,K.teal,K.sun][i%4]);O(r,.22,-2,1.42,-4.68,0x5bb7c7,{low:1});
 for(let i=0;i<3;i++){const b=B(r,.8,.6,.55,5.4,.3+i*.6,-1+i*.1,[K.sun,K.coral,K.cream][i]);b.rotation.y=i*.15}
 Y(r,.32,.24,.5,8,-5.2,.25,-4.2,K.coral);for(let i=0;i<6;i++)O(r,.32,-5.2+Math.cos(i*1.3)*.25,.8+i*.16,-4.2+Math.sin(i*1.3)*.25,K.green,{low:1});
 const rug=Y(r,1.9,1.9,.02,28,.3,.012,.6,K.deep);const rg=Y(r,1.6,1.6,.02,28,.3,.018,.6,0x4fb3a5);
 [[-2.6,-1.2],[2,-1.6]].forEach(p=>{Y(r,.015,.015,.8,5,p[0],3.4,p[1],K.ink);const l=put(r,new T.ConeGeometry(.4,.34,10,1,true),K.coral,p[0],2.95,p[1]);l.material.side=T.DoubleSide;const u=O(r,.12,p[0],2.86,p[1],K.sun,{glow:.9});u.castShadow=l.castShadow=false});
 B(r,12,.12,10,0,3.86,0,K.cream).castShadow=false;
 return {doors};
}

// A Burst owns pieces that sit at home and fly to camera-space targets.
class Burst{
 constructor(S){this.S=S;this.L=[];this.p=0;this.goal=0}
 add(g,o={}){g.updateMatrixWorld(true);const hp=new T.Vector3(),hq=new T.Quaternion(),hs=new T.Vector3();g.matrixWorld.decompose(hp,hq,hs);this.S.add(g);g.position.copy(hp);g.quaternion.copy(hq);g.scale.copy(hs);
  this.L.push({g,hp,hq,hs,tp:new T.Vector3(),tq:new T.Quaternion(),ax:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),d:Math.random()*.16,sp:.15+Math.random()*.35,...o});return g}
}
function buildRobot(S,at,k){
 const R=grp(null,at.x,at.y,at.z);R.scale.setScalar(k);R.rotation.y=.12;const b=new Burst(S),items=[];
 const pc=(x,y,z,o,f)=>{const g=grp(R,x,y,z);f(g);items.push([g,o||{}]);return g};
 pc(0,.95,0,{key:0,big:1.15},g=>{B(g,1.05,.68,.75,0,0,0,K.cream);B(g,.86,.42,.06,0,0,.39,K.ink);[-.2,.2].forEach(x=>{Y(g,.1,.1,.06,12,x,.02,.43,0x7ff0dc,{glow:.7}).rotation.x=Math.PI/2})});
 pc(0,1.43,0,0,g=>{Y(g,.03,.03,.28,6,0,0,0,K.ink);O(g,.09,0,.18,0,K.coral,{low:1})});
 pc(0,.57,0,0,g=>Y(g,.2,.2,.14,8,0,0,0,K.ink));
 pc(0,.05,.38,{key:3,big:1.2},g=>{B(g,1.15,1.05,.07,0,0,0,K.teal);B(g,.7,.42,.05,0,.12,.05,K.cream);[-.2,0,.2].forEach((x,i)=>B(g,.1,.1,.05,x,.12,.09,i==1?K.coral:K.ink))});
 pc(0,0,-.38,0,g=>B(g,1.15,1.05,.07,0,0,0,K.teal));[-1,1].forEach(s=>{pc(s*.55,.27,0,0,g=>B(g,.07,.5,.7,0,0,0,K.teal));pc(s*.55,-.26,0,0,g=>B(g,.07,.5,.7,0,0,0,K.teal))});pc(0,.5,0,0,g=>B(g,1.03,.07,.7,0,0,0,K.deep));
 pc(0,.15,0,{key:1,big:1.25},g=>{g.rotation.x=.6;B(g,.95,.06,.62,0,0,0,K.green);B(g,.28,.09,.28,-.08,.07,0,K.ink);B(g,.14,.12,.16,.3,.08,-.14,K.grey);B(g,.12,.08,.2,-.36,.07,.12,K.sun);B(g,.24,.06,.07,.24,.06,.2,K.cream)});
 pc(0,-.2,0,{key:2,big:1.2},g=>{B(g,.8,.32,.42,0,0,0,K.sun);B(g,.12,.33,.43,-.26,0,0,K.ink);B(g,.07,.18,.18,.43,0,0,K.grey)});
 [-1,1].forEach(s=>{pc(s*.74,.32,0,0,g=>O(g,.18,0,0,0,K.ink,{low:1}));pc(s*.75,0,0,0,g=>B(g,.2,.48,.22,0,0,0,K.cream));pc(s*.75,-.42,0,s>0?{key:4,big:1.7}:0,g=>{Y(g,.13,.13,.2,8,0,.08,0,K.ink).rotation.z=Math.PI/2;B(g,.06,.24,.16,-.09,-.12,0,K.coral);B(g,.06,.24,.16,.09,-.12,0,K.coral)})});
 pc(0,-.75,0,0,g=>B(g,.9,.3,.72,0,0,0,K.ink));
 [-1,1].forEach(s=>pc(s*.56,-.93,0,s>0?{key:5,big:1.45}:0,g=>{const w=grp(g);w.rotation.z=Math.PI/2;Y(w,.33,.33,.22,14,0,0,0,K.dark);Y(w,.17,.17,.25,8,0,0,0,K.coral)}));
 for(let i=0;i<30;i++)pc((Math.random()-.5)*.6,(Math.random()-.5)*.6,0,{hide:1},g=>{const c=[K.grey,K.sun,K.coral,K.teal][i%4],n=i%5;n==0?put(g,new T.TorusGeometry(.13,.05,6,9),c):n==1?Y(g,.1,.1,.07,6,0,0,0,c):n==2?(Y(g,.035,.035,.24,6,0,0,0,c),Y(g,.09,.09,.06,6,0,.13,0,c)):n==3?B(g,.22,.05,.12,0,0,0,c):B(g,.13,.13,.13,0,0,0,c)});
 R.updateMatrixWorld(true);items.forEach(i=>b.add(i[0],i[1]));return b;
}
function buildWeb(S,st){
 const b=new Burst(S),nx=9,ny=5,w=SCR.w/nx,h=SCR.h/ny,m=flat(st);m.side=T.DoubleSide;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,(i+u.getX(k))/nx,(j+u.getY(k))/ny);const e=new T.Mesh(g,m);e.position.set(SCR.x+(i-(nx-1)/2)*w,SCR.y+(j-(ny-1)/2)*h,SCR.z+.05);b.add(e,{small:.55,tile:1})}
 const pan=(c,f)=>{const g=grp();B(g,1.1,.74,.08,0,0,0,c);B(g,1.1,.13,.1,0,.32,.005,K.ink);[K.coral,K.sun,K.teal].forEach((q,i)=>B(g,.05,.05,.02,-.47+i*.08,.32,.06,q));f(g);return g};
 const L=[
 pan(K.cream,g=>{B(g,.4,.42,.03,-.27,-.05,.05,K.teal);B(g,.45,.08,.03,.25,.1,.05,K.ink);B(g,.45,.05,.03,.25,-.02,.05,K.grey);B(g,.24,.1,.04,.15,-.17,.05,K.coral)}),
 pan(K.dark,g=>[[.3,K.sun],[.55,K.cream],[.42,0x7ff0dc],[.6,K.cream],[.25,K.coral]].forEach((q,i)=>B(g,q[0],.045,.03,-.44+q[0]/2+(i%3?.08:0),.17-i*.105,.05,q[1]))),
 (()=>{const g=grp();[K.teal,K.cream,K.coral].forEach((c,i)=>Y(g,.38,.38,.2,18,0,.25-i*.25,0,c));return g})(),
 (()=>{const g=grp();[-1,1].forEach(s=>{const p=B(g,.52,.05,.66,s*.26,0,0,K.cream);p.rotation.z=s*.22;const q=B(g,.55,.05,.7,s*.27,-.05,0,K.coral);q.rotation.z=s*.22});g.children.forEach(c=>c.rotation.x=0);return g})(),
 (()=>{const g=grp();put(g,new T.TorusGeometry(.28,.07,8,20),K.sun);const a=O(g,.24,0,0,0,0xbfeaf0);a.scale.z=.2;const h=B(g,.12,.42,.12,.33,-.38,0,K.ink);h.rotation.z=.72;return g})(),
 (()=>{const g=grp();Y(g,.17,.17,.6,10,0,0,0,K.cream);put(g,new T.ConeGeometry(.17,.28,10),K.coral,0,.44,0);O(g,.09,0,.1,.13,0x5bb7c7);[0,1,2].forEach(i=>{const f=B(g,.05,.24,.2,Math.cos(i*2.1)*.2,-.24,Math.sin(i*2.1)*.2,K.teal);f.rotation.y=-i*2.1+Math.PI/2});put(g,new T.ConeGeometry(.1,.25,8),K.sun,0,-.42,0,{glow:.6}).rotation.x=Math.PI;g.rotation.z=-.4;return g})()];
 L.forEach((g,i)=>{g.position.set(SCR.x+(i%3-1)*1.3,SCR.y+(i<3?.5:-.5),SCR.z+.06);b.add(g,{key:i,hide:1,big:.62})});return b;
}
