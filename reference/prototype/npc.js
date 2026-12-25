// Three guide characters. Each returns a group with tick(time, talking).
const NPC=[
{n:'Tít',d:'Bot bay nhỏ. Dễ làm nhất, nhưng hơi trùng với robot trưng bày.',b(){
 const g=grp(),f=grp(g,0,1.12,0);const s=O(f,.42,0,0,0,K.cream);s.scale.set(1.08,.94,1);const v=O(f,.36,0,.05,.18,K.ink);v.scale.set(1,.68,.86);
 const eyes=[-.14,.14].map(x=>{const e=O(f,.06,x,.08,.485,0x7ff0dc,{glow:.9});e.scale.set(1,1.35,.4);return e});const m=B(f,.12,.025,.02,0,-.06,.485,0x7ff0dc,{glow:.9});
 const ring=put(f,new T.TorusGeometry(.5,.05,8,28),K.coral,0,-.24,0,{smooth:1});ring.rotation.x=1.5;
 [-1,1].forEach(q=>{const e=Y(f,.13,.13,.1,14,q*.45,.08,0,K.teal);e.rotation.z=Math.PI/2});Y(f,.02,.02,.24,6,0,.48,0,K.ink);O(f,.07,0,.62,0,K.sun,{glow:.5});
 const hands=[-1,1].map(q=>{const h=O(f,.1,q*.62,-.32,.14,K.teal);return h});put(f,new T.ConeGeometry(.17,.22,12),K.ink,0,-.46,0).rotation.x=Math.PI;
 g.tick=(t,k)=>{f.position.y=1.12+Math.sin(t*2)*.05;ring.rotation.z=t;m.scale.y=k?1+Math.abs(Math.sin(t*14))*3:1;hands[1].position.y=-.32+(k?.42+Math.sin(t*7)*.08:0);eyes.forEach(e=>e.scale.y=t%3.7<.12?.15:1.35)};g.tall=1.75;return g}},
{n:'An',d:'Trợ lý phòng lab dạng người. Giống NPC game nhập vai nhất.',b(){
 const g=grp(),sk=0xf6c39a,hair=0x3b2630;
 [-1,1].forEach(q=>{Y(g,.09,.08,.36,10,q*.12,.26,0,K.ink,{smooth:1});const b=O(g,.12,q*.12,.08,.04,K.coral);b.scale.set(.9,.62,1.35)});
 const bd=grp(g,0,.42,0);Y(bd,.2,.24,.44,14,0,.22,0,K.teal,{smooth:1});
 const coat=put(bd,new T.CylinderGeometry(.225,.34,.56,18,1,true,.42,Math.PI*2-.84),K.white,0,.17,0,{smooth:1});coat.material.side=T.DoubleSide;
 [-1,1].forEach(q=>{const c=B(bd,.1,.2,.04,q*.1,.37,.2,K.white);c.rotation.z=q*.4});B(bd,.1,.07,.02,.23,.14,.25,K.sun).rotation.y=.55;
 [-1,1].forEach(q=>{const c=Y(bd,.014,.014,.16,6,q*.05,.33,.215,K.cream)});
 const arm=q=>{const p=grp(bd,q*.23,.38,0);Y(p,.075,.09,.32,10,0,-.15,0,K.white,{smooth:1});O(p,.075,0,-.35,0,sk);p.rotation.z=q*.28;return p};const L=arm(-1),R=arm(1);
 const h=grp(g,0,1.15,0);const hd=O(h,.34,0,0,0,sk);hd.scale.set(1,.95,.94);
 const hr=put(h,new T.SphereGeometry(.375,22,14,0,Math.PI*2,0,Math.PI*.52),hair,0,.03,-.045,{smooth:1});hr.rotation.x=-.32;const bk=O(h,.33,0,-.03,-.1,hair);bk.scale.set(1.06,1,.9);
 [[-.2,.21,.24,.13],[-.05,.245,.27,.13],[.11,.235,.265,.14],[.24,.18,.2,.11]].forEach(p=>{const o=O(h,p[3],p[0],p[1],p[2],hair);o.scale.set(1.15,.72,.6);o.rotation.z=-p[0]*1.6});O(h,.08,.06,.375,-.02,hair).scale.set(.7,1.2,.7);
 [-1,1].forEach(q=>{O(h,.07,q*.34,-.04,0,sk)});
 const eyes=[-.125,.125].map(x=>{const e=O(h,.052,x,-.02,.3,K.ink);e.scale.set(.9,1.35,.5);const w=O(h,.017,x+.017,.012,.33,K.white,{glow:.6});return e});
 [-.125,.125].forEach(x=>{const b=B(h,.09,.018,.02,x,.09,.315,hair);b.rotation.z=-x*1.1});[-.2,.2].forEach(x=>{const b=O(h,.045,x,-.11,.262,0xff9d84);b.scale.set(1,.55,.3)});
 const m=O(h,.045,0,-.15,.292,0xa8423a);m.scale.set(1,.35,.4);const sm=put(h,new T.TorusGeometry(.06,.009,6,14,Math.PI),0x8d3a33,0,-.125,.312,{smooth:1});sm.rotation.z=Math.PI;
 const st=put(h,new T.TorusGeometry(.365,.026,8,30),K.ink,0,.17,-.02,{smooth:1});st.rotation.x=1.35;[-.13,.13].forEach(x=>{const o=put(h,new T.TorusGeometry(.095,.03,8,18),K.coral,x*1.05,.275,.335,{smooth:1});o.rotation.x=-.5;const l=O(h,.088,x*1.05,.275,.33,0x9be3ea);l.scale.z=.35;l.rotation.x=-.45});
 g.tick=(t,k)=>{bd.scale.y=1+Math.sin(t*2)*.012;h.position.y=1.15+Math.sin(t*2)*.008;h.rotation.z=k?Math.sin(t*2.4)*.05:0;h.rotation.x=k?Math.sin(t*3.1)*.03:0;m.visible=k;sm.visible=!k;m.scale.y=.4+Math.abs(Math.sin(t*11))*.75;R.rotation.z=k?2.1+Math.sin(t*5)*.25:.28;R.rotation.x=k?-.35:0;L.rotation.x=k?-.5+Math.sin(t*2.6)*.12:0;eyes.forEach(e=>e.scale.y=t%4.1<.12?.12:1.35)};g.tall=1.6;return g}},
{n:'Giáo sư Cú',d:'Cú đeo kính, áo choàng. Đậm chất giáo dục và dễ nhớ.',b(){
 const g=grp(),br=0x8a5a3c,li=0xf3d9b0;
 [-1,1].forEach(q=>{const f=O(g,.1,q*.15,.05,.12,K.sun);f.scale.set(1,.5,1.4)});
 const f=grp(g,0,.1,0),b=O(f,.42,0,.42,0,br);b.scale.set(1,1.1,.92);const c=O(f,.34,0,.38,.14,li);c.scale.set(.92,1.05,.86);
 [[-.12,.36],[.12,.36],[0,.24]].forEach(p=>{const v=put(f,new T.ConeGeometry(.055,.09,3),br,p[0],p[1],.43);v.rotation.x=Math.PI});
 const w=[-1,1].map(q=>{const p=grp(f,q*.4,.6,0),o=O(p,.24,q*.02,-.24,0,0x6e432b);o.scale.set(.38,1.15,.85);return p});
 const h=grp(f,0,.93,0),hd=O(h,.37,0,0,0,br);hd.scale.set(1.12,.88,.92);[-1,1].forEach(q=>{const e=put(h,new T.ConeGeometry(.1,.26,5),0x6e432b,q*.29,.3,0);e.rotation.z=-q*.35;const d=O(h,.18,q*.155,0,.22,li);d.scale.z=.65});
 const eyes=[-.155,.155].map(x=>{const e=O(h,.085,x,.01,.335,K.ink);e.scale.z=.4;O(h,.026,x+.03,.045,.368,K.white,{glow:.6});const r=put(h,new T.TorusGeometry(.145,.02,8,24),K.coral,x,.01,.355,{smooth:1});return e});B(h,.07,.02,.02,0,.02,.37,K.coral);
 const bk=put(h,new T.ConeGeometry(.055,.13,6),K.sun,0,-.1,.36);bk.rotation.x=2.7;
 B(h,.56,.035,.56,0,.36,0,K.ink).rotation.y=.785;Y(h,.2,.22,.13,14,0,.3,0,K.ink);const ts=B(h,.02,.2,.02,.3,.27,.12,K.sun);
 const sc=put(f,new T.TorusGeometry(.29,.07,8,24),K.teal,0,.72,.02,{smooth:1});sc.rotation.x=1.5;B(f,.13,.3,.05,.14,.56,.36,K.teal).rotation.x=-.15;
 g.tick=(t,k)=>{f.scale.y=1+Math.sin(t*2)*.015;h.rotation.z=k?Math.sin(t*2.2)*.09:Math.sin(t*.8)*.03;bk.position.y=-.1-(k?Math.abs(Math.sin(t*11))*.03:0);w[1].rotation.z=k?1.5+Math.sin(t*6)*.25:.1;w[0].rotation.z=-.1;ts.rotation.z=Math.sin(t*2)*.15;eyes.forEach(e=>e.scale.y=t%4.4<.13?.12:1)};g.tall=1.6;return g}}
];
