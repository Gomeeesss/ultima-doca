const Engine=(()=>{
const W=2800,H=1800;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---- layout da fábrica (determinístico: todos os clientes geram o mesmo) ----
const R=mulberry(20261215),ROWS=[150,430,710,1060,1340,1620],SEG=[[120,640],[790,1320],[1480,2010],[2160,2680]];
const ROWKINDS=[[0,2],[1,3],[3,1],[1,3],[0,2],[2,0]];  // 0 estante · 1 linha · 2 pilha · 3 máquina · 4 carreta
const BLOCKS=[],KINDS=[];
ROWS.forEach((y,r)=>SEG.forEach(([a,b])=>{const hh=Math.round(60+R()*16),push=(x,yy,w,h)=>{BLOCKS.push([x,yy,w,h]);KINDS.push(ROWKINDS[r][BLOCKS.length%2])};
 if(R()<.62){const l1=Math.round(170+R()*45),l2=Math.round(170+R()*45);push(a+Math.round(R()*20),y,l1,hh);push(b-l2-Math.round(R()*20),y+Math.round(R()*10),l2,hh)}
 else{const l=Math.round(280+R()*140);push(a+Math.round(R()*(b-a-l)),y,l,hh)}}));
BLOCKS.push([1250,790,300,60]);KINDS.push(4);BLOCKS.push([1250,990,300,60]);KINDS.push(4);
// [x,y,tipo] — tipo 0 motores · 1 carcaças · 2 kits
const DEP=[[715,323,0],[2085,323,1],[1400,603,2],[715,1233,1],[2085,1233,2],[1400,1513,0]];
const DOCK=[[1400,323,0],[715,603,1],[2085,603,2],[1400,1233,1],[715,1513,2],[2085,1513,0]];
const EXIT=[1400,918],ZC=[1400,900];
const CELLS=[];for(const x of [420,1050,1750,2400])for(const y of [323,603,918,1233,1513])CELLS.push([x,y]);
CELLS.push([715,918],[2085,918],[100,900],[2700,900]);
const ROUTES_F=[[[150,603],[2650,603]],[[150,1233],[2650,1233]],[[715,110],[715,1700]],[[2085,110],[2085,1700]],[[1400,110],[1400,740]],[[1400,1100],[1400,1700]]];
const ROUTES_O=[[[300,323],[600,323]],[[820,323],[1280,323]],[[1520,323],[1980,323]],[[2200,323],[2600,323]],[[300,1513],[600,1513]],[[820,1513],[1280,1513]],[[1520,1513],[1980,1513]],[[2200,1513],[2600,1513]],[[200,918],[900,918]],[[1900,918],[2600,918]]];
const NAMES=['Faísca','Pulso','Lince','Íris','Cobalto','Norte','Âmbar','Vega','Atlas','Brisa','Cometa','Delta','Eco','Fênix','Garra','Haste','Ícaro','Jade'];
const PERSONAS=['caçador','entregador','cauteloso','caçador','entregador','equilibrado','cauteloso'];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const same=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
const rnd=(a,b)=>a+Math.random()*(b-a);
function solid(x,y,r=11){return !(45+r<=x&&x<=W-45-r&&45+r<=y&&y<=H-45-r)||BLOCKS.some(([a,b,w,h])=>a-r<x&&x<a+w+r&&b-r<y&&y<b+h+r)}
function clear(a,b,r=3){
 for(const [x,y,w,h] of BLOCKS){let lo=0,hi=1;
  for(const [s,e,mn,mx] of [[a[0],b[0],x-r,x+w+r],[a[1],b[1],y-r,y+h+r]]){const v=e-s;
   if(!v){if(!(mn<=s&&s<=mx)){lo=2;break}}
   else{const t=(mn-s)/v,u=(mx-s)/v;lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));if(lo>hi)break}}
  if(lo<=hi)return false}
 return true}
