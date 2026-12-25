{
const $=i=>document.getElementById(i),app=$('app'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
const S=new T.Scene();S.background=new T.Color(0x9fd6dc).convertSRGBToLinear();const C=new T.PerspectiveCamera(55,1,.1,60);S.add(C);
S.add(new T.HemisphereLight(0xfff6e4,0x8fa08a,.62));
const sun=new T.DirectionalLight(0xffe2b0,.62);sun.position.set(-9,8,5);sun.target.position.set(0,0,-1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);
const fill=new T.DirectionalLight(0xffffff,.28);fill.position.set(2,3,8);S.add(fill);
const {doors}=buildRoom(S);

// Projects shown on the big screen. Names come from the brief; details need the owner's check.
const P=[
{t:'UniLearn',k:'Tự học lập trình',s:'Hệ thống tự học lập trình trực tuyến cho sinh viên UEd.',c:'#1c5f63',a:'#ffc94d'},
{t:'EaseMark',k:'Quản lý điểm',s:'Ứng dụng quản lý điểm cho nhà trường.',c:'#a83f22',a:'#fff1d6'},
{t:'Web đánh giá học sinh',k:'Quy trình trường học',s:'Ứng dụng web hỗ trợ chấm và theo dõi điểm học sinh.',c:'#234a86',a:'#7ff0dc'}];
let pi=0;
const slide=(x,w,h)=>{const p=P[pi];x.fillStyle=p.c;x.fillRect(0,0,w,h);x.fillStyle='#ffffff14';x.beginPath();x.arc(w*.86,h*.95,430,0,7);x.fill();
 x.textAlign='left';x.fillStyle=p.a;x.font=F(34,600);x.fillText(p.k,70,150);x.fillStyle='#fff';x.font=F(p.t.length>10?72:104);const y=wrap(x,p.t,70,p.t.length>10?240:262,500,78);x.font='500 31px "Be Vietnam Pro",sans-serif';wrap(x,p.s,70,y+6,470,46);
 x.fillStyle='#fff8e8';x.fillRect(620,120,590,440);x.fillStyle='#10292e';x.fillRect(620,120,590,46);['#ff7b54','#ffc94d','#2a9d8f'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(648+i*30,143,9,0,7);x.fill()});
 if(pi==0){x.fillStyle='#24404a';x.fillRect(645,190,330,345);['#ffc94d','#fff','#7ff0dc','#fff','#ff7b54','#fff','#7ff0dc'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(668+(i%3)*24,215+i*43,[150,220,190,130,200,170,90][i],15)});x.fillStyle=p.c;x.fillRect(1000,190,185,90);x.fillStyle=p.a;x.fillRect(1000,300,185,60);x.fillStyle='#cfdcd4';x.fillRect(1000,380,185,155)}
 else if(pi==1){for(let r=0;r<7;r++)for(let c=0;c<5;c++){x.fillStyle=r?(c==4?'#ffc94d':r%2?'#efe3c8':'#e2d2ae'):p.c;x.fillRect(645+c*109,190+r*50,103,43)}}
 else{[120,210,165,260,225,300].forEach((q,i)=>{x.fillStyle=i==5?'#ff7b54':p.c;x.fillRect(660+i*88,530-q,60,q)});x.fillStyle='#10292e';x.fillRect(645,532,540,5)}
 x.fillStyle='#fffc';x.font='400 22px "Be Vietnam Pro",sans-serif';x.fillText('Hình minh họa, sẽ thay bằng ảnh chụp thật',620,600);P.forEach((_,i)=>{x.fillStyle=i==pi?p.a:'#fff5';x.fillRect(70+i*62,640,50,9)})};
const st=tex(1280,720,slide);textures.push(st);
const robot=buildRobot(S,{x:-2.6,y:1.62,z:-1.15},.5),web=buildWeb(S,st),bursts=[robot,web];
const D={robot:[['Đầu cảm biến','Đọc tín hiệu cảm biến'],['Mạch điều khiển','Lập trình điều khiển'],['Pin','Mạch điện và nguồn'],['Khung thân','Thiết kế cơ khí'],['Tay gắp','Cơ cấu và servo'],['Bánh xe','Điều khiển chuyển động']],
web:[['Cửa sổ web','Giao diện'],['Mã nguồn','Backend và API'],['Kho dữ liệu','Cơ sở dữ liệu'],['Quyển sách','Trải nghiệm học tập'],['Kính lúp','Kiểm thử và sửa lỗi'],['Tên lửa','Đưa lên mạng']]};
const WIDE=[[-.55,.58],[.02,.68],[.58,.52],[-.7,-.02],[-.12,.1],[.44,-.02]],TALL=[[-.5,.62],[.5,.55],[-.45,.24],[.5,.14],[-.5,-.12],[.48,-.24]];

