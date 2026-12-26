// Co-op without a game server: browsers talk to each other directly over WebRTC data channels.
// A small public matchmaking server (PeerJS cloud) only introduces players to each other; game traffic never touches it.
// To run your own (npm i -g peer; peerjs --port 9000), change `broker` below. This file mimics the room object net.js expects.
const P2P={
 broker:{host:'0.peerjs.com',port:443,path:'/',key:'peerjs',secure:true},
 ice:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],
 ok:()=>typeof RTCPeerConnection==='function'&&typeof WebSocket==='function',
 lobby(){return{presence:()=>Promise.resolve(),onPeers(){return()=>{}},join:async(name,host)=>{const m=new Mesh(name);await m.start(host);return m}}}};
const SLOTS=8,rid=n=>{let s='';while(s.length<n)s+=Math.random().toString(36).slice(2);return s.slice(0,n)};
class Mesh{
 constructor(name){this.pre='apocalypze1-'+name.replace(/[^a-z0-9-]/g,'')+'-';this.pid=rid(6);this.tok=rid(12);this.slot=-1;this.links=new Map();this.far=new Map();this.gone=new Set();this.wants=new Map();this.ringT=0;this.hs=[];this.ch=[];this.n=0;this.on=true;this.conn=true;this.ws=null;this.wsT=0;this.wait=1000;this.met=false;this.meP={peer:this.pid,sameTab:true,kind:'viewer',presence:{}}}
 now(){return performance.now()}
 // ---- matchmaking: every player holds one of eight numbered seats under the match code
 async start(host){this.host=!!host;let e=null;const taken=[];for(let s=0;s<SLOTS;s++){const r=await this.claim(s);if(r==='ok'){this.slot=s;break}if(r!=='taken'){e=r;break}if(host){e='in_use';break}taken.push(s)}if(this.slot<0){this.on=false;const x=new Error(e||'full');x.code=e||'full';throw x}
  this.t0=this.now();this.ring(host?[]:taken);this.tm=setInterval(()=>this.tick(),400);this.bye_=()=>this.leave();addEventListener('pagehide',this.bye_)}
 claim(s){return new Promise(res=>{const b=P2P.broker;let w,done=false,t=0,soft=0;const end=r=>{if(done)return;done=true;clearTimeout(t);clearTimeout(soft);if(r!=='ok')try{w&&w.close()}catch(e){}res(r)};t=setTimeout(()=>end('network'),9000);
  try{w=new WebSocket((b.secure?'wss://':'ws://')+b.host+':'+b.port+b.path+'peerjs?key='+b.key+'&id='+this.pre+s+'&token='+this.tok+'&version=1.5.4')}catch(e){end('network');return}
  const ok=()=>{if(done)return;this.ws=w;this.wsT=this.now();this.wait=1000;end('ok')};
  // coming back with the same ticket gets no greeting, only silence instead of a refusal
  w.onopen=()=>{if(s===this.slot)soft=setTimeout(ok,1500)};
  w.onmessage=m=>{let d;try{d=JSON.parse(m.data)}catch(e){return}if(d.type==='OPEN')ok();else if(d.type==='ID-TAKEN')end('taken');else if(d.type==='ERROR')end(/limit/i.test(JSON.stringify(d.payload||''))?'limit':'network');else if(done&&this.ws===w)this.signal(d)};
  w.onclose=w.onerror=()=>{end('network');if(this.ws===w){this.ws=null;this.wsT=this.now()}}})}
 up(){return!!this.ws&&this.ws.readyState===1}
 // only genuine PeerJS-style offers, answers and candidates: the public server drops anything else
 sig(type,s,p){if(!this.up())return false;try{this.ws.send(JSON.stringify({type,dst:this.pre+s,payload:p}));return true}catch(e){return false}}
 async back(){if(this.busy||!this.on)return;this.busy=true;try{let r=await this.claim(this.slot);if(r==='taken'){this.tok=rid(12);for(let s=0;s<SLOTS&&this.on;s++){r=await this.claim(s);if(r==='ok'){this.slot=s;break}if(r!=='taken')break}}if(r==='ok')this.ring([]);else{this.wait=Math.min(6000,this.wait*1.6);this.wsT=this.now()}}finally{this.busy=false}if(!this.on&&this.ws)try{this.ws.close()}catch(e){}}
 // call the seats that were taken when we came in. If the first seat was free, the match may live on in later ones
 ring(known){this.ringT=this.now();for(const s of known)this.offer(s,true);if(!known.length&&!this.host)for(let s=0;s<6;s++)if(s!==this.slot&&!this.links.has(s))this.offer(s,false)}
 fresh(l){return!!(l&&l.open&&this.now()-l.rx<1200)}
 // ---- introductions. If two players call each other at once, the call from the higher seat counts
 signal(d){const x=d.payload,src=d.src;if(!this.on||typeof src!=='string'||!src.startsWith(this.pre))return;const s=+src.slice(this.pre.length);if(!(s>=0&&s<SLOTS)||s===this.slot)return;const l=this.links.get(s);
  if(d.type==='EXPIRE'||d.type==='LEAVE'){if(l&&!l.open&&!l.set&&!l.known){this.cut(l);this.links.delete(s)}return}if(!x||typeof x!=='object')return;
  if(d.type==='OFFER'&&x.sdp){if(l&&!l.open&&l.mine&&!l.set&&this.slot>s&&this.now()-l.t<4000)return;this.answer(s,x)}
  else if(d.type==='ANSWER'&&x.sdp&&l&&l.g===x.connectionId&&!l.set){l.set=true;l.pc.setRemoteDescription(x.sdp).then(()=>this.drain(l)).catch(()=>this.cut(l))}
  else if(d.type==='CANDIDATE'&&x.candidate&&l&&l.g===x.connectionId){l.ice.push(x.candidate);if(l.ready)this.drain(l)}}
 drain(l){l.ready=true;for(const c of l.ice.splice(0))l.pc.addIceCandidate(c).catch(()=>{})}
 link(s,g,mine,known){const o=this.links.get(s);if(o)this.cut(o);const pc=new RTCPeerConnection({iceServers:P2P.ice}),t=this.now(),l={s,pid:null,g,mine,known,pc,ice:[],t,t0:o&&!o.open0?o.t0:t,seen:o?o.seen:0,rx:0,open:false,sees:[],seats:[],tries:o&&!o.open0?o.tries+1:0};this.links.set(s,l);pc.onicecandidate=e=>{if(e.candidate&&e.candidate.candidate&&this.links.get(s)===l)this.sig('CANDIDATE',s,{candidate:e.candidate.toJSON(),type:'data',connectionId:g})};pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')this.cut(l)};
  // late data is useless in a shooter: no ordering, no resending. net.js repeats what matters until it is confirmed
  const dc=l.dc=pc.createDataChannel('g',{negotiated:true,id:1,ordered:false,maxRetransmits:0});dc.onopen=()=>{if(this.links.get(s)!==l)return;l.open=l.open0=l.known=true;l.rx=l.seen=this.now();this.met=true;if(this.last)this.put(l,this.last)};dc.onmessage=e=>{l.rx=l.seen=this.now();if(this.links.get(s)===l&&typeof e.data==='string')this.take(l,e.data)};
  // a closed channel means the other page is gone (a lost network never closes it), unless a new offer follows at once
  dc.onclose=()=>{l.open=false;if(!l.cut)setTimeout(()=>{const o=this.far.get(l.pid);if(!this.on||this.links.get(s)!==l||o&&this.now()-o.rx<1200)return;this.cut(l);this.links.delete(s);if(!this.links.size)this.met=false;if(o){this.far.delete(l.pid);this.tell([o])}},1500)};return l}
 async offer(s,known){if(!this.up())return;const l=this.link(s,'dc_'+rid(10),true,known);try{await l.pc.setLocalDescription(await l.pc.createOffer());const d=l.pc.localDescription;this.sig('OFFER',s,{sdp:{type:d.type,sdp:d.sdp},type:'data',connectionId:l.g,label:l.g,reliable:false,serialization:'raw',browser:'chrome'})}catch(e){this.cut(l)}}
 async answer(s,x){const l=this.link(s,x.connectionId,false,true);l.set=true;try{await l.pc.setRemoteDescription(x.sdp);await l.pc.setLocalDescription(await l.pc.createAnswer());const d=l.pc.localDescription;this.sig('ANSWER',s,{sdp:{type:d.type,sdp:d.sdp},type:'data',connectionId:l.g,browser:'chrome'});this.drain(l)}catch(e){this.cut(l)}}
 cut(l){l.open=false;l.cut=true;try{l.dc.onmessage=null;l.pc.close()}catch(e){}}
 put(l,s){if(l.open&&l.dc.readyState==='open'&&l.dc.bufferedAmount<65536)try{l.dc.send(s)}catch(e){}}
 // ---- game packets: newest wins. Two players who cannot reach each other are bridged by whoever reaches both
 take(l,raw){const relayed=raw[0]==='~';if(relayed)raw=raw.slice(1);let m;try{m=JSON.parse(raw)}catch(e){return}const id=m&&m.p;if(typeof id!=='string'||!/^[a-z0-9]{6}$/.test(id)||id===this.pid||!(m.n>0))return;if(!relayed){l.pid=id;if(Array.isArray(m.s)){l.sees=m.s.map(q=>q&&q[1]);l.seats=m.s.map(q=>q&&q[0])}}if(this.gone.has(id))return;let o=this.far.get(id);if(!o){if(m.b||this.far.size>SLOTS)return;o={peer:id,sameTab:false,kind:'viewer',presence:{},n:0,rx:0};this.far.set(id,o)}if(m.n<=o.n)return;o.n=m.n;o.rx=this.now();o.via=relayed?l.s+1:0;
  for(const k of this.links.values())if(k!==l&&k.open&&k.pid&&k.pid!==id&&!k.sees.includes(id))this.put(k,'~'+raw);
  if(m.b){this.far.delete(id);this.gone.add(id);for(const[s,k]of this.links)if(k.pid===id){this.cut(k);this.links.delete(s)}if(!this.links.size)this.met=false;this.tell([o]);return}
  if(m.d&&typeof m.d==='object'){o.presence=m.d;this.tell([])}}
 tell(left){const c={peers:this.peers(),joined:[],updated:[],left};for(const h of this.hs.slice())try{h(c)}catch(e){console.error(e)}}
 setConn(v){if(v===this.conn)return;this.conn=v;if(!v){this.lostAt=this.now();this.okAt=0}for(const h of this.ch.slice())h(v)}
 tick(){if(!this.on)return;const t=this.now();if(this.up()){if(t-(this.hb||0)>5000){this.hb=t;try{this.ws.send('{"type":"HEARTBEAT"}')}catch(e){}}}else if(!this.busy&&t-this.wsT>this.wait)this.back();
  let live=false;const heard=new Set();for(const[s,l]of this.links){if(this.fresh(l)){live=true;for(const k of l.seats)if(k>=0&&k<SLOTS&&k!==this.slot)heard.add(k);continue}const age=t-l.t;
   if(l.seen?t-l.seen>60000:t-l.t0>(l.known?45000:6500)){this.cut(l);this.links.delete(s);this.wants.set(s,t+30000);if(!this.links.size)this.met=false;continue}
   // a slow handshake that is under way gets twelve seconds before anyone calls again
   if((!l.open||t-l.rx>4000)&&age>(this.slot>s?4500:8000)*(1+Math.min(l.tries,4)*.7)&&!(l.set&&!l.open0&&!l.cut&&age<12000)&&(l.known||l.seen))this.offer(s,true)}
  for(const s of heard)if(!this.links.has(s)){const w=this.wants.get(s)||t;this.wants.set(s,w);if(t-w>=(this.slot>s?0:4000)){this.wants.delete(s);this.offer(s,true)}}
  if(!this.met&&!this.links.size&&!this.host&&t-this.t0<14000&&t-this.ringT>3000)this.ring([]);
  for(const[id,o]of this.far)if(t-o.rx>15000){this.far.delete(id);this.tell([o])}
  // is it them or is it me? If everybody goes quiet, see whether this page can still reach its own website
  if(live){this.quiet=0;this.liveT=this.liveT||t;if(t-this.liveT>450)this.setConn(true)}
  else if(this.met){this.liveT=0;if(!this.quiet){this.quiet=t;this.ask=0;this.net_=null}const q=t-this.quiet;if(navigator.onLine===false)this.setConn(false);else{if(!this.ask||t-this.ask>2500){this.ask=t;this.net_=null;this.probe(t)}if(this.net_===false||this.net_===null&&t-this.ask>1000)this.setConn(false);if(this.net_===true&&!this.conn){this.okAt=this.okAt||t;if(this.okAt-this.lostAt<1900||t-this.okAt>7000)this.setConn(true)}if(q>7000&&this.up()&&t-this.wsT>15000&&this.net_===true){const w=this.ws;this.ws=null;this.wsT=0;try{w.close()}catch(e){}}}}else this.setConn(true)}
 async probe(id){const c=new AbortController(),k=setTimeout(()=>c.abort(),2000);let r=false;try{await fetch(location.href.split(/[?#]/)[0],{method:'HEAD',cache:'no-store',signal:c.signal});r=true}catch(e){}clearTimeout(k);if(this.ask===id)this.net_=r}
 // ---- the interface net.js uses
 peers(){return[this.meP,...this.far.values()]}
 presence(p){const d=this.meP.presence;for(const k in p)if(p[k]===null)delete d[k];else d[k]=p[k];const sees=[];for(const l of this.links.values())if(this.fresh(l)&&l.pid)sees.push([l.s,l.pid]);this.last=JSON.stringify({p:this.pid,n:++this.n,s:sees,d});for(const l of this.links.values())this.put(l,this.last);return Promise.resolve()}
 onPeers(h){this.hs.push(h);return()=>{const i=this.hs.indexOf(h);if(i>=0)this.hs.splice(i,1)}}
 onConnection(h){this.ch.push(h);return()=>{const i=this.ch.indexOf(h);if(i>=0)this.ch.splice(i,1)}}
 leave(){if(!this.on)return Promise.resolve();this.on=false;clearInterval(this.tm);removeEventListener('pagehide',this.bye_);const b=JSON.stringify({p:this.pid,n:++this.n+1e6,b:1});for(let i=0;i<3;i++)for(const l of this.links.values())this.put(l,b);const ls=[...this.links.values()],w=this.ws;setTimeout(()=>{for(const l of ls)this.cut(l);try{w&&w.close()}catch(e){}},250);return Promise.resolve()}
}
