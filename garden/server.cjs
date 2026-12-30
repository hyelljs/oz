const http=require('http'),fs=require('fs'),os=require('os'),{WebSocketServer}=require('./ws')
const port=process.env.PORT||3873
const tls=process.env.TLS_CERT&&process.env.TLS_KEY
const server=tls?require('https').createServer({cert:fs.readFileSync(process.env.TLS_CERT),key:fs.readFileSync(process.env.TLS_KEY)}):http.createServer()
const protocol=tls?'https://':'http://'
const pagesOrigin=new URL(process.env.PAGES_ORIGIN||'https://hyelljs.github.io').origin
function permitted(req){
 const origin=req.headers.origin
 return origin===pagesOrigin||origin==='https://'+req.headers.host||(!tls&&origin==='http://'+req.headers.host)
}
server.on('request',(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const url=req.url.split('?')[0]
 if(url==='/health'){
  res.setHeader('Content-Type','application/json')
  return res.end(JSON.stringify({service:'oz-garden',ok:true}))
 }
 if(url==='/sync'){
  res.setHeader('Vary','Origin')
  if(!permitted(req))return res.writeHead(403).end()
  res.setHeader('Access-Control-Allow-Origin',req.headers.origin)
  if(req.method==='OPTIONS'){
   res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')
   res.setHeader('Access-Control-Allow-Headers','Content-Type')
   res.setHeader('Access-Control-Max-Age','600')
   return res.writeHead(204).end()
  }
  return poll(req,res)
 }
 const f=url==='/'?'index.html':url.slice(1)
 if(!['index.html','app.js','server-config.js','wardrobe.js','wardrobe.css','pair.js','pair.css','three.module.min.js','rounded.js'].includes(f))return res.writeHead(404).end()
 res.setHeader('Content-Type',(f.endsWith('css')?'text/css':f.endsWith('js')?'text/javascript':'text/html')+'; charset=utf-8')
 fs.createReadStream(__dirname+'/'+f).pipe(res)
})
const {EventEmitter}=require('events'),{randomUUID}=require('crypto')
const sessions=new Map()
class PollClient extends EventEmitter{
 constructor(){
  super()
  this.key=randomUUID()
  this.readyState=1
  this.queue=[]
  this.last=Date.now()
  sessions.set(this.key,this)
 }
 send(raw){
  const d=JSON.parse(raw)
  // Movement supersedes the previous snapshot, never a message or call signal.
  if(d.players&&this.queue.at(-1)?.players)this.queue.pop()
  this.queue.push(d)
  if(this.queue.length>128)this.terminate()
 }
 terminate(){
  if(this.readyState!==1)return
  this.readyState=3
  sessions.delete(this.key)
  this.emit('close')
 }
}
function poll(req,res){
 res.setHeader('Content-Type','application/json')
 const fail=code=>res.writeHead(code).end('{}')
 if(req.method!=='POST'||req.headers['content-type']?.split(';')[0]!=='application/json')return fail(405)

 let raw=''
 req.setEncoding('utf8')
 req.on('data',chunk=>{if(raw.length<=131072)raw+=chunk})
 req.on('end',()=>{
  if(raw.length>131072)return fail(413)
  let body
  try{body=JSON.parse(raw)}catch{return fail(400)}
  if(!body||!Array.isArray(body.events)||body.events.length>64)return fail(400)
  let c=sessions.get(body.key)
  if(!c){
   if(body.key||body.leave)return fail(410)
   c=new PollClient()
   c.host=req.headers.host;attach(c)
  }
  c.last=Date.now()
  if(body.leave){c.terminate();return res.end('{}')}
  for(const event of body.events){
   if(c.readyState!==1)return fail(410)
   c.emit('message',JSON.stringify(event))
  }
  res.end(JSON.stringify({key:c.key,events:c.queue.splice(0)}))
 })
}
setInterval(()=>{for(const c of sessions.values())if(Date.now()-c.last>12000)c.terminate()},2000)
const sockets=new WebSocketServer({server,maxPayload:65536}), clients=new Map()
let counter=0,serial=0
function unpair(p){
 if(!p.pair)return
 for(const q of clients.values())if(q!==p&&q.pair===p.pair)delete q.pair
 delete p.pair
}
function send(s,d){if(s.readyState===1)s.send(JSON.stringify(d))}
function sync(){const players=[...clients.values()];for(const s of clients.keys())send(s,{players})}
const clip=(x,m,M)=>Math.max(m,Math.min(M,x))
sockets.on('connection',(s,req)=>{
 if(!permitted(req))return s.close()
 s.host=req.headers.host;attach(s)
})
function validateStyle(data){
 const style={}
 for(const [key,max] of Object.entries({hair:6,face:4,mouth:3,cheeks:2,outfit:5,hat:6,glasses:2,bag:3})){
  if(Number.isInteger(data[key])&&data[key]>=0&&data[key]<=max)style[key]=data[key]
 }
 for(const key of ['skin','hairColor','eyes','top','bottom','shoes','accent','item']){
  if(typeof data[key]==='string'&&/^#[a-f0-9]{6}$/i.test(data[key]))style[key]=data[key]
 }
 return style
}
function attach(s){
 const id=++counter,p={id,name:['새봄','하늘','이슬','가온','다온','여울'][id%6]+id,role:'양',x:0,z:8,a:0,room:0}
 clients.set(s,p)
 send(s,{id,links:!['localhost','127.0.0.1'].includes((s.host||'').split(':')[0])?[]:Object.values(os.networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&/^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(x.address)).map(x=>protocol+x.address+':'+port+'/')})
 sync()
 s.on('error',()=>s.terminate())
 s.on('close',()=>{unpair(p);clients.delete(s);sync()})
 s.on('pong',()=>s.alive=true)
 s.on('message',b=>{
 let d;try{d=JSON.parse(b)}catch{return}
 if(!d||typeof d!='object')return
 if(d.signal){
 if(!p.pair||p.pair!==d.pair)return
 for(const [c,q] of clients)if(q!==p&&q.room===p.room&&q.pair===p.pair)send(c,{signal:d.signal,pair:p.pair})
 return
 }
 if(d.name&&typeof d.name==='string'){p.name=d.name.trim().slice(0,10)||p.name;p.role=d.role==='목자'?'목자':'양';if(d.style&&typeof d.style==='object')p.style=validateStyle(d.style)}
 else if(!d.msg&&Number.isInteger(d.room)&&d.room>=0&&d.room<=16){
 let r=d.room
 if(r===p.room)return
 if(r&&r<16){
 let seats=[...clients.values()].filter(v=>v.room===r)
 if(seats.length>=2)return send(s,{error:'두 자리 모두 사용 중이에요.'})
 unpair(p)
 if(seats.length)p.pair=seats[0].pair=++serial
 p.side=seats[0]?.side===1?-1:1
 }
 if(!r||r===16)unpair(p)
 p.room=r
 if(r===16){p.x=(id%5-2)*1.3;p.z=-13.6}
 }else if([d.x,d.z,d.a].every(Number.isFinite)&&(!p.room||p.room===16)){
 p.x=clip(d.x,-11,11);p.z=p.room?clip(d.z,-17,-13):clip(d.z,-11.6,11.8);p.a=d.a
 }else if(typeof d.msg==='string'&&d.msg.trim()){
 if(p.room>0&&p.room<16&&(!p.pair||p.pair!==d.pair))return
 if(d.pair!==p.pair||d.room!==p.room)return
 for(let [c,q] of clients)if(q.room===p.room&&q.pair===p.pair)send(c,{pair:p.pair,msg:d.msg.slice(0,800),name:p.name+' · '+p.role,id,room:p.room})
 return
 }else return
 sync()
 })
}
setInterval(()=>{for(let s of sockets.clients){if(s.alive===false)s.terminate();else{s.alive=false;s.ping()}}},20000)
server.listen(port,'0.0.0.0',()=>console.log(protocol+'localhost:'+port+'/'))
