// The docked sloop, swimmers and quest all live in the ranch scene.
export function ocean({T,world,group,cyl,ball,box,ring,bake,flower,boat,data,save,chime,say,speak,players,wear,shorts,stop,guide}){
 const teal=0x10b5ab,pink=0xff76a6,navy=0x152952,cream=0xfff4da,gold=0xffce54,blue=0x589acb
 const sides=[-1,1],pi=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const marina=group(world,32,.37,29),body=group(marina),fin=group(marina,0,.08,-.38)
 ball(body,0x923a6d,0,1.29,-.21,.8,.8,.63)
 ball(body,0xeca67a,0,1.3,.07,.63,.6,.59)
 for(const s of sides){
  ball(body,0x372234,s*.22,1.29,.62,.066,.089,.044)
  ball(body,cream,s*.22-.015,1.32,.66,.021)
  ball(body,0x9a3a6d,s*.61,1.16,.04,.21,.64,.36)
  ball(body,0xeca67a,s*.45,.62,.1,.125,.39,.14).rotation.z=s*.8
 }
 for(let i=-2;i<=2;i++)ball(body,0x903b51,i*.052,1.087+.012*i*i,.625,.035)
 for(let i=-2;i<=2;i++)ball(body,0xae416b,i*.25,1.78+.05*Math.cos(i),.27,.28,.23,.29)
 flower(body,.48,1.81,.61,gold,.19).rotation.x=1.25
 cyl(body,teal,0,.45,0,.33,.72,.24)
 for(const s of sides)ball(body,pink,s*.16,.67,.16,.22,.18,.14)
 function makeFin(g){
  for(let k=0;k<9;k++){
   const r=.36-.027*k
   ball(g,k%2?teal:0x4cd8bd,0,.05-.18*Math.sin(k*.43),-.18*k,r,r,.29)
  }
  for(const s of sides)ball(g,0x894ad1,s*.24,.22,-1.65,.22,.12,.52).rotation.y=-s*.65
  bake(g)
 }
 makeFin(fin);bake(body)
 const rock=group(world,32,0,29)
 ball(rock,0x7b7397,0,.1,0,1,.39,.87);bake(rock)
 const spots=[[22,33],[32,38],[42,33]]
 function dolphin(x,z,i){
  const g=group(world),tail=group(g,0,0,-.83),skin=i===1?0x637ebc:blue
  const trunk=group(g)
  ball(trunk,skin,0,0,0,.43,.42,1.15)
  ball(trunk,0xbdeaff,0,-.16,.12,.36,.29,.94)
  ball(trunk,skin,0,0,1,.21,.13,.49)
  cyl(trunk,skin,0,.44,-.16,.24,.56,.018).rotation.x=-.58
  for(const s of sides){
   ball(trunk,navy,s*.27,.07,.8,.052)
   ball(trunk,skin,s*.49,-.12,.07,.37,.096,.17).rotation.y=s*.44
   ball(tail,skin,s*.26,0,-.47,.45,.09,.19).rotation.y=s*.4
  }
  ball(tail,skin,0,0,-.24,.17,.16,.46)
  bake(trunk);bake(tail)
  const pearl=group(world,x,.68,z)
  for(let j=-2;j<=2;j++)ball(pearl,pink,j*.21,0,-.04,.19,.37,.142).rotation.z=-j*.29
  ball(pearl,cream,0,.21,.18,.31)
  ring(pearl,gold,0,.19,.02,.69,.045)
  bake(pearl)
  return {g,tail,pearl,x,z}
 }
 const dolphins=spots.map(([x,z],i)=>dolphin(x,z,i))
 const rigs=new Map()
 function rig(m){
  if(rigs.has(m))return rigs.get(m)
  const suit=group(m.body),wake=group(world),surf=group(world),tail=group(m.root)
  cyl(suit,navy,0,.71,0,.36,.64,.26)
  cyl(suit,0x3aa9cc,0,.78,0,.31,.048,.31)
  for(const s of sides){
   ball(suit,navy,s*.26,.91,0,.178,.159,.19)
   box(suit,navy,s*.17,.435,0,.35,.27,.44,.07)
   ball(surf,0xff8042,s*.27,0,0,.26,.098,1.54)
   ball(wake,0xe0faff,s*.48,.105,-.33,.076,.035,.6).rotation.y=-s*.41
  }
  ball(surf,cream,0,.044,0,.274,.086,1.59)
  ball(surf,gold,0,.078,0,.088,.059,1.54)
  makeFin(tail);bake(suit);bake(wake);bake(surf)
  const r={suit,wake,surf,tail}
  rigs.set(m,r);return r
 }
 let captain=-1
 function dock(){
  captain=-1;boat.visible=true;boat.position.set(29,0,40);boat.rotation.y=pi
 }
 function reset(){
  dock()
  for(const [m,r] of rigs){
   for(const o of Object.values(r))o.visible=false
   for(const leg of m.legs)leg.visible=true
  }
  data.pearls??=[]
 }
 function release(j){
  if(captain===j)captain=-1
 }
 function swim(m,id,wet,t,moving,reward=true){
  if(!wet&&!rigs.has(m))return
  const r=rig(m),p=m.root.position
  if(!wet){
   if(r.suit.visible){
    wear(m,id);m.legs.forEach(l=>l.visible=true)
    for(const o of Object.values(r))o.visible=false
   }
   return
  }
  const use=reward&&data.marinaDone&&!data.plainSwim?.[id]
  const surfing=use&&shorts(id),tail=use&&!surfing
  m.styles.forEach(g=>g.visible=false);r.suit.visible=true
  m.legs.forEach(l=>l.visible=!tail)
  r.surf.visible=!!surfing;r.tail.visible=!!tail;r.wake.visible=moving
  const wave=Math.sin(t*4+id),stroke=Math.sin(t*(moving?8:3))
  r.wake.position.copy(p);r.wake.rotation.y=m.root.rotation.y
  r.surf.position.set(p.x,.17+wave*.04,p.z);r.surf.rotation.y=m.root.rotation.y
  r.surf.rotation.z=.07*wave
  r.tail.position.set(0,.26+.07*wave,-.14);r.tail.rotation.x=.14*stroke
  m.seat.position.set(0,surfing?.29+wave*.04:tail?.04:-.26+.07*wave,0)
  m.seat.rotation.set(surfing?.14:moving?.62:.32,surfing?.82:0,.065*stroke)
  m.arms.forEach((arm,k)=>{
   arm.rotation.set(surfing?0:-1.37+sides[k]*stroke*.93,0,sides[k]*(surfing?1.53:1+.35*wave))
   m.legs[k].rotation.x=surfing?-.22:.63+sides[k]*stroke*.41
  })
 }
 function target(j){
  const i=dolphins.findIndex((_,k)=>!data.pearls.includes(k))
  const p=i<0?marina.position:dolphins[i].pearl.position
  guide(j,p.x,p.z,i<0?'Marina':'Pérola '+(i+1),'pearl')
 }
 function talk(j){
  const {id}=players()[j]
  if(data.marinaDone){
   data.plainSwim??={};data.plainSwim[id]=!data.plainSwim[id]
   say(data.plainSwim[id]?'🩱 Natação':shorts(id)?'🏄 Prancha de surfe':'🧜‍♀️ Cauda de sereia')
  }else if(data.pearls.length===3){
   data.marinaDone=true
   say('🎁 '+(shorts(id)?'Prancha de surfe!':'Cauda de sereia!'))
   speak(shorts(id)?'seaBoard':'seaTail');chime(880);chime(1108,.2)
  }else{
   data.marinaQuest=true;target(j);speak('seaHello');say('🐚 Pérolas • '+data.pearls.length+'/3')
  }
  save()
 }
 function prompt(j){
  const {m,id,swimming,grounded}=players()[j],p=m.root.position
  if(captain===j)return ['⚓ Descer',()=>{
   release(j);stop(j)
   const dx=p.x<0?2.6:-2.6
   p.x+=dx
  }]
  if(dist(marina.position,p)<3.7)return [data.marinaDone?'🧜‍♀️ Trocar':data.pearls.length===3?'🎁 Receber':'🧜‍♀️ Marina',()=>talk(j)]
  if((swimming||grounded)&&captain<0&&dist(boat.position,p)<4.9)return ['🏴‍☠️ Embarcar',()=>{
   stop(j);p.copy(boat.position);p.y=0;captain=j;speak('seaBoat')
  }]
  if(swimming&&data.marinaDone)return [data.plainSwim?.[id]?(shorts(id)?'🏄 Surfar':'🧜‍♀️ Cauda'):'🌊 Nadar',()=>talk(j)]
 }
 function frame(t){
  marina.position.y=.4+.09*Math.sin(t*2);fin.rotation.x=.25*Math.sin(t*4)
  const visitors=players()
  visitors.forEach(({m,id,swimming,moving},j)=>{
   if(!swimming)release(j)
   if(captain===j){
    boat.position.copy(m.root.position);boat.rotation.y=m.root.rotation.y
    m.seat.position.set(0,.8+.05*Math.sin(t*3),-.12)
    m.seat.rotation.set(.06,0,0)
   }
   swim(m,id,swimming&&captain!==j,t,moving)
  })
  boat.position.y=.061*Math.sin(t*3);boat.rotation.z=.025*Math.sin(t*2)
  dolphins.forEach(({g,tail,pearl,x,z},i)=>{
   const a=t*.83+i*2,k=t*2.6+2*i
   g.position.set(x+Math.sin(a)*2.55,.12+Math.sin(k)*.49,z+Math.cos(a)*2.23)
   g.rotation.set(-.44*Math.cos(k),a+pi/2,0,'YXZ');tail.rotation.x=.38*Math.sin(k*2)
   pearl.visible=!!data.marinaQuest&&!data.pearls.includes(i)
   pearl.position.y=.61+.14*Math.sin(t*3+i)
   if(!pearl.visible)return
   const j=visitors.findIndex(({m,swimming},n)=>swimming&&n!==captain&&dist(m.root.position,pearl.position)<1.85)
   if(j<0)return
   pearl.visible=false;data.pearls.push(i);save();chime(787);chime(988,.16)
   say('🐚 Pérolas • '+data.pearls.length+'/3')
   if(data.pearls.length===3)speak('seaBack')
   target(j)
  })
 }
 reset()
 return {frame,reset,prompt,release,swim,marina,dolphins,aboard:j=>captain===j}
}
