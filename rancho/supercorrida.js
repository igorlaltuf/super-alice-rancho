// The ribbon follows the child's actual path, including turns and jumps.
export function superRun({T,world,starGeo}){
 const colors=[0xff4161,0xff9226,0xffea3b,0x4be778,0x39bcff,0xb065ff]
 const capacity=36,lifetime=.78
 function ribbon(){
  const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(capacity*12*3),3)
  const tint=[],indices=[],points=[]
  for(let k=0;k<capacity;k++){
   points.push({v:new T.Vector3(),time:0})
   for(const [i,c] of colors.entries()){
    const rgb=new T.Color(c).toArray()
    tint.push(...rgb,...rgb)
    const a=k*12+i*2
    if(k)indices.push(a-12,a-11,a,a-11,a+1,a)
   }
  }
  geo.setIndex(indices);geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.setAttribute('position',xyz.setUsage(T.DynamicDrawUsage))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.visible=false;mesh.frustumCulled=false;world.add(mesh)
  const sparks=new T.InstancedMesh(starGeo,new T.MeshBasicMaterial({color:0xfff6ad}),8)
  sparks.visible=false;sparks.frustumCulled=false;world.add(sparks)
  const marker=new T.Object3D()
  let count=0
  function clear(){mesh.visible=sparks.visible=false;count=0}
  function draw(m,active,time){
   const p=m.root.position,h=p.y+m.seat.position.y+1
   if(count&&Math.hypot(p.x-points[0].v.x,p.z-points[0].v.z)>2)clear()
   while(count&&time-points[count-1].time>=lifetime)count--
   if(active&&(!count||Math.hypot(p.x-points[0].v.x,p.z-points[0].v.z)>.24)){
    const sample=points.pop();points.unshift(sample)
    sample.v.set(p.x,h,p.z);sample.time=time;count=Math.min(capacity,count+1)
   }
   mesh.visible=sparks.visible=count>1
   if(!mesh.visible)return
   let n=0
   for(let k=0;k<count;k++){
    const {v,time:t}=points[k],age=(time-t)/lifetime,width=1.04*(1-age*age)
    // Orient the stripes across the projected direction of travel.
    const a=points[Math.min(k+1,count-1)].v,b=points[Math.max(k-1,0)].v
    const dx=b.x-a.x-.115*(b.z-a.z),dy=.55*(b.z-a.z+.115*(b.x-a.x))
    const scale=width/(Math.hypot(dx,dy)||1)
    for(let i=0;i<12;i++){
     const f=(Math.ceil(i/2)/6-.5)*scale
     xyz.setXYZ(k*12+i,v.x+dy*f,v.y+dx*f,v.z)
    }
    if(k%4===2&&n<8){
     marker.position.set(v.x+Math.cos(k)*.67,v.y+.77+Math.sin(k)*.5,v.z)
     marker.rotation.z=age*4;marker.scale.setScalar(.32*(1-age))
     marker.updateMatrix();sparks.setMatrixAt(n++,marker.matrix)
    }
   }
   sparks.count=n;sparks.instanceMatrix.needsUpdate=true
   geo.setDrawRange(0,(count-1)*36);xyz.needsUpdate=true
  }
  return {draw,clear}
 }
 const ribbons=[ribbon(),ribbon()],until=[0,0]
 // Stream the track linked by the original page only during a powered run.
 const song=new Audio()
 song.preload='none';song.loop=true;song.volume=.28
 let requested=false,playing=false
 song.onplaying=()=>{playing=true}
 song.onpause=song.onerror=()=>{playing=false}
 function audio(on){
  if(on===requested)return
  requested=on
  if(!on){song.pause();playing=false;return}
  if(!song.src||song.error)song.src='https://www.nyan.cat/music/original.'+(song.canPlayType('audio/mpeg')?'mp3':'ogg')
  song.play().catch(()=>{playing=false})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio(false)})
 return {
  audio,get playing(){return playing},
  boost(j,time){until[j]=time+20},
  boosted(j,time){return time<until[j]},
  left(time){return Math.max(0,Math.ceil(Math.max(...until)-time))},
  draw(j,m,active,time){ribbons[j].draw(m,active,time)},
  reset(){until.fill(0);ribbons.forEach(r=>r.clear());audio(false)}
 }
}
