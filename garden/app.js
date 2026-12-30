import {serverURL} from './server-config.js?v=pages1'
const onPages=location.hostname.endsWith('.github.io')
let backend=location.origin
if(onPages){
 backend=null
 try{
  const configured=new URL(serverURL.trim())
  if(configured.protocol==='https:'&&!configured.hostname.endsWith('.github.io')&&!configured.username&&!configured.password)backend=configured.origin
 }catch{}
}
import {pairUI} from './pair.js'
import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './rounded.js'
const $=s=>document.querySelector(s),icons={
door:'M3 21h18M5 21V4h14v17M5 4l9-2v20l-9-1M11 12h.2',
center:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',
video:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M16 10l6-4v12l-6-4',
invite:'M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 7v8m-4-4h8',
user:'M20 21a8 6 0 0 0-16 0M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
note:'M20 13v6q0 2-2 2H5q-2 0-2-2V6q0-2 2-2h7M9 15l1-4 9-9 3 3-9 9z',
chat:'M21.5 11.5a9.5 9 0 0 1-13 8.4L3 21l1-4.5a9.5 9 0 1 1 17.5-5M8 12h.1m3.9 0h.1m3.9 0h.1',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17h.01',
home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',plus:'M4 12h16M12 4v16',minus:'M4 12h16',close:'M5 5l14 14M5 19L19 5',mouse:'M5 10a7 7 0 0 1 14 0v5a7 7 0 0 1-14 0zM12 6v5'}
for(let b of document.querySelectorAll('[data-icon]'))b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[b.dataset.icon]+'"/></svg>')
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.05,110),V=T.Vector3,pi=Math.PI
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xc4e8f5);scene.fog=new T.Fog(0xfff2d9,19,50)
scene.add(new T.HemisphereLight(0xfff9ef,0xffdec4,1.93))
let sun=new T.DirectionalLight(0xffefcc,2.05);sun.position.set(-13,19,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:58});sun.shadow.normalBias=.023;sun.shadow.bias=-.00023;scene.add(sun)
let seed=85,random=()=> (seed=seed*16807%2147483647)/2147483647
let cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),tube=new T.CylinderGeometry(1,1,1,24),mats={},geo={},wood=0xb37647,oak=0xe1ab70,cream=0xfff4d9,leaf=0x639450,green=0x36725c,dark=0x412b29
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const world=group(scene)
function mesh(g,shape,c,x,y,z,w,h,d){
 const mat=c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.84})
 let m=new T.Mesh(shape,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=!mat.transparent;m.receiveShadow=true;g.add(m);return m
}
function box(g,c,x,y,z,w,h,d,r=0){if(!r)return mesh(g,cube,c,x,y,z,w,h,d)
 let key=[w,h,d,r].join();return mesh(g,geo[key]??=new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z,1,1,1)}
