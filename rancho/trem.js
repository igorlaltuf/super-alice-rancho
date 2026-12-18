// Stops are control points on the same closed curve as the scenic detours.
export function railway({T,$,world,group,box,cyl,ball,ring,bake,badge,wall,canBuild,girl,addOutfits,wear,
 beginBook,card,launch,party,who,board,arrive,chime,whistle,speak,drawView}){
 const route=[
  [-2.5,8,'Rancho','🏡'],[-27,13],[-48,20],[-62,20.5,'Savana','🦒'],[-74,10],[-79,-4],
  [-77,-25,'Lago','🎣'],[-78,-48],[-64,-55,'Heróis','🦸'],[-40,-60],[-28,-69],
  [0,-57,'Vale da Lua','🌙'],[31,-59],[49,-70],[65,-55,'Neve','⛄'],[77,-34],[65,-19],
  [47,-20,'Cidade','🏘️'],[38,-6],[55,6],[53,17],[37,20,'Praia','🏖️'],
  [23,20],[11,16,'Campo de Flores','🌻'],[5,10]
 ]
 const red=0xe83c50,teal=0x109da8,blue=0x325ab5,navy=0x32335f,gold=0xffbd30,milk=0xfff4d5
 const pi=Math.PI,sides=[-1,1],path=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,6.8,z)),true)
 path.arcLengthDivisions=route.length*80
 const lengths=path.getLengths(),length=path.getLength(),stations=[]
 const wrap=d=>((d%length)+length)%length
 const at=d=>path.getPointAt(wrap(d)/length)
 function place(o,d){
  o.position.copy(at(d))
  const dir=path.getTangentAt(wrap(d)/length)
  o.rotation.y=Math.atan2(dir.x,dir.z)
 }
 for(const [i,[x,z,name,icon]] of route.entries()){
  if(!name)continue
  const root=group(world,x,0,z)
  for(const s of sides)cyl(root,teal,s*.76,1.22,0,.081,2.44)
  box(root,navy,0,1.69,0,1.97,.94,.23,.08)
  for(let k=-3;k<=3;k++)box(root,k%2?milk:red,k*.33,2.36,0,.34,.25,1.26,.07)
  box(root,red,-.38,1.78,.14,.47,.49,.1)
  box(root,teal,.17,1.68,.14,.72,.3,.09)
  cyl(root,gold,.42,1.93,.15,.093,.24)
  for(let k=-1;k<=1;k++)ball(root,gold,k*.4,1.47,.21,.127,.127,.067)
  for(const side of sides)cyl(root,teal,.62*side,4.36,0,.11,4.18)
  box(root,gold,0,6.42,0,2.45,.19,2.45)
  bake(root);wall(x,z,1.8,.33,6.5)
  const tag=document.createElement('button')
  tag.className='tag gameTag';tag.textContent='🚂 Trem';tag.hidden=true
  const station={root,name,icon,tag,d:lengths[i*80]}
  tag.onclick=()=>ticket(tag.second?1:0,station)
  $('tags').append(tag);stations.push(station)
 }
 // All nine stops share a permanent elevated railway on the mainland.
 const bridge=group(world),steps=Math.ceil(length/.82),spacing=length/steps
 const gauge=.74,wheelRadius=.37,axle=.84
 function railPoint(d,side){
  const p=at(d),dir=path.getTangentAt(wrap(d)/length)
  p.x+=side*gauge*dir.z;p.z-=side*gauge*dir.x
  return p
 }
 for(let k=0;k<steps;k++){
  const d=k*spacing,tie=group(bridge)
  place(tie,d)
  box(tie,0x945032,0,-.145,0,2.03,.17,.29)
  for(const side of sides){
   const p=railPoint(d,side),q=railPoint(d+spacing,side)
   const rail=group(bridge)
   rail.position.lerpVectors(p,q,.5);rail.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)
   const span=p.distanceTo(q)+.035
   box(rail,navy,0,-.045,0,.18,.14,span)
   box(rail,0xffcd54,0,.037,0,.19,.026,span)
  }
 }
 // Keep the supports away from platforms and their entrances.
 const piers=Math.ceil(length/16)
 for(let k=0;k<piers;k++){
  const d=[0,3,-3,5,-5].map(offset=>k*length/piers+offset).find(candidate=>{
   const p=at(candidate)
   if(Math.abs(p.x+32)<3&&Math.abs(p.z-16)<2.5)return false
   return canBuild(p)&&stations.every(({root})=>Math.hypot(root.position.x-p.x,root.position.z-p.z)>=6)
  })
  if(d===undefined)continue
  const p=at(d)
  const pier=group(bridge)
  place(pier,d)
  cyl(pier,teal,0,-3.5,0,.29,6.6,.21)
  cyl(pier,navy,0,-6.55,0,.4,.5)
  box(pier,gold,0,-.36,0,1.95,.23,.64)
  for(const side of sides)box(pier,teal,side*.42,-.88,0,.18,1.42,.27).rotation.z=-side*.63
  wall(p.x,p.z,.73,.73,6.6)
 }
 bake(bridge,true)
 // Fade only the portion between a child and the camera, including in split screen.
 const tracks=bridge.children[0].material.clone()
 const children=[new T.Vector3(),new T.Vector3()]
 tracks.transparent=true
 tracks.onBeforeCompile=shader=>{
  shader.uniforms.childCenters={value:children}
  shader.fragmentShader='uniform vec3 childCenters[2];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   for(int i=0;i<2;i++){
    vec3 delta=vViewPosition+(viewMatrix*vec4(childCenters[i],1.0)).xyz;
    if(delta.z<0.0)diffuseColor.a*=mix(.15,1.,smoothstep(.95,1.8,length(delta.xy)));
   }
   #include <opaque_fragment>
  `)
 }
 for(const o of bridge.children){o.castShadow=false;o.material=tracks}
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
 function idle(dt){
  distance=wrap(distance+dt*6.4);move(dt)
  const count=party().length
  children.forEach((center,j)=>{
   if(j>=count)return center.set(0,-1000,0)
   const m=who(j)
   center.copy(m.root.position);center.y+=m.seat.position.y+1.18
  })
 }
 const riders=new Map(),cam=new T.OrthographicCamera(),focus=new T.Vector3(),view=new T.Vector3(12,23,24)
 function nearest(pos){
  return stations.reduce((a,b)=>a.root.position.distanceToSquared(pos)<b.root.position.distanceToSquared(pos)?a:b)
 }
 function ticket(j=0,station=nearest(who(j).root.position)){
  beginBook('🚂 Trenzinho das Nuvens',station.icon+' '+station.name+' • Uma volta pelas nove estações','trainTicket')
  if(party().length===2)card('👫','Passear juntos',launch(()=>start(station,[0,1])))
  card('🎟️',party().length===2?'Só J'+(j+1):'Embarcar',launch(()=>start(station,[j])))
 }
 function start(station,ids){
  board(ids)
  for(const center of children)center.set(0,-1000,0)
  ride={ids,index:stations.indexOf(station),count:0,wait:1.5,speed:0,stop:false}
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
 function next(){return stations[(ride.index+1)%stations.length]}
 function update(){
  const here=stations[ride.index],s=ride.wait?here:next()
  $('trainName').textContent=(ride.wait?'🚉 ':'🚂 → ')+s.icon+' '+s.name
  $('trainCount').textContent=ride.count+' / '+stations.length
  $('trainStop').textContent=ride.wait?'👋 Descer aqui':ride.stop?'✓ Vou descer • Cancelar':'🔔 Descer na próxima'
 }
 function end(){
  const {index,ids}=ride
  for(const m of riders.values())m.root.removeFromParent()
  for(const j of ids)who(j).root.visible=true
  $('trainHUD').hidden=true;document.body.classList.remove('playing')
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
  if(ride.wait){
   ride.wait=Math.max(0,ride.wait-dt)
   if(!ride.wait){update();whistle()}
  }else{
   const remaining=wrap(next().d-distance)
   ride.speed=Math.min(10,ride.speed+dt*6,Math.sqrt(12*remaining))
   if(remaining<=ride.speed*dt+.005){
    distance=next().d;ride.index=(ride.index+1)%stations.length;ride.count++
    if(ride.stop||ride.count===stations.length){move(0);return end()}
    ride.wait=2.65;ride.speed=0;update();chime(1047)
   }else distance=wrap(distance+ride.speed*dt)
  }
  move(dt)
  for(const j of ride.ids){
   const m=riders.get(party()[j])
   m.arms[1].rotation.z=2.26+.48*Math.sin(elapsed*7)
   m.body.rotation.y=.46*Math.sin(elapsed*1.6)
   m.root.rotation.y=.46-m.root.parent.rotation.y+.28*Math.sin(elapsed*1.4)
  }
  const aspect=innerWidth/innerHeight,w=Math.max(7.1,7.8*aspect),h=w/aspect
  Object.assign(cam,{left:-w,right:w,top:h,bottom:-h});cam.updateProjectionMatrix()
  focus.copy(cars[1].position);focus.y-=.45
  cam.position.copy(focus).add(view);cam.lookAt(focus)
  drawView({cam,focus,sun})
 }
 idle(0)
 return {idle,frame,ticket,request,end,nearest,stations,get active(){return !!ride}}
}