const dim=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({color:0x04161a,transparent:true,opacity:0,depthWrite:false}));dim.visible=false;C.add(dim);
const cast=NPC.map(n=>{const g=n.b();S.add(g);return g});let who=1;
// Portraits for the boxed dialogue style
const faces=(()=>{const c=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(392,392,false);r.outputEncoding=T.sRGBEncoding;const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0xb9a58a,.8));const d=new T.DirectionalLight(0xfff0d8,.55);d.position.set(-2,3,4);s.add(d);const k=new T.PerspectiveCamera(30,1,.1,20);
 const o=NPC.map(n=>{const g=n.b();g.tick(1,true);g.rotation.y=.25;s.add(g);k.position.set(0,1.2,2.7);k.lookAt(0,1.08,0);r.render(s,k);const u=c.toDataURL();s.remove(g);return u});r.dispose();r.forceContextLoss();return o})();

const V=(x,y,z)=>new T.Vector3(x,y,z);
const st8={
door:{p:V(0,1.75,9.4),l:V(0,1.85,5),n:V(.8,0,1.2),q:0},
hi:{p:V(0,1.5,3.7),l:V(.1,1.3,0),n:V(.85,0,1.25),q:0,t:()=>`Chào bạn, mình là ${NPC[who].n}! Đây là phòng STEM Lab. Đi theo mình nhé, bên trong có hai chỗ bạn nhất định phải xem.`,c:[['Tới bàn robotics','table']]},
table:{p:V(-2.2,1.85,1.75),l:V(-2.1,1.38,-1.2),n:V(-.55,0,-.9),q:1,t:'Đây là bàn robotics và EdTech. Bạn thử nhấn vào con robot ở giữa bàn xem, đừng lo, nó ráp lại được!',c:[['Rã robot','boom']]},
boom:{p:V(-2.2,1.85,1.75),l:V(-2.1,1.38,-1.2),n:V(-.55,0,-.9),q:1,b:robot,t:'Mỗi mảnh là một kỹ năng robotics. Nhấn vào bảng để xem đã làm gì, xong thì hủy rã nhé.',c:[['Hủy rã','back']]},
back:{p:V(-2.2,1.85,1.75),l:V(-2.1,1.38,-1.2),n:V(-.55,0,-.9),q:1,t:'Lành lặn như cũ! Giờ mình qua màn hình lớn phía sau nhé, ở đó có các dự án web.',c:[['Tới màn hình lớn','screen'],['Rã lại lần nữa','boom']]},
screen:{p:V(2.35,1.8,-.7),l:V(2.35,1.6,-4.9),n:V(4.7,0,-4.2),q:2,t:()=>`Dự án ${pi+1} trên ${P.length}: ${P[pi].t}. Chuyển slide để xem tiếp, hoặc rã nó ra để xem kỹ năng web phía sau.`,c:[['Rã dự án','wboom'],['Slide tiếp','>'],['Kết thúc tour','end']]},
wboom:{p:V(2.35,1.8,-.7),l:V(2.35,1.6,-4.9),n:V(4.7,0,-4.2),q:2,b:web,t:'Đằng sau một trang web là từng này thứ. Nhấn vào bảng nào bạn muốn xem kỹ.',c:[['Hủy rã','screen']]},
end:{p:V(.4,1.5,2.6),l:V(.3,1.25,-1),n:V(1.05,0,.4),q:3,t:'Hết một vòng rồi, cảm ơn bạn đã ghé! Chỗ này sẽ đặt CV và thông tin liên hệ.',c:[['Đi lại từ đầu','door']]},
cast:{p:V(0,1.35,4.5),l:V(0,.72,0),q:0}};
const Q=['Vào phòng STEM Lab','Khám phá bàn robotics','Xem dự án trên màn hình lớn','Hoàn thành chuyến tham quan'];
let cur='door',prev='hi',from=null,mt=1,open=0,full='',typed=0,typing=false,W=0,H=0,cards=[],exp=-1;
const cp=st8.door.p.clone(),cl=st8.door.l.clone(),np=V(.85,0,1.25);