const ball=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,sphere,c,x,y,z,w,h,d), cyl=(g,c,x,y,z,r,h)=>mesh(g,tube,c,x,y,z,r,h,r)
function texture(w,h,draw){let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'));let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,c=>{let a=c.createRadialGradient(64,64,1,64,64,64);a.addColorStop(0,'#53250072');a.addColorStop(.65,'#5325002b');a.addColorStop(1,'#53250000');c.fillStyle=a;c.fillRect(0,0,128,128)})}),plane=new T.PlaneGeometry()
function shadow(g,x,y,z,w,d){let m=mesh(g,plane,shade,x,y,z,w,d,1);m.rotation.x=-pi/2;m.receiveShadow=false;return m}
function plant(g,x,y,z,s=1){
 let p=group(g,x,y,z);p.scale.setScalar(s)
 cyl(p,cream,0,.26,0,.32,.52);cyl(p,0xe9d2ad,0,.49,0,.35,.1);cyl(p,wood,0,.55,0,.29,.02)
 for(let i=0;i<13;i++){let a=i*2.4,l=.7+random()*.62,b=group(p,0,.5,0);b.rotation.y=a;b.rotation.z=.15+i*.086;ball(b,[leaf,0x407955,0x8bb955][i%3],0,l*.51,0,.14,l*.55,.077)}
 shadow(p,0,.01,0,1.4,1.4)
}
for(let i=0;i<60;i++)for(let j=-3;j<=3;j++)box(world,[0xe9c195,0xedc99f,0xe7be91,0xf0cba2][Math.floor(random()*4)],j*4+(i%2)*2,-.086,11.8-i*.51,3.994,.17,.504)
box(world,wood,0,-.26,-3,24,.3,30)
const glass=new T.MeshStandardMaterial({color:0x97d9e5,transparent:true,opacity:.19,depthWrite:false}),frame=0x957655
function wall(x,z,rot,length,height,entry=false){
 let g=group(entry?entrance:z===-12.45?partition:world,x,0,z);g.rotation.y=rot
 for(let s of [-1,1]){
 let n=Math.round((length/2-1.5)/2.65),w=(length/2-1.5)/n
 for(let i=0;i<n;i++){
 let u=s*(1.5+i*w)
 box(g,frame,u,height/2,0,.105,height,.14)
 box(g,glass,u+s*w/2,height/2,0,w,height,.05)
 }
 let door=group(g,s*1.5,0,0);door.rotation.y=entry?s*1.1:s*.67
 box(door,glass,-s*.74,1.6,0,1.47,3.2,.07)
 box(door,frame,-s*1.46,1.6,0,.058,3.2,.08)
 box(door,wood,-s*1.28,1.45,.09,.075,.84,.09)
 }
 for(let y of [.08,3.25,height])box(g,frame,0,y,0,length,.12,.15)
}
const entrance=group(scene),partition=group(scene),foreground=group(scene);wall(0,-12.45,0,24,4.8);wall(0,12,pi,24,4.8,true)
for(let s of [-1,1]){
 wall(s*12,-3,pi/2,30,5.6)
 box(world,cream,12*s,.47,-3,.28,.94,30)
 box(world,oak,12*s,.96,-3,.55,.1,30)
 for(let z=-17;z<12;z+=3){box(world,cream,12*s,3,z,.24,6,.24);plant(world,s*11.4,0,z,1.5)}
 for(let i=0;i<40;i++)ball(world,i%2?0x8ab663:0xb8ce74,s*(16+random()*7),random()*4-2,random()*40-20,2.5,2.6,2.4).castShadow=false
}
for(let i=-6;i<=6;i++){box(world,cream,i*2,2.6,-18,.12,5.2,.2);ball(world,0x9bc777,i*2,0,-22-random()*4,3,2+random()*2,3)}
box(world,cream,0,.5,-18,24,1,.2);box(world,cream,0,5.7,-3,24,.28,30).castShadow=false
function sign(z,txt,rot){
 let g=group(z>0?entrance:partition,0,3.97,z);g.rotation.y=rot
 box(g,green,0,0,0,3.3,.92,.16,.07)
 let t=texture(768,200,c=>{c.fillStyle='#fff7dd';c.font='bold 93px sans-serif';c.textAlign='center';c.fillText(txt,384,135)})
 mesh(g,plane,new T.MeshBasicMaterial({map:t,transparent:true}),0,0,.09,3.15,.84,1)
}
sign(-12.3,'모 임 실',0);sign(11.87,'말 씀 뜰   3F',pi)
function shelf(x,z){
 let g=group(world,x,0,z)
 box(g,wood,0,1.12,-.27,3.2,2.24,.12)
 for(let i of [-1,1])box(g,oak,1.55*i,1.12,0,.12,2.24,.65)
 for(let j=0;j<5;j++){
 box(g,oak,0,.07+j*.55,0,3.24,.1,.7)
 if(j<4)for(let k=0;k<18;k++){let h=.26+random()*.18;if(random()<.2)continue
 box(g,[green,cream,0xc67b56,0x8ca7a6,0xeeb760][Math.floor(random()*5)],-1.39+k*.162,.12+j*.55+h/2,.08,.145,h,.4)}
 }
 plant(g,-1,2.32,0,.8);plant(g,.96,2.32,0,.55);return g
}
for(let s of [-1,1]){shelf(s*8,-11.87);plant(foreground,s*2.3,0,-11.9,1.56);plant(world,s*2.7,0,11.28,1.6);shelf(s*7,11.45).rotation.y=pi}
function chair(g,x,z,s,c){
 let a=group(g,x,0,z);a.rotation.y=s===1?0:pi
 for(let i of [-1,1])for(let j of [-1,1])box(a,wood,i*.37,.36,j*.34,.105,.72,.105,.025).rotation.z=-i*.07
 box(a,oak,0,.69,0,.98,.13,.92,.058)
 box(a,c,0,.8,0,.96,.18,.91,.08)
 for(let i of [-1,1])box(a,wood,.39*i,1.1,.39,.09,.89,.1,.04)
 box(a,oak,0,1.37,.41,1,.48,.16,.075)
 box(a,c,0,1.37,.325,.89,.39,.12,.058)
 shadow(a,0,.055,0,1.85,1.65)
}
box(world,oak,0,1,-15.65,7,.18,1.6,.09)
for(let s of [-1,1])for(let i=-2;i<=2;i++){chair(world,i*1.42,-15.65+s*1.32,s,green);if(Math.abs(i)===2)box(world,wood,i*1.42,.5,-15.65+s*.53,.15,1,.15)}
const desks=[null],labels=[],hits=[]
function label(pos,txt,fn,cls=''){
 let e=document.createElement(fn?'button':'div');e.className='pill '+cls;e.textContent=txt;e.onclick=fn;$('#tags').append(e)
 let obj={pos,e};labels.push(obj);return obj
}
const glow=new T.MeshBasicMaterial({color:0xfff2c1})
for(let z of [6,1,-4,-9])for(let x of [-3.65,3.65,-9,9]){
 if(x===9&&z===-9){plant(world,x,0,z,2.3);continue}
 let id=desks.length,g=group(world,x,0,z),c=[0x7fa98a,0xe79d67,0x7ea6ac,0xe5b657][(id-1)%4]
 let tag=label(new V(x,2.27,z),String(id).padStart(2,'0')+'번',()=>join(id));desks.push({x,z,tag})
 box(g,0xd8ae78,0,.015,0,4.08,.032,4.15)
 box(g,0xf8e6bf,0,.033,0,3.99,.018,4.06)
 box(g,0xdfc493,0,.044,0,3.82,.006,3.89)
 box(g,0xf6e2b8,0,.048,0,3.76,.006,3.83)
 shadow(g,0,.054,0,4.5,3.3)
 for(let s of [-1,1]){
 chair(g,0,s*1.25,s,c)
 for(let t of [-1,1])box(g,wood,s*1.21,.595,t*.48,.17,1.15,.17,.038)
 box(g,wood,0,1.03,s*.49,2.56,.23,.12)
 }
 box(g,oak,0,1.18,0,2.98,.2,1.46,.088)
 plant(g,-1.12,1.285,-.23,.51)
 for(let i of [-1,1]){
 box(g,green,i*.274,1.312,0,.56,.055,.75,.02).rotation.z=i*.088
 box(g,0xfffae8,i*.27,1.36,0,.53,.069,.72,.02).rotation.z=i*.088
 for(let k=0;k<7;k++)box(g,0xb9a88c,i*.27,1.396,-.22+k*.07,.36,.006,.011).rotation.z=i*.088
 }
 box(g,c,-.94,1.32,.31,.55,.08,.38,.025).rotation.y=-.18
 cyl(g,green,1.05,1.32,-.25,.2,.075)
 cyl(g,0xb68139,1.05,1.61,-.25,.035,.6)
 mesh(g,new T.CylinderGeometry(.16,.34,.35,32),green,1.05,1.93,-.25,1,1,1)
 ball(g,glow,1.05,1.76,-.25,.27,.074,.27)
 cyl(g,cream,.93,1.4,.32,.121,.24);cyl(g,wood,.93,1.523,.32,.096,.007)
 let h=new T.Mesh(cube);h.scale.set(3,1.45,2.9);h.position.set(x,.73,z);h.updateMatrixWorld();h.userData.id=id;hits.push(h)
 if(z!==6){
 let p=group(z===-9?foreground:world,x,4.42,z)
 cyl(p,wood,0,.67,0,.023,1.34);cyl(p,wood,0,.1,0,.12,.23)
 ball(p,0xe9b570,0,-.15,0,.57,.32,.57);ball(p,glow,0,-.31,0,.52,.2,.52)}
 if(x<0||x===3.65)plant(world,x+(x===-9?2.65:Math.sign(x)*-1.98),.05,z-1.75,.99)
}
label(new V(0,2.05,-12.35),'모임실 입장  →',()=>join(16)).meeting=true
// Batch repeated furniture parts.
world.updateMatrixWorld(true)
let batches=new Map()
world.traverse(m=>{if(m.isMesh&&!m.material.transparent){let key=m.geometry.id+'-'+m.material.id+'-'+m.castShadow;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m)}})
for(let a of batches.values())if(a.length>1){let m=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);m.castShadow=a[0].castShadow;m.receiveShadow=true;a.forEach((v,i)=>{m.setMatrixAt(i,v.matrixWorld);v.removeFromParent()});scene.add(m)}
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
function avatar(p){
 let root=group(scene),g=group(root),head=group(g,0,1.77,0),skin=0xffd2ae,hair=0x543329,coat=p.role==='목자'?0x6596ba:0x468e68
 // The crown-to-chin height equals the chin-to-sole height, excluding the hat.
 head.scale.set(1.19,1.19,1.12)
 shadow(root,0,.065,0,1.8,1.18)
 ball(head,hair,0,.025,-.045,.585,.565,.54)
 ball(head,skin,0,-.06,.097,.532,.473,.486)
 let legs=[],arms=[]
 for(let i of [-1,1]){
 ball(head,dark,i*.207,-.082,.551,.056,.078,.032)
 ball(head,0xffffff,i*.207-.014,-.057,.581,.016)
 ball(head,0xfd9988,i*.327,-.177,.46,.091,.048,.032).rotation.y=i*.62
 ball(head,hair,i*.475,.09,.222,.109,.249,.147)
 ball(head,hair,i*.251,.298,.381,.267,.139,.162).rotation.z=-i*.52
 let leg=group(g,i*.183,.485,0);legs.push(leg)
 ball(leg,0x775039,0,-.115,0,.174,.223,.174)
 box(leg,cream,0,-.335,.043,.339,.28,.45,.132)
 box(leg,0xeab677,0,-.43,.044,.34,.082,.44,.041)
 let arm=group(g,i*.36,1.016,0);arms.push(arm)
 ball(arm,coat,0,-.159,0,.154,.253,.17)
 cyl(arm,0xffedcb,0,-.319,0,.133,.071)
 ball(arm,skin,0,-.399,.012,.127,.136,.124)
 }
 ball(head,hair,-.055,.297,.433,.18,.158,.146).rotation.z=.5
 let lip=new T.CatmullRomCurve3([new V(-.068,-.19,.562),new V(0,-.224,.552),new V(.068,-.19,.562)])
 mesh(head,new T.TubeGeometry(lip,10,.013,6),dark,0,0,0,1,1,1)
 if(p.role==='양'){
 for(let i=-3;i<=3;i++)ball(head,cream,i*.156,.505-i*i*.022,.083,.2,.192,.343)
 for(let i of [-1,1]){ball(head,cream,i*.557,.205,0,.151,.234,.26);ball(head,cream,i*.693,.174,.07,.119,.22,.122).rotation.z=i*.68;ball(head,0xf3bca5,i*.702,.163,.148,.071,.157,.06).rotation.z=i*.68}
 }else{ball(head,0x396552,0,.418,0,.586,.255,.515);ball(head,0x396552,0,.693,0,.075)}
 box(g,coat,0,.804,0,.79,.732,.591,.234)
 cyl(g,cream,0,1.116,0,.348,.115)
 box(g,0x92552e,0,.829,.295,.068,.845,.041,.02).rotation.z=.82
 box(g,0xda8c3e,.256,.623,.32,.36,.27,.16,.073)
 box(g,0xf2b65e,.256,.674,.357,.358,.157,.117,.055)
 ball(g,cream,.256,.641,.42,.035)
 root.traverse(o=>{if(o.isMesh)o.castShadow=false})
 let tag=label(new V(),' ',null,p.id===me?'self':'peer')
 return {root,g,legs,arms,tag,role:p.role}
}
let online=false,pending=false,me=0,socket,players=[],room=0,links=[],people=new Map(),pos=new V(0,0,8),a=0,yaw=0,zoom=1,pitch=.41,target,drag,keys={},panel='',msgs=[],timer,lastSend=0,dirty=false
const mine=()=>players.find(p=>p.id===me),num=n=>String(n).padStart(2,'0'),count=r=>players.filter(p=>p.room===r).length
function toast(t){$('#notice').textContent=t;$('#notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#notice').hidden=true,2900)}
const duo=pairUI(send,toast)
function send(data){if(data.msg){if(pending)return toast('입장 중이에요');data.room=room;data.pair=mine()?.pair}if(online&&socket?.readyState===1)socket.send(JSON.stringify(data));else toast('다시 연결 중이에요')}
function changeRoom(p){
 if(room===p.room)return
 clearTimeout(timer);$('#notice').hidden=true
 pending=false;let prev=room;room=p.room;msgs=[];close();zoom=1;yaw=room===16?0:room?-1.47:0;pitch=room===16?.55:room?.47:.41
 if(!room){let t=desks[prev];pos.set(t?t.x-Math.sign(t.x)*1.95:0,0,t?t.z:-9.8);a=0;dirty=true}
 if(room===16){pos.set(p.x,0,p.z);a=0;zoom=1.28}
 $('#hints').hidden=!!room;$('#leave').hidden=!room;$('#leave').textContent=room===16?'모임실 나가기':'자리에서 일어나기'
 $('#where').textContent=room===16?'모임실':room?num(room)+'번 책상':'일대일 서재'
 if(goHome){reset();goHome=false}
 $('#quickMeeting').hidden=!!room
 if(room===16)toast(online?'모임실에 입장했어요':'혼자 둘러보기 · 연결되면 함께 입장해요')
 }

