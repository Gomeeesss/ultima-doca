const Engine=(()=>{
const W=2800,H=1800;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---- layout da fábrica (determinístico: todos os clientes geram o mesmo) ----
// ---- mapa "Deserto": duas entradas de bomba, meio e corredor longo (layout original, inspirado em mapas clássicos de 2 sites) ----
const BLOCKS=[],KINDS=[];
const BL=(x,y,w,h,k)=>{BLOCKS.push([x,y,w,h]);KINDS.push(k)};
BL(500,650,750,600,2);
BL(1550,650,650,600,2);
BL(850,110,330,450,2);
BL(2000,110,200,320,2);
BL(1250,860,130,40,4);
BL(1500,1400,380,150,0);
BL(250,200,140,140,0);BL(520,420,130,110,0);
BL(2400,250,130,130,0);BL(2560,470,110,100,0);
BL(1500,420,110,90,0);
BL(250,950,80,80,2);BL(2420,1000,80,80,2);
BL(900,1450,140,120,0);
const DEP=[],DOCK=[],EXIT=[-900,-900],ZC=[1400,900];
const CELLS=[];
const ROUTES_F=[],ROUTES_O=[];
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
const WEAP=[{n:'Tomate',mag:6,res:24,cd:.55,dmg:46,spd:820,life:.85,sp:.015,rl:1.7},{n:'Milho',mag:30,res:90,cd:.085,dmg:11,spd:930,life:.7,sp:.06,rl:2.0},{n:'Espinafre',mag:2,res:6,cd:2,dmg:70,spd:1800,life:1,sp:0,rl:3.2}];
const HEAL=[[300,880],[1400,1050],[2450,900],[1100,1520],[1850,300],[600,330]];
const WIN=8,PHASE_FREEZE=3.5,PHASE_OVER=4.5,SPEED=180;
const TEAMS=['Vermelho','Azul'];
const TSP=[[],[]];{for(const y of [1420,1520,1620])for(const x of [160,260,360])TSP[0].push([x,y]);for(const y of [150,250,350])for(const x of [1400,1550,1700])TSP[1].push([x,y])}
const SPAWNS=[...TSP[0],...TSP[1]];
function Pilot(i,x,y,team,persona){return {god:0,model:0,col:team?2:1,tm:team,mh:100,sta:100,exh:0,run:0,pwcd:0,pwT:0,healT:0,i,x,y,item:0,persona,hp:100,shield:0,ammo:6,reserve:24,mag:[6,30,2],rs:[24,90,6],bag:false,alive:true,angle:Math.atan2(900-y,1400-x),vx:0,vy:0,jz:0,jv:0,dx:0,dy:0,fire:false,lease:0,cd:0,reload:0,dash:0,boost:0,weapon:0,kos:0,de:0,jobs:0,points:0,extract:0,think:0,route:[],target:null,last:'Elimine o time rival.',muzzle:0,hit:0,dmgT:0,hasteT:0,hitang:0,hitt:0,diedAt:0,out:'',npcCd:0,opCd:0,rt:0}}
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
 emit(k,x,y,a=0,b=0,c=0){this.ev.push(c?[k,Math.round(x),Math.round(y),a,b,c]:[k,Math.round(x),Math.round(y),a,b])}
 setCfg(i,model,col){}
 log(s){this.feed=[...this.feed,s].slice(-4)}
 target(p){return [p.x,p.y]}
 newRound(n,sc){const R={n,s:'freeze',tm:PHASE_FREEZE,sc:[...sc],w:-1};this.rd=R;this.st.forEach(s=>s.ch=60);this.t=0;this.tEnd=this.roundLen();this.shots=[];
  for(const p of this.p){const sp=TSP[p.tm][p.i>>1]||TSP[p.tm][0];Object.assign(p,{x:sp[0],y:sp[1],alive:true,hp:100,mh:100,mag:[6,30,2],rs:[24,90,6],weapon:0,ammo:6,reserve:24,reload:0,cd:0,fire:false,dx:0,dy:0,angle:Math.atan2(900-sp[1],1400-sp[0]),vx:0,vy:0,jz:0,jv:0,sta:100,exh:0,out:'',route:[],think:0,hit:0,hitt:0,muzzle:0,last:'Rodada '+n+': elimine o time rival!'})}
  this.log('Rodada '+n+' · '+TEAMS[0]+' '+sc[0]+' x '+sc[1]+' '+TEAMS[1])}
 sync(p){p.ammo=p.mag[p.weapon];p.reserve=p.rs[p.weapon]}
 action(i,k){const p=this.p[i];if(this.status!=='live'||!p||!p.alive||this.paused||this.rd.s!=='run')return;
  if(k==='switch'||k==='w0'||k==='w1'||k==='w2'){const w=k==='switch'?(p.weapon+1)%3:+k[1];if(w!==p.weapon){p.weapon=w;p.reload=0;p.cd=.3;this.sync(p)}}
  if(k==='jump'&&p.jz===0){p.jv=255}
  if(k==='reload'){const W_=WEAP[p.weapon];if(p.mag[p.weapon]<W_.mag&&p.rs[p.weapon]>0&&!p.reload)p.reload=W_.rl}}
 hit(p,ang,dmg,range,wk){const cx=Math.cos(ang),cy=Math.sin(ang);let L=0;while(L<range&&!solid(p.x+cx*(L+10),p.y+cy*(L+10),2))L+=10;
  let best=null,bt=1e9;for(const q of this.p){if(q.tm===p.tm||!q.alive)continue;const t=(q.x-p.x)*cx+(q.y-p.y)*cy;if(t<0||t>L)continue;if(Math.abs((q.x-p.x)*cy-(q.y-p.y)*cx)<15&&t<bt){bt=t;best=q}}
  const e=best?bt:L,ex=p.x+cx*e,ey=p.y+cy*e;this.emit('t',p.x+cx*14,p.y+cy*14,Math.round(ex),Math.round(ey),wk+1);this.emit('w',ex,ey,wk);if(best)this.damage(best,dmg,p.i)}
 shoot(p){if(p.god){if(p.cd)return;p.cd=.045;p.muzzle=.11;this.emit('s',p.x,p.y,p.i,1);for(const sp of [-.18,-.09,0,.09,.18])this.hit(p,p.angle+sp,9999,3000,p.weapon);return}
  const w=WEAP[p.weapon];if(p.reload||p.cd)return;
  if(p.mag[p.weapon]<=0){if(p.rs[p.weapon])p.reload=w.rl;return}
  const bot=p.i>=this.humans||p.ai,cdm=bot?[2.2,1.6,1.2][this.opts.diff]:1;
  p.mag[p.weapon]--;this.sync(p);p.cd=w.cd*cdm;p.muzzle=.11;this.emit('s',p.x,p.y,p.i,p.weapon);
  const mvPen=(p.weapon===2&&Math.hypot(p.dx,p.dy)>.1?.12:0)+(p.jz>2?.08:0);
  this.hit(p,p.angle+(Math.random()*2-1)*(w.sp+mvPen),w.dmg,[1500,1100,2800][p.weapon],p.weapon)}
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
  if(R.s==='freeze'){R.tm-=dt;for(const p of this.p){p.dx=p.dy=0;p.vx=p.vy=0;p.fire=false}if(R.tm<=0){R.s='run';this.emit('g',0,0,-1,1)}return}
  if(R.s==='over'){R.tm-=dt;if(R.tm<=0){if(R.sc[0]>=WIN||R.sc[1]>=WIN)this.end(R.sc[0]>=WIN?0:1);else this.newRound(R.n+1,R.sc)}return}
  this.t+=dt;for(const s of this.st)s.ch=Math.min(60,s.ch+2.5*dt);
  for(const p of this.p){if(!p.alive)continue;
   if(p.i>=this.humans||p.ai){p.run=0;this.bot(p,dt)}else{p.lease-=dt;if(p.lease<=0){p.fire=false;p.dx=p.dy=0}}
   if(p.reload){p.reload=Math.max(0,p.reload-dt);if(!p.reload){const W_=WEAP[p.weapon],n=Math.min(W_.mag-p.mag[p.weapon],p.rs[p.weapon]);p.mag[p.weapon]+=n;p.rs[p.weapon]-=n;this.sync(p)}}
   {let used=0;if(p.hp<p.mh)for(const s of this.st){if(s.ch<=0||dist([p.x,p.y],[s.x,s.y])>=30)continue;const g=Math.min(s.ch,16*dt,p.mh-p.hp);p.hp+=g;s.ch-=g;used=1;p.last='Recuperando vida no posto de cura… fique parado.';if(!p.fl){p.fl=1;this.emit('c',p.x,p.y,p.i,1)}break}if(!used)p.fl=0}
   if(p.jz>0||p.jv>0){p.jv-=900*dt;p.jz=Math.max(0,p.jz+p.jv*dt);if(!p.jz)p.jv=0}
   const mv=Math.hypot(p.dx,p.dy)>.1;let rn=0;
   if(p.run&&mv&&!p.exh&&p.sta>0){rn=1;p.sta=Math.max(0,p.sta-26*dt);if(p.sta<=0){p.exh=1;p.last='Sem fôlego! Solte o SHIFT e espere recuperar.'}}
   else{p.sta=Math.min(100,p.sta+(p.run?8:16)*dt);if(p.exh&&p.sta>=25)p.exh=0}
   const l=Math.max(1,Math.hypot(p.dx,p.dy)),S0=SPEED*(rn?1.5:1)*(p.hp<25?.88:1),ac=Math.min(1,dt*(mv?11:14));p.vx+=(p.dx/l*S0*(mv?1:0)-p.vx)*ac;p.vy+=(p.dy/l*S0*(mv?1:0)-p.vy)*ac;
   if(p.god){p.x=Math.max(30,Math.min(W-30,p.x+p.vx*dt*1.9));p.y=Math.max(30,Math.min(H-30,p.y+p.vy*dt*1.9))}
   else for(let k=0;k<3;k++){const nx=p.x+p.vx*dt/3,ny=p.y+p.vy*dt/3;if(!solid(nx,p.y,12))p.x=nx;else p.vx=0;if(!solid(p.x,ny,12))p.y=ny;else p.vy=0}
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
  p:this.p.map(p=>({id:p.i,x:p.x,y:p.y,hp:p.hp,mh:p.mh,mo:0,co:p.col,tm:p.tm,sta:Math.round(p.sta),ex:p.exh,pc:0,pt:0,bst:0,sh:0,ammo:p.ammo,res:p.reserve,am:[p.mag[0],p.rs[0],p.mag[1],p.rs[1],p.mag[2],p.rs[2]],item:0,bag:0,alive:p.alive?1:0,angle:p.angle,weapon:p.weapon,reload:p.reload,dash:0,jobs:p.de,de:p.de,kos:p.kos,pts:p.kos,ext:0,muzzle:p.muzzle,hit:p.hit,dmg:0,haste:0,hang:p.hitang,hitt:p.hitt,died:p.diedAt,out:p.out,note:p.last,gh:p.god?1:0,jz:Math.round(p.jz)})),
  b:this.shots.map(s=>[s[0],s[1],s[2],s[3],s[4],s[7]]),l:[],st:this.st.map(s=>Math.round(s.ch)),u:[],stock:[],dem:[],npc:[],feed:[...this.feed]}}
}
return {HEAL,MODELS,WEAP,TEAMS,WIN,Match,W,H,SPAWNS,DEP,DOCK,EXIT,ZC,BLOCKS,KINDS,CELLS,pickTarget,path,solid,clear}})();

module.exports=Engine;