function path(a,b){
 if(clear(a,b,13))return [b];
 const cell=40,key=v=>v[0]+','+v[1];
 const near=p=>{const gx=Math.round(p[0]/cell),gy=Math.round(p[1]/cell);let best=null,bd=1e9;
  for(let x=gx-2;x<gx+3;x++)for(let y=gy-2;y<gy+3;y++){const v=[x*cell,y*cell];if(!solid(v[0],v[1],13)&&clear(p,v,13)){const d=dist(p,v);if(d<bd){bd=d;best=v}}}return best};
 const start=near(a),end=near(b);if(!start||!end)return [];
 const q=[[0,start]],prev={[key(start)]:null},cost={[key(start)]:0};
 const push=e=>{q.push(e);let i=q.length-1;while(i){const p=(i-1)>>1;if(q[p][0]<=q[i][0])break;[q[p],q[i]]=[q[i],q[p]];i=p}};
 const pop=()=>{const top=q[0],last=q.pop();if(q.length){q[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;if(l<q.length&&q[l][0]<q[m][0])m=l;if(r<q.length&&q[r][0]<q[m][0])m=r;if(m===i)break;[q[m],q[i]]=[q[i],q[m]];i=m}}return top};
 while(q.length){const k=pop()[1];if(same(k,end))break;
  for(const [dx,dy] of [[cell,0],[-cell,0],[0,cell],[0,-cell]]){const v=[k[0]+dx,k[1]+dy],kv=key(v),n=cost[key(k)]+cell;
   if(n<(cost[kv]??1e9)&&!solid(v[0],v[1],13)&&clear(k,v,13)){cost[kv]=n;prev[kv]=k;push([n+dist(v,end),v])}}}
 if(!(key(end) in prev))return [];
 const pts=[b];let k=end;while(k){pts.push(k);k=prev[key(k)]}
 return pts.reverse()}
// alvo atual de um piloto: estoque ou linha mais próximos do tipo certo; expedição quando liberada
function pickTarget(p,stock,demand,t,x0){
 if(t>=x0&&p.jobs)return {kind:'X',idx:-1,pos:EXIT};
 const arr=p.bag?DOCK:DEP,cnt=p.bag?demand:stock;let best=-1,bd=1e9,bi=-1,bb=1e9;
 arr.forEach((d,j)=>{if(d[2]!==p.item)return;const dd=Math.hypot(d[0]-p.x,d[1]-p.y);if(dd<bb){bb=dd;bi=j}if(cnt[j]>0&&dd<bd){bd=dd;best=j}});
 const j=best>=0?best:bi;return {kind:p.bag?'T':'D',idx:j,pos:[arr[j][0],arr[j][1]]}}
