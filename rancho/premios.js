// Each medal has a permanent prize. Save files only need the original medal counts.
export const prizes=['Invisibilidade','Unicórnio dourado','Capa de herói','Trenó','Skate','Dança de break','Tênis de molas','Pterodáctilo','Aquário em casa','Balões voadores']
export const santa=[73,-62],pipe=[73,-40]
export function playground({T,group,ball,cyl,rod,box,ring,bake,world,interior,wall,face,badge,pet,data}){
 const pi=Math.PI,sides=[-1,1],cream=0xfff4d7,white=0xffffff,red=0xe63849,wood=0x975234,gold=0xffb923,ink=0x34234a,sea=0x12b3b1
 function reindeer(){
  const root=group(world),head=group(root,0,1.48,.69),legs=[]
  ball(root,wood,0,.88,0,.58,.54,.92)
  ball(root,cream,0,.83,.59,.43,.44,.46)
  ball(root,cream,0,1.08,-.91,.19,.26,.18)
  cyl(root,red,0,1.18,.65,.45,.17)
  ball(root,gold,0,1.14,1.12,.12)
  ball(head,wood,0,0,0,.63,.61,.56)
  ball(head,cream,0,-.16,.43,.45,.28,.35)
  ball(head,red,0,-.03,.78,.22)
  ball(head,white,-.06,.05,.95,.052)
  for(const s of sides){
   ball(head,ink,s*.26,.13,.5,.069,.106,.055)
   ball(head,white,s*.24,.17,.55,.028)
   ball(head,wood,s*.57,.29,0,.27,.125,.126).rotation.z=s*.44
   rod(head,0x603c3c,[s*.32,.38,0],[s*.71,1,0],.075)
   rod(head,0x603c3c,[s*.54,.71,0],[s*.46,1.06,0],.068)
   ball(head,0x603c3c,s*.71,1,0,.077)
  }
  bake(head);root.remove(head);bake(root);root.add(head)
  for(const s of sides)for(const t of sides){
   const leg=group(root,.31*s,.72,t*.49)
   cyl(leg,wood,0,-.28,0,.12,.65)
   ball(leg,ink,0,-.58,.05,.15,.13,.2)
   bake(leg);legs.push(leg)
  }
  return {root,legs,head}
 }
 const village=group(world,santa[0],0,santa[1])
 const rudolf=reindeer()
 rudolf.root.position.set(75.3,0,-62);rudolf.root.rotation.y=-.52
 wall(75.3,-62,1.15,1.6,2)
 wall(...santa,1.3,1,2.8)
 ball(village,0xfffcff,0,-.11,0,5.62,.17,4.8)
 ball(village,red,0,1,0,.91,.97,.79)
 cyl(village,ink,0,.95,0,.912,.21)
 box(village,gold,0,.96,.924,.34,.26,.09)
 ball(village,white,0,1.67,.48,.61,.63,.47)
 ball(village,0xffcca0,0,2.06,.27,.63,.57,.58)
 for(const s of sides){
  ball(village,ink,s*.42,.18,.17,.34,.2,.47)
  ball(village,red,s*.85,1.27,0,.25,.51,.28).rotation.z=s*.56
  ball(village,cream,s*1.04,.98,0,.24)
  ball(village,white,s*.5,1.81,.58,.27)
  ball(village,white,s*.19,1.86,.89,.25,.13,.12)
  ball(village,ink,s*.23,2.13,.81,.054,.09,.065)
  ring(village,gold,s*.23,2.11,.87,.166,.018)
 }
 ball(village,0xfe9874,0,2,.88,.134)
 cyl(village,red,0,2.84,.26,.7,.97,.01).rotation.z=-.22
 cyl(village,white,0,2.4,.24,.73,.21)
 ball(village,white,.1,3.31,.26,.21)
 for(let k=0;k<3;k++){
  cyl(village,0x218863,-2.8,1.41+k*.96,-.76,1.53-.29*k,2.46,.05)
  cyl(village,white,-2.8,1.89+k*.96,-.76,1.06-.2*k,1.65,.04)
  for(let i=0;i<9;i++){
   const a=i*.698,r=1.43-.29*k
   ball(village,[gold,red,sea][i%3],-2.8+r*Math.sin(a),.42+k*.96,-.76+r*Math.cos(a),.13)
  }
 }
 badge(group(village,-2.8,4.66,-.76),.45)
 wall(70.2,-62.76,2.52,2.52,4)
 for(let i=0;i<3;i++){
  const x=i*.77-3
  box(village,[red,sea,0x9052e6][i],x,.33,.99,.71,.65,.7,.05)
  box(village,gold,x,.33,.99,.11,.68,.72)
  box(village,gold,x,.33,.99,.74,.11,.72)
 }
 bake(village)
 const letter=group(world,73,4,-62)
 box(letter,cream,0,0,0,1.16,.77,.1,.04)
 for(const s of sides)rod(letter,red,[s*.54,.35,.07],[0,-.08,.07],.032)
 ball(letter,red,0,-.08,.09,.111);bake(letter)

 // The deck and the wheels sample the same curved surface.
 const park=group(world,pipe[0],0,pipe[1])
 function slope(x){return .12+.153*Math.max(0,Math.abs(x)-1.35)**2}
 for(let k=-22;k<22;k++){
  const x=k*.25,h=slope(x),rise=slope(x+.25)-h,y=h+rise/2
  box(park,0x775196,x+.125,y/2-.068,0,.26,y,6.4)
  const strip=box(park,k%2?0xffbc65:0xffce83,x+.125,y,0,Math.hypot(.25,rise)+.012,.08,6.42)
  strip.rotation.z=Math.atan2(rise,.25)
  for(const s of sides)box(park,sea,x+.125,y+.04,s*2.9,.27,.09,.31).rotation.z=strip.rotation.z
 }
 for(const s of sides){
  rod(park,ink,[s*5.5,slope(5.5),-3.22],[s*5.5,slope(5.5),3.22],.096)
  wall(pipe[0]+s*5.95,pipe[1],.16,6.1,2.72)
  for(const t of sides)wall(pipe[0]+s*4,pipe[1]+t*3.66,2.9,.09,2.1)
 }
 const star=group(park,0,.19,0);badge(star,.78);star.rotation.x=-pi/2
 bake(park)
 function ptero(){
  const root=group(world),wings=[]
  ball(root,sea,0,.89,0,.54,.48,1.08)
  ball(root,cream,0,.76,.46,.43,.38,.67)
  ball(root,sea,0,1.38,1.02,.53,.52,.56)
  cyl(root,0xf68345,0,1.94,.69,.28,1.16,.012).rotation.x=-.65
  cyl(root,gold,0,1.29,1.95,.354,1.28,.014).rotation.x=pi/2
  for(const s of sides){
   ball(root,white,.29*s,1.56,1.39,.176,.2,.155)
   ball(root,ink,.29*s,1.58,1.51,.093)
   ball(root,gold,s*.3,.63,-.91,.13,.15,.42)
  }
  bake(root)
  for(const s of sides){
   const wing=group(root,s*.34,1,0)
   for(let k=0;k<15;k++){
    ball(wing,k%3?0x29cbb6:0x1bb7bb,s*(.14+k*.155),0,-k*.071,.237,.086,.97-k*.056)
   }
   rod(wing,0x126694,[0,0,.86],[s*2.36,0,-.94],.088)
   bake(wing);wings.push(wing)
  }
  return {root,wings}
 }
 function kit(){
  const unicorn=pet(6,0,0,true),dino=ptero(),deer=reindeer()
  unicorn.tag.remove();unicorn.head.position.z=.96
  const balloons=group(world),sled=group(world),fairy=group(world),bag=group(world),shoes=[]
  for(let k=-2;k<=2;k++){
   const x=k*.43,y=3.46-.22*Math.abs(k)
   ball(balloons,[red,sea,gold,0xb978ef,0x597bff][k+2],x,y,-.42,.413,.53,.41)
   ball(balloons,white,x-.14,y+.16,-.06,.083)
   rod(balloons,cream,[0,.92,-.24],[x,y-.44,-.42],.018)
  }
  for(const s of sides){
   box(sled,red,s*.4,.126,0,.09,.14,2.26,.04)
   rod(sled,red,[s*.4,.13,1.06],[s*.4,.45,1.36],.08)
   ball(sled,gold,s*.4,.47,1.37,.102)
   for(const z of [-.62,.62])cyl(sled,wood,s*.4,.295,z,.063,.37)
   const wing=group(fairy,.18*s,.96,-.3)
   for(let k=0;k<2;k++){
    const o=ball(wing,k?0xff88d1:0x84edff,s*.47,k?-.22:.25,0,.55,k?.247:.335,.093)
    o.rotation.z=(k?-.58:.73)*s
    ball(wing,white,s*.73,k?-.43:.46,-.005,.103)
   }
   const shoe=group(world)
   for(let k=0;k<3;k++)ring(shoe,gold,0,-.39-k*.051,.03,.151,.024).rotation.x=pi/2
   ball(shoe,sea,0,-.508,.05,.19,.066,.24)
   bake(shoe);shoes.push(shoe)
  }
  for(let k=-2;k<=2;k++)box(sled,k%2?wood:0xed9942,k*.2,.48,0,.193,.113,1.91,.035)
  box(bag,0x503aaa,0,.73,-.354,.62,.7,.32,.095)
  box(bag,0xf5619d,0,.62,-.524,.48,.33,.149,.05)
  for(const s of sides)rod(bag,0xffbe3d,[s*.21,.94,-.29],[s*.23,.71,.23],.042)
  for(const obj of [balloons,sled,fairy,bag])bake(obj)
  const rides={unicorn:unicorn.root,ptero:dino.root,rudolf:deer.root,balloons,sled,fairy}
  return {rides,bag,shoes,unicorn,dino,deer}
 }
 const kits=[kit(),kit()]
 function place(o,parent,visible){
  o.visible=visible
  if(visible&&o.parent!==parent)parent.add(o)
 }
 function clear(){
  for(const k of kits)for(const o of [...Object.values(k.rides),k.bag,...k.shoes])o.visible=false
 }
 clear()
 function ride(j,m,id,air,t,child){
  const {rides,bag,shoes,unicorn,dino,deer}=kits[j],p=m.root.position
  place(bag,m.body,data.bags?.includes(child)||false)
  shoes.forEach((o,k)=>place(o,m.legs[k],id==='springs'))
  const o=rides[id]
  if(!o)return
  o.visible=true;o.position.copy(p);o.rotation.y=m.root.rotation.y
  const bob=.114*Math.sin(t*3)
  if(id==='fairy'||id==='balloons'){
   m.seat.position.y=air+bob
   o.position.y=m.seat.position.y
   if(id==='fairy')o.scale.x=1+.22*Math.sin(t*13)
   return
  }
  if(id==='sled'){
   o.position.y=p.z>32?.17:0
   m.seat.position.set(0,o.position.y+.55,-.23)
   m.legs.forEach(l=>l.rotation.x=-1.36)
   return
  }
  o.position.y=air+bob
  m.seat.position.set(0,air+bob+(id==='ptero'?1.29:1.36),-.28)
  m.legs.forEach((l,k)=>{l.position.x=sides[k]*.48;l.rotation.x=-.51})
  for(const [k,wing] of (id==='ptero'?dino.wings:unicorn.wings).entries())wing.rotation.z=sides[k]*Math.sin(t*7)*.54
  for(const [k,leg] of (id==='rudolf'?deer.legs:unicorn.feet).entries())leg.rotation.x=.51*Math.sin(t*7+k)
 }
 const tank=group(interior,0,1.98,-2.94),fish=[]
 box(tank,0x1485a3,0,0,0,2.77,1.56,.13)
 for(const s of sides){
  box(tank,wood,0,s*.78,.32,2.9,.14,.89)
  box(tank,sea,s*1.35,0,.32,.12,1.56,.81)
 }
 for(let k=0;k<10;k++)ball(tank,k%2?gold:0x38db9e,k*.252-1.12,-.58,.36,.165,.14,.13)
 bake(tank)
 for(let k=0;k<5;k++){
  const g=group(tank)
  ball(g,[gold,0xff739b,0x51ffd9,white,0xff8847][k],0,0,0,.21,.136,.078)
  ball(g,ink,.103,.031,.063,.025)
  ball(g,gold,-.2,0,0,.09,.12,.026)
  bake(g);fish.push(g)
 }
 function aquarium(t,house){
  tank.visible=house&&!!data.medals[8]
  fish.forEach((f,k)=>{
   f.visible=k<(data.catches?.length||0)
   f.position.set(.96*Math.sin(t+k*2),.12+.18*(k-2)+.056*Math.cos(3*t+k),.28+k*.07)
   f.scale.x=Math.cos(t+k*2)>0?1:-1
  })
 }
 function frame(t){
  letter.visible=!data.letter
  letter.position.y=4+.18*Math.sin(3*t)
  rudolf.head.rotation.x=.12*Math.sin(t*2)
 }
 return {ride,clear,frame,aquarium,tank,slope,kits,letter}
}
