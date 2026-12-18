// Stops are control points on the same closed curve as the scenic detours.
export function railway({T,$,world,group,box,cyl,ball,ring,bake,badge,wall,girl,addOutfits,wear,
 beginBook,card,launch,party,who,board,arrive,chime,whistle,speak,drawView}){
 // The ground loop skirts the outside of the settled areas. The last pair
 // offsets the station building from the tracks, leaving the boarding side clear.
 const route=[
  [27,21.7,'Praia','🏖️',0,-4.3],[0,21.7],[-29,21.7],[-49,21.7,'Savana','🦒',0,-4.3],
  [-66,21.7],[-77,18],[-82,9],[-82,-8],[-82,-27,'Lago','🎣',3.8,0],
  [-82,-42],[-77,-51],[-62,-52],[-44,-52],[-23,-52,'Mata das Copas','🌳',0,3.1],
  [0,-52],[22,-52],[42,-52,'Serra','⛄',0,3.1],[62,-52],[76,-51],
  [82,-42],[82,-24,'Campinho','⚽',-3.8,0],[82,-6],[82,9],[77,18],[65,21.7],[46,21.7]
 ]
 const red=0xe83c50,teal=0x109da8,blue=0x325ab5,navy=0x32335f,gold=0xffbd30,milk=0xfff4d5
 const pi=Math.PI,sides=[-1,1],path=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,.18,z)),true)
 path.arcLengthDivisions=route.length*80
 const lengths=path.getLengths(),length=path.getLength(),stations=[]
 const wrap=d=>((d%length)+length)%length
 const at=d=>path.getPointAt(wrap(d)/length)
 function place(o,d){
  o.position.copy(at(d))
  const dir=path.getTangentAt(wrap(d)/length)
  o.rotation.y=Math.atan2(dir.x,dir.z)
 }
 for(const [i,[x,z,name,icon,dx,dz]] of route.entries()){
  if(!name)continue
  const root=group(world,x+dx,0,z+dz)
  for(const s of sides)cyl(root,teal,s*.76,1.22,0,.081,2.44)
  box(root,navy,0,1.69,0,1.97,.94,.23,.08)
  for(let k=-3;k<=3;k++)box(root,k%2?milk:red,k*.33,2.36,0,.34,.25,1.26,.07)
  box(root,red,-.38,1.78,.14,.47,.49,.1)
  box(root,teal,.17,1.68,.14,.72,.3,.09)
  cyl(root,gold,.42,1.93,.15,.093,.24)
  for(let k=-1;k<=1;k++)ball(root,gold,k*.4,1.47,.21,.127,.127,.067)
  box(root,0xc68951,0,.07,0,3.65,.16,1.5)
  bake(root);wall(x+dx,z+dz,1.8,.33,2.55)
  const tag=document.createElement('button')
  tag.className='tag gameTag';tag.textContent='🚂 Trem';tag.hidden=true
  const station={root,name,icon,tag,d:lengths[i*80]}
  tag.onclick=e=>ticket(e.currentTarget.second?1:0,station)
  $('tags').append(tag);stations.push(station)
 }
 // Lay sleepers flush with the ground.
 const track=group(world),steps=Math.ceil(length/.82),spacing=length/steps
 const gauge=.74,wheelRadius=.37,axle=.84
 function railPoint(d,side){
  const p=at(d),dir=path.getTangentAt(wrap(d)/length)
  p.x+=side*gauge*dir.z;p.z-=side*gauge*dir.x
  return p
 }
 for(let k=0;k<steps;k++){
  const d=k*spacing,tie=group(track)
  place(tie,d)
  box(tie,0x945032,0,-.128,0,1.93,.17,.25)
  for(const side of sides){
   const p=railPoint(d,side),q=railPoint(d+spacing,side)
   const rail=group(track)
   rail.position.lerpVectors(p,q,.5);rail.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)
   const span=p.distanceTo(q)+.035
   box(rail,navy,0,-.045,0,.18,.14,span)
   box(rail,0xb4bed1,0,.037,0,.19,.026,span)
  }
 }
 bake(track,true)
 for(const o of track.children)o.castShadow=false
 const wheels=[],cars=[red,teal,0xb15adc].map((color,i)=>{
  const car=group(world),body=group(car)
  box(body,navy,0,.64,0,1.55,.26,2.62,.09)
  box(body,gold,0,.78,0,1.63,.14,2.71,.05)
  box(body,navy,0,.56,-1.49,.3,.15,.59)
  for(const s of sides)for(const t of sides){
   const wheel=group(car,s*gauge,wheelRadius+.05,t*axle)
   cyl(wheel,navy,0,0,0,wheelRadius,.2).rotation.z=pi/2
   cyl(wheel,red,s*.11,0,0,.28,.055).rotation.z=pi/2
   for(let k=0;k<3;k++)box(wheel,milk,s*.145,0,0,.03,.45,.044).rotation.x=k*pi/3
   ball(wheel,gold,s*.16,0,0,.08)
   bake(wheel);wheels.push(wheel)
  }
  if(!i){
   cyl(body,red,0,1.35,.44,.59,1.63).rotation.x=pi/2
   for(const z of [.03,.95,1.26])ring(body,gold,0,1.35,z,.59,.063)
   cyl(body,navy,0,1.35,1.26,.54,.12).rotation.x=pi/2
   const star=group(body,0,1.35,1.36);badge(star,.42)
   box(body,teal,0,1.35,-.79,1.52,1.03,1.06,.12)
   for(const s of sides)for(const t of sides)cyl(body,gold,s*.64,2,-.79+t*.41,.073,1.37)
   box(body,red,0,2.7,-.79,1.86,.25,1.58,.12)
   cyl(body,navy,0,2.09,.84,.2,.86,.39)
   cyl(body,gold,0,2.54,.84,.43,.14)
   ball(body,gold,0,1.96,.12,.22)
   for(const s of sides)ball(body,milk,s*.61,.91,1.32,.16)
  }else{
   box(body,color,0,1,0,1.59,.39,2.55,.1)
   box(body,red,0,1.28,-.67,1.34,.67,.29,.09)
   for(const s of sides){
    box(body,color,s*.742,1.28,0,.16,.46,2.44,.07)
    box(body,milk,s*.742,1.52,0,.18,.09,2.43)
    box(body,color,0,1.26,s*1.2,1.56,.45,.19,.07)
    const star=group(body,s*.84,1.17,0);star.rotation.y=s*pi/2;badge(star,.31)
   }
  }
  bake(body);return car
 })
 const clouds=Array.from({length:6},()=>ball(world,0xfffbf1,0,0,0,.37))
 for(const puff of clouds)puff.castShadow=false
 let distance=0,elapsed=0,ride=null
 function move(dt){
  elapsed+=dt
  cars.forEach((car,i)=>{
   // Follow the chord between axles so both wheelsets stay over the rails in turns.
   const d=distance+3.06*(1-i),front=at(d+axle),back=at(d-axle)
   car.position.lerpVectors(front,back,.5)
   car.rotation.y=Math.atan2(front.x-back.x,front.z-back.z)
  })
  for(const w of wheels)w.rotation.x=distance/wheelRadius
  clouds.forEach((o,k)=>{
   const u=(elapsed*.81+k/clouds.length)%1
   o.position.copy(at(distance+3.9-u*5.6));o.position.y+=2.7+u*2.15
   o.scale.setScalar(.6*Math.sin(pi*u)**.55)
  })
 }
 // Empty and occupied trains share the same braking, stops and departure times.
 function schedule(index,ids=[]){return {ids,index,count:0,wait:3.5,speed:0,stop:false}}
 let service=schedule(0)
 function next(trip){return stations[(trip.index+1)%stations.length]}
 function travel(trip,dt){
  if(trip.wait){
   trip.wait=Math.max(0,trip.wait-dt)
   if(!trip.wait&&trip===ride){update();whistle()}
   return
  }
  const target=next(trip),remaining=wrap(target.d-distance)
  trip.speed=Math.min(ride?10:6.4,trip.speed+dt*6,Math.sqrt(12*remaining))
  if(remaining>trip.speed*dt+.005){distance=wrap(distance+trip.speed*dt);return}
  distance=target.d;trip.index=(trip.index+1)%stations.length
  trip.wait=3.5;trip.speed=0;trip.count++
  if(trip===ride){
   if(trip.stop||trip.count===stations.length)return end()
   update();chime(1047)
  }
 }
 function idle(dt){
  const ahead=at(distance+5.6)
  if(!service.wait&&party().some((_,j)=>{
   const m=who(j),p=m.root.position
   return m.seat.position.y<2&&Math.hypot(p.x-ahead.x,p.z-ahead.z)<1.65
  }))service.speed=0
  else travel(service,dt)
  move(dt)
 }
 const riders=new Map(),cam=new T.OrthographicCamera(),focus=new T.Vector3(),view=new T.Vector3(12,23,24)
 function nearest(pos){
  return stations.reduce((a,b)=>a.root.position.distanceToSquared(pos)<b.root.position.distanceToSquared(pos)?a:b)
 }
 function ticket(j=0,station=nearest(who(j).root.position)){
  beginBook('🚂 Trenzinho do Vale',station.icon+' '+station.name+' • Uma volta pelas seis estações','valleyTrain')
  if(party().length===2)card('👫','Passear juntos',launch(()=>start(station,[0,1])))
  card('🎟️',party().length===2?'Só J'+(j+1):'Embarcar',launch(()=>start(station,[j])))
 }
 function start(station,ids){
  board(ids)
  ride=schedule(stations.indexOf(station),ids)
  distance=station.d
  ids.forEach((j,i)=>{
   const id=party()[j]
   if(!riders.has(id)){
    const m=girl(id);addOutfits(m);riders.set(id,m)
   }
   const m=riders.get(id)
   wear(m,id);m.root.visible=true;cars[i+1].add(m.root);m.root.position.set(0,.74,-.18)
   for(const leg of m.legs)leg.rotation.x=-1.48
   who(j).root.visible=false
  })
  document.body.classList.add('playing')
  $('trainHUD').hidden=false
  speak('trainTrip');update();move(0)
 }
 function update(){
  const here=stations[ride.index],s=ride.wait?here:next(ride)
  $('trainName').textContent=(ride.wait?'🚉 ':'🚂 → ')+s.icon+' '+s.name
  $('trainCount').textContent=ride.count+' / '+stations.length
  $('trainStop').textContent=ride.wait?'👋 Descer aqui':ride.stop?'✓ Vou descer • Cancelar':'🔔 Descer na próxima'
 }
 function end(){
  const {index,ids}=ride
  for(const m of riders.values())m.root.removeFromParent()
  for(const j of ids)who(j).root.visible=true
  $('trainHUD').hidden=true;document.body.classList.remove('playing')
  service=schedule(index)
  distance=stations[index].d;move(0)
  ride=null
  arrive(ids,stations[index])
 }
 function request(){
  if(ride.wait)return end()
  ride.stop=!ride.stop;update();chime(880)
 }
 $('trainStop').onclick=request
 $('trainExit').onclick=end
 function frame(dt,sun){
  travel(ride,dt)
  if(!ride)return
  move(dt)
  for(const j of ride.ids){
   const m=riders.get(party()[j])
   m.arms[1].rotation.z=2.26+.48*Math.sin(elapsed*7)
   m.body.rotation.y=.46*Math.sin(elapsed*1.6)
   m.root.rotation.y=.46-m.root.parent.rotation.y+.28*Math.sin(elapsed*1.4)
  }
  const aspect=innerWidth/innerHeight,w=Math.max(7.1,7.8*aspect),h=w/aspect
  Object.assign(cam,{left:-w,right:w,top:h,bottom:-h});cam.updateProjectionMatrix()
  focus.copy(cars[1].position);focus.y+=1.12
  cam.position.copy(focus).add(view);cam.lookAt(focus)
  drawView({cam,focus,sun})
 }
 idle(0)
 return {cars,idle,frame,ticket,request,end,nearest,stations,get active(){return !!ride}}
}
