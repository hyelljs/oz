import {RoundedBoxGeometry} from './rounded.js'
import * as T from './three.module.min.js'
const $=s=>document.querySelector(s)
const options={
 hair:['가르마','바가지','뽀글이','단발','양갈래','올림머리','삭발'],
 face:['초롱초롱','웃는 눈','윙크','동그란 눈','졸린 눈'],
 mouth:['미소','활짝','놀람','고양이'],
 cheeks:['홍조','주근깨','없음'],
 outfit:['맨투맨','줄무늬','멜빵바지','카디건','원피스','후드'],
 hat:['없음','양 모자','베레모','토끼 귀','리본','새싹','왕관'],
 glasses:['없음','동그란 안경','선글라스'],
 bag:['없음','크로스백','백팩','목도리']
}
const names={hair:'헤어스타일',face:'눈',mouth:'입',cheeks:'볼',outfit:'의상',hat:'머리 장식',glasses:'안경',bag:'가방과 목도리',skin:'피부',hairColor:'머리카락',eyes:'눈동자',top:'상의',bottom:'하의',shoes:'신발',accent:'머리 장식',item:'가방과 목도리'}
const colors=['#fff4d9','#eed18d','#e9a04c','#d96552','#f592ac','#af85cb','#5c94bd','#5eb9b1','#468e68','#38614e','#384565','#543329','#252430']
const skins=['#ffe7ce','#ffd2ae','#e9aa7f','#ce8961','#a16243','#764632','#543329']
export function defaults(role){
 const teacher=role==='목자'
 return {hair:0,face:0,mouth:0,cheeks:0,outfit:0,hat:teacher?2:1,glasses:0,bag:1,skin:'#ffd2ae',hairColor:'#543329',eyes:'#412b29',top:teacher?'#6596ba':'#468e68',bottom:'#775039',shoes:'#fff4d9',accent:teacher?'#396552':'#fff4d9',item:'#da8c3e'}
}
const cached=new Map()
function shape(id,fn){if(!cached.has(id))cached.set(id,fn());return cached.get(id)}
export function makeAvatar(p,{scene,group,shadow,box,ball,cyl,mesh,label,self}){
 const s={...defaults(p.role),...p.style},owned=[]
 function material(color){let m=new T.MeshStandardMaterial({color,roughness:.84});owned.push(m);return m}
 const skin=material(s.skin),hair=material(s.hairColor),coat=material(s.top),pants=material(s.bottom),eye=material(s.eyes),hat=material(s.accent),item=material(s.item),shoes=material(s.shoes)
 const cream=0xfff4d9,dark=0x392927,gold=0xf5bd59,pi=Math.PI
 const root=group(scene),g=group(root),head=group(g,0,1.77,0),legs=[],arms=[]
 head.scale.set(1.19,1.19,1.12)
 shadow(root,0,.065,0,1.8,1.18)
 function line(parent,c,pts,r=.013){
  const path=shape(JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),14,r,7))
  mesh(parent,path,c,0,0,0,1,1,1)
 }
 if(s.hair!==6)ball(head,hair,0,.025,-.045,.585,.565,.54)
 else ball(head,skin,0,.033,-.028,.539,.534,.504)
 ball(head,skin,0,-.06,.097,.532,.473,.486)
 for(let i of [-1,1]){
  ball(head,skin,i*.51,-.108,.04,.077,.102,.08)
  if(s.face===1||s.face===2&&i===1||s.face===4){
   const y=s.face===4?-.13:-.04
   line(head,eye,[[i*.137,-.093,.574],[i*.207,y,.558],[i*.277,-.093,.522]],.017)
  }else if(s.face===0){
   const pupil=group(head,i*.207,-.073,.554)
   pupil.rotation.y=i*.32
   ball(pupil,eye,0,0,0,.094,.091,.036)
   ball(pupil,0xffffff,-.026,.031,.033,.024)
   ball(pupil,cream,.027,-.031,.033,.011)
  }else{
   const big=s.face===3
   ball(head,eye,i*.207,-.082,.551,big?.075:.056,big?.088:.078,.032)
   ball(head,0xffffff,i*.207-.014,-.057,.581,big?.023:.016)
   if(big)ball(head,cream,i*.207+.018,-.114,.58,.01)
  }
  if(!s.cheeks)ball(head,0xfd9988,i*.327,-.177,.46,.091,.048,.032).rotation.y=i*.62
  if(s.cheeks===1)for(let j=0;j<3;j++)ball(head,0x985339,i*(.255+j*.048),-.165-(j%2)*.035,.51-j*.027,.014)
  if(s.hair!==6){
   ball(head,hair,i*.475,.09,.222,.109,.249,.147)
   if([0,3,4,5].includes(s.hair))ball(head,hair,i*.251,.298,.381,.267,.139,.162).rotation.z=-i*.52
   if(s.hair===3)ball(head,hair,i*.47,-.06,-.045,.159,.464,.375).rotation.z=i*.14
   if(s.hair===4){
    ball(head,hair,i*.61,-.113,-.147,.219,.377,.226).rotation.z=i*.39
    ball(head,item,i*.563,.137,-.091,.144,.093,.145)
   }
  }
  if(s.glasses){
   mesh(head,shape('rim',()=>new T.TorusGeometry(.153,.016,9,36)),dark,i*.208,-.077,.606,1,1,1)
   if(s.glasses===2)ball(head,0x25384b,i*.208,-.077,.603,.152,.152,.022)
   line(head,dark,[[i*.36,-.068,.603],[i*.507,-.045,.32],[i*.548,-.052,.06]],.013)
  }
  const leg=group(g,i*.146,.492,0)
  legs.push(leg)
  box(leg,pants,0,-.066,0,.242,.289,.274,.069)
  const knee=group(leg,0,-.165,0)
  leg.userData.knee=knee
  box(knee,pants,0,-.048,0,.232,.21,.26,.057)
  box(knee,shoes,0,-.214,.043,.264,.204,.365,.075)
  box(knee,0xeab677,0,-.294,.042,.269,.062,.37,.03)
  const arm=group(g,i*.373,.989,0)
  arms.push(arm)
  // A soft shoulder seam, tapered sleeve and a short, forward-bent wrist.
  const sleeve=shape('tailoredSleeve',()=>{
   const geometry=new RoundedBoxGeometry(.204,.43,.242,3,.082),v=geometry.attributes.position
   for(let j=0;j<v.count;j++){
    const t=(.215-v.getY(j))/.43
    v.setXYZ(j,v.getX(j)*(1-.2*t),v.getY(j),v.getZ(j)*(1-.23*t)+.073*t*t)
   }
   geometry.computeVertexNormals()
   return geometry
  })
  mesh(arm,sleeve,coat,0,-.13,-.024,1,1,1)
  box(arm,cream,0,-.32,.042,.168,.053,.182,.024).rotation.x=-.24
  box(arm,skin,0,-.408,.064,.157,.172,.178,.071).rotation.x=-.22
  arm.rotation.z=i*.069
 }
 if(s.glasses)line(head,dark,[[-.06,-.071,.606],[0,-.049,.615],[.06,-.071,.606]],.014)
 if(!s.mouth)line(head,dark,[[-.068,-.19,.562],[0,-.224,.552],[.068,-.19,.562]])
 if(s.mouth===1){ball(head,0x6f3336,0,-.224,.553,.087,.07,.019);ball(head,0xfc8f92,0,-.252,.564,.055,.031,.014)}
 if(s.mouth===2)ball(head,0x6f3336,0,-.215,.558,.043,.055,.014)
 if(s.mouth===3)line(head,dark,[[-.09,-.19,.56],[-.05,-.22,.556],[0,-.193,.566],[.05,-.22,.556],[.09,-.19,.56]])
 if(!s.hair)ball(head,hair,-.055,.297,.433,.18,.158,.146).rotation.z=.5
 if(s.hair===1)ball(head,hair,0,.34,.28,.552,.242,.306)
 if(s.hair===2)for(let j=-4;j<=4;j++)ball(head,hair,j*.119,.254-.009*j*j,.45-j*j*.014,.142,.15+(j%2)*.025,.132)
 if(s.hair===3)ball(head,hair,0,-.091,-.308,.58,.48,.25)
 if(s.hair===5){ball(head,hair,0,.585,-.288,.299,.262,.302);ball(head,hair,-.09,.301,.401,.293,.115,.129).rotation.z=.26}
 if(s.hat===1){
  for(let i=-3;i<=3;i++)ball(head,hat,i*.156,.505-i*i*.022,.083,.2,.192,.343)
  for(let i of [-1,1]){ball(head,hat,i*.557,.205,0,.151,.234,.26);ball(head,hat,i*.693,.174,.07,.119,.22,.122).rotation.z=i*.68;ball(head,0xf3bca5,i*.702,.163,.148,.071,.157,.06).rotation.z=i*.68}
 }
 if(s.hat===2){ball(head,hat,0,.418,0,.613,.255,.535).rotation.z=.15;ball(head,hat,0,.693,0,.075)}
 if(s.hat===3)for(let i of [-1,1]){ball(head,hat,i*.23,.694,.02,.136,.337,.124).rotation.z=-i*.24;ball(head,0xf8aaa1,i*.235,.71,.118,.071,.247,.03).rotation.z=-i*.24}
 if(s.hat===4){
  const bow=group(head,.366,.38,.353);bow.rotation.z=-.53
  for(let i of [-1,1])ball(bow,hat,i*.143,0,0,.144,.14,.072)
  ball(bow,hat,0,0,.034,.089)
 }
 if(s.hat===5){cyl(head,0x508558,0,.635,0,.022,.224);for(let i of [-1,1])ball(head,hat,i*.119,.764,0,.166,.078,.079).rotation.z=i*.54}
 if(s.hat===6){
  cyl(head,hat,0,.59,.07,.259,.139)
  for(let j=0;j<6;j++){let x=.205*Math.cos(j*pi/3),z=.07+.205*Math.sin(j*pi/3);mesh(head,shape('tip',()=>new T.ConeGeometry(.118,.19,12)),hat,x,.726,z,1,1,1);ball(head,gold,x,.82,z,.029)}
 }
 box(g,coat,0,.804,0,.732,.732,.558,.172)
 cyl(g,cream,0,1.116,0,.348,.115)
 if(s.outfit===1){
  const stripe=shape('knitBand',()=>{
   const band=new RoundedBoxGeometry(.738,.5,.564,3,.172)
   band.scale(1,.108,1)
   return band
  })
  for(let j=0;j<3;j++)mesh(g,stripe,cream,0,.647+j*.137,0,1,1,1)
 }
 if(s.outfit===2){
  box(g,pants,0,.692,.023,.695,.451,.559,.14)
  for(let i of [-1,1]){box(g,pants,i*.202,.976,.268,.084,.313,.097,.03);ball(g,gold,i*.202,.874,.325,.035)}
  box(g,cream,0,.724,.304,.22,.116,.031,.015)
 }
 if(s.outfit===3){
  for(let i of [-1,1])box(g,cream,i*.108,1.013,.271,.085,.339,.041,.018).rotation.z=-i*.79
  for(let j=0;j<3;j++)ball(g,gold,0,.592+j*.124,.284,.033)
 }
 if(s.outfit===4){mesh(g,shape('skirt',()=>new T.CylinderGeometry(.335,.479,.405,32)),coat,0,.55,0,1,1,.84);cyl(g,cream,0,.768,0,.374,.06)}
 if(s.outfit===5){ball(g,coat,0,1.045,-.237,.457,.236,.378);box(g,coat,0,.65,.304,.41,.18,.076,.037);for(let i of [-1,1])cyl(g,cream,i*.106,.973,.311,.014,.208)}
 if(s.bag===1){
  box(g,0x92552e,0,.829,.304,.068,.845,.041,.02).rotation.z=.82
  box(g,item,.256,.623,.349,.36,.27,.16,.073)
  box(g,item,.256,.674,.394,.358,.157,.117,.055)
  ball(g,cream,.256,.641,.457,.035)
 }
 if(s.bag===2){
  box(g,item,0,.847,-.35,.702,.642,.35,.126)
  box(g,item,0,.75,-.531,.51,.269,.105,.05)
  for(let i of [-1,1])box(g,item,i*.274,.94,.25,.085,.44,.098,.04)
 }
 if(s.bag===3){cyl(g,item,0,1.077,0,.427,.154);box(g,item,.149,.871,.34,.166,.439,.077,.036).rotation.z=.34}
 root.traverse(o=>{if(o.isMesh)o.castShadow=false})
 const tag=label?.(new T.Vector3(),' ',null,self?'self':'peer')
 return {root,g,head,legs,arms,tag,role:p.role,key:JSON.stringify(p.style),dispose(){root.removeFromParent();owned.forEach(m=>m.dispose())}}
}
export function dresser(api){
 const modal=document.createElement('dialog')
 modal.id='closet';modal.setAttribute('aria-label','내 캐릭터 꾸미기')
 modal.innerHTML=`<div class="studio"><div id="stage"><strong>내 캐릭터</strong><canvas id="model"></canvas>
 <div class="rotate"><button id="leftTurn" aria-label="왼쪽 회전">↶</button><button id="straight">정면 보기</button><button id="rightTurn" aria-label="오른쪽 회전">↷</button></div></div>
 <div id="editor"><div class="identity"><label>이름<input id="nick" maxlength="10" required></label><label>역할<select id="role"><option>양</option><option>목자</option></select></label></div>
 <div id="tabs"></div><div id="options"></div><div id="saveRow"><button id="restore">기본값</button><button id="mix">랜덤</button><button class="green" id="save">적용하기</button></div></div>
 <button id="exitStyle" aria-label="취소하고 닫기">×</button></div>`
 document.body.append(modal)
 const tabs=['헤어','얼굴','의상','색상','액세서리'],fields=[['hair','hairColor'],['face','mouth','cheeks','skin','eyes'],['outfit','top','bottom','shoes'],['hairColor','skin','eyes','top','bottom','shoes','accent','item'],['hat','glasses','bag','accent','item']]
 let tab=0,style,preview,turn=0,renderer,drag
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,30)
 camera.position.set(0,1.85,7);camera.lookAt(0,1.47,0)
 scene.add(new T.HemisphereLight(0xfffaf2,0xffdfcd,2.15))
 const light=new T.DirectionalLight(0xffedcd,1.9);light.position.set(-3,6,5);scene.add(light)
 const canvas=$('#model')
 function draw(){
  if(!modal.open||!preview)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const y=Math.max(1.82,1.32*h/w)
  camera.top=y;camera.bottom=-y;camera.left=-y*w/h;camera.right=y*w/h;camera.updateProjectionMatrix()
  renderer.setSize(w,h,false);preview.root.rotation.y=turn;renderer.render(scene,camera)
 }
 new ResizeObserver(draw).observe(canvas)
 // Render the option tiles with the same camera lighting, meshes and materials as the full preview.
 const tileScene=new T.Scene(),tileCamera=new T.OrthographicCamera(-1,1,1,-1,.01,30)
 tileScene.add(light.clone(),scene.children[0].clone())
 const bodyKeys=new Set(['outfit','bag'])
 function variant(key,value){
  const s={...style,[key]:value}
  // Uncover the selected feature without changing the actual outfit.
  if(key==='hair')s.hat=0
  if(['face','mouth','cheeks'].includes(key))s.glasses=0
  if(key==='outfit')s.bag=0
  return s
 }
 let frame=0
 function scheduleTiles(){
  if(!frame)frame=requestAnimationFrame(paintTiles)
 }
 function paintTiles(){
  frame=0
  if(!modal.open||!preview)return
  const tiles=$('#options').querySelectorAll('canvas')
  if(!tiles.length)return
  const size=Math.min(192,canvas.width,canvas.height)
  if(!size)return
  const ratio=renderer.getPixelRatio(),side=size/ratio
  renderer.setScissorTest(true)
  renderer.setScissor(0,0,side,side)
  renderer.setViewport(0,0,side,side)
  try{
   for(const tile of tiles){
    const key=tile.dataset.key,value=Number(tile.parentElement.dataset.val)
    const s=variant(key,value)
    const signature=JSON.stringify(s)
    if(tile.dataset.rendered===signature)continue
    const model=makeAvatar({role:$('#role').value,style:s},{...api,scene:tileScene})
    try{
     const body=bodyKeys.has(key),face=['face','cheeks','mouth','glasses'].includes(key)
     if(body)model.head.visible=false
     else for(const child of model.g.children)child.visible=child===model.head
     const radius=body ? .68 : face ? .72 : key==='hat' ? 1.07 : .99
     const center=body ? .603 : face ? 1.595 : key==='hat' ? 2.079 : 1.929
     tileCamera.left=-radius;tileCamera.right=radius;tileCamera.top=radius;tileCamera.bottom=-radius
     tileCamera.position.set(0,center,6)
     tileCamera.updateProjectionMatrix()
     model.root.rotation.y=key==='bag'&&value===2?Math.PI-.45:key==='hair'?-.24:body?-.12:0
     renderer.render(tileScene,tileCamera)
     const ctx=tile.getContext('2d')
     ctx.clearRect(0,0,tile.width,tile.height)
     ctx.drawImage(canvas,0,canvas.height-size,size,size,0,0,tile.width,tile.height)
     tile.dataset.rendered=signature
    }finally{model.dispose()}
   }
  }finally{
   renderer.setScissorTest(false)
   renderer.setViewport(0,0,canvas.clientWidth,canvas.clientHeight)
   draw()
  }
 }
 function refresh(){
  preview?.dispose()
  preview=makeAvatar({role:$('#role').value,style},{...api,scene})
  draw();scheduleTiles()
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,turn];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){turn=drag[1]+(e.clientX-drag[0])*.018;draw()}}
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 $('#leftTurn').onclick=()=>{turn-=Math.PI/4;draw()}
 $('#rightTurn').onclick=()=>{turn+=Math.PI/4;draw()}
 $('#straight').onclick=()=>{turn=0;draw()}
 function choices(reset=false){
  const area=$('#options'),scroll=reset?0:area.scrollTop
  $('#tabs').replaceChildren()
  tabs.forEach((text,i)=>{
   let b=document.createElement('button');b.textContent=text;b.setAttribute('aria-pressed',i===tab)
   b.onclick=()=>{tab=i;choices(true)};$('#tabs').append(b)
  })
  area.replaceChildren()
  for(const key of fields[tab]){
   const h=document.createElement('h3'),row=document.createElement('div')
   h.textContent=names[key];area.append(h,row)
   const list=options[key],palette=key==='skin'?skins:colors
   row.className=list?'picks':'swatches'
   if(list)row.style.setProperty('--cols',key==='face'?5:key==='outfit'?3:Math.min(4,list.length))
   row.setAttribute('role','group');row.setAttribute('aria-label',names[key])
   function select(value){
    style[key]=value
    for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.val===String(value))
    if(!list)row.querySelector('input').value=value
    refresh()
   }
   ;(list||palette).forEach((text,i)=>{
    const value=list?i:text,b=document.createElement('button')
    b.dataset.val=value;b.setAttribute('aria-pressed',style[key]===value)
    if(list){
     const tile=document.createElement('canvas'),caption=document.createElement('span')
     tile.width=tile.height=176;tile.dataset.key=key;tile.setAttribute('aria-hidden','true')
     caption.textContent=text;b.append(tile,caption)
    }
    else{b.style.backgroundColor=text;b.setAttribute('aria-label',names[key]+' '+text)}
    b.onclick=()=>select(value);row.append(b)
   })
   if(!list){
    const picker=document.createElement('input');picker.type='color';picker.value=style[key]
    picker.title=names[key]+' 색상 직접 선택';picker.setAttribute('aria-label',picker.title)
    picker.oninput=()=>select(picker.value);row.append(picker)
   }
  }
  area.scrollTop=scroll;scheduleTiles()
 }
 $('#mix').onclick=()=>{
  for(const key in style){
   let pool=options[key]|| (key==='skin'?skins:colors)
   let n=Math.floor(Math.random()*pool.length);style[key]=options[key]?n:pool[n]
  }
  choices();refresh()
 }
 $('#restore').onclick=()=>{style=defaults($('#role').value);turn=0;choices();refresh()}
 $('#role').onchange=()=>{
  const next=$('#role').value,old=defaults(next==='양'?'목자':'양')
  for(const key of ['top','hat','accent'])if(style[key]===old[key])style[key]=defaults(next)[key]
  choices();refresh()
 }
 $('#exitStyle').onclick=()=>modal.close()
 modal.onclose=()=>{preview?.dispose();preview=null;drag=null}
 $('#save').onclick=()=>{
  const name=$('#nick').value.trim()
  if(!name){$('#nick').value='';$('#nick').reportValidity();return}
  const data={name,role:$('#role').value,style:{...style}}
  let saved=true
  try{localStorage.setItem('oz.garden.avatar.v1',JSON.stringify(data))}catch{saved=false}
  api.apply(data,saved);modal.close()
 }
 return p=>{
  if(!renderer){renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2))}
  tab=0;turn=0;style={...defaults(p.role),...p.style}
  $('#nick').value=p.name;$('#role').value=p.role
  modal.showModal();choices(true);refresh()
 }
}
