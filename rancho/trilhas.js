
export function trailGames({T,$,world,group,box,cyl,ring,flower,bake,ball,wall,pet,models,girls,
 data,save,beginBook,card,launch,speak,toot,say,chime,party,now,ready,stop,goTo,castIce,seated,nearbyFriends,shorts}){
 const wood=0xa96538,cream=0xffebbd,rose=0xf05b8f,gold=0xffd54a,mint=0x2ebcae,ink=0x443356
 const pi=Math.PI,sides=[-1,1],colors=[rose,mint,0xa56fde,gold]
 const kid=j=>models[party()[j]],where=j=>kid(j).root.position
 const home=group(world,-32,0,-64),roof=group(home),chair=group(home),lamp=group(home)
 const tree=group(home)
 cyl(tree,wood,0,2,0,.81,4,.5)
 for(const s of sides){
  ball(tree,0x368d63,s*1.84,4.25,-.92,2.02,1.88,1.66)
  ball(tree,0x61b749,s*.7,5.79,-.9,2.33,1.65,1.77)
  cyl(tree,wood,s*.54,1.25,1.29,.07,2.54)
  box(tree,wood,s*1.77,3.14,-.21,.14,2.24,2.43)
 }
 for(let k=0;k<7;k++)box(tree,cream,0,.22+k*.35,1.29,1.18,.11,.13)
 for(let k=-4;k<=4;k++)box(tree,k%2?wood:0xcf965e,k*.51,2.29,0,.485,.24,3.2)
 box(tree,cream,0,3.28,-1.28,3.6,2,.13)
 for(const s of sides){
  box(roof,0xffffff,s*1.07,4.81,-.16,2.68,.24,3.74,.07).rotation.z=-s*.55
  box(chair,0xffffff,1.13+s*.34,2.61,.22,.12,.44,.6)
 }
 box(chair,0xffffff,1.13,2.86,.22,1.09,.24,.81,.06)
 box(chair,0xffffff,1.13,3.18,-.1,1.09,.82,.17,.08)
 cyl(lamp,wood,-1.23,2.91,.22,.06,1.1)
 cyl(lamp,gold,-1.23,3.52,.22,.49,.54,.23)
 bake(tree);bake(chair);bake(roof);bake(lamp)
 for(const g of [roof,chair])g.children[0].material=g.children[0].material.clone()
 function decorate(){
  const [a,b,c]=data.treeHouse||[0,1,1]
  roof.children[0].material.color.set(colors[a]);chair.children[0].material.color.set(colors[b])
  lamp.visible=!!c
 }
 function house(){
  data.treeHouse??=[0,1,1]
  beginBook('Casa na árvore','Troque as cores e acenda a luminária.','treeHome')
  for(const [i,label] of ['Telhado','Poltrona','Luminária'].entries()){
   card(['🏡','🪑','💡'][i],label,launch(()=>{
    data.treeHouse[i]=(data.treeHouse[i]+1)%(i===2?2:4);decorate();save();chime(720)
   }))
  }
  card('🌳','Ver a casa',launch(()=>{}))
 }
 // The station props are part of the landscape, with their own collision footprints.
 function prop(g,n){
  if(n===7){wall(-32,-63.85,4.4,2.8,4.9);return}
  if(n===8){
   for(const s of sides){
    cyl(g,wood,s*1.33,1.31,0,.12,2.6)
    ball(g,gold,s*1.33,2.52,0,.41,.54,.38)
   }
   return
  }
  if(n===9){
   box(g,cream,0,.82,0,2.92,1.61,1.42,.11)
   for(const s of sides)box(g,rose,s*.83,1.97,0,2,.17,1.87).rotation.z=-s*.53
   box(g,wood,0,.57,.72,.96,1.15,.11)
   ball(g,wood,0,1.16,.74,.47,.45,.08)
   for(const s of sides)ball(g,mint,s*.97,1,.72,.34,.34,.07)
  }else if(n===10){
   cyl(g,cream,0,.5,0,1.15,1)
   cyl(g,rose,0,1.31,0,.86,.62)
   for(const i of [-1,0,1]){
    cyl(g,mint,i*.43,1.91,0,.076,.64)
   }
   for(const s of sides)ball(g,s>0?mint:gold,s*1.22,2,0,.41,.54,.41)
  }else if(n===11||n===12){
   for(let k=0;k<3;k++)ring(g,colors[k],0,1.49,-k*.15,1.23+k*.22,.115)
   for(let i=0;i<9;i++)ball(g,gold,Math.cos(i*2)*1.11,1.49+Math.sin(i*2)*1.11,.16,.085)
  }else if(n===15){
   for(const s of sides)cyl(g,cream,s*1.38,1.24,0,.091,2.5)
   box(g,cream,0,2.45,0,2.94,.16,.14)
   return
  }else{
   for(const s of sides){
    cyl(g,wood,s*1.49,1.45,0,.083,2.9)
    box(g,s>0?mint:rose,s*1.22,2.32,0,.68,.7,.13)
   }
   for(let i=-3;i<=3;i++)box(g,i%2?gold:cream,i*.36,2.47-.22*Math.cos(i*.54),0,.37,.46,.08)
  }
  wall(g.position.x,g.position.z,3,1.44,2.65)
 }
 const forms=new Map(),pals=new Map(),activeForms=[-1,-1],motions=[null,null]
 function animal(pool,id,j){
  const key=j*10+id
  if(!pool.has(key)){
   const p=pet(id,0,0);p.tag.remove();p.crown.visible=false;p.root.visible=false
   pool.set(key,p)
  }
  return pool.get(key)
 }
 const creatures=[['🦄','Unicórnio',0],['🦕','Dinossauro',2],['🐲','Dragão',3],['🦊','Raposa',4],['🐰','Coelho',5]]
 function choosePet(j,adopt){
  beginBook(adopt?'Adote um filhote':'Vale da Lua',adopt?'Quem vai passear com você?':'Em qual animal você quer se transformar?',adopt?'adopt':'morph')
  for(const [icon,name,id] of creatures)card(icon,name,launch(()=>{
   if(adopt){
    data.pals??={};data.pals[party()[j]]=id;save()
    say('Você ganhou companhia! '+icon)
   }else{
    if(!ready(j))return say('Desça da montaria ou do veículo primeiro.')
    activeForms[j]=id;data.canMorph=true;save();say('Use Interações para voltar ao normal.')
   }
   chime(880)
  }))
  card('↩',adopt?'Deixar no rancho':'Voltar ao normal',launch(()=>{
   if(adopt){if(data.pals)delete data.pals[party()[j]];save()}
   else{activeForms[j]=-1;kid(j).seat.visible=true}
  }))
 }
 const stones=[]
 for(const [x,z] of [[59,19],[53,14],[43,7],[32,-9],[18,-24],[0,-53],[-21,-48],[-48,-33],[-12,5],[-4,18],[5,5],[11,-2],[64,-46]]){
  const rock=group(world,x,0,z),magic=group(world,x,0,z)
  for(let j=-1;j<=1;j++){
   cyl(rock,j?0x9765ca:0x7bdcf5,j*.39,.55,0,.27,j?.9:1.36,.16)
   cyl(rock,cream,j*.39,j?1.13:1.42,0,.172,.27,0)
  }
  cyl(magic,mint,0,.93,0,.14,1.88)
  flower(magic,0,1.83,0,rose,1.18).rotation.x=1.27
  for(const s of sides)ball(magic,0x68be55,s*.39,.87,0,.54,.14,.28).rotation.z=s*.48
  bake(rock);bake(magic);stones.push({rock,magic})
 }
 const wand=group(world)
 cyl(wand,0x92469f,0,.56,0,.066,1.23)
 for(let i=0;i<5;i++){
  const a=group(wand,0,1.28,0);a.rotation.z=i*2*pi/5
  cyl(a,gold,0,.18,0,.22,.45,.013)
 }
 bake(wand);wand.visible=false
 function spell(j){
  data.hasWand=true
  const v=where(j),near=stones.findIndex(a=>a.rock.position.distanceTo(v)<6)
  data.blooms??=[]
  if(near<0){
   if(effects.length>=16)removeBloom(0)
   const x=v.x+Math.sin(kid(j).root.rotation.y)*1.26,z=v.z+Math.cos(kid(j).root.rotation.y)*1.26
   const bloom=group(world,x,.1,z)
   flower(bloom,0,.13,0,colors[Math.floor(now())%4],.69)
   bake(bloom);effects.push({g:bloom,until:now()+8})
  }else if(data.blooms.includes(near))data.blooms=data.blooms.filter(id=>id!==near)
  else data.blooms.push(near)
  say(near<0?'🌼 Uma flor mágica!':'🪄 Flores mágicas • '+data.blooms.length+' / '+stones.length+' • Use em Interações')
  wand.visible=true;wand.userData={j,end:now()+1}
  chime(740);chime(1108,.18);save()
 }
 const effects=[]
 function removeBloom(i){
  const {g}=effects.splice(i,1)[0]
  g.removeFromParent();g.children[0].geometry.dispose()
 }
 const faces=[0,1].map(()=>{
  const f=group(world)
  ball(f,ink,0,1.27,.59,.18,.1,.05)
  ball(f,rose,0,1.19,.64,.1,.12,.06)
  for(const s of sides){
   ball(f,0xffffff,s*.227,1.47,.59,.139,.156,.058)
   ball(f,ink,s*.167,1.47,.646,.059)
  }
  bake(f);f.visible=false;return f
 })
 const hearts=[0,1].map(()=>{
  const g=group(world)
  for(const s of sides)ball(g,rose,.11*s,0,0,.18,.32,.12).rotation.z=-s*.57
  bake(g);g.visible=false;return g
 })
 const jumpDuration=.8,peak=1.86
 function jump(j){
  if(!ready(j)||seated(party()[j])||motions[j]?.kind==='jump')return
  motions[j]={kind:'jump',at:now()}
  chime(520,0,.18);chime(780,.075,.22)
 }
 // The pose and the obstacle checks share one parabolic trajectory.
 function jumpHeight(j){
  const a=motions[j]
  if(a?.kind!=='jump'||!ready(j)||seated(party()[j]))return 0
  const u=(now()-a.at)/jumpDuration
  return Math.max(0,4*peak*u*(1-u))
 }
 function motion(j,kind,other){
  if(motions[j]?.kind==='jump')return
  if(!ready(j)||seated(party()[j])||activeForms[j]>=0)return say('Volte a andar a pé para brincar!')
  if(!other&&kind!=='silly')return say('Chegue perto de um amigo para brincar!')
  stop(j)
  const suffix=kind==='hug'?(shorts(party()[j])?'_o':'_a'):''
  const reply=other?kind+'_'+other.voice+suffix:null
  motions[j]={kind,other,reply,at:now()}
 }
 function choices(j=0,selected){
  const near=nearbyFriends(j)
  const other=selected?near.find(a=>a.root===selected):near[0]
  const hint=other?'Brincar com '+other.name:'Chegue perto de um amigo para brincar!'
  beginBook('Interações • '+girls[party()[j]],hint)
  if(data.icePower)card('❄️','Lançar gelo',launch(()=>castIce(j,other?.child?.root)),j?'N • L3':'L • L3')
  for(const [icon,label,kind] of [['🤗','Abraçar','hug'],['😂','Cócegas','tickle'],['😜','Careta','silly']])
   card(icon,label,launch(()=>motion(j,kind,other)))
  card('💨','Soltar pum',launch(()=>toot(j,other?.voice)))
  if(near.length>(other?1:0)){
   card('💞','Escolher amigo',()=>{
    beginBook('Quem vai brincar?', 'Escolha alguém por perto.')
    for(const a of near)card(a.child?'🙂':'⭐',a.name,()=>choices(j,a.root))
   })
  }
  card('⬆️','Pular',launch(()=>jump(j)))
  if(data.canMorph)card('🐲','Transformar',()=>choosePet(j,false))
  if(data.hasWand)card('🪄','Usar varinha',launch(()=>spell(j)))
  if(data.pals?.[party()[j]]!=null)card('🐾','Meu filhote',()=>choosePet(j,true))
  if(party().length===2)card('🎮','Mudar para J'+(2-j),()=>choices(1-j))
 }
 function pose(j,time){
  const m=kid(j),a=motions[j],face=faces[j],heart=hearts[j]
  face.visible=heart.visible=false
  if(!a)return
  const t=time-a.at,jumping=a.kind==='jump',duration=jumping?jumpDuration:2.2
  if(t>=duration||!ready(j)||seated(party()[j])){motions[j]=null;return}
  const u=t/duration,pulse=Math.sin(pi*u)
  if(jumping){
   m.seat.position.y+=jumpHeight(j)
   m.legs.forEach((leg,k)=>leg.rotation.x=(k?.48:-.86)*pulse)
   m.arms.forEach((arm,k)=>{
    arm.rotation.x=-.38*pulse
    arm.rotation.z=sides[k]*(.33+1.94*pulse)
   })
   m.body.rotation.x=.12*pulse
   return
  }
  if(a.other&&(!a.other.root.visible||m.root.position.distanceTo(a.other.root.position)>5)){motions[j]=null;return}
  if(a.reply&&t>=.38){speak(a.reply);a.reply=null}
  if(a.kind==='silly'){
   m.root.rotation.y=.13+.18*Math.sin(t*13)
   m.arms.forEach((arm,i)=>arm.rotation.z=sides[i]*(1.98+.4*Math.sin(t*14)))
   m.body.add(face);face.visible=true;return
  }
  const b=a.other.child,v=m.root.position,w=a.other.root.position,d=v.distanceTo(w)
  const angle=Math.atan2(w.x-v.x,w.z-v.z)
  m.root.rotation.y=angle
  if(b)b.root.rotation.y=angle+pi
  for(const child of b?[m,b]:[m]){
   child.seat.position.z+=Math.max(0,b?d/2-.46:d-1.04)*Math.min(1,pulse*3)
   child.body.rotation.x=-.17*pulse
   child.arms.forEach((arm,i)=>{
    arm.rotation.x=-1.36+(a.kind==='tickle'?.35*Math.sin(24*t):0)
    arm.rotation.z=sides[i]*(a.kind==='hug'?.44:1.15)
   })
  }
  if(a.kind==='hug'){
   heart.visible=true;heart.position.lerpVectors(v,w,b?.5:.85);heart.position.y=2.5+t*.42;heart.scale.setScalar(pulse)
  }else if(b)b.seat.position.y+=Math.abs(Math.sin(t*14))*.25
 }
 // The ball stays in the overworld, so the other player can join or leave freely.
 const football=group(world,64,.55,-30),velocity=new T.Vector3()
 ball(football,0xfffef2,0,0,0,.43)
 for(let i=0;i<12;i++){
  const a=i*2.4,h=(i-5.5)/6,r=Math.sqrt(1-h*h)
  ball(football,ink,.368*r*Math.cos(a),.368*h,.368*r*Math.sin(a),.116)
 }
 bake(football)
 let nextKick=0,lastScore=0
 function soccer(dt,time){
  const v=football.position
  if(time<lastScore)return
  for(let j=0;j<party().length;j++){
   const p=where(j)
   if(Math.hypot(p.x-v.x,p.z-v.z)>1.32||time<nextKick||kid(j).seat.position.y>1.45)continue
   velocity.subVectors(v,p);velocity.y=0
   if(velocity.lengthSq()<.001)velocity.x=j?-1:1
   velocity.normalize().multiplyScalar(14);nextKick=time+.34;chime(185,0,.18)
  }
  if(velocity.lengthSq()<.001)return
  v.addScaledVector(velocity,dt);velocity.multiplyScalar(Math.exp(-1.12*dt))
  football.rotation.z-=velocity.x*dt*2;football.rotation.x+=velocity.z*dt*2
  v.y=.54+Math.abs(Math.sin(time*12))*.02*velocity.length()
  if(Math.abs(v.z+30)>4.85){v.z=T.MathUtils.clamp(v.z,-34.85,-25.15);velocity.z*=-.82}
  if(Math.abs(v.x-64)>7.94){
   if(Math.abs(v.z+30)<1.83){
    data.goals??=[0,0];data.goals[v.x>64?0:1]++;save()
    say('⚽ Goooool!   🔴 '+data.goals[0]+'  ×  '+data.goals[1]+' 🔵')
    for(let n=0;n<4;n++)chime(440+n*145,n*.14)
    lastScore=time+1;velocity.setScalar(0);v.set(64,.55,-30)
   }else{v.x=T.MathUtils.clamp(v.x,56.1,71.9);velocity.x*=-.8}
  }
 }
 function play(n,j){
  if(n===7)return house()
  if(n===9)return choosePet(j,true)
  if(n===11)return choosePet(j,false)
  if(n===12){spell(j);speak('spell');return}
  if(n===15){speak('kick');goTo(64,-28,false,j)}
 }
 function reset(){
  decorate();wand.visible=false
  for(const m of models)m.seat.visible=true
  for(const pool of [pals,forms])for(const a of pool.values())a.root.visible=false
  for(const f of [...faces,...hearts])f.visible=false
  activeForms.fill(-1);motions.fill(null);velocity.setScalar(0);football.position.set(64,.55,-30)
  while(effects.length)removeBloom(0)
  nextKick=lastScore=0
 }
 function frame(dt,time){
  for(const pool of [pals,forms])for(const a of pool.values())a.root.visible=false
  party().forEach((id,j)=>{
   const m=kid(j),v=m.root.position
   pose(j,time)
   if(activeForms[j]>=0){
    if(!ready(j)){m.seat.visible=true;activeForms[j]=-1}
    else{
     const a=animal(forms,activeForms[j],j)
     a.root.visible=true;a.root.position.copy(v);a.root.rotation.y=m.root.rotation.y
     a.root.position.y=m.seat.position.y;m.seat.visible=false
     a.feet.forEach((leg,k)=>leg.rotation.x=m.legs[k%2].rotation.x)
     a.wings.forEach((wing,k)=>wing.rotation.z=sides[k]*Math.sin(time*7)*.59)
    }
   }
   const baby=data.pals?.[id]
   if(baby!=null){
    const a=animal(pals,baby,j),p=a.root.position
    a.root.visible=true;a.root.scale.setScalar(.46)
    const d=p.distanceTo(v)
    if(d>12)p.copy(v).add(new T.Vector3(-1,0,1))
    else if(d>1.47)p.lerp(v,Math.min(1,dt*4))
    if(d>1.47)a.root.rotation.y=Math.atan2(v.x-p.x,v.z-p.z)
    p.y=.18+.07*Math.sin(time*5)+m.seat.position.y*.85
    a.feet.forEach((leg,k)=>leg.rotation.x=d>1.47?.41*Math.sin(time*11+k*pi):0)
   }
  })
  if(wand.visible){
   const {j,end}=wand.userData
   wand.visible=time<end
   if(wand.visible){wand.position.copy(where(j));wand.position.y=.8;wand.rotation.z=-.8+.62*Math.sin(11*time)}
  }
  stones.forEach(({rock,magic},i)=>{magic.visible=!!data.blooms?.includes(i);rock.visible=!magic.visible})
  for(let i=effects.length-1;i>=0;i--)if(effects[i].until<time)removeBloom(i)
  soccer(dt,time)
 }
 reset()
 return {frame,reset,choices,play,prop,jump,jumpHeight,transformed:j=>activeForms[j]>=0}
}
