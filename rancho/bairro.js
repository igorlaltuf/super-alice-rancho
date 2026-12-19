// Walk-in houses, hidden paths and outdoor play share the main world clock.
export function district({T,speak,gameSites,world,group,box,cyl,ball,ring,bake,wall,flower,party,models,posOf,data,save,warp,now,beginBook,card,launch,guide,stopRoute,say,chime,canPlay,colors}) {
 const cream=0xfff2db,white=0xffffff,wood=0xb46b4b,dark=0x663951,gold=0xffc332
 const houses=[[-34,-18,'Clarinha',0xb791ef],[34,-19,'Liz',0x43bcae],[59,-4,'Lukas',0xf59053]].map(([x,z,name,color],i)=>{
  const g=group(world,x,0,z),roof=group(world,x,0,z)
  box(g,0xffd6a1,0,.03,0,8,.16,7)
  for(let n=-3;n<=3;n++)box(g,0xe4b178,0,.115,n,8,.02,.025)
  box(g,color,0,1.51,-3.4,8,3,.21)
  wall(x,z-3.4,8,.21,3.7)
  for(const s of [-1,1]){
   wall(x+3.91*s,z,.19,6.9,3.7)
   wall(x+2.6*s,z+3.4,2.8,.18,3.7)
   box(g,color,s*3.91,1.35,0,.19,2.7,6.9)
   box(roof,color,s*2.6,1.48,3.4,2.8,3,.21)
   box(roof,cream,s*2.6,1.66,3.55,1.74,1.65,.16)
   box(roof,0x8ee2ef,s*2.6,1.66,3.66,1.45,1.36,.12)
   box(roof,white,s*2.6,1.66,3.74,.08,1.37,.06)
   box(roof,white,s*2.6,1.66,3.74,1.46,.08,.06)
   box(roof,0xc83e66,s*2.1,3.91,0,4.8,.33,7.85).rotation.z=-s*.43
   box(roof,cream,s*1.16,1.42,3.5,.16,2.84,.36)
   for(let t=-1;t<=1;t++)flower(g,s*2.6+t*.45,.23,3.93,t?gold:0xf688f1,.32)
  }
  for(let n=0;n<12;n++)box(roof,color,0,2.94+n*.16,3.38,8-.65*n,.18,.22)
  box(roof,cream,0,2.84,3.5,2.56,.28,.34)
  ball(g,color,0,.127,.33,2,.038,1.6)
  ring(g,white,0,.16,.33,1.26,.038).rotation.x=Math.PI/2
  // Bed, pillow, kitchen and toy corner.
  box(g,wood,-2.43,.39,-1.46,2.24,.47,3.18,.14)
  box(g,white,-2.43,.72,-1.46,2.27,.35,3.13,.15)
  box(g,color,-2.43,.85,-.95,2.3,.29,2.18,.14)
  box(g,cream,-2.43,1,-2.59,1.7,.38,.71,.18)
  wall(x-2.43,z-1.46,2.2,3,1)
  box(g,wood,2.22,.62,-2.54,2.95,1.18,1.35)
  box(g,cream,2.22,1.23,-2.54,3.1,.15,1.48)
  wall(x+2.22,z-2.54,3,1.36,1.3)
  for(const s of [-1,1]){
   box(g,color,2.22+s*.72,.65,-1.84,1.33,.93,.08)
   ball(g,gold,2.22+s*.27,.83,-1.74,.076)
  }
  cyl(g,0x425372,2.48,1.38,-2.45,.51,.13)
  cyl(g,0xef5868,2.48,1.62,-2.45,.47,.42)
  cyl(g,cream,2.48,1.84,-2.45,.41,.04)
  for(let k=0;k<4;k++)box(g,[gold,color,0xee5973,white][k],2.8+.4*Math.cos(k),.34+.42*(k===3),1.85+.3*Math.sin(k),.5,.5,.5,.06)
  bake(g);bake(roof)
  return {x,z,name,roof,inside:p=>Math.abs(p.x-x)<4.24&&Math.abs(p.z-z)<3.9}
 })
 const secret=group(world)
 const portals=[[-10,-38,'Cachoeira',false],[-51,-68,'Gruta pequena',true],[-74,-75,'Reino de Cristal',false]]
 for(const [x,z,name,tiny] of portals){
  const h=tiny?1.75:3.9
  for(const s of [-1,1]){
   for(let k=0;k<3;k++)ball(secret,0x8476a6,x+s*(1.49+.24*k),.4+k*.35,z,.93,h*(.84-.21*k),1.28)
   wall(x+s*1.74,z,1.22,1.63,h)
  }
  ball(secret,0x8476a6,x,h,z,2.52,.56,1.26)
  if(tiny)ball(secret,0x493653,x,.65,z,1.48,.93,.59)
  else if(name==='Cachoeira'){
   ball(secret,0x5cbfed,x,.045,z+1.3,2.8,.11,2.1)
   for(let k=-4;k<=4;k++)cyl(secret,k%2?0x60e3ed:0x41a6ec,x+.27*k,2,z+.77,.23,4.2)
   for(let k=-5;k<=5;k++)ball(secret,white,x+.27*k,.23,z+1.08,.38,.3,.4)
  }
  for(let k=0;k<5;k++)ball(secret,k%2?gold:0xeeb6ff,x+.19*Math.sin(k*3),.18,z+1+k*.49,.135)
 }
 for(let n=0;n<13;n++){
  const x=-74+7*Math.cos(n*.46),z=-72+5*Math.sin(n*.46)
  const color=[0x81e8f4,0x9c64e4,0xf794e7][n%3]
  cyl(secret,color,x,1,z,.69,2,.54);cyl(secret,color,x,2.59,z,.54,1.2,0)
  wall(x,z,.9,.9,3.2)
 }
 ball(secret,0xd0b7f8,-74,-.12,-72,9,.21,7)
 bake(secret,true)
 const falls=Array.from({length:12},(_,i)=>ball(world,white,-11.1+.2*i,0,-36.96,.055,.27,.055))
 const sizes=[1,1],ends=[0,0],sleep=[0,0],shots=[],bursts=[],wet=new Map()
 const mode=['',''],score=[0,0]
 function size(j,n){
  if(n!==1&&!canPlay(j))return say('Desça e fique a pé para usar a magia.')
  sizes[j]=n;ends[j]=now()+35;chime(n>1?440:880)
  say(n===1?'✨ Tamanho normal':n>1?'🌳 Gigante por 35 segundos!':'🐜 Mini por 35 segundos!')
 }
 function magic(j){
  beginBook('Magia de tamanho','A magia dura 35 segundos. Procure uma entrada pequena na serra!','smallCave')
  for(const [icon,label,n] of [['🐜','Encolher',.46],['🌳','Crescer',1.63],['🧒','Tamanho normal',1]])
   card(icon,label,launch(()=>size(j,n)))
 }
 function kitchen(j,i,step=0){
  beginBook('Cozinha de '+houses[i].name,['Escolha uma fruta para o bolo.','Misture os ingredientes.','O bolo está pronto!'][step])
  if(!step)for(const f of ['🍓','🍌','🍎'])card(f,'Bolo de '+({'🍓':'morango','🍌':'banana','🍎':'maçã'})[f],()=>kitchen(j,i,1))
  if(step===1)card('🥣','Misturar e assar',()=>{chime(784);kitchen(j,i,2)})
  if(step===2)card('🍰','Servir para a turma',launch(()=>{
   data.cakes=(data.cakes||0)+1;save();burst(posOf(j),false);say('🍰 Que delícia! Bolos da turma • '+data.cakes)
  }))
 }
 function houseMenu(j,i){
  beginBook('Casa de '+houses[i].name,'O que vamos fazer?','houseVisit')
  card('🍰','Fazer bolo',()=>kitchen(j,i),'Cozinha')
  card('🛏️','Tirar uma soneca',launch(()=>{
   stopRoute(j);sleep[j]=now()+3
   const h=houses[i];posOf(j).set(h.x-2.43,0,h.z+.95)
   models[party()[j]].root.rotation.y=0
   chime(392);say('💤 Boa soneca!')
  }))
  card('🪶','Guerra de travesseiros',launch(()=>start(j,'pillow')))
 }
 function locations(j,choose){
  beginBook('Mais lugares','Escolha uma casa ou procure uma passagem escondida.')
  houses.forEach(({x,z,name},i)=>card('🏡','Casa de '+name,launch(()=>choose(x,z+4.4,'Casa de '+name,'house'+i))))
  gameSites.forEach(({icon,label,entry},i)=>card(icon,label,launch(()=>choose(entry.x,entry.z,label,'site'+i))))
  card('🌊','Mar Azul',launch(()=>choose(19,34,'Mar Azul','sea')))
  card('🌲','Trilha das Araucárias',launch(()=>choose(-3,-9,'Trilha das Araucárias','trail')))
  portals.slice(0,data.crystal?3:2).forEach(([x,z,name],i)=>card(i===0?'💦':'💎',name,launch(()=>choose(x,z+1.9,name,'gate'+i))))
 }
 function start(j,kind){
  if(!canPlay(j))return say('Desça para brincar a pé!')
  mode[j]=kind;score[j]=0;speak(kind==='pillow'?'pillowFight':'waterFight')
  say(kind==='pillow'?'🪶 Chegue perto de um amigo e jogue!':'🎈 Acerte três bexigas de água!')
 }
 function burst(p,water){
  const g=group(world,p.x,p.y+1,p.z)
  for(let k=0;k<16;k++){
   const part=ball(g,water?k%2?0x48c7ff:0xbbfaff:white,0,0,0,.09,.055,water?.09:.22)
   part.rotation.y=k
  }
  bursts.push({g,at:now()});chime(water?580:311)
 }
 function throwAt(j,from,to,kind,reply=false){
  const p=models[from].root.position,q=models[to].root.position
  const obj=kind==='water'?ball(world,0x38b6fd,0,0,0,.239,.31,.23):box(world,white,0,0,0,.93,.39,.68,.18)
  shots.push({j,from,to,kind,obj,reply,a:p.clone(),b:q.clone(),at:now(),duration:.36+.055*p.distanceTo(q)})
 }
 function toss(j){
  const id=party()[j],p=posOf(j)
  if(shots.some(o=>o.from===id))return
  let target=-1,range=8
  models.forEach((m,i)=>{
   if(i===id||!m.root.visible||!m.seat.visible)return
   const d=p.distanceTo(m.root.position)
   if(d<range){target=i;range=d}
  })
  if(target<0)return say('Chegue perto de outra criança!')
  throwAt(j,id,target,mode[j])
 }
 function stop(j){mode[j]='';score[j]=0;sleep[j]=0;sizes[j]=1}
 function prompt(j){
  const p=posOf(j)
  if(!canPlay(j))return
  if(mode[j])return [(mode[j]==='water'?'🎈 Jogar':'🪶 Jogar')+' '+score[j]+'/3',()=>toss(j),()=>{mode[j]=''}]
  for(const [i,[x,z,name,tiny]] of portals.entries()){
   if(Math.hypot(p.x-x,p.z-z)>2.75)continue
   if(tiny&&sizes[j]>.55)return ['🐜 Encolher',()=>size(j,.46)]
   return [i===2?'🌲 Voltar à mata':'💎 Atravessar',()=>{
    if(i===2)return warp(j,-10,-34,'Cachoeira')
    data.crystal=true;warp(j,-74,-71,'Reino de Cristal');burst(posOf(j),false)
   }]
  }
  const i=houses.findIndex(h=>h.inside(p))
  if(i>=0)return ['🏡 Casa de '+houses[i].name,()=>houseMenu(j,i)]
 }
 function frame(t){
  for(const h of houses)h.roof.visible=!party().some((_,j)=>h.inside(posOf(j)))
  for(let k=0;k<falls.length;k++)falls[k].position.y=3.7-(t*5+k*.712)%3.6
  party().forEach((id,j)=>{
   const m=models[id]
   if(sizes[j]!==1&&(t>ends[j]||!canPlay(j)))sizes[j]=1
   if(!colors(j))m.seat.scale.setScalar(sizes[j])
   if(sleep[j]>t){
    const h=houses.find(h=>h.inside(posOf(j)))
    if(h&&Math.hypot(posOf(j).x-h.x+2.43,posOf(j).z-h.z-.95)<.3){
     m.seat.rotation.x=-1.54;m.seat.position.y=1.48;m.seat.position.z=-1.14
    }else sleep[j]=0
   }
  })
  for(let k=shots.length-1;k>=0;k--){
   const o=shots[k],u=Math.min(1,(t-o.at)/o.duration)
   o.obj.position.lerpVectors(o.a,o.b,u);o.obj.position.y+=1+5*u*(1-u);o.obj.rotation.x=8*u
   if(u<1)continue
   o.obj.removeFromParent();shots.splice(k,1);burst(o.b,o.kind==='water')
   if(models[o.to].root.position.distanceTo(o.b)>1.8)continue
   wet.set(o.to,t+.6)
   if(o.reply)continue
   if(mode[o.j]===o.kind&&++score[o.j]>=3){
    mode[o.j]='';say('🎉 Três acertos!');chime(1046)
   }
   if(!party().includes(o.to))throwAt(o.j,o.to,o.from,o.kind,true)
  }
  for(const [i,end] of wet){
   if(t>end){wet.delete(i);continue}
   models[i].seat.rotation.z=.23*Math.sin((end-t)*20)
  }
  for(let k=bursts.length-1;k>=0;k--){
   const {g,at}=bursts[k],u=t-at
   if(u>1){g.removeFromParent();bursts.splice(k,1);continue}
   g.children.forEach((v,n)=>{v.position.set(Math.sin(n*4)*u*1.7,u*(3+n%3)-5*u*u,Math.cos(n*4)*u*1.7);v.rotation.z=u*9})
  }
 }
 function reset(){
  for(const {obj} of shots)obj.removeFromParent()
  for(const {g} of bursts)g.removeFromParent()
  shots.length=bursts.length=0;wet.clear();stop(0);stop(1)
 }
 return {houses,locations,magic,frame,prompt,start,stop,reset,playing:j=>!!mode[j]}
}
