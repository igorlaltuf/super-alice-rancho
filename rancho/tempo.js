// Merged scenery can contain both a tree and the ground. Dither only the
// fragments between the lens and the player, using camera-space distances.
export function sightLines(T,material,tiles,buildings){
 const centers=[new T.Vector3(),new T.Vector3()]
 const cut=material.clone()
 cut.onBeforeCompile=shader=>{
  shader.uniforms.kids={value:centers}
  shader.vertexShader='varying vec3 lens;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n lens=mvPosition.xyz;')
  shader.fragmentShader='varying vec3 lens; uniform vec3 kids[2];\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   for(int j=0;j<2;j++){
    vec3 d=lens-kids[j];
    if(d.z>.48){
     float radius=length(d.xy*vec2(1.,.78));
     float transparency=.82*(1.-smoothstep(.8,1.45,radius));
     if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<transparency)discard;
    }
   }`)
 }
 for(const tile of tiles)tile.material=cut
 for(const g of buildings)g.traverse(o=>{if(o.material===material)o.material=cut})
 return (cam,models)=>{
  centers.forEach((v,j)=>{
   if(!models[j])v.set(10000,10000,0)
   else{
    const m=models[j]
    v.copy(m.root.position);v.y+=m.seat.position.y+1.2*m.seat.scale.y
    v.applyMatrix4(cam.matrixWorldInverse)
   }
  })
 }
}
export function climate({T,world,group,ball,cyl,ring,bake,models,party,posOf,now,sun,save,data,beginBook,card,launch,chime,say,indoor}){
 const labels=['☀️ Sol','🌧️ Chuva','🌈 Arco-íris','❄️ Neve']
 const sets=[0,1].map(j=>{
  const drops=new T.BufferGeometry(),coords=new Float32Array(360*3)
  for(let k=0;k<coords.length;k++)coords[k]=(Math.random()-.5)*24
  drops.setAttribute('position',new T.BufferAttribute(coords,3))
  const cloud=new T.Points(drops,new T.PointsMaterial({color:0xffffff,size:3,opacity:.78,transparent:true,depthWrite:false}))
  cloud.frustumCulled=false;world.add(cloud)
  const umbrella=group(world)
  cyl(umbrella,0x593c67,0,-.56,0,.032,1.48)
  cyl(umbrella,j?0x29bccc:0xfc537b,0,.03,0,1,.44,.15)
  for(let k=0;k<12;k++)ball(umbrella,k%2?0xffda51:0xffeddd,Math.sin(k*Math.PI/6)*.86,-.17,Math.cos(k*Math.PI/6)*.86,.225,.087,.23)
  ball(umbrella,0xffbf49,0,.28,0,.105);bake(umbrella)
  const bow=group(world)
  ;[0xff5d70,0xffaa50,0xffe858,0x5cd993,0x6cb2ff,0xb682e9].forEach((color,k)=>{
   const o=new T.Mesh(new T.TorusGeometry(5.3-.21*k,.12,6,44,Math.PI),new T.MeshBasicMaterial({color}))
   bow.add(o)
  })
  bake(bow)
  const splash=ring(world,0xffffff,0,.19,0,.53,.035);splash.rotation.x=Math.PI/2
  return {cloud,umbrella,bow,splash,at:-5}
 })
 const puddles=[[-3,5],[4,4],[0,10],[31,-25],[-30,-24],[32,19],[9,5],[-64,19]].map(([x,z])=>{
  const g=group(world,x,.128,z)
  ball(g,0x76c7ec,0,0,0,1.24,.033,.83)
  ball(g,0xdfffff,-.23,.036,-.31,.62,.012,.057);bake(g)
  return g
 })
 let started=0,last=-1
 function menu(){
  beginBook('Tempo no jardim','Escolha o tempo ou deixe o céu mudar sozinho.')
  ;[...labels,'🕒 Automático'].forEach((text,k)=>{
   const [icon,name]=text.split(' ')
   card(icon,name,launch(()=>{data.weather=k;started=now();save()}),(data.weather??4)===k?'✓':'')
  })
  card('☂️','Guarda-chuvas',launch(()=>{data.noUmbrella=!data.noUmbrella;save()}),data.noUmbrella?'Abrir na chuva':'Guardar')
 }
 function frame(t,dt){
  const weather=(data.weather??4)===4?[0,1,2,0,3][Math.floor((t-started)/85)%5]:data.weather
  const rain=weather===1,snow=weather===3
  if(last!==weather){if(last>=0)say(labels[weather]);last=weather}
  sun.intensity+=((rain?1.24:snow?1.81:2.15)-sun.intensity)*Math.min(1,dt*2)
  for(const p of puddles)p.visible=rain
  sets.forEach(({cloud,umbrella,bow,splash},j)=>{
   const m=models[party()[j]]
   if(!m){cloud.visible=umbrella.visible=bow.visible=splash.visible=false;return}
   const pos=posOf(j),outside=!indoor(pos),separate=!j||pos.distanceTo(posOf(0))>12
   cloud.visible=(rain||snow)&&separate&&outside
   if(cloud.visible){
    cloud.position.copy(pos);cloud.material.size=rain?2:4
    const attr=cloud.geometry.attributes.position
    for(let i=0;i<attr.count;i++){
     const y=attr.getY(i)-dt*(rain?10:1.5)
     attr.setY(i,y<0?11:y);attr.setX(i,(attr.getX(i)+12+dt*.41)%24-12)
    }
    attr.needsUpdate=true
   }
   umbrella.visible=rain&&outside&&!data.noUmbrella&&m.seat.visible
   if(umbrella.visible)umbrella.position.set(pos.x+.59,pos.y+m.seat.position.y+2.69*m.seat.scale.y,pos.z-.21)
   bow.visible=weather===2&&separate&&outside
   if(bow.visible)bow.position.set(pos.x,0,pos.z-5.7)
   const state=sets[j]
   if(rain&&t-state.at>.73&&puddles.some(p=>p.position.distanceTo(pos)<1.17)){
    state.at=t;splash.position.set(pos.x,.19,pos.z);chime(560)
   }
   splash.visible=t-state.at<.58
   if(splash.visible)splash.scale.setScalar(.5+(t-state.at)*3.3)
  })
 }
 return {menu,frame,reset(){started=now();last=-1;for(const o of sets)o.cloud.visible=o.umbrella.visible=o.bow.visible=o.splash.visible=false}}
}
