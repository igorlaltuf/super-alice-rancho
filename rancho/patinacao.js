// The rink is part of the terrain. Walking and skating share the collision pass.
export const rinkCenter=[80.6,-59.6]
export function skatingRink({T,world,group,ball,box,ring,cyl,bake,wall,chime,say,eligible,win,speak}){
 const [x,z]=rinkCenter,rx=4.85,rz=5.65
 const rink=group(world,x,0,z),white=0xfaffff,blue=0x4996ce
 const oval=group(rink)
 oval.scale.set(rx,1,rz)
 const disk=new T.Mesh(new T.CylinderGeometry(1,1, .116,64),new T.MeshBasicMaterial({color:0x87dff3}))
 disk.position.y=.022;oval.add(disk)
 for(const r of [1,.955]){
  const line=ring(oval,r===1?blue:white,0,.08,0,r,.011)
  line.rotation.x=Math.PI/2
 }
 for(const s of [-1,1]){
  ring(rink,white,0,.082,3.2*s,.94,.035).rotation.x=Math.PI/2
  box(rink,0x68bedf,0,.082,s*1.81,9.1,.015,.055)
 }
 ring(rink,white,0,.085,0,1.41,.044).rotation.x=Math.PI/2
 for(let k=0;k<6;k++){
  const flake=group(rink)
  flake.rotation.y=k*Math.PI/3
  box(flake,white,0,.092,.55,.09,.016,1.1)
  for(const s of [-1,1])box(flake,white,s*.15,.092,.8,.075,.016,.42).rotation.y=s*.8
 }
 for(let k=0;k<38;k++){
  const a=k*2.4,r=1.7+2.8*(k%7)/7
  box(rink,0xc6f8ff,r*Math.cos(a),.09,r*Math.sin(a),.36,.011,.035).rotation.y=.46
 }
 // Snow banks leave the approaches from the trail and Santa's village open.
 for(let k=0;k<36;k++){
  const a=k*Math.PI/18
  if(Math.cos(a)<-.7||Math.sin(a)>.73)continue
  ball(rink,white,5.1*Math.cos(a),.035,5.88*Math.sin(a),.65,.21+.075*Math.sin(k*7),.62)
 }
 for(const s of [-1,1]){
  const px=3.5*s
  cyl(rink,blue,px,1.48,-4.65,.083,3)
  cyl(rink,white,px,.3,-4.65,.24,.6)
  ball(rink,0xffdd64,px,3.05,-4.65,.24)
  wall(x+px,z-4.65,.18,.18,3)
 }
 for(let k=-7;k<=7;k++){
  const h=2.47+.01*k*k
  box(rink,blue,k*.46,h,-4.65,.48,.046,.04).rotation.z=.044*k
  ball(rink,[0xff6994,0xffdf53,0x735ade,white][(k+7)%4],k*.46,h-.12,-4.65,.117,.16,.117)
 }
 bake(rink)
 const states=[0,1].map(()=>({
  v:new T.Vector3(),spin:-10,active:false,
  skates:[-1,1].map(()=>{
   const skate=new T.Group()
   box(skate,white,0,-.35,.055,.35,.3,.52,.098)
   box(skate,blue,0,-.48,.055,.335,.06,.49,.02)
   box(skate,0x546383,0,-.55,.055,.046,.09,.47,.018)
   for(const h of [0,.08])box(skate,blue,0,h-.33,.306,.21,.026,.024)
   bake(skate);skate.visible=false;return skate
  })
 }))
 function inside(p){return ((p.x-x)/rx)**2+((p.z-z)/rz)**2<=1}
 function move(j,p,dir,auto,dt){
  const {v}=states[j]
  if(!inside(p)||!eligible(j)||auto){v.setScalar(0);return false}
  // Exponential easing keeps the stopping distance similar across frame rates.
  const push=dir.lengthSq()>.001
  v.lerp(dir.normalize(),1-Math.exp(-(push?8:4.8)*dt))
  if(v.lengthSq()<.001)v.setScalar(0)
  dir.copy(v)
  return true
 }
 const steps=['Girar','Deslizar','Estrela']
 let step=0,waiting=-1,againAt=0
 const together=()=>states.every(s=>s.active)
 function progress(j){
  if(!together())return ['⛸️','Patinação',null,null,'rinkSolo']
  return ['⛸️','Dupla no gelo',step,3,waiting===j?'rinkWait':'rinkPair']
 }
 function label(j){
  if(!together())return '⛸️ Girar'
  if(waiting===j)return '💞 Vez de J'+(2-j)
  return '⛸️ '+steps[step]+' '+(step+1)+'/3'
 }
 function perform(state,time,pose){
  state.spin=time;state.pose=pose
 }
 function spin(j,time){
  const state=states[j]
  if(!state.active||time<againAt)return
  if(!together()){
   if(time-state.spin<.9)return
   perform(state,time,0);chime(784);chime(1175,.14)
  }else if(waiting===j)speak('rinkWait')
  else if(waiting<0){
   waiting=j;perform(state,time,step);chime(660)
  }else{
   for(const s of states)perform(s,time,step)
   waiting=-1;againAt=time+.92
   chime(784);chime(988,.14)
   if(++step===3){
    step=0
    if(win())speak('rinkDone')
   }
  }
 }
 function frame(j,m,time,previous){
  const state=states[j],p=m.root.position,on=inside(p)&&eligible(j)
  if(on!==state.active){
   state.active=on
   state.skates.forEach((skate,k)=>{
    if(on)m.legs[k].add(skate)
    else skate.removeFromParent()
    skate.visible=on
   })
   if(on){say('⛸️ Pista de patinação');chime(988)}
   else{state.spin=-10;state.v.setScalar(0);waiting=-1;step=0;againAt=0}
  }
  if(!on)return
  const u=Math.min(1,(time-state.spin)/.86),twirl=Math.sin(Math.PI*u)
  const glide=Math.min(1,p.distanceTo(previous)*9+state.v.length())
  m.seat.rotation.y=u===1||state.pose!==0?0:2*Math.PI*u*u*(3-2*u)
  if(state.pose===1)m.seat.rotation.x+=.4*twirl
  if(state.pose===2)m.seat.position.y+=.52*twirl
  m.seat.position.y+=.2
  m.body.position.y=.018*Math.sin(time*4)
  for(let k=0;k<2;k++){
   const side=k?1:-1,push=Math.max(0,Math.sin(time*5)*side)*glide
   m.legs[k].rotation.x=push*.48+(k?twirl*.87:0)
   m.legs[k].rotation.z=side*.34*push
   m.arms[k].rotation.z=side*(.46+.66*glide+.42*twirl)
   m.arms[k].rotation.x=-.14
   if(state.pose===1&&k===1)m.legs[k].rotation.x+=.65*twirl
   if(state.pose===2){
    m.legs[k].rotation.z+=side*.64*twirl
    m.arms[k].rotation.z+=side*1.25*twirl
   }
  }
 }
 function reset(){
  waiting=-1;step=0;againAt=0
  for(const state of states){
   state.v.setScalar(0);state.active=false;state.spin=-10
   for(const skate of state.skates)skate.removeFromParent()
  }
 }
 return {move,frame,spin,reset,inside,label,progress}
}