function join(r){
 target=null;close()
 if(!online){
  pending=false
  if(r!==0&&r!==16&&!backend)return explainServer()
  if(r!==0&&r!==16)return toast('서버에 연결되면 착석할 수 있어요')
  const local=mine()
  Object.assign(local,{room:r,x:0,z:-13.5})
  changeRoom(local);renderRoster();return
 }
 pending=r===16&&room!==16
 send({room:r})
}
$('#quickMeeting').onclick=()=>join(16)
// Keep the local avatar and desk numbers independent of the live roster.
function showLocal(){
 const last=mine()
 online=false
 me=0
 players=[{id:0,name:last?.name||'게스트',role:last?.role||'양',room}]
 renderRoster()
}
let reconnectTimer,failures=0
const indicator=$('#count').parentElement
function disconnected(){
 if(online){
  duo.reset();close();msgs=[];pending=false;goHome=false
  if(room&&room!==16)changeRoom({room:0})
  showLocal()
 }
 $('#count').textContent='다시 접속'
 $('#status').classList.add('full')
 indicator.title='서버에 연결할 수 없습니다. 눌러서 다시 시도하세요.'
 indicator.style.cursor='pointer'
 clearTimeout(reconnectTimer)
 reconnectTimer=setTimeout(connect,Math.min(12000,1500*2**Math.min(failures++,3)))
}
function explainServer(){
 openPanel('server','서버 연결 안내','<p>현재는 혼자 둘러볼 수 있어요. 함께 앉거나 대화하려면 말씀뜰 서버가 필요해요.</p><p>사이트 관리자는 Node.js 서버를 배포하고 garden/server-config.js에 HTTPS 주소를 입력해 주세요.</p>')
}
function retry(){
 if(!backend)return explainServer()
 if(online||socket?.readyState===0)return
 clearTimeout(reconnectTimer);failures=0;connect()
}
indicator.onclick=retry
indicator.setAttribute('role','button')
indicator.tabIndex=0
indicator.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')retry()}
window.addEventListener('online',retry)
window.addEventListener('pageshow',e=>{if(e.persisted)retry()})
function httpChannel(){
 let key=null,timer,inFlight=false,events=[]
 const channel={
  readyState:0,
  send(raw){
   const item=JSON.parse(raw)
   if('x' in item&&events.at(-1)?.x!==undefined)events.pop()
   events.push(item)
   if(!inFlight){clearTimeout(timer);timer=setTimeout(tick,15)}
  },
  close(){
   if(channel.readyState===3)return
   channel.readyState=3;clearTimeout(timer)
   window.removeEventListener('pagehide',leave)
   if(key)fetch(backend+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,events:[],leave:true}),keepalive:true}).catch(()=>{})
   channel.onclose?.()
  }
 }
 const leave=()=>channel.close()
 window.addEventListener('pagehide',leave)
 async function tick(){
  if(channel.readyState===3||inFlight)return
  inFlight=true
  const abort=new AbortController(),deadline=setTimeout(()=>abort.abort(),4500)
  try{
   const response=await fetch(backend+'/sync',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,events:events.splice(0,32)}),signal:abort.signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   const batch=await response.json()
   if(channel.readyState===3)return
   if(!batch.key||!Array.isArray(batch.events))throw Error('Invalid session')
   key=batch.key;channel.readyState=1
   for(const d of batch.events)channel.onmessage({data:JSON.stringify(d)})
   timer=setTimeout(tick,events.length?15:document.hidden?850:220)
  }catch{channel.close()}
  finally{clearTimeout(deadline);inFlight=false}
 }
 timer=setTimeout(tick,0)
 return channel
}
function connect(useHttp=new URLSearchParams(location.search).get('mode')==='http'){
 clearTimeout(reconnectTimer)
 if(!backend){
  $('#count').textContent='서버 미설정'
  $('#status').classList.add('full')
  indicator.style.cursor='pointer'
  indicator.title='서버 연결 안내'
  return
 }
 $('#count').textContent=failures>1?'서버 확인 중':'접속 중'
 indicator.style.cursor='default'
 let assigned,link
 try{
  const url=new URL('/',backend)
  url.protocol=url.protocol==='https:'?'wss:':'ws:'
  link=useHttp?httpChannel():new WebSocket(url.href)
 }catch{return useHttp?disconnected():connect(true)}
 socket=link
 function lost(){
  if(socket!==link)return
  clearTimeout(timeout)
  link.onclose=link.onmessage=link.onerror=null
  if(link.readyState<2)link.close()
  if(!useHttp&&!online)return connect(true)
  disconnected()
  if(!useHttp)connect(true)
 }
 const timeout=setTimeout(lost,useHttp?6000:2200)
 link.onclose=lost
 link.onerror=lost
 link.onmessage=({data})=>{
 if(socket!==link)return
 const d=JSON.parse(data)
 if(d.id&&!d.msg){assigned=d.id;links=d.links;return}
 if(d.error){pending=false;return toast(d.error)}
 if(d.signal)return duo.receive(d)
 if(d.msg&&desks[room]){if(d.pair===mine()?.pair)duo.message(d,d.id===me);return}
 if(d.msg){if(d.room!==room)return;msgs.push(d);if(msgs.length>60)msgs.shift();if(panel==='chat')log();else toast(d.name+'  '+d.msg.slice(0,24));return}
 const p=d.players?.find(q=>q.id===assigned)
 if(!p)return
 const first=!online
 me=assigned;players=d.players;online=true
 if(first){
  clearTimeout(timeout);dirty=true;failures=0
  indicator.title=useHttp?'HTTP 연결됨':'실시간 연결됨' 
  $('#status').classList.remove('full')
  try{if(sessionStorage.name)send({name:sessionStorage.name,role:sessionStorage.role})}catch{}
 }
 if(first&&room===16&&p.room===0){
  send({room:16})
  pending=true
 }
 if(p.room===16&&pending){pending=false;if(room===16){dirty=true;toast('모임실에 다시 연결됐어요')}}
 if(!pending||p.room===16)changeRoom(p)
 duo.update(desks[room]?p:null,players.find(q=>q.room===room&&q.id!==me))
 $('#count').textContent=players.length+'명 접속'
 renderRoster()
 }
}
function renderRoster(){
 for(let [id,v] of people)if(!players.some(p=>p.id===id&&p.role===v.role)){
 v.root.removeFromParent();v.tag.e.remove();labels.splice(labels.indexOf(v.tag),1);people.delete(id)}
 for(let q of players){
 if(!people.has(q.id))people.set(q.id,avatar(q))
 let v=people.get(q.id);v.tag.e.textContent=(q.id===me?'나 · ':'')+q.name+' · '+q.role
 }
 for(let i=1;i<=15;i++){
 let e=desks[i].tag.e,n=online?count(i):null
 if(e.dataset.n!==String(n)){e.dataset.n=n;e.innerHTML=n===null?num(i)+'번':'<i class="dot '+(n===2?'full':'')+'"></i>'+num(i)+'번　'+n+'/2'}
 }
 if(panel==='map')refreshMap()
}
showLocal()
const doorway=new T.Box3(new V(-1.65,0,-12.65),new V(1.65,4.52,-12.1))
let ray=new T.Raycaster(),floor=new T.Plane(new V(0,1,0),0)
canvas.onpointerdown=e=>{close();drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){yaw=drag[2]-(e.clientX-drag[0])*.006;pitch=T.MathUtils.clamp(drag[3]-(e.clientY-drag[1])*.003,.18,.94)}}
canvas.onpointerup=e=>{
 if(!drag)return;let [x,y]=drag;drag=null;if(Math.hypot(e.clientX-x,e.clientY-y)>6)return
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
 let h=ray.intersectObjects(hits)[0];if(h&&h.distance>17)h=null
 if(desks[room]){if(h?.object.userData.id===room)read();return}
 if(!room&&ray.ray.intersectsBox(doorway)&&!h)return join(16)
 if(h&&room!==16){if(room===h.object.userData.id)read();else join(h.object.userData.id);return}
 if(room&&room!==16)return toast('먼저 자리에서 일어나 주세요')
 target=ray.ray.intersectPlane(floor,new V())
}
canvas.onpointercancel=()=>drag=null
function scale(f){zoom=T.MathUtils.clamp(zoom*f,desks[room]?.78:.8,1.65)}
$('#center').onclick=()=>{yaw=desks[room]?-1.47:a;zoom=1;pitch=desks[room]?.47:.41;target=null;close()}
canvas.onwheel=e=>scale(Math.exp(e.deltaY*.001))
$('#plus').onclick=()=>scale(.86);$('#minus').onclick=()=>scale(1.16)
$('#leave').onclick=()=>join(0)
let goHome=false;$('#home').onclick=()=>{if(room){goHome=true;join(0)}else reset()}
function reset(){pos.set(0,0,8);a=yaw=0;zoom=1;pitch=.41;target=null;dirty=true;close()}
addEventListener('keydown',e=>{if(e.key==='Escape')close();if(!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){keys[e.code]=true;if(e.code==='KeyF')$('#center').click()}})
addEventListener('keyup',e=>keys[e.code]=false);onblur=()=>keys={}
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize=resize;resize()
let clock=new T.Clock(),project=new V()
function animate(now){
 requestAnimationFrame(animate)
 let dt=Math.min(.066,clock.getDelta()),walking=false
 if(keys.KeyQ||keys.KeyE)yaw+=dt*(keys.KeyQ?2:-2)
 let dir=new V((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),0,(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)).applyAxisAngle(new V(0,1,0),yaw)
 if(dir.length())target=null
 if(target){dir.subVectors(target,pos);if(dir.length()<.18){target=null;dir.setScalar(0)}}
 if(dir.length()&&(!room||room===16)){
 dir.normalize().multiplyScalar(dt*4.3);a=Math.atan2(dir.x,dir.z)
 let before=pos.clone()
 for(let k of ['x','z']){
 pos[k]+=dir[k]
 if(Math.abs(pos.x)>11.3||pos.z>11.57||pos.z< -17.5||room===16&&(pos.z> -13||Math.abs(pos.x)<3.9&&Math.abs(pos.z+15.65)<1.55)||!room&&(pos.z< -11.7||desks.some(t=>t&&Math.abs(t.x-pos.x)<1.69&&Math.abs(t.z-pos.z)<1.71)))pos[k]=before[k]
 }
 walking=before.distanceTo(pos)>.001;if(!walking)target=null
 if(!room&&pos.z< -10.85&&Math.abs(pos.x)<1.6&&!pending)join(16)
 dirty=true
 }
 if(online&&!pending&&dirty&&now-lastSend>60&&mine()&&(!room||room===16)){send({x:pos.x,z:pos.z,a});dirty=false;lastSend=now}
 for(let p of players){
 let v=people.get(p.id),seat=desks[p.room],self=p.id===me,goal=seat?new V(seat.x,0,seat.z+p.side*1.18):self?pos:new V(p.x,0,p.z)
 if(!self&&!room&&!p.room&&goal.distanceTo(pos)<.85){
 let rank=players.filter(q=>q.id!==me&&!q.room&&Math.hypot(q.x-pos.x,q.z-pos.z)<.85).findIndex(q=>q.id===p.id)
 goal.x+=(rank%2?1:-1)*1.82;goal.z-=Math.floor(rank/2)*1.25
 }
 v.root.visible=!desks[room]||p.room===room
 v.tag.excluded=!v.root.visible
 let moving=self?walking:v.root.position.distanceTo(goal)>.07
 v.root.position.lerp(goal,self||seat||!v.ready?1:Math.min(1,dt*13));v.ready=true
 v.root.rotation.y=seat?(p.side===1?pi:0):self?a:p.a
 v.g.position.y=seat?.455:moving?.042*Math.abs(Math.sin(now*.012)):.012*Math.sin(now*.003)
 v.legs.forEach((l,i)=>{let swing=moving?Math.sin(now*.015+i*pi)*.64:0;l.rotation.x=seat?-1.4:swing;v.arms[i].rotation.x=seat?-1.06:-swing*.72;v.arms[i].rotation.z=(i?1:-1)*.17})
 v.tag.pos.copy(v.root.position);v.tag.pos.y=seat?3.36:2.95
 }
 let t=desks[room],focus=t?new V(t.x,1.36,t.z):pos.clone().setY(1.51),dist=(t?6.1:5.65)*zoom
 let side=t&&innerWidth>820?368:0,bottom=t&&!side?Math.min(355,innerHeight*.43):0
 if(camera.aspect<.8&&!t)dist*=1.08
 if(t)dist*=Math.max(1,innerHeight/(innerHeight-bottom)*.88,innerHeight/(innerWidth-side)*.89)
 camera.setViewOffset(innerWidth,innerHeight,side/2,bottom/2,innerWidth,innerHeight)
 camera.position.set(Math.sin(yaw)*dist*Math.cos(pitch),dist*Math.sin(pitch),Math.cos(yaw)*dist*Math.cos(pitch)).add(focus)
 camera.position.y=Math.min(5.48,camera.position.y);
 
 entrance.visible=camera.position.z<11.95
 foreground.visible=room!==16;partition.visible=room===16?camera.position.z< -12.5:camera.position.z> -12.45
 let clip=Math.max(.1,camera.position.distanceTo(focus)-(t?2.22:1.75))
 if(camera.near!==clip){camera.near=clip;camera.updateProjectionMatrix()}
 camera.lookAt(focus);camera.updateMatrixWorld()
 for(let l of labels){
 let v=project.copy(l.pos).project(camera),d=l.pos.distanceTo(focus)
 let hide=l.excluded||v.z>1||v.z< -1||Math.abs(v.x)>.96||Math.abs(v.y)>.95||(l.meeting?room||d>25:l.e.tagName==='BUTTON'?room||d>(innerWidth<640?6:11):d>16)
 l.e.hidden=!!hide
 if(!hide&&l.meeting){
  const screenY=(v.y*-1+1)*innerHeight/2
  l.e.style.left=(v.x+1)*50+'%'
  l.e.style.top=Math.max(96,Math.min(screenY,innerHeight*.31))+'px'
  continue
 }
 if(!hide){l.e.style.left=(v.x+1)*50+'%';l.e.style.top=(1-v.y)*50+'%'}
 }
 renderer.render(scene,camera)
}
requestAnimationFrame(animate)
const aside=$('aside'),body=$('section')
function close(){panel='';aside.hidden=true;body.replaceChildren()}
function openPanel(k,title,html){panel=k;aside.hidden=false;$('h2').textContent=title;body.innerHTML=html}
$('#close').onclick=close
function showMap(){
 openPanel('map','3층 좌석 찾기','<div id=grid></div><button id=meeting>통유리 모임실 · '+count(16)+'명 →</button><small>숫자는 현재 인원과 정원이에요.</small>')
 for(let i=1;i<16;i++){
 let b=document.createElement('button'),n=count(i)
 b.id='desk'+i;b.onclick=()=>join(i);$('#grid').append(b)
 }
 $('#meeting').onclick=()=>join(16);refreshMap()
}
function refreshMap(){
 for(let i=1;i<16;i++){
 let b=$('#desk'+i),n=count(i),h=num(i)+'번<small>'+(!online?'확인 중':room===i?'내 자리':n===2?'만석':n+' / 2')+'</small>'
 if(b.innerHTML!==h)b.innerHTML=h
 }
 $('#meeting').textContent=!online?'통유리 모임실 · 혼자 둘러보기 →':'통유리 모임실 · '+count(16)+'명 →'
}
$('#map').onclick=showMap
$('#profile').onclick=()=>{
 if(!online)return toast('연결 후 이름과 역할을 변경할 수 있어요')
 openPanel('profile','내 캐릭터','<label>이름<input id=nick maxlength=10></label><label>역할<select id=role><option>양</option><option>목자</option></select></label><button id=save class=green>적용하기</button>')
 $('#nick').value=mine().name;$('#role').value=mine().role
 $('#save').onclick=()=>{let name=$('#nick').value.trim(),role=$('#role').value;if(!name)return toast('이름을 입력해 주세요');sessionStorage.name=name;sessionStorage.role=role;send({name,role});close()}
}
$('#invite').onclick=()=>{
 if(!backend)return explainServer()
 let link=onPages?new URL('./',location.href).href:['localhost','127.0.0.1'].includes(location.hostname)?links[0]||location.origin:location.origin
 openPanel('invite','서재에 초대하기','<p>아래 주소로 접속해 주세요. 로그인 없이 입장할 수 있어요.</p><input readonly id=url><button class=green id=copy>주소 복사</button><p>함께 공부하려면 같은 번호의 책상을 선택하세요. 통화는 기기 간 직접 연결을 지원하는 네트워크에서 이용할 수 있어요.</p>')
 $('#url').value=link;$('#copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(link)}catch{$('#url').select();ok=document.execCommand('copy')}toast(ok?'주소를 복사했어요':'선택한 주소를 복사해 주세요')}
}
function read(){
 openPanel('book','오늘의 말씀','<small>시편 23편 1–3절 · 나를 쉬게 하는 것</small><h3>목자와 푸른 풀밭</h3><p>1　주님은 나를 돌보는 목자시니 내게 모자람이 없습니다.\n\n2　푸른 풀밭에 나를 눕게 하시고 잔잔한 물가로 이끄십니다.\n\n3　내 영혼에 새 힘을 주시고 당신의 이름을 위해 바른길로 인도하십니다.</p><small>본문의 뜻을 풀어 쓴 글입니다.</small><hr style="border:1px solid #eee"><b>함께 나눠요</b><p>지금 내게 푸른 풀밭처럼 느껴지는 곳은 어디인가요?</p><button class=green id=write>소감 쓰기 →</button>')
 $('#write').onclick=note
}
$('#book').onclick=read
function note(){
 openPanel('note','소감 노트','<small>시편 23편 1–3절 · 이 탭에 자동 저장</small><textarea maxlength=760 placeholder="오늘 마음에 남은 구절과 생각을 적어 보세요."></textarea><button class=green id=share></button><p><small>발표를 누르면 현재 같은 공간에 있는 사람에게 글이 전송됩니다.</small></p>')
 let el=$('textarea');el.value=sessionStorage.draft||'';el.oninput=()=>sessionStorage.draft=el.value
 $('#share').textContent=!room?'좌석 찾기':room===16?'모임실에 발표하기':num(room)+'번 책상에서 발표하기'
 $('#share').onclick=()=>{if(!room)return showMap();if(!el.value.trim())return toast('소감을 먼저 적어 주세요');if(count(room)<2)return toast('함께 나눌 사람이 들어오면 발표할 수 있어요');send({msg:'[소감 발표] '+el.value});chat()}
}
$('#note').onclick=note
function log(){
 let l=$('#log');l.replaceChildren()
 for(let m of msgs){let line=document.createElement('div'),name=document.createElement('b');name.textContent=m.name;line.append(name,'\n'+m.msg);l.append(line)}
 l.scrollTop=l.scrollHeight
}
function chat(){
 if(desks[room]){close();$('#message input').focus();return}
 openPanel('chat',(!room?'로비 전체':room===16?'모임실':num(room)+'번 책상')+' 채팅','<small>현재 공간에서만 보여요. 이동하면 대화가 사라져요.</small><div id=log></div><form><input maxlength=300 placeholder="메시지 입력" autocomplete=off><button class=green>전송</button></form>')
 log();let el=$('aside form input');el.focus();$('aside form').onsubmit=e=>{e.preventDefault();if(el.value.trim())send({msg:el.value});el.value=''}
}
$('#chat').onclick=chat
$('#help').onclick=()=>openPanel('help','말씀뜰 이용 안내','<b>서재 둘러보기</b><p>바닥을 누르거나 방향키 또는 WASD로 걸어요. 화면을 드래그하거나 Q와 E로 360° 회전하세요. F로 내 캐릭터를 정면에서 보고 휠로 확대해 보세요. 집 버튼을 누르면 입구로 돌아가요.</p><b>함께 공부하기</b><p>오른쪽 위 사람 아이콘에서 이름과 역할을 정하세요. 책상이나 좌석 번호를 누르면 마주 앉아요. 말씀을 읽고 소감 노트에서 발표해 보세요.</p><b>모임실</b><p>하단 모임실 버튼이나 유리문, 간판을 누르세요. 중앙 통로 끝까지 걸어가도 입장할 수 있어요.</p><small>게스트 이름과 역할은 본인이 정합니다. 민감한 정보는 공유하지 마세요.</small>')

connect()
