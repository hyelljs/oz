const $=s=>document.querySelector(s)
export function pairUI(send,toast){
 let current=null,session=null,chain=Promise.resolve()
 const local=$('#local'),remote=$('#remote'),input=$('#message input'),lines=$('#lines')
 const kinds=['audio','video']
 function status(t){$('#state').textContent=t}
 function active(c){return !!c&&session===c}
 function controls(){
  for(const k of kinds){
   const b=$('#'+k),on=!!session?.tracks[k]
   b.disabled=!session?.senders[k]||!!session.busy[k]||!navigator.mediaDevices?.getUserMedia
   b.setAttribute('aria-pressed',on)
   b.querySelector('span').textContent=(k==='audio'?'마이크 ':'카메라 ')+(on?'끄기':'켜기')
  }
  input.disabled=$('#message button').disabled=!current?.pair
 }
 function reset(){
  let old=session
  session=null;current=null
  if(old){
   old.pc.close()
   Object.values(old.tracks).forEach(t=>t?.stop())
  }
  for(const el of [local,remote]){el.srcObject=null;el.classList.remove('show')}
  input.value='';lines.replaceChildren();$('#listen').hidden=true
  $('#duo').hidden=true;document.body.classList.remove('paired')
  chain=Promise.resolve()
 }
 function signal(c,data){if(active(c))send({pair:c.id,signal:data})}
 function failed(c){if(active(c))status('통화 연결 실패')}
 function enqueue(c,fn){
  chain=chain.then(()=>active(c)&&fn()).catch(()=>failed(c))
 }
 function play(c){
  remote.play().then(()=>{if(active(c))$('#listen').hidden=true}).catch(()=>{if(active(c))$('#listen').hidden=false})
 }
 $('#listen').onclick=()=>play(session)
 function start(p){
  const pc=new RTCPeerConnection({iceServers:[]})
  const c=session={pc,id:p.pair,senders:{},busy:{},tracks:{},stream:new MediaStream()}
  pc.onicecandidate=e=>{if(e.candidate)signal(c,{ice:e.candidate.toJSON()})}
  pc.onconnectionstatechange=()=>{
   if(!active(c))return
   status(({connected:'통화 연결됨',disconnected:'연결 확인 중',failed:'통화 연결 실패'})[pc.connectionState]||'연결 중')
  }
  pc.ontrack=e=>{
   if(!active(c))return
   c.stream.addTrack(e.track)
   remote.srcObject=c.stream
   play(c)
  }
  if(p.side===1)for(const k of kinds)c.senders[k]=pc.addTransceiver(k,{direction:'sendrecv'}).sender
  if(p.side===1)enqueue(c,async()=>{
   const offer=await pc.createOffer()
   await pc.setLocalDescription(offer)
   signal(c,{sdp:pc.localDescription})
  })
 }
 function receive(d){
  const c=session
  if(!c||c.id!==d.pair)return
  const {sdp,ice,media}=d.signal
  enqueue(c,async()=>{
   if(sdp){
    await c.pc.setRemoteDescription(sdp)
    if(sdp.type==='offer'){
     for(const tr of c.pc.getTransceivers()){
      tr.direction='sendrecv'
      c.senders[tr.receiver.track.kind]=tr.sender
     }
     controls()
     await c.pc.setLocalDescription(await c.pc.createAnswer())
     signal(c,{sdp:c.pc.localDescription})
    }
   }else if(ice)await c.pc.addIceCandidate(ice)
   else if(media){
    remote.classList.toggle('show',!!media.video)
    $('#waiting').textContent=media.audio?'음성 대화 중':'카메라 꺼짐'
   }
  })
 }
 function update(p,q){
  if(!p){if(current)reset();return}
  $('#other').textContent=q?q.name+' · '+q.role:'빈자리'
  if(current&&p.room===current.room&&p.pair===current.pair)return
  reset();current=p;document.body.classList.add('paired');$('#duo').hidden=false
  status(q?'연결 중':'1 / 2')
  $('#waiting').textContent=q?'카메라 꺼짐':'상대방 대기 중'
  $('#info').textContent=!isSecureContext?'카메라와 마이크는 HTTPS 또는 localhost에서 사용할 수 있어요.':q?'두 사람만 참여해요. 한 명이 떠나면 통화와 채팅이 종료돼요.':'같은 책상에 한 명이 더 앉으면 대화할 수 있어요.'
  if(p.pair&&q){
   try{start(p)}catch{status('문자 전용')}
  }
  controls()
 }
 async function toggle(k){
  const c=session
  if(!c||c.busy[k])return
  c.busy[k]=true;controls()
  let track
  try{
   if(c.tracks[k]){
    c.tracks[k].stop();c.tracks[k]=null
    await c.senders[k].replaceTrack(null)
   }else{
    const stream=await navigator.mediaDevices.getUserMedia({[k]:k==='audio'?{echoCancellation:true,noiseSuppression:true}:{width:{ideal:640},height:{ideal:480},facingMode:'user'}})
    track=stream.getTracks()[0]
    if(!active(c)){track.stop();return}
    c.tracks[k]=track
    await c.senders[k].replaceTrack(track)
    track.onended=()=>{if(active(c)&&c.tracks[k]===track)toggle(k)}
   }
   if(!active(c))return
   if(k==='video'){local.srcObject=track?new MediaStream([track]):null;local.classList.toggle('show',!!track)}
   signal(c,{media:{audio:!!c.tracks.audio,video:!!c.tracks.video}})
  }catch(e){
   track?.stop();c.tracks[k]=null
   if(active(c))toast(e.name==='NotAllowedError'?'브라우저에서 기기 권한을 허용해 주세요':'기기 연결과 사용 상태를 확인해 주세요')
  }finally{c.busy[k]=false;controls()}
 }
 for(let k of kinds)$('#'+k).onclick=()=>toggle(k)
 $('#message').onsubmit=e=>{
  e.preventDefault()
  if(current?.pair&&input.value.trim()){send({msg:input.value.trim()});input.value=''}
 }
 function message(d,self){
  const el=document.createElement('p')
  el.textContent=d.msg;if(self)el.className='out'
  lines.append(el);if(lines.childElementCount>80)lines.firstChild.remove()
  lines.scrollTop=lines.scrollHeight
 }
 return {update,reset,message,receive}
}
