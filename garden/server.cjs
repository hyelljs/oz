const http=require('http'),fs=require('fs'),os=require('os'),{WebSocketServer}=require('./ws')
const port=process.env.PORT||3873
const server=http.createServer((req,res)=>{
 const f=req.url==='/'?'index.html':req.url.slice(1)
 if(!['index.html','app.js','three.module.min.js','rounded.js'].includes(f))return res.writeHead(404).end()
 res.setHeader('Content-Type',(f.endsWith('js')?'text/javascript':'text/html')+'; charset=utf-8')
 fs.createReadStream(__dirname+'/'+f).pipe(res)
})
const sockets=new WebSocketServer({server,maxPayload:8000}), clients=new Map()
let counter=0
function send(s,d){if(s.readyState===1)s.send(JSON.stringify(d))}
function sync(){const players=[...clients.values()];for(const s of clients.keys())send(s,{players})}
const clip=(x,m,M)=>Math.max(m,Math.min(M,x))
sockets.on('connection',(s,req)=>{
 if(req.headers.origin!=='http://'+req.headers.host && req.headers.origin!=='https://'+req.headers.host)return s.close()
 const id=++counter,p={id,name:['새봄','하늘','이슬','가온','다온','여울'][id%6]+id,role:'양',x:0,z:8,a:0,room:0}
 clients.set(s,p)
 send(s,{id,links:Object.values(os.networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&/^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(x.address)).map(x=>'http://'+x.address+':'+port+'/')})
 sync()
 s.on('error',()=>s.terminate())
 s.on('close',()=>{clients.delete(s);sync()})
 s.on('pong',()=>s.alive=true)
 s.on('message',b=>{
 let d;try{d=JSON.parse(b)}catch{return}
 if(!d||typeof d!='object')return
 if(d.name&&typeof d.name==='string'){p.name=d.name.trim().slice(0,10)||p.name;p.role=d.role==='목자'?'목자':'양'}
 else if(Number.isInteger(d.room)&&d.room>=0&&d.room<=16){
 let r=d.room
 if(r===p.room)return
 if(r&&r<16){
 let seats=[...clients.values()].filter(v=>v.room===r)
 if(seats.length>=2)return send(s,{error:'두 자리 모두 사용 중이에요.'})
 p.side=seats[0]?.side===1?-1:1
 }
 p.room=r
 if(r===16){p.x=(id%5-2)*1.3;p.z=-13.6}
 }else if([d.x,d.z,d.a].every(Number.isFinite)&&(!p.room||p.room===16)){
 p.x=clip(d.x,-11,11);p.z=p.room?clip(d.z,-17,-13):clip(d.z,-11.6,11.8);p.a=d.a
 }else if(typeof d.msg==='string'&&d.msg.trim()){
 for(let [c,q] of clients)if(q.room===p.room)send(c,{msg:d.msg.slice(0,800),name:p.name+' · '+p.role,id,room:p.room})
 return
 }else return
 sync()
 })
})
setInterval(()=>{for(let s of clients.keys()){if(s.alive===false)s.terminate();else{s.alive=false;s.ping()}}},20000)
server.listen(port,'0.0.0.0',()=>console.log('http://localhost:'+port+'/'))