const MODELS=[{n:'Colhedor',hp:100,sp:1,pw:'Colheita'}];
const WEAP=[{n:'Tomate',mag:6,res:24,cd:.55,dmg:46,spd:820,life:.85,sp:.015,rl:1.7},{n:'Milho',mag:30,res:90,cd:.085,dmg:11,spd:930,life:.7,sp:.06,rl:2.0},{n:'Sniper',mag:2,res:6,cd:2,dmg:70,spd:1800,life:1,sp:0,rl:3.2}];
const HEAL=[[700,570],[2100,570],[1400,885],[1400,320],[700,1200],[2100,1200]];
const WIN=8,PHASE_FREEZE=3.5,PHASE_OVER=4.5,SPEED=160;
const TEAMS=['Vermelho','Azul'];
const TSP=[[],[]];{const ys=[320,570,885,1200,1480];for(const y of ys)for(const dx of [150,270]){for(const t of [0,1]){const x=t?W-dx:dx;if(!solid(x,y,16))TSP[t].push([x,y])}}}
const SPAWNS=[...TSP[0],...TSP[1]];
function Pilot(i,x,y,team,persona){return {god:0,model:0,col:team?2:1,tm:team,mh:100,sta:100,exh:0,run:0,pwcd:0,pwT:0,healT:0,i,x,y,item:0,persona,hp:100,shield:0,ammo:6,reserve:24,mag:[6,30,2],rs:[24,90,6],bag:false,alive:true,angle:team?Math.PI:0,dx:0,dy:0,fire:false,lease:0,cd:0,reload:0,dash:0,boost:0,weapon:0,kos:0,de:0,jobs:0,points:0,extract:0,think:0,route:[],target:null,last:'Elimine o time rival.',muzzle:0,hit:0,dmgT:0,hasteT:0,hitang:0,hitt:0,diedAt:0,out:'',npcCd:0,opCd:0,rt:0}}
class Match{
 constructor(){this.opts={diff:1,dur:210,power:0};this.reset(0)}
 reset(humans,total=8){total=Math.max(2,Math.min(18,total+(total%2)));const o=this.opts;this.humans=humans;this.nm=[...NAMES];this.t=0;this.status='lobby';this.winner='';this.winners=[];this.cx=ZC[0];this.cy=ZC[1];this.radius=99999;this.drop=0;
  this.x0=9999;this.tEnd=this.roundLen();
  const pers=[...PERSONAS].sort(()=>Math.random()-.5);
  this.p=[];for(let i=0;i<total;i++){const tm=i%2,sp=TSP[tm][i>>1]||TSP[tm][0];this.p.push(Pilot(i,sp[0],sp[1],tm,i<humans?'humano':pers[i%pers.length]))}
  this.shots=[];this.stock=[];this.demand=[];this.cells=[];this.st=HEAL.map(c=>({x:c[0],y:c[1],ch:60}));this.pu=[];this.npcs=[];this.feed=[];this.paused=false;this.ev=[];
  this.rd={n:1,s:'freeze',tm:PHASE_FREEZE,sc:[0,0],w:-1}}
 roundLen(){return this.opts.dur<=150?75:this.opts.dur>=300?150:105}
 start(n,opts,total=8){if(opts)this.opts={...this.opts,...opts};this.reset(n,total);this.status='live';this.newRound(1,[0,0]);this.emit('b',0,0)}
 emit(k,x,y,a=0,b=0){this.ev.push([k,Math.round(x),Math.round(y),a,b])}
 setCfg(i,model,col){}
 log(s){this.feed=[...this.feed,s].slice(-4)}
 target(p){return [p.x,p.y]}
 newRound(n,sc){const R={n,s:'freeze',tm:PHASE_FREEZE,sc:[...sc],w:-1};this.rd=R;this.st.forEach(s=>s.ch=60);this.t=0;this.tEnd=this.roundLen();this.shots=[];
  for(const p of this.p){const sp=TSP[p.tm][p.i>>1]||TSP[p.tm][0];Object.assign(p,{x:sp[0],y:sp[1],alive:true,hp:100,mh:100,mag:[6,30,2],rs:[24,90,6],weapon:0,ammo:6,reserve:24,reload:0,cd:0,fire:false,dx:0,dy:0,angle:p.tm?Math.PI:0,sta:100,exh:0,out:'',route:[],think:0,hit:0,hitt:0,muzzle:0,last:'Rodada '+n+': elimine o time rival!'})}
  this.log('Rodada '+n+' · '+TEAMS[0]+' '+sc[0]+' x '+sc[1]+' '+TEAMS[1])}
 sync(p){p.ammo=p.mag[p.weapon];p.reserve=p.rs[p.weapon]}
 action(i,k){const p=this.p[i];if(this.status!=='live'||!p||!p.alive||this.paused||this.rd.s!=='run')return;
  if(k==='switch'||k==='w0'||k==='w1'||k==='w2'){const w=k==='switch'?(p.weapon+1)%3:+k[1];if(w!==p.weapon){p.weapon=w;p.reload=0;p.cd=.3;this.sync(p)}}
  if(k==='reload'){const W_=WEAP[p.weapon];if(p.mag[p.weapon]<W_.mag&&p.rs[p.weapon]>0&&!p.reload)p.reload=W_.rl}}
 shoot(p){if(p.god){if(p.cd)return;p.cd=.045;p.muzzle=.11;this.emit('s',p.x,p.y,p.i,1);for(const sp of [-.18,-.09,0,.09,.18]){const a=p.angle+sp;this.shots.push([p.x,p.y,Math.cos(a)*900,Math.sin(a)*900,p.i,.9,9999,p.weapon])}return}
  const w=WEAP[p.weapon];if(p.reload||p.cd)return;
  if(p.mag[p.weapon]<=0){if(p.rs[p.weapon])p.reload=w.rl;return}
  const bot=p.i>=this.humans||p.ai,cdm=bot?[2.2,1.6,1.2][this.opts.diff]:1;
  p.mag[p.weapon]--;this.sync(p);p.cd=w.cd*cdm;p.muzzle=.11;this.emit('s',p.x,p.y,p.i,p.weapon);
  if(p.weapon===2){const a=p.angle+(Math.random()*2-1)*(Math.hypot(p.dx,p.dy)>.1?.12:0),cx=Math.cos(a),cy=Math.sin(a);let L=0;while(L<2200&&!solid(p.x+cx*(L+12),p.y+cy*(L+12),2))L+=12;
   const ot=p.tm;let best=null,bt=1e9;for(const q of this.p){if(q.tm===ot||!q.alive)continue;const t=(q.x-p.x)*cx+(q.y-p.y)*cy;if(t<0||t>L)continue;if(Math.abs((q.x-p.x)*cy-(q.y-p.y)*cx)<15&&t<bt){bt=t;best=q}}
   const e=best?bt:L;this.emit('t',p.x,p.y,Math.round(p.x+cx*e),Math.round(p.y+cy*e));this.emit('w',p.x+cx*e,p.y+cy*e,2);if(best)this.damage(best,w.dmg,p.i);return}
  const a=p.angle+(Math.random()*2-1)*w.sp;this.shots.push([p.x+Math.cos(p.angle)*14,p.y+Math.sin(p.angle)*14,Math.cos(a)*w.spd,Math.sin(a)*w.spd,p.i,w.life,w.dmg,p.weapon])}
 damage(p,d,who=null){if(!p.alive||p.god)return;p.hp=Math.max(0,p.hp-d);p.hit=.16;
  if(who!==null){const w=this.p[who];p.hitang=Math.atan2(w.y-p.y,w.x-p.x);p.hitt=1.3;this.emit('h',p.x,p.y,p.i,who)}
  if(!p.hp){p.alive=false;p.fire=false;p.diedAt=this.t;p.de++;p.out=who!==null?'Acertado por '+this.nm[who]:'Eliminado';this.emit('k',p.x,p.y,p.i,who===null?-1:who);
   if(who!==null){const k=this.p[who];k.kos++;k.points+=1;this.log(this.nm[who]+' acertou '+this.nm[p.i]+' ('+WEAP[k.weapon].n.toLowerCase()+')')}else this.log(this.nm[p.i]+' foi eliminado.')}}
 opBlock(){return false}
 bot(p,dt){p.think-=dt;const D=this.opts.diff,pos=[p.x,p.y];
  if(p.think<=0){p.think=D===2?rnd(.2,.4):rnd(.3,.6);const foes=this.p.filter(q=>q.alive&&q.tm!==p.tm&&!q.god);
   if(!foes.length){p.fire=false;p.dx=p.dy=0;p.route=[];return}
   const near=foes.reduce((m,c)=>!m||dist(pos,[c.x,c.y])<dist(pos,[m.x,m.y])?c:m,null),d=dist(pos,[near.x,near.y]),vis=d<(p.mag[2]>0?700:460)&&clear(pos,[near.x,near.y],3);
   if(p.mag[p.weapon]<=0&&p.rs[p.weapon]===0&&p.mag[1-p.weapon]>0)this.action(p.i,'switch');
   if(p.mag[p.weapon]<WEAP[p.weapon].mag*.34&&!vis)this.action(p.i,'reload');
   if(vis){p.fire=true;p.angle=Math.atan2(near.y-p.y,near.x-p.x)+rnd(-1,1)*[.22,.12,.05][D]*(p.weapon===2?.5:1);const want=d>400&&p.mag[2]>0?2:d<230&&p.mag[1]>0?1:p.mag[0]>0?0:1;if(want!==p.weapon)this.action(p.i,'w'+want);
    const side=Math.random()<.5?1:-1,ax=Math.cos(p.angle+Math.PI/2*side),ay=Math.sin(p.angle+Math.PI/2*side);p.route=[];
    if(d<130){p.dx=-Math.cos(p.angle);p.dy=-Math.sin(p.angle)}else if(d>240){p.dx=Math.cos(p.angle);p.dy=Math.sin(p.angle)}else{p.dx=ax*.8;p.dy=ay*.8}}
   else{p.fire=false;const hs=p.hp<70?this.st.filter(s=>s.ch>15).sort((a,b)=>dist(pos,[a.x,a.y])-dist(pos,[b.x,b.y]))[0]:null,tg=hs?[hs.x,hs.y]:[near.x,near.y];if(hs&&dist(pos,tg)<22){p.route=[];p.dx=p.dy=0}else p.route=path(pos,tg).slice(0,6)}}
  if(!p.fire&&p.route.length){const [x,y]=p.route[0],l=Math.max(1,dist(pos,[x,y]));if(l<18)p.route.shift();else{p.dx=(x-p.x)/l;p.dy=(y-p.y)/l;p.angle=Math.atan2(p.dy,p.dx)}}
  else if(!p.fire&&!p.route.length){p.dx=p.dy=0}}
 endRound(w){const R=this.rd;R.s='over';R.tm=PHASE_OVER;R.w=w;if(w>=0)R.sc[w]++;
  this.log(w<0?'Rodada '+R.n+' empatada.':'Time '+TEAMS[w]+' venceu a rodada '+R.n+'!');this.emit('g',0,0,w,0)}
 end(w){this.status='end';const R=this.rd;this.winners=this.p.filter(p=>p.tm===w).map(p=>p.i);this.winner='Time '+TEAMS[w]+' venceu por '+R.sc[w]+' x '+R.sc[1-w];this.emit('e',0,0,w,0)}
 ranking(){return [...this.p].sort((a,b)=>b.kos-a.kos||a.de-b.de||a.i-b.i).map(p=>p.i)}
 tick(dt){if(this.paused||this.status!=='live')return;const R=this.rd;
  for(const p of this.p)for(const n of ['cd','muzzle','hit','hitt'])p[n]=Math.max(0,p[n]-dt);
  if(R.s==='freeze'){R.tm-=dt;for(const p of this.p){p.dx=p.dy=0;p.fire=false}if(R.tm<=0){R.s='run';this.emit('g',0,0,-1,1)}return}
  if(R.s==='over'){R.tm-=dt;if(R.tm<=0){if(R.sc[0]>=WIN||R.sc[1]>=WIN)this.end(R.sc[0]>=WIN?0:1);else this.newRound(R.n+1,R.sc)}return}
  this.t+=dt;for(const s of this.st)s.ch=Math.min(60,s.ch+2.5*dt);
  for(const p of this.p){if(!p.alive)continue;
   if(p.i>=this.humans||p.ai){p.run=0;this.bot(p,dt)}else{p.lease-=dt;if(p.lease<=0){p.fire=false;p.dx=p.dy=0}}
   if(p.reload){p.reload=Math.max(0,p.reload-dt);if(!p.reload){const W_=WEAP[p.weapon],n=Math.min(W_.mag-p.mag[p.weapon],p.rs[p.weapon]);p.mag[p.weapon]+=n;p.rs[p.weapon]-=n;this.sync(p)}}
   {let used=0;if(p.hp<p.mh)for(const s of this.st){if(s.ch<=0||dist([p.x,p.y],[s.x,s.y])>=30)continue;const g=Math.min(s.ch,16*dt,p.mh-p.hp);p.hp+=g;s.ch-=g;used=1;p.last='Recuperando vida no posto de cura… fique parado.';if(!p.fl){p.fl=1;this.emit('c',p.x,p.y,p.i,1)}break}if(!used)p.fl=0}
   const mv=Math.hypot(p.dx,p.dy)>.1;let rn=0;
   if(p.run&&mv&&!p.exh&&p.sta>0){rn=1;p.sta=Math.max(0,p.sta-26*dt);if(p.sta<=0){p.exh=1;p.last='Sem fôlego! Solte o SHIFT e espere recuperar.'}}
   else{p.sta=Math.min(100,p.sta+(p.run?8:16)*dt);if(p.exh&&p.sta>=25)p.exh=0}
   const l=Math.max(1,Math.hypot(p.dx,p.dy)),v=SPEED*(rn?1.45:1)*(p.hp<25?.88:1)*dt/l;
   if(p.god){const g=v*1.9;p.x=Math.max(30,Math.min(W-30,p.x+p.dx*g));p.y=Math.max(30,Math.min(H-30,p.y+p.dy*g))}
   else for(let k=0;k<3;k++){const nx=p.x+p.dx*v/3,ny=p.y+p.dy*v/3;if(!solid(nx,p.y,12))p.x=nx;if(!solid(p.x,ny,12))p.y=ny}
   if(p.fire)this.shoot(p)}
  const keep=[];
  for(const s of this.shots){const [x,y,vx,vy,owner,life,d]=s,nx=x+vx*dt,ny=y+vy*dt;
   if(life<=0)continue;
   if(solid(nx,ny,2)||!clear([x,y],[nx,ny],2)){this.emit('w',nx,ny,s[7]);continue}
   const ot=this.p[owner].tm,sx=nx-x,sy=ny-y,sl=Math.max(1e-6,sx*sx+sy*sy);
   const victims=this.p.filter(p=>{if(p.tm===ot||!p.alive)return false;const t=Math.max(0,Math.min(1,((p.x-x)*sx+(p.y-y)*sy)/sl));return Math.hypot(x+sx*t-p.x,y+sy*t-p.y)<15});
   if(victims.length){this.damage(victims.reduce((m,c)=>dist([x,y],[c.x,c.y])<dist([x,y],[m.x,m.y])?c:m),d,owner);this.emit('w',nx,ny,s[7])}
   else{s[0]=nx;s[1]=ny;s[5]=life-dt;keep.push(s)}}
  this.shots=keep;
  const a=this.p.filter(p=>p.alive&&p.tm===0).length,b=this.p.filter(p=>p.alive&&p.tm===1).length;
  if(!a||!b)this.endRound(a?0:b?1:-1);
  else if(this.t>=this.tEnd){const ha=this.p.filter(p=>p.tm===0&&p.alive).reduce((s,p)=>s+p.hp,0),hb=this.p.filter(p=>p.tm===1&&p.alive).reduce((s,p)=>s+p.hp,0);this.endRound(Math.abs(ha-hb)<1?-1:ha>hb?0:1)}}
 snapshot(){const r=n=>Math.round(n*10)/10,R=this.rd;return {mode:this.status,t:this.t,drop:0,rad:99999,count:1,pause:this.paused?1:0,ack:0,winner:this.winner,win:this.winners,x0:9999,tEnd:this.tEnd,rank:this.ranking(),nm:this.nm,rd:{n:R.n,s:R.s,tm:r(R.tm),sc:R.sc,w:R.w},
  p:this.p.map(p=>({id:p.i,x:p.x,y:p.y,hp:p.hp,mh:p.mh,mo:0,co:p.col,tm:p.tm,sta:Math.round(p.sta),ex:p.exh,pc:0,pt:0,bst:0,sh:0,ammo:p.ammo,res:p.reserve,am:[p.mag[0],p.rs[0],p.mag[1],p.rs[1],p.mag[2],p.rs[2]],item:0,bag:0,alive:p.alive?1:0,angle:p.angle,weapon:p.weapon,reload:p.reload,dash:0,jobs:p.de,de:p.de,kos:p.kos,pts:p.kos,ext:0,muzzle:p.muzzle,hit:p.hit,dmg:0,haste:0,hang:p.hitang,hitt:p.hitt,died:p.diedAt,out:p.out,note:p.last,gh:p.god?1:0})),
  b:this.shots.map(s=>[s[0],s[1],s[2],s[3],s[4],s[7]]),l:[],st:this.st.map(s=>Math.round(s.ch)),u:[],stock:[],dem:[],npc:[],feed:[...this.feed]}}
}
return {HEAL,MODELS,WEAP,TEAMS,WIN,Match,W,H,SPAWNS,DEP,DOCK,EXIT,ZC,BLOCKS,KINDS,CELLS,pickTarget,path,solid,clear}})();

module.exports=Engine;
