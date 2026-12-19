// The docked sloop, swimmers and quest all live in the ranch scene.
export function ocean({T,world,group,cyl,ball,box,ring,rod,bake,flower,boat,data,save,chime,say,speak,players,wear,shorts,stop,guide}){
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
 // A double-ended hull with a smaller balancing float and a curved woven sail.
 const canoe=group(world),cedar=0x99502f,bamboo=0xedb262,coral=0xe65b44
 ball(canoe,cedar,0,.18,0,.62,.45,2.28)
 ball(canoe,bamboo,0,.36,0,.635,.308,2.18)
 ball(canoe,cedar,1.63,.105,0,.216,.2,1.68)
 for(const s of sides){
  rod(canoe,cedar,[0,.38,1.8*s],[0,.79,2.36*s],.135)
  rod(canoe,bamboo,[0,.72,2.29*s],[0,.96,2.44*s],.077)
  rod(canoe,cedar,[0,.44,s*.83],[1.62,.23,s*.83],.076)
  rod(canoe,cream,[.23,.46,s*.76],[1.64,.25,s*.71],.041)
  for(let k=-1;k<=1;k++)ring(canoe,cream,1.63,.105,s*.8+k*.074,.199,.025)
 }
 for(let k=-8;k<=8;k++)box(canoe,k%2?bamboo:0xf7c97f,.24,.587,k*.133,1.56,.116,.123,.025)
 const rigging=group(canoe,-.46,.62,-.73)
 rigging.rotation.y=.43
 rod(rigging,cedar,[0,0,0],[0,3.95,0],.062)
 rod(rigging,cedar,[0,.59,0],[2.56,.98,0],.058)
 rod(rigging,cream,[0,3.77,0],[2.48,.98,0],.021)
 // The coloured bands follow the same billow as the sail.
 for(const [from,to,color] of [[0,.06,coral],[.06,.11,gold],[.11,.79,cream],[.79,.84,teal],[.84,.90,cream],[.9,1,coral]]){
  const cloth=new T.PlaneGeometry(1,1,10,8),p=cloth.attributes.position
  for(let k=0;k<p.count;k++){
   const u=p.getX(k)+.5,v=from+(to-from)*(.5-p.getY(k))
   p.setXYZ(k,.025+u*(.05+2.42*v),3.74-v*(3.14-.38*u),.23*Math.sin(pi*u)*v)
  }
  // The baked scenery material only draws front faces.
  const back=cloth.clone()
  back.index.array.reverse()
  for(const side of [cloth,back]){
   side.computeVertexNormals()
   rigging.add(new T.Mesh(side,new T.MeshBasicMaterial({color})))
  }
 }
 for(let k=0;k<8;k++){
  const a=k*pi/4
  ball(rigging,k%2?gold:coral,.68+.223*Math.sin(a),1.99+.223*Math.cos(a),.148,.081,k%2?.135:.21,.04).rotation.z=-a
 }
 ball(rigging,teal,.68,1.99,.173,.126,.126,.043)
 bake(canoe)
 // Deep water between the two islands keeps the entire push away from shore.
 const kraken=group(world,17,0,33),mantle=group(kraken),arms=[]
 const violet=0x7844ba,lilac=0xbd83f5
 ball(mantle,violet,0,1,0,1.45,1.63,1.34)
 for(const s of sides){
  ball(mantle,cream,s*.52,1.26,1.15,.38,.47,.24)
  ball(mantle,navy,s*.47,1.22,1.33,.23,.33,.13)
  ball(mantle,cream,s*.43,1.34,1.44,.084)
  ball(mantle,pink,s*.94,.87,1.01,.22,.106,.097)
  ball(mantle,lilac,s*.44,2.31,.52,.19,.14,.15)
 }
 for(let k=-5;k<=5;k++)ball(mantle,navy,k*.062,.75+.006*k*k,1.3,.053)
 bake(mantle)
 for(let k=0;k<8;k++){
  const pivot=group(kraken)
  pivot.rotation.y=k*pi/4
  const arm=group(pivot,0,.13,.77)
  for(let n=0;n<=12;n++){
   const y=.045*Math.max(n-6,0)**2,z=2.22*Math.sin(n*.154),r=.42-.023*n
   ball(arm,n>8?lilac:violet,0,y,z,r)
   if(n%2===0)ball(arm,pink,0,y+r*.76,z-r*.5,r*.56)
  }
  bake(arm);arms.push(arm)
 }
 function push(craft,j,m,t,dt){
  const p=m.root.position,d=dist(p,kraken.position)
  if(d<4.6&&t>craft.next){
   stop(j)
   craft.angle=Math.atan2(p.x-17,p.z-33)
   craft.next=t+2.1;craft.force=12
   say('🐙 O kraken deu um empurrão!');chime(233);chime(349,.13)
  }
  if(craft.force>.1){
   const decay=Math.exp(-3.2*dt),step=craft.force*(1-decay)/3.2
   p.x+=step*Math.sin(craft.angle);p.z+=step*Math.cos(craft.angle)
   craft.force*=decay
  }
 }
 const fleet=[
  {root:boat,x:29,z:40,yaw:pi,label:'🏴‍☠️ Embarcar',height:.8},
  {root:canoe,x:25.7,z:26.3,yaw:.54,label:'⛵ Navegar',height:.65}
 ]
 const octopi=[0,1].map(j=>{
  const o=group(world)
  ball(o,j?0x714cd9:0xe2519a,0,.41,0,.87,.78,.87)
  for(let k=0;k<8;k++){
   const a=k*pi/4
   ball(o,0xc672ef,Math.sin(a)*.88,.11,Math.cos(a)*.88,.24,.24,.68).rotation.y=a
  }
  for(const s of sides){
   ball(o,cream,s*.31,.62,.78,.174)
   ball(o,navy,s*.31,.64,.912,.094)
  }
  bake(o);o.visible=false;return o
 })
 const mounted=j=>octopi[j].visible
 function mount(j){
  if(!data.krakenFriend||!players()[j].swimming)return say('Entre na água para montar no polvo!')
  release(j);octopi[j].visible=true;chime(660)
 }
 const lastBoat=[null,null]
 function boardNear(j){
  const nearby=prompt(j)
  const boat=nearby&&fleet.find(c=>c.label===nearby[0])
  if(!boat||lastBoat[j]===boat){lastBoat[j]=null;return false}
  lastBoat[j]=boat;nearby[1]();return true
 }
 function cycle(j){
  if(vessel(j)){prompt(j)[1]();return true}
  if(mounted(j)){release(j);return false}
  if(boardNear(j))return true
  const id=players()[j].id
  if(data.marinaDone&&!data.plainSwim?.[id]){talk(j);return true}
  if(data.krakenFriend){
   if(data.marinaDone){data.plainSwim[id]=false;save()}
   mount(j);return true
  }
  if(data.marinaDone)talk(j)
  return false
 }
 const vessel=j=>fleet.find(c=>c.captain===j)
 const loans=new Map()
 function borrow(j,id,travel){
  const craft=id==='boat'?fleet[0]:id==='canoe'?fleet[1]:null
  if(craft){
   if(craft.captain>=0)return say('O barco já tem capitão!')
   const p=craft.root.position
   travel(p.x,p.z)
   players()[j].m.root.position.set(p.x,0,p.z)
   craft.captain=j
  }else{
   travel(21+j*4,31)
   if(id==='octopus')octopi[j].visible=true
   else loans.set(players()[j].id,id)
  }
 }
 function dock(){
  for(const c of fleet){
   c.next=-1;c.force=0;c.captain=-1;c.root.visible=true
   c.root.position.set(c.x,0,c.z);c.root.rotation.y=c.yaw
  }
 }
 function reset(){
  loans.clear();dock();lastBoat.fill(null);octopi.forEach(o=>o.visible=false)
  for(const [m,r] of rigs){
   for(const o of Object.values(r))o.visible=false
   for(const leg of m.legs)leg.visible=true
  }
  data.pearls??=[]
 }
 function release(j){
  loans.delete(players()[j]?.id)
  octopi[j].visible=false
  const craft=vessel(j)
  if(craft){craft.captain=-1;craft.force=0}
 }
 function swim(m,id,wet,t,moving,reward=true){
  if(!wet)loans.delete(id)
  if(!wet&&!rigs.has(m))return
  const r=rig(m),p=m.root.position
  if(!wet){
   if(r.suit.visible){
    wear(m,id);m.legs.forEach(l=>l.visible=true)
    for(const o of Object.values(r))o.visible=false
   }
   return
  }
  const use=reward&&(loans.has(id)||data.marinaDone&&!data.plainSwim?.[id])
  const surfing=use&&(loans.has(id)?loans.get(id)==='surf':shorts(id)),tail=use&&!surfing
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
  guide(j,p.x,p.z,i<0?'Ayla':'Pérola '+(i+1),'pearl')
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
  if(mounted(j))return ['🌊 Nadar',()=>release(j)]
  if(vessel(j))return ['⚓ Descer',()=>{
   release(j);stop(j)
   const dx=p.x<0?2.6:-2.6
   p.x=T.MathUtils.clamp(p.x+dx,-86,86)
  }]
  if(dist(marina.position,p)<3.7)return [data.marinaDone?'🧜‍♀️ Trocar':data.pearls.length===3?'🎁 Receber':'🧜‍♀️ Ayla',()=>talk(j)]
  if(swimming||grounded){
   let craft,distance=4.9
   for(const c of fleet){
    const d=dist(c.root.position,p)
    if(c.captain<0&&d<distance){craft=c;distance=d}
   }
   if(craft)return [craft.label,()=>{
    if(craft.captain>=0)return
    stop(j);p.copy(craft.root.position);p.y=0;craft.captain=j
    m.root.rotation.y=craft.root.rotation.y
    if(craft.root===boat)speak('seaBoat')
    else{chime(659);say('⛵ Use os controles para navegar!')}
   }]
  }
  if(swimming&&data.marinaDone)return [data.plainSwim?.[id]?(shorts(id)?'🏄 Surfar':'🧜‍♀️ Cauda'):'🌊 Nadar',()=>talk(j)]
 }
 function frame(t,dt){
  mantle.position.y=.13*Math.sin(t*2)
  const wave=fleet.some(c=>c.force>3)
  arms.forEach((a,k)=>a.rotation.x=.17*Math.sin(3*t+k*2)-(wave?.55:0))
  marina.position.y=.4+.09*Math.sin(t*2);fin.rotation.x=.25*Math.sin(t*4)
  const visitors=players()
  visitors.forEach(({m,id,swimming,moving},j)=>{
   if(!swimming)release(j)
   const craft=vessel(j)
   if(craft){
    push(craft,j,m,t,dt)
    craft.root.position.copy(m.root.position);craft.root.rotation.y=m.root.rotation.y
    m.seat.position.set(0,craft.height+.05*Math.sin(t*3),.18)
    m.seat.rotation.set(.06,0,0)
   }
   swim(m,id,swimming&&!craft&&!mounted(j),t,moving)
   if(mounted(j)){
    const o=octopi[j]
    o.position.copy(m.root.position);o.position.y=.09*Math.sin(t*5)
    o.rotation.y=m.root.rotation.y;o.rotation.z=.065*Math.sin(t*5)
    m.seat.position.set(0,1.04+o.position.y,-.12)
    m.legs.forEach((l,k)=>l.position.x=sides[k]*.44)
   }
  })
  for(const {root,force} of fleet){
   root.position.y=.061*Math.sin(t*3);root.rotation.z=.025*Math.sin(t*2)+force*.018*Math.sin(t*10)
  }
  dolphins.forEach(({g,tail,pearl,x,z},i)=>{
   const a=t*.83+i*2,k=t*2.6+2*i
   g.position.set(x+Math.sin(a)*2.55,.12+Math.sin(k)*.49,z+Math.cos(a)*2.23)
   g.rotation.set(-.44*Math.cos(k),a+pi/2,0,'YXZ');tail.rotation.x=.38*Math.sin(k*2)
   pearl.visible=!!data.marinaQuest&&!data.pearls.includes(i)
   pearl.position.y=.61+.14*Math.sin(t*3+i)
   if(!pearl.visible)return
   const j=visitors.findIndex(({m,swimming},n)=>swimming&&!vessel(n)&&dist(m.root.position,pearl.position)<1.85)
   if(j<0)return
   pearl.visible=false;data.pearls.push(i);save();chime(787);chime(988,.16)
   say('🐚 Pérolas • '+data.pearls.length+'/3')
   if(data.pearls.length===3)speak('seaBack')
   target(j)
  })
 }
 reset()
 return {frame,borrow,reset,prompt,mounted,mount,cycle,boardNear,release,swim,kraken,marina,dolphins,canoe,aboard:j=>!!vessel(j)}
}
