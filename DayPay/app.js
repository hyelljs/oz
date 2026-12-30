'use strict'
const $ = s=>document.querySelector(s)
const app=$('#app'), key='daypay.local.v1'
const won=n=>n.toLocaleString('ko-KR')+'원'
const stamp=t=>new Date(t).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
const month=t=>new Date(t).getFullYear()*12+new Date(t).getMonth()
const shops=['오후커피','동네마트','한빛서점']
const account='데이은행 •••• 2038'
const paths={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 list:'M5 3H19V21L15 19 12 21 9 19 5 21Z M9 8H15 M9 12H15',
 menu:'M3 6H21 M3 12H21 M3 18H21',
 scan:'M3 8V3H8 M16 3H21V8 M21 16V21H16 M8 21H3V16 M2 12H22 M8 8H16 M8 16H16',
 code:'M2 4V20 M6 4V20 M9 4V20 M14 4V20 M16 4V20 M21 4V20',
 back:'M15 5 8 12 15 19',next:'M9 5 16 12 9 19'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const btn=(a,s,c='primary')=>`<button class="${c}" data-a="${a}">${s}</button>`
const pair=(a,b)=>`<div class="pair">${a}<b>${b}</b></div>`
const box=s=>`<section>${s}</section>`
function initial(){
 const now=Date.now()
 return {balance:42500,rows:[['동네마트',18500,42500],['한빛서점',12000,61000],['페이머니 충전',50000,73000]].map(([name,amount,after],i)=>({name,amount,after,id:String(i+1),type:i===2?'충전':'결제',time:Math.max(now-(i+1)*3600000,new Date(new Date().setDate(1)).setHours(0,0,0,0))}))}
}
let db,page,order,selected,origin='home',period='0',kind='',offset=0,stream,timer,version=0,expires,charge=0
function load(){
 try{
  db=JSON.parse(localStorage.getItem(key))||initial()
  localStorage.setItem(key,JSON.stringify(db))
  render('home')
 }catch{storageError()}
}
function storageError(){
 stop()
 page='error'
 app.innerHTML=box('<h2>지갑을 불러오거나 저장하지 못했어요</h2><p>브라우저의 사이트 저장 권한과 남은 공간을 확인하세요.</p>'+btn('retry','다시 조회'))
}
function stop(){
 version++
 clearInterval(timer)
 stream?.getTracks().forEach(t=>t.stop())
 stream=null
}
const total=()=>db.rows.reduce((n,r)=>n+(r.type==='결제'&&!r.canceled&&!r.pending&&month(r.time)===month(Date.now())?r.amount:0),0)
const summary=()=>`<section class="row">이번 달 결제액<b>${won(total())}</b></section>`
const status=r=>r.pending?'결과 확인 중':r.canceled?'결제 취소':r.type+' 완료'
function rows(list){
 return list.map(r=>btn('detail:'+r.id,`<span>${r.name}<small>${stamp(r.time)} · ${status(r)}</small></span><b class="${r.type==='결제'?'':'blue'}">${r.type==='결제'?'':'+'}${won(r.amount)}</b>`,'row line')).join('')||'<p>조건에 맞는 거래가 없어요.</p>'
}
function home(){
 return `<section class="wallet"><div class="row"><div><small>결제 가능 잔액</small><strong>${won(db.balance)}</strong></div>${btn('charge','충전하기','pill')}</div>
 <div class="grid">${btn('scan',icon('scan')+'매장 QR 스캔','')}${btn('code',icon('code')+'내 코드 보기','')}</div></section>`+
 summary()+box('<div class="row"><h2>최근 이용 내역</h2>'+btn('list','전체 보기 ›','text')+'</div>'+rows(db.rows.slice(0,3)))
}
function historyView(){
 const options=(items,v)=>items.map(([k,l])=>`<option value="${k}" ${k===v?'selected':''}>${l}</option>`).join('')
 return summary()+`<div class="grid"><select id="period" aria-label="기간">${options([['0','이번 달'],['1','지난달'],['all','전체 기간']],period)}</select><select id="kind" aria-label="거래 유형">${options([['','모든 거래'],['결제','결제'],['충전','충전'],['취소','취소']],kind)}</select></div>`+
 box(rows(db.rows.filter(r=>(period==='all'||month(Date.now())-month(r.time)===Number(period))&&(!kind||kind===r.type))))
}
const receipt=()=>db.rows.find(x=>x.id===selected)
function detail(done){
 const r=receipt()
 return `<section class="center">${done?'<div class="status">✓</div>':''}<h2>${r.name}</h2><strong>${won(r.amount)}</strong><p>${status(r)}</p></section>`+
 box(pair('거래 일시',stamp(r.time))+pair('거래 번호',r.id)+pair('이용 수단',r.type==='충전'?account:'페이머니')+
 (r.pending?'':pair('거래 후 잔액',won(r.after)))+(r.canceled?pair('취소 일시',stamp(r.canceled)):'')+(r.original?pair('원거래 번호',r.original):''))+
 (r.pending?btn('resolve','거래 상태 확인'):done?btn('receipt','영수증 보기'):r.type==='결제'&&!r.canceled?btn('cancel','결제 취소하기','soft'):'')+
 (done&&r.type==='충전'&&order?btn('confirm','결제로 돌아가기'):'')+btn(done?'home':'list',done?'홈으로':'이용 내역 보기','soft')
}
function charging(){
 return box(`<label for="amount">충전 금액</label><input id="amount" inputmode="numeric" placeholder="금액 입력 (원)" value="${charge||''}"><div class="grid">${[1,3,5].map(n=>btn('add:'+n,'+'+n+'만원','soft')).join('')}</div><p>1원부터 100만원까지 충전할 수 있어요.</p>`)+box(pair('연결 계좌',account)+pair('현재 잔액',won(db.balance))+pair('충전 후 잔액','<span id="after"></span>'))+btn('fund','충전하기')
}
function update(){
 const valid=Number.isInteger(charge)&&charge>0&&charge<=1000000
 $('#after').textContent=valid?won(db.balance+charge):'—'
 const b=$('[data-a=fund]')
 b.disabled=!valid
 b.textContent=valid?won(charge)+' 충전하기':'충전 금액을 입력하세요'
}
function confirmView(){
 const diff=db.balance-order.amount
 return `<section class="center"><h2>${order.name}</h2><strong>${won(order.amount)}</strong></section>`+
 box(pair('결제수단','페이머니')+pair('현재 잔액',won(db.balance))+pair(diff<0?'부족한 금액':'결제 후 잔액',won(Math.abs(diff))))+
 (diff<0?'<p class="warn">잔액이 '+won(-diff)+' 부족해요.</p>'+btn('charge','부족한 금액 충전하기'):btn('pay',won(order.amount)+' 결제하기'))
}
const titles={home:'DayPay',scan:'매장 QR 스캔',confirm:'결제 확인',charge:'페이머니 충전',list:'이용 내역',menu:'전체',method:'결제수단 관리',done:'거래 완료',detail:'영수증',code:'내 코드',busy:'거래 처리',failed:'결제 실패',auth:'본인 확인'}
const nav={home:'홈',list:'내역',menu:'전체'}
const menuItem=(k,l)=>btn(k,l+icon('next'),'row line')
function scan(){
 return '<h1>매장 QR을 비춰 주세요</h1><p id="hint">DayPay 연습용 매장 QR만 인식해요.</p><video playsinline muted hidden></video>'+btn('camera','카메라 켜기')+btn('code','내 코드 보여주기','soft')+
 box('<h2>예시 주문으로 결제</h2>'+[['오후커피','4,500원'],['동네마트','45,000원'],['한빛서점 · 승인 보류','12,000원'],['오후커피 · 만료된 QR','4,500원']].map(([n,a],i)=>menuItem('shop:'+i,n+'　'+a)).join(''))
}
const views={
 home,list:historyView,charge:charging,scan,confirm:confirmView,done:()=>detail(true),detail:()=>detail(false),
 menu:()=>box(menuItem('charge','페이머니 충전')+menuItem('list','이용 내역')+menuItem('method','결제수단 관리')+menuItem('samples','연습용 매장 QR'))+'<p>이 브라우저에만 저장되는 가상 지갑입니다. 실제 금액은 이동하지 않아요.</p>'+btn('reset','연습 데이터 초기화','text'),
 method:()=>box(pair('기본 결제수단','페이머니')+pair('연결 계좌',account)+pair('결제 가능 잔액',won(db.balance))),
 busy:()=>'<section class="center"><div class="status">···</div><h2>거래를 처리하고 있어요</h2><p>잠시만 기다려 주세요.</p></section>',
 failed:()=>box('<h1>결제하지 못했어요</h1><p>QR 유효 시간이 지났어요. 매장에 새 코드를 요청하세요.</p>')+btn('scan','다시 스캔하기'),
 auth:()=>box('<h2>연습용 PIN 입력</h2><p>테스트 번호는 1234입니다. 실제 비밀번호를 입력하지 마세요.</p><input type="password" inputmode="numeric" maxlength="4" id="pin" aria-label="연습용 PIN" autocomplete="off"><p role="alert" id="msg"></p>'+btn('verify','확인')+btn('back','취소','soft')),
 code:()=>'<section class="center"><h2>직원에게 코드를 보여 주세요</h2><div id="qr"></div><svg id="bars"></svg><strong id="clock" class="blue"></strong><p>결제 가능 잔액 '+won(db.balance)+'</p></section>'+btn('staff','직원 스캔 체험 · 4,500원')+btn('scan','매장 QR 스캔하기','soft')
}
let authTarget,chargeBack
function render(next){
 stop()
 page=next
 if(page==='home'||page==='menu'||page==='list'||page==='scan') order=null
 const back=nav[page]||page==='busy'?'':btn('back','<span aria-label="뒤로">'+icon('back')+'</span>','back')
 app.innerHTML=`<header>${back}<span class="${page==='home'?'logo':''}">${titles[page]}</span><span class="tag">연습용 지갑</span></header>`+views[page]()+
 (nav[page]?'<nav>'+Object.entries(nav).map(([k,v])=>`<button data-a="${k}" ${page===k?'aria-current="page"':''}>${icon(k)}${v}</button>`).join('')+'</nav>':'')
 if(page==='charge')update()
 if(page==='code')makeCode()
 if(page==='auth')$('#pin').focus()
 window.scrollTo(0,page==='list'?offset:0)
}
function makeCode(){
 expires=Date.now()+180000
 const token='DP'+crypto.getRandomValues(new Uint32Array(1))[0]
 const qr=qrcode(0,'M')
 qr.addData(token);qr.make()
 $('#qr').innerHTML=qr.createSvgTag(6,24)
 JsBarcode('#bars',token,{displayValue:false,height:65})
 function tick(){
  const s=Math.max(0,Math.ceil((expires-Date.now())/1000))
  $('#clock').textContent='0'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
  if(!s){
   clearInterval(timer)
   $('#qr').textContent='코드가 만료됐어요'
   $('#bars').remove()
   $('[data-a=staff]').outerHTML=btn('refresh','새로고침')
  }
 }
 timer=setInterval(tick,500);tick()
}
async function camera(){
 const n=version,v=$('video'),hint=$('#hint')
 $('[data-a=camera]').disabled=true
 try{
  const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
  if(version!==n){media.getTracks().forEach(t=>t.stop());return}
  stream=media;v.srcObject=media;v.hidden=false;await v.play()
  if(version!==n)return
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
  c.width=640;c.height=Math.round(640*v.videoHeight/v.videoWidth)
  timer=setInterval(()=>{
   ctx.drawImage(v,0,0,c.width,c.height)
   const code=jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)
   if(!code)return
   if(/^DAYPAY-DEMO:[0123]$/.test(code.data))choose(Number(code.data.slice(-1)))
   else hint.textContent='지원하지 않는 QR이에요. 연습용 매장 QR을 사용하세요.'
  },220)
 }catch{
  if(n!==version)return
  stop();v.hidden=true
  hint.textContent='카메라 권한과 HTTPS 연결을 확인하거나 아래 예시 주문을 선택하세요.'
  $('[data-a=camera]').disabled=false
 }
}
function choose(i){
 order={name:shops[i%3],amount:[4500,45000,12000,4500][i],pending:i===2,expired:i===3}
 render('confirm')
}
function transact(action){
 const ref=selected
 render('busy')
 const n=version
 setTimeout(async()=>{
  if(n!==version)return
  function commit(){
   if(n!==version)return
   const data=JSON.parse(localStorage.getItem(key))
   if(!data)return load()
   db=data
   let r=db.rows.find(x=>x.id===ref)
   const time=Date.now(),id=String(time).slice(-10)
   if(action==='pay'&&order.expired)return render('failed')
   if(action==='pay'&&order.pending){
    const prior=db.rows.find(x=>x.pending)
    if(prior){selected=prior.id;return render('detail')}
   }
   if(action==='resolve'){
    if(!r?.pending)return load()
    if(db.balance<r.amount){alert('잔액을 충전한 뒤 다시 확인하세요.');return render('home')}
    r.pending=false;r.after=db.balance-=r.amount
   }else{
    if(action==='cancel'&&(!r||r.canceled||r.type!=='결제'||r.pending))return load()
    if(action==='pay'&&db.balance<order.amount)return render('confirm')
    if(action==='cancel')r.canceled=time
    const item=action==='fund'?{name:'페이머니 충전',type:'충전',amount:charge}:action==='cancel'?{name:r.name,type:'취소',original:r.id,amount:r.amount}:{...order,type:'결제'}
    if(!item.pending)db.balance+=item.type==='결제'?-item.amount:item.amount
    r={...item,time,id,after:db.balance}
    db.rows.unshift(r)
   }
   localStorage.setItem(key,JSON.stringify(db))
   selected=r.id;origin='home'
   render(r.pending?'detail':'done')
  }
  try{if(navigator.locks)await navigator.locks.request(key,commit);else commit()}catch{storageError()}
 },850)
}
app.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled||page==='busy')return
 const [a,v]=b.dataset.a.split(':')
 switch(a){
 case 'retry':return load()
 case 'back':return render(({detail:origin,confirm:'scan',charge:chargeBack,method:'menu',auth:authTarget==='pay'?'confirm':'home'})[page]||'home')
 case 'charge':chargeBack=page;charge=order?Math.max(0,order.amount-db.balance):0;return render('charge')
 case 'add':charge=Math.min(1000000,(charge||0)+Number(v)*10000);$('#amount').value=charge;return update()
 case 'shop':return choose(Number(v))
 case 'camera':return camera()
 case 'code':case 'pay':authTarget=a;return render('auth')
 case 'verify':
  if($('#pin').value!=='1234'){$('#msg').textContent='번호가 달라요. 1234를 입력해 주세요.';$('#pin').select();return}
  return authTarget==='pay'?transact('pay'):render('code')
 case 'refresh':return render('code')
 case 'staff':if(Date.now()<expires)choose(0);return
 case 'fund':case 'resolve':return transact(a)
 case 'cancel':if(confirm(won(receipt().amount)+' 결제를 취소하고 잔액에 돌려받을까요?'))transact(a);return
 case 'receipt':origin='home';return render('detail')
 case 'detail':origin=page;if(page==='list')offset=window.scrollY;selected=v;return render('detail')
 case 'samples':window.open('stores.html','_blank','noopener');return
 case 'reset':if(confirm('이 브라우저의 연습 내역을 지우고 초기 잔액으로 돌아갈까요?')){localStorage.removeItem(key);period='0';kind='';offset=0;load()}return
 case 'list':offset=0;break
 }
 render(a)
}
app.oninput=e=>{
 if(e.target.id==='amount'){
  charge=/^\d{1,7}$/.test(e.target.value)?Number(e.target.value):0
  update()
 }
}
app.onchange=e=>{
 if(page==='list'){period=$('#period').value;kind=$('#kind').value;offset=0;render('list')}
}
app.onkeydown=e=>{if(e.key==='Enter'&&page==='auth')$('[data-a=verify]').click()}
window.addEventListener('storage',e=>{if(e.key===key&&page!=='busy')load()})
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',e=>{if(e.persisted)load()})
load()
