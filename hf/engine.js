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
const SPAWNS=[[300,100],[1100,100],[1700,100],[2500,100],[300,1715],[1100,1715],[1700,1715],[2500,1715],[700,100],[1400,100],[2100,100],[150,100],[2650,100],[700,1715],[1400,1715],[2100,1715],[150,1715],[2650,1715]];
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
const MODELS=[{n:'Pesada 10 T',hp:100,sp:.93,pw:'Blindagem'},{n:'Ágil',hp:72,sp:1.1,pw:'Arrancada'},{n:'Retrátil',hp:85,sp:1,pw:'Sobrecarga'},{n:'Elétrica',hp:85,sp:1.03,pw:'Bateria de emergência'}];
function Pilot(i,x,y,item,persona){return {god:0,model:0,col:0,mh:85,sta:100,exh:0,run:0,pwcd:0,pwT:0,healT:0,i,x,y,item,persona,hp:85,shield:45,ammo:10,reserve:30,bag:false,alive:true,angle:0,dx:0,dy:0,fire:false,lease:0,cd:0,reload:0,dash:0,boost:0,weapon:0,kos:0,jobs:0,points:0,extract:0,think:0,route:[],target:null,last:'Colete sua carga ou procure cobertura.',muzzle:0,hit:0,dmgT:0,hasteT:0,hitang:0,hitt:0,diedAt:0,out:'',npcCd:0,opCd:0}}
class Match{
 constructor(){this.opts={diff:1,dur:210,power:0};this.reset(0)}
 reset(humans,total=8){const o=this.opts;this.humans=humans;this.nm=[...NAMES];this.t=0;this.status='lobby';this.winner='';this.winners=[];this.cx=ZC[0];this.cy=ZC[1];this.radius=1700;this.drop=0;
  this.x0=Math.round(.744*o.dur);this.tEnd=o.dur;
  const pers=[...PERSONAS].sort(()=>Math.random()-.5);
  this.p=SPAWNS.slice(0,total).map((s,i)=>Pilot(i,s[0],s[1],(i+Math.floor(Math.random()*3))%3,i?pers[(i-1)%pers.length]:'humano'));
  this.p.forEach((p,i)=>{if(i>=humans){p.model=Math.floor(Math.random()*4);p.col=Math.floor(Math.random()*8)}else{p.col=i%8;p.model=i%4}p.mh=MODELS[p.model].hp;p.hp=p.mh});
  this.shots=[];this.stock=DEP.map(()=>3);this.demand=DOCK.map(()=>2);this.cells=[];this.st=CELLS.map((c,i)=>({x:c[0],y:c[1],t:i%2,ch:60}));this.regen=0;this.dreg=0;this.feed=[];this.paused=false;this.pu=[];this.puT=9;this.ev=[];
  this.npcs=[...ROUTES_O.map(r=>({k:1,route:r,sp:26+Math.random()*8}))].map(n=>{const f=Math.random(),[a,b]=n.route;return Object.assign(n,{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,fwd:Math.random()<.5,a:0})})}
 start(n,opts,total=8){if(opts)this.opts={...this.opts,...opts};this.reset(n,total);this.status='drop';this.drop=6;this.emit('b',0,0)}
 emit(k,x,y,a=0,b=0){this.ev.push([k,Math.round(x),Math.round(y),a,b])}
 setCfg(i,model,col){const p=this.p[i];if(!p)return;p.model=Math.max(0,Math.min(3,Math.round(+model)||0));p.col=Math.max(0,Math.min(7,Math.round(+col)||0));p.mh=MODELS[p.model].hp;p.hp=p.mh}
 log(s){this.feed=[...this.feed,s].slice(-4)}
 target(p){return pickTarget(p,this.stock,this.demand,this.t,this.x0).pos}
 action(i,k){const p=this.p[i];if(this.status!=='live'||!p.alive||this.paused)return;const pos=[p.x,p.y];
  if(k==='switch')p.weapon=1-p.weapon;
  if(k==='reload'&&p.ammo<10&&p.reserve&&!p.reload)p.reload=1.15;
  if(k==='power'&&!p.pwcd){p.pwcd=20;this.emit('x',p.x,p.y,i);
   if(p.model===0){p.pwT=4;p.last='Blindagem ativada: você leva só 35% do dano por 4 s.'}
   else if(p.model===1){p.boost=1.1;p.last='Arrancada! Velocidade máxima por 1 s.'}
   else if(p.model===2){p.dmgT=7;p.last='Sobrecarga: +50% de dano por 7 s.'}
   else{p.healT=3;p.last='Bateria de emergência: recuperando integridade por 3 s.'}}
  if(k!=='use')return;
  if(this.t>=this.x0&&p.jobs&&dist(pos,EXIT)<47){p.last='Mantenha-se na expedição por 2,5 s para concluir.';return}
  if(!p.bag){const j=DEP.findIndex(d=>d[2]===p.item&&dist(pos,d)<52);
   if(j>=0){if(this.stock[j]){this.stock[j]--;p.bag=true;p.last='Carga embarcada. Leve à LINHA da mesma letra.';this.emit('l',p.x,p.y,i,j)}else p.last='Este estoque está vazio. Procure outro ESTOQUE da mesma letra.';return}}
  else{const j=DOCK.findIndex(d=>d[2]===p.item&&dist(pos,d)<54);
   if(j>=0){if(this.demand[j]>0){this.demand[j]--;p.bag=false;p.jobs++;p.points+=30;p.reserve=Math.min(80,p.reserve+10);p.item=(p.item+(Math.random()<.5?1:2))%3;
     p.last='Pedido entregue: +30 pontos e +10 de munição. Para se curar, use um POSTO DE REPARO.';this.log(this.nm[i]+' entregou um pedido.');this.emit('d',p.x,p.y,i,j)}else p.last='Esta linha já está abastecida. Leve a outra LINHA da mesma letra.';return}}
  p.last='Aproxime-se do posto indicado (feixe de luz) e aperte E.'}
 shoot(p){if(p.god){if(p.cd)return;p.cd=.045;p.muzzle=.11;p.ammo=10;this.emit('s',p.x,p.y,p.i,1);for(const sp of [-.18,-.09,0,.09,.18]){const a=p.angle+sp;this.shots.push([p.x,p.y,Math.cos(a)*760,Math.sin(a)*760,p.i,.9,9999])}return}
  const need=p.weapon?2:1;if(p.reload||p.cd)return;
  if(p.ammo<need){if(p.reserve)p.reload=1.15;return}
  const cdm=[2.6,2,1.4][this.opts.diff],mul=p.dmgT>0?1.5:1;
  p.ammo-=need;p.cd=(p.weapon?.57:.23)*(p.i<this.humans&&!p.ai?1:cdm);p.muzzle=.11;this.emit('s',p.x,p.y,p.i,p.weapon);
  for(const sp of p.weapon?[-.16,0,.16]:[0]){const a=p.angle+sp;this.shots.push([p.x,p.y,Math.cos(a)*660,Math.sin(a)*660,p.i,p.weapon?.51:.78,(p.god?9999:(p.weapon?8:13)*mul)])}}
 damage(p,d,who=null){if(!p.alive||p.god)return;if(p.pwT>0)d*=.35;const s=Math.min(d,p.shield);p.shield-=s;p.hp=Math.max(0,p.hp-(d-s));p.hit=.16;
  if(who!==null){const w=this.p[who];p.hitang=Math.atan2(w.y-p.y,w.x-p.x);p.hitt=1.3;this.emit('h',p.x,p.y,p.i,who)}
  if(!p.hp){p.alive=false;p.fire=false;p.diedAt=this.t;p.out=who!==null?'Desativado por '+this.nm[who]:(who===null&&p.out==='npc'?'Atropelado':'Fora da zona');this.cells.push([p.x,p.y,0]);this.emit('k',p.x,p.y,p.i,who===null?-1:who);this.log(who!==null?this.nm[who]+' desativou '+this.nm[p.i]:this.nm[p.i]+' foi eliminado.');
   if(who!==null){this.p[who].kos++;this.p[who].points+=12}}}
 bot(p,dt){const D=this.opts.diff,pos=[p.x,p.y],zc=[this.cx,this.cy];p.think-=dt;
  if(p.think<=0){p.think=D===2?rnd(.25,.5):rnd(.35,.7);let target=this.target(p);const tot=p.hp+p.shield,others=this.p.filter(q=>q.i!==p.i&&q.alive&&!q.god);
   const nearest=(arr,pt)=>arr.reduce((m,c)=>!m||dist(pt,[c.x??c[0],c.y??c[1]])<dist(pt,[m.x??m[0],m.y??m[1]])?c:m,null);
   if(p.persona==='caçador'&&!p.bag&&tot>50){const prey=nearest(others.filter(q=>dist(pos,[q.x,q.y])<520),pos);if(prey)target=[prey.x,prey.y]}
   if(this.pu.length&&!p.bag){const u=nearest(this.pu.filter(u=>dist(pos,[u.x,u.y])<260),pos);if(u)target=[u.x,u.y]}
   if((p.persona==='cauteloso'&&tot<45)||(p.reserve<5&&p.ammo<4)){const avail=this.cells.filter(c=>!c[2]&&dist(c,zc)<this.radius);const c=nearest(avail,pos);if(c)target=[c[0],c[1]]}
   {const needA=p.reserve<12&&p.ammo<5,needH=tot<55||(p.persona==='cauteloso'&&tot<70);if(needA||needH){const sts=this.st.filter(q=>q.ch>15&&dist([q.x,q.y],zc)<this.radius&&((needH&&q.t===1)||(needA&&q.t===0)));const q=nearest(sts,pos);if(q)target=[q.x,q.y]}}
   if(dist(pos,zc)>this.radius-22&&this.radius<360)target=EXIT;
   if(!same(target,p.target)||!p.route.length){p.route=path(pos,target);p.target=target}
   const tg=this.target(p);if(dist(pos,tg)<48)this.action(p.i,'use');
   const range=p.persona==='entregador'?280:D===2?380:335;
   const foes=others.filter(q=>dist(pos,[q.x,q.y])<range&&clear(pos,[q.x,q.y],3));p.fire=foes.length>0;
   if(foes.length){const q=nearest(foes,pos);p.angle=Math.atan2(q.y-p.y,q.x-p.x)+rnd(-1,1)*[.3,.14,.06][D]}
   if(!p.ammo)this.action(p.i,'reload')}
  while(p.route.length&&dist(pos,p.route[0])<7)p.route.shift();
  p.dx=p.dy=0;
  if(p.route.length){const [x,y]=p.route[0],l=Math.max(1,dist(pos,[x,y]));p.dx=(x-p.x)/l;p.dy=(y-p.y)/l;if(!p.fire)p.angle=Math.atan2(p.dy,p.dx)}}
 ranking(){const sc=p=>p.points*1e4+Math.round(p.hp+p.shield),w=this.winners;
  return [...this.p].sort((a,b)=>{const wa=w.includes(a.i),wb=w.includes(b.i);if(wa!==wb)return wa?-1:1;if(a.alive!==b.alive)return a.alive?-1:1;if(a.alive)return sc(b)-sc(a);return (b.diedAt-a.diedAt)||(b.points-a.points)}).map(p=>p.i)}
 end(ids,why){this.status='end';this.winners=ids;this.winner=(ids.length?ids.map(i=>this.nm[i]).join(' e '):'Nenhum operador')+' venceu • '+why;this.emit('f',0,0,ids.length?ids[0]:-1)}
 spawnPower(){const r=this.radius*.8;for(let n=0;n<40;n++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r,x=this.cx+Math.cos(a)*d,y=this.cy+Math.sin(a)*d;if(!solid(x,y,18)){this.pu.push({x,y,type:Math.floor(Math.random()*3)});return}}}
 opBlock(p,x,y){for(const n of this.npcs){const nd=Math.hypot(n.x-x,n.y-y);if(nd<26&&nd<Math.hypot(n.x-p.x,n.y-p.y)){if(!p.opCd){p.opCd=2.2;this.emit('n',p.x,p.y,p.i,1);p.last='Operador à frente! Não pode atropelar pessoas: pare e espere ele passar.'}return true}}return false}
 npcStep(dt){for(const n of this.npcs){n.fr=Math.max(0,(n.fr||0)-dt);const near=n.fr<=0&&this.p.some(p=>p.alive&&Math.hypot(p.x-n.x,p.y-n.y)<55);
  if(near){n.hz=(n.hz||0)+dt;if(n.hz>2.5){n.fr=3;n.hz=0}else continue}else if(n.fr<=0)n.hz=0;
  const [a,b]=n.route,tg=n.fwd?b:a,dx=tg[0]-n.x,dy=tg[1]-n.y,l=Math.hypot(dx,dy);if(l<5)n.fwd=!n.fwd;else{n.x+=dx/l*n.sp*dt;n.y+=dy/l*n.sp*dt;n.a=Math.atan2(dy,dx)}}}
 tick(dt){if(this.paused)return;this.npcStep(dt);
  if(this.status==='drop'){this.drop=Math.max(0,this.drop-dt);if(!this.drop){this.status='live';this.log('Operação iniciada.');this.emit('g',0,0)}return}
  if(this.status!=='live')return;
  const dur=this.opts.dur,t1=.144*dur,t2=.97*dur;
  this.t+=dt;this.radius=Math.max(87,1700-Math.max(0,this.t-t1)*(1700-87)/(t2-t1));this.regen+=dt;this.dreg+=dt;
  if(this.regen>=8){this.regen=0;this.stock=this.stock.map(n=>Math.min(5,n+2))}
  if(this.dreg>=9){this.dreg=0;this.demand=this.demand.map(n=>Math.min(3,n+1))}
  if(this.opts.power){this.puT-=dt;if(this.puT<=0){this.puT=11+Math.random()*5;if(this.pu.length<4)this.spawnPower()}}
  for(const c of this.cells)c[2]=Math.max(0,c[2]-dt);for(const s of this.st)s.ch=Math.min(60,s.ch+(s.t?2.5:2)*dt);
  for(const p of this.p){if(!p.alive)continue;
   if(p.i>=this.humans||p.ai){p.run=0;this.bot(p,dt);if(!p.pwcd&&Math.random()<.0035)this.action(p.i,'power')}else{p.lease-=dt;if(p.lease<=0){p.fire=false;p.dx=p.dy=0}}
   for(const n of ['cd','dash','boost','muzzle','hit','dmgT','hasteT','hitt','npcCd','opCd','pwcd','pwT'])p[n]=Math.max(0,p[n]-dt);
   if(p.reload){p.reload=Math.max(0,p.reload-dt);if(!p.reload){const n=Math.min(10-p.ammo,p.reserve);p.ammo+=n;p.reserve-=n}}
   if(p.healT>0){p.healT=Math.max(0,p.healT-dt);p.hp=Math.min(p.mh,p.hp+10*dt)}
   const mv=Math.hypot(p.dx,p.dy)>.1;let rn=0;
   if(p.run&&mv&&!p.exh&&p.sta>0){rn=1;p.sta=Math.max(0,p.sta-26*dt);if(p.sta<=0){p.exh=1;p.last='Sem energia! Solte o SHIFT e espere recuperar.'}}
   else{p.sta=Math.min(100,p.sta+(p.run?8:16)*dt);if(p.exh&&p.sta>=25)p.exh=0}
   const l=Math.max(1,Math.hypot(p.dx,p.dy)),v=(p.boost?365:p.bag?117:148)*MODELS[p.model].sp*(rn?1.45:1)*(p.hasteT>0?1.35:1)*(p.hp<25?.85:1)*dt/l;
   if(p.god){const g=v*1.9;p.x=Math.max(30,Math.min(W-30,p.x+p.dx*g));p.y=Math.max(30,Math.min(H-30,p.y+p.dy*g))}else for(let k=0;k<3;k++){const nx=p.x+p.dx*v/3,ny=p.y+p.dy*v/3;if(!solid(nx,p.y)&&!this.opBlock(p,nx,p.y))p.x=nx;if(!solid(p.x,ny)&&!this.opBlock(p,p.x,ny))p.y=ny}
   if(p.fire)this.shoot(p);
   const pos=[p.x,p.y];
   if(dist(pos,[this.cx,this.cy])>this.radius)this.damage(p,(this.t<.6*dur?4:10)*dt);
   if(!p.alive)continue;
   for(const c of this.cells){if(!c[2]&&dist(pos,c)<21&&(p.reserve<65||p.shield<55)){c[2]=24;p.reserve=Math.min(80,p.reserve+14);p.last='Munição recolhida de um operador eliminado: +14.';this.emit('c',p.x,p.y,p.i,0);break}}
   let used=0;{for(const s of this.st){if(s.ch<=0||dist(pos,[s.x,s.y])>=26)continue;
    if(s.t===0&&p.reserve<80){const g=Math.min(s.ch,22*dt,80-p.reserve);p.reserve+=g;s.ch-=g;used=1;p.last='Reabastecendo munição… fique no posto até encher.';if(!p.fl){p.fl=1;this.emit('c',p.x,p.y,p.i,0)}break}
    if(s.t===1&&p.hp<p.mh){const g=Math.min(s.ch,10*dt,p.mh-p.hp);p.hp+=g;s.ch-=g;used=1;p.last='Reparando a empilhadeira… fique no posto ('+Math.round(p.hp)+'/'+p.mh+').';if(!p.fl){p.fl=1;this.emit('c',p.x,p.y,p.i,1)}break}}}
   if(!used)p.fl=0
   for(let k=this.pu.length-1;k>=0;k--){const u=this.pu[k];if(dist(pos,[u.x,u.y])<24){this.pu.splice(k,1);
    if(u.type===0){p.hp=Math.min(p.mh,p.hp+35);p.last='Reparo: +35 de integridade.'}else if(u.type===1){p.dmgT=10;p.last='Sobrecarga: +50% de dano por 10 s.'}else{p.hasteT=8;p.last='Propulsores: +35% de velocidade por 8 s.'}
    this.emit('u',u.x,u.y,p.i,u.type)}}
   if(this.t>=this.x0&&p.jobs&&dist(pos,EXIT)<44){p.extract+=dt;if(p.extract>=2.5){p.out='Extração concluída';this.end([p.i],'chegou à expedição');return}}else p.extract=0}
  const keep=[];
  for(const s of this.shots){const [x,y,vx,vy,owner,life,d]=s,nx=x+vx*dt,ny=y+vy*dt;
   if(life<=0)continue;
   if(solid(nx,ny,2)||!clear([x,y],[nx,ny],2)){this.emit('w',nx,ny);continue}
   const victims=this.p.filter(p=>p.i!==owner&&p.alive&&dist([p.x,p.y],[nx,ny])<16);
   if(victims.length)this.damage(victims.reduce((m,c)=>dist([x,y],[c.x,c.y])<dist([x,y],[m.x,m.y])?c:m),d,owner);
   else{s[0]=nx;s[1]=ny;s[5]=life-dt;keep.push(s)}}
  this.shots=keep;
  const live=this.p.filter(p=>p.alive);
  if(live.length<=1)this.end(live.map(p=>p.i),live.length?'último operador em atividade':'zona encerrada');
  else if(this.t>=this.tEnd){const rank=p=>p.points*1e4+Math.round((p.hp+p.shield)*10),best=Math.max(...live.map(rank));this.end(live.filter(p=>rank(p)===best).map(p=>p.i),'fim do tempo: mais pontos e integridade')}}
 snapshot(){const r=n=>Math.round(n*10)/10;return {mode:this.status,t:this.t,drop:this.drop,rad:this.radius,count:1,pause:this.paused?1:0,ack:0,winner:this.winner,win:this.winners,x0:this.x0,tEnd:this.tEnd,rank:this.ranking(),nm:this.nm,
  p:this.p.map(p=>({id:p.i,x:p.x,y:p.y,hp:p.hp,mh:p.mh,mo:p.model,co:p.col,sta:Math.round(p.sta),ex:p.exh,pc:Math.round(p.pwcd*10)/10,pt:Math.round(p.pwT*10)/10,bst:p.boost,sh:p.shield,ammo:p.ammo,res:p.reserve,item:p.item,bag:p.bag?1:0,alive:p.alive?1:0,angle:p.angle,weapon:p.weapon,reload:p.reload,dash:p.dash,jobs:p.jobs,kos:p.kos,pts:p.points,ext:p.extract,muzzle:p.muzzle,hit:p.hit,dmg:p.dmgT,haste:p.hasteT,hang:p.hitang,hitt:p.hitt,died:p.diedAt,out:p.out,note:p.last,gh:p.god?1:0})),
  b:this.shots.map(s=>s.slice(0,5)),l:this.cells.filter(c=>!c[2]).map(c=>[c[0],c[1]]),st:this.st.map(s=>Math.round(s.ch)),u:this.pu.map(u=>[u.x,u.y,u.type]),stock:[...this.stock],dem:[...this.demand],npc:this.npcs.map(n=>[n.k,r(n.x),r(n.y),Math.round(n.a*100)/100]),feed:[...this.feed]}}
}
return {MODELS,Match,W,H,SPAWNS,DEP,DOCK,EXIT,ZC,BLOCKS,KINDS,CELLS,pickTarget,path,solid,clear}})();

module.exports=Engine;