function say(s){full=s;typed=still?s.length:0;typing=!still;$('tx').textContent=still?s:'';$('nm').textContent=NPC[who].n;$('face').src=faces[who];$('talk').hidden=false}
function layout(b,s){const f=C.clone(false);f.position.copy(s.p);f.up.set(0,1,0);f.lookAt(s.l);f.updateMatrixWorld();const tv=Math.tan(C.fov*Math.PI/360),th=tv*C.aspect,tall=C.aspect<1,U=tall?TALL:WIDE,far=b==web?2.3:1.75;let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 b.L.forEach((q,i)=>{const k=q.key!=null,dp=k?1.35:far*(.82+rnd()*.16),u=k?U[q.key][0]:(rnd()*2-1)*1.02,v=k?U[q.key][1]:rnd()*1.65-.72;q.tp.set(u*dp*th,v*dp*tv,-dp).applyMatrix4(f.matrixWorld);
  const e=k?new T.Euler((rnd()-.5)*.9+.25,(rnd()-.5)*1.1,(rnd()-.5)*.9):new T.Euler(rnd()*6,rnd()*6,rnd()*6);if(q.tile)e.set((rnd()-.5)*2,(rnd()-.5)*2,rnd()*6);q.tq.setFromEuler(e).premultiply(f.quaternion);q.ts=(q.big||1)*(q.small||1)*(k?(tall?.42:.6):1)});b.dp=far}
function showCards(b){$('cards').textContent='';cards=[];exp=-1;if(!b)return;const L=b==robot?D.robot:D.web;app.classList.toggle('web',b==web);L.forEach((d,i)=>{const e=document.createElement('button');e.className='card';e.setAttribute('aria-expanded','false');const a=document.createElement('span'),t=document.createElement('b'),m=document.createElement('em');a.textContent=d[0];t.textContent=d[1];m.textContent='Nội dung mẫu: việc bạn đã làm, kèm ảnh, video hoặc code.';e.append(t,a,m);e.onclick=()=>{exp=exp==i?-1:i;cards.forEach((c,j)=>c.setAttribute('aria-expanded',j==exp))};$('cards').append(e);cards.push(e)})}
function buttons(){const s=st8[cur];$('pick').textContent='';(s.c||[]).forEach(c=>{const b=document.createElement('button');b.textContent=c[0];b.onclick=()=>c[1]=='>'?next():go(c[1]);$('pick').append(b)})}
function next(){pi=(pi+1)%P.length;st.redraw();say(st8.screen.t());}
function go(k){const s=st8[k];if(k=='cast'&&cur!='cast')prev=cur=='door'?'door':cur;cur=k;from={p:cp.clone(),l:cl.clone(),n:np.clone()};mt=still?1:0;bursts.forEach(b=>b.goal=0);if(s.b){layout(s.b,s);s.b.goal=1}showCards(s.b);
 $('title').hidden=k!='door';$('cast').hidden=k!='cast';$('quest').hidden=k=='door'||k=='cast';$('opts').hidden=false;$('npc').textContent=k=='cast'?'Quay lại':'Chọn nhân vật';
 if(k!='door'&&k!='cast')open=1;if(k=='door')open=0;
 $('quest').innerHTML=`<b>${Q[s.q]}</b>`+Q.map((_,i)=>`<i class="${i<=s.q?'d':''}"></i>`).join('');buttons();if(s.t)say(typeof s.t=='function'?s.t():s.t);else $('talk').hidden=true}
NPC.forEach((n,i)=>{const b=document.createElement('button');b.className='who';b.innerHTML=`<b>${n.n}</b>${n.d}`;b.setAttribute('aria-pressed',i==who);b.onclick=()=>{who=i;[...$('cast').children].forEach((c,j)=>c.setAttribute('aria-pressed',j==i))};$('cast').append(b)});
$('go').onclick=()=>go('hi');$('npc').onclick=()=>go(cur=='cast'?prev:'cast');$('box').onclick=()=>app.classList.toggle('rpg');
$('talk').onclick=()=>{typed=full.length};
const ray=new T.Raycaster();const hitR=e=>{const r=$('c').getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),C);return ray.intersectObjects(robot.L.map(q=>q.g),true).length>0};
const can=()=>cur=='table'||cur=='back';$('c').onclick=e=>{if(can()&&hitR(e))go('boom');else if(cur=='door')go('hi')};
let mx=0,my=0;app.onpointermove=e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5;$('c').style.cursor=can()&&hitR(e)?'pointer':''};

