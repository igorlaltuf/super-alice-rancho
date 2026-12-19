// A short, automatically aimed snow spell for each player.
export function winterMagic({T,world,models,group,ball,cyl,ring,bake,now,party,data,chime,walls,solid,insideWall}){
 const shots=[],frost=new Map(),next=[0,0]
 const shell=new T.MeshBasicMaterial({color:0x76eaff,transparent:true,opacity:.37,depthWrite:false})
 const crystal=new T.IcosahedronGeometry(1,1)
 const frozen=i=>frost.has(i)&&now()<frost.get(i).until
 const center=(m,out=new T.Vector3())=>{
  out.copy(m.root.position);out.y+=m.seat.position.y+1.05
  return out
 }
 const target=new T.Vector3()
 let template
 function makeShell(){
  const ice=new T.Group()
  const bubble=new T.Mesh(crystal,shell)
  bubble.scale.set(.98,1.45,.98)
  ice.add(bubble)
  const rim=group(ice)
  for(let k=0;k<10;k++){
   const a=k*Math.PI/5
   cyl(rim,k%2?0x71ceff:0xbdfbff,.73*Math.sin(a),-.83,.73*Math.cos(a),.24,k%2?.79:1.13,0)
  }
  ring(rim,0xe2ffff,0,-.86,0,.91,.055).rotation.x=Math.PI/2
  bake(rim)
  return ice
 }
 function freeze(i){
  template??=makeShell()
  const ice=template.clone()
  models[i].root.add(ice)
  frost.set(i,{ice,until:now()+3})
  chime(1250);chime(1568,.1)
 }
 function bolt(){
  const root=group(world)
  ball(root,0xd9ffff,0,0,0,.26)
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3
   ball(root,0x6ae2ff,Math.sin(a)*.29,Math.cos(a)*.29,0,.074,.22,.08).rotation.z=-a
   ball(root,0xffffff,Math.sin(a)*.47,Math.cos(a)*.47,0,.065)
   ball(root,0xacfaff,0,0,-.23*(k+1),.17-.022*k)
  }
  bake(root);root.visible=false
  return root
 }
 function cast(j,preferred,free=false){
  const id=party()[j],m=models[id]
  if((!free&&!data.icePower)||!m||frozen(id)||next[j]>now())return
  const root=shots[j]??=bolt()
  const from=center(m)
  let aim=null,range=11
  models.forEach((other,i)=>{
   if(i===id||!other.root.visible||frozen(i))return
   const to=center(other),d=from.distanceTo(to)
   if(d<range||other.root===preferred&&d<11){range=other.root===preferred?0:d;aim=to}
  })
  const dir=aim?aim.sub(from).normalize():new T.Vector3(Math.sin(m.root.rotation.y),0,Math.cos(m.root.rotation.y))
  if(aim)m.root.rotation.y=Math.atan2(dir.x,dir.z)
  root.position.copy(from)
  root.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir)
  root.visible=true
  root.userData={dir,id,left:12}
  next[j]=now()+1
  chime(784);chime(1175,.07)
 }
 function frame(dt){
  for(const root of shots){
   if(!root?.visible)continue
   const {id,dir}=root.userData,p=root.position
   root.rotateZ(dt*7)
   // Substeps keep the snowflake from skipping a wall or child on slow frames.
   for(let length=dt*18;length>0&&root.visible;length-=.3){
    const step=Math.min(.3,length)
    p.addScaledVector(dir,step)
    root.userData.left-=step
    if(root.userData.left<=0||walls.some(b=>solid(b,p.y)&&insideWall(p,b))){root.visible=false;break}
    const hit=models.findIndex((m,i)=>i!==id&&m.root.visible&&!frozen(i)&&p.distanceToSquared(center(m,target))<.95)
    if(hit>=0){root.visible=false;freeze(hit)}
   }
  }
  for(const [i,{ice,until}] of frost){
   const left=until-now()
   if(left<=0){ice.removeFromParent();frost.delete(i);continue}
   ice.position.y=models[i].seat.position.y+1.05
   ice.scale.setScalar(Math.min(1,left*4,(3.08-left)*6))
  }
 }
 function reset(){
  shots.forEach(root=>root.visible=false)
  next.fill(0)
  for(const {ice} of frost.values())ice.removeFromParent()
  frost.clear()
 }
 return {cast,frame,reset,frozen}
}