const c01=x=>Math.min(1,Math.max(0,x)),io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,4),v=V(0,0,0),tq=new T.Quaternion();let last=0,clock=0;
function frame(ms){let dt=Math.min(.05,(ms-last)/1000);last=ms;step(dt);requestAnimationFrame(frame)}
function step(dt){clock+=dt;const t=still?1:clock,w=app.clientWidth,h=app.clientHeight,s=st8[cur];
 if(w!=W||h!=H){W=w;H=h;R.setSize(w,h,false);C.aspect=w/h;C.fov=Math.min(82,2*Math.atan(Math.tan(27.5*Math.PI/180)*Math.max(1,1.35/C.aspect))*180/Math.PI);C.updateProjectionMatrix();st8.screen.p.z=st8.wboom.p.z=C.aspect<.8?2:-.7;st8.screen.l.x=st8.screen.p.x=st8.wboom.l.x=st8.wboom.p.x=C.aspect<.8?2:2.35;if(s.b)layout(s.b,s)}
 if(mt<1){mt=c01(mt+dt/(from.p.distanceTo(s.p)>2?2.2:1));const e=io(mt);cp.lerpVectors(from.p,s.p,e);cl.lerpVectors(from.l,s.l,e);if(s.n)np.lerpVectors(from.n,s.n,e)}else{cp.copy(s.p);cl.copy(s.l);if(s.n)np.copy(s.n)}
 const mv=still?0:1;C.position.copy(cp);if(mt<1)C.position.y+=Math.abs(Math.sin(mt*from.p.distanceTo(s.p)*2.2))*.035*mv;C.lookAt(v.copy(cl));C.rotateY(-mx*.07*mv*(s.b?0:1));C.rotateX(-my*.05*mv*(s.b?0:1));C.updateMatrixWorld();
 doors.forEach((d,i)=>{const g=open*1.75*(i?1:-1);d.rotation.y+=(g-d.rotation.y)*(still?1:Math.min(1,dt*3))});
 let dp=0;bursts.forEach(b=>{b.p=still?b.goal:c01(b.p+Math.sign(b.goal-b.p)*dt/(b.goal?2:1.5));if(Math.abs(b.goal-b.p)<.01)b.p=b.goal;const lift=b==robot?io(c01(b.p/.3)):0,sh=b.p>.05&&b.p<.32?Math.sin(clock*70)*.012:0;
  b.L.forEach((q,i)=>{const e=b.p<=.28?0:out(c01((b.p-.28-q.d)/.56));q.g.position.lerpVectors(q.hp,q.tp,e);q.g.position.y+=lift*.32*(1-e)+Math.sin(e*Math.PI)*.12+Math.sin(t*q.sp*3+i)*.018*e*mv;q.g.position.x+=sh*(1-e);
   q.g.quaternion.copy(q.hq).slerp(q.tq,e);tq.setFromAxisAngle(q.ax,(1-e)*e*14+(q.key==null?t*q.sp*e*mv:Math.sin(t*.7+i)*.16*e*mv));q.g.quaternion.multiply(tq);
   const z=(q.hide?e:1)*(1+(((q.ts||1)*(q.key!=null&&exp==q.key?1.25:1))-1)*e);q.g.scale.copy(q.hs).multiplyScalar(Math.max(.0001,z))});
  if(b.p>dp){dp=b.p;dim.position.z=-(b.dp||2)*1.03}});
 dim.visible=dp>.02;dim.material.opacity=.62*io(c01((dp-.1)/.6));
 const tk=typing;cast.forEach((g,i)=>{if(cur=='cast'){const sp=Math.min(1.5,C.aspect*1.45);g.visible=true;g.position.set((i-1)*sp,0,.4);g.rotation.y=0;g.tick(t,i==who)}else{g.visible=i==who&&(cur!='door'||mt<1);g.position.copy(np);if(mt<1&&cur!='hi')g.position.y+=Math.abs(Math.sin(mt*14))*.07*mv;g.rotation.y=Math.atan2(cp.x-np.x,cp.z-np.z);g.tick(t+i,tk)}});
 if(typing){typed+=dt*42;$('tx').textContent=full.slice(0,typed);if(typed>=full.length)typing=false}
 if(!lab.fast||lab.draw)R.render(S,C);
 if(cur=='cast')[...$('cast').children].forEach((b,i)=>{v.set(cast[i].position.x,-.12,.4).project(C);const gap=Math.max(118,Math.min(238,W*.32));b.style.width=gap-8+'px';b.style.left=W/2+(i-1)*Math.max(gap,((v.x+1)/2*W-W/2)*(i-1))+'px';b.style.top=Math.min(H-b.offsetHeight-12,(1-v.y)/2*H)+'px'});
 if(s.b){const on=s.b.p>.92;s.b.L.forEach(q=>{if(q.key==null)return;const c=cards[q.key];c.classList.toggle('on',on);v.copy(q.tp).project(C);const cw=c.offsetWidth,off=C.aspect<1?H*.045:H*.085;c.style.left=Math.max(8,Math.min(W-cw-8,(v.x+1)/2*W-cw/2+(q.key%2?14:-10)))+'px';c.style.top=(1-v.y)/2*H+off+'px'})}
}
window.lab={go,step,next,set who(i){who=i},run:n=>{for(let i=0;i<n;i++){lab.draw=i==n-1;step(.05)}}};
document.fonts.load('700 40px "Baloo 2"','ế').then(()=>document.fonts.ready).then(()=>textures.forEach(x=>x.redraw()));
if(!window.TEST)requestAnimationFrame(frame);
}
