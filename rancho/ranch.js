import {district} from './bairro.js'
import {climate,sightLines} from './tempo.js'
import {ranchLife} from './cuidados.js'
import {cameraAlbum} from './fotos.js'
import {illustrate,mapX,mapZ} from './atlas.js'
import {footprints,stickerAlbum} from './descobertas.js'
import {rinkCenter,skatingRink} from './patinacao.js'
import {controls} from './controles.js'
import {prizes,santa,pipe,playground} from './premios.js'
import {farmyard} from './quintal.js'
import {school} from './escola.js'
import {winterMagic} from './gelo.js'
import {ocean} from './mar.js'
import {cozyMusic} from './lofi.js'
import {superRun} from './supercorrida.js'
import {railway} from './trem.js'
import {landscape,outings} from './mundo.js'
import {trailGames} from './trilhas.js'
import {metal} from './metal.js'
import {createVillage} from './vila.js'
import {titleScene,createPicker} from './inicio.js'
import {createGames} from './brincadeiras.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const $=s=>document.getElementById(s),world=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,100)
const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
document.body.prepend(renderer.domElement)
const maxPixels=()=>Math.min(1.5,devicePixelRatio,1600/innerWidth,Math.sqrt(1680000/(innerWidth*innerHeight)))
renderer.setPixelRatio(maxPixels())
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
world.background=new T.Color(0xc2eddf)
world.fog=new T.FogExp2(0xfff4dc,.009)
const sun=new T.DirectionalLight(0xffefce,2.15)
sun.position.set(-8,16,7)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.5,far:50})
sun.shadow.mapSize.set(1024,1024)
sun.shadow.normalBias=.025;sun.shadow.bias=-.00022
world.add(sun,new T.HemisphereLight(0xfffaff,0xffdedf,1.85))
const pi=Math.PI,white=0xfff8e9,dark=0x412344,wood=0xab6137,cream=0xffe4ad,gold=0xffb733,pink=0xff6592,teal=0x328b93
let seed=39
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
function group(p,x=0,y=0,z=0){return put(p,new T.Group(),x,y,z)}
const mats=new Map(),geos=new Map()
function mesh(p,g,f,x,y,z){
 if(!mats.has(f))mats.set(f,new T.MeshStandardMaterial({color:f,roughness:.85}))
 let o=put(p,new T.Mesh(g,mats.get(f)),x,y,z)
 o.castShadow=o.receiveShadow=true
 return o
}
const sphere=new T.SphereGeometry(1,13,9),small=new T.SphereGeometry(1,6,4),foliage=new T.SphereGeometry(1,10,8),cube=new T.BoxGeometry()
function ball(p,f,x,y,z,w,h=w,d=w){
 let o=mesh(p,w<.17?small:w>.66&&w<2?foliage:sphere,f,x,y,z);o.scale.set(w,h,d);return o
}
function box(p,f,x,y,z,w,h,d,r=0){
 let key=[w,h,d,r].join()
 if(r&&!geos.has(key))geos.set(key,new RoundedBoxGeometry(w,h,d,1,r))
 let o=mesh(p,r?geos.get(key):cube,f,x,y,z)
 if(!r)o.scale.set(w,h,d)
 return o
}
function cyl(p,f,x,y,z,r,h,top=r){
 return mesh(p,new T.CylinderGeometry(top,r,h,14),f,x,y,z)
}
// Bake rigid details into one colored mesh per moving part.
const paint=new T.MeshLambertMaterial({vertexColors:true})
const sceneryTiles=[]
const sprout=new T.SphereGeometry(1,5,3)
function bake(p,tiled=false){
 const batches=new Map()
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{
  if(!o.isMesh)return
  const source=tiled&&o.geometry===small?sprout:o.geometry
  const g=source.clone()
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  const a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)o.material.color.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  const key=tiled?Math.floor(o.matrixWorld.elements[12]/8)+','+Math.floor(o.matrixWorld.elements[14]/8):0
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(g)
 })
 p.clear()
 for(const list of batches.values()){
  const o=new T.Mesh(mergeGeometries(list),paint)
  o.castShadow=o.receiveShadow=true;p.add(o)
  if(tiled){
   o.geometry.computeBoundingBox()
   sceneryTiles.push(o)
  }
 }
}
const land=group(world)
box(world,0x9fda71,0,-.19,-26,236,.36,200).castShadow=false
function flower(p,x,y,z,f,s){
 let a=group(p,x,y,z)
 a.scale.setScalar(s)
 for(let i=0;i<5;i++)ball(a,f,Math.cos(i*1.257)*.6,0,Math.sin(i*1.257)*.6,.47,.28,.47)
 ball(a,gold,0,.17,0,.4,.3,.4)
 return a
}
const walls=[]
// Trunks block walkers and wheels. Flying mounts can clear them.
function trunk(x,z,r){
 if(z+r+.65>=-80&&Math.abs(x)<=86)wall(x,z,2*r,2*r,2)
}
function tree(x,z,s,parent=land){
 trunk(x,z,.32*s)
 const a=group(parent,x,0,z);a.scale.setScalar(s)
 cyl(a,wood,0,1,0,.32,2,.21)
 const color=[0x5abc77,0x77c852,0xffa4b2,0x41b291][Math.floor(rnd()*4)]
 for(let i=0;i<5;i++)ball(a,color,Math.cos(i*1.57)*.57,2.1+rnd()*.42,Math.sin(i*1.57)*.6,.93,1,.95)
 ball(a,color,0,3,0,1.04,1.14,1)
 for(let i=0;i<6;i++)ball(a,color===0xffa4b2?0xffd1c7:0xff734a,Math.sin(i*3.9)*1.06,2+rnd()*1.42,.92,.16)
}
for(let i=-6;i<=6;i++){
 tree(i*3+(i===0?5:Math.abs(i)===5?-Math.sign(i)*2:0),-11-rnd()*3,1+rnd()*.7)
 ball(land,0x7fcb96,i*4,0,-91,7,4+rnd()*4,6)
}
for(let [x,z,s] of [[-9,-5.8,1.2],[3.2,-7,1.15],[10,-6,1.1],[-13.7,11.8,.77],[13.7,11.8,.77],[-7,12.8,.85]])tree(x,z,s)
// Collision footprints in world coordinates, expanded by the child's radius.
// Register these before baking scenery, which merges the individual meshes.
function wall(x,z,w,d,height=6,object=null){
 const r=.65
 walls.push({left:x-w/2-r,right:x+w/2+r,back:z-d/2-r,front:z+d/2+r,height,object})
}
function solid(b,y){return y<b.height&&(!b.object||b.object.visible)}
function insideWall(p,b){
 return p.x>b.left&&p.x<b.right&&p.z>b.back&&p.z<b.front
}
// Resolve against the entry face. Keep motion parallel to it for wall sliding.
function clearWalls(p,old=null,y=0){
 for(let pass=0;pass<3;pass++){
  let changed=false
  for(const b of walls){
   if(!insideWall(p,b)||!solid(b,y))continue
   changed=true
   if(old&&old.x<=b.left)p.x=b.left
   else if(old&&old.x>=b.right)p.x=b.right
   else if(old&&old.z<=b.back)p.z=b.back
   else if(old&&old.z>=b.front)p.z=b.front
   else{
    // A newly built tower or a tap inside a building needs a reachable edge.
    const edges=[point(b.left,p.z),point(b.right,p.z),point(p.x,b.back),point(p.x,b.front)]
    let best=Infinity,edge
    for(const v of edges){
     const d=(v.x-p.x)**2+(v.z-p.z)**2
     if(v.z< -80||d>=best||walls.some(w=>solid(w,y)&&insideWall(v,w)))continue
     best=d;edge=v
    }
    if(edge){p.x=edge.x;p.z=edge.z}
    else p.z=b.front
   }
  }
  if(!changed)break
 }
 return p
}
function blocked(a,b,y){
 const dx=b.x-a.x,dz=b.z-a.z
 for(const w of walls){
  if(a.x<=w.left&&b.x<=w.left||a.x>=w.right&&b.x>=w.right||
     a.z<=w.back&&b.z<=w.back||a.z>=w.front&&b.z>=w.front||!solid(w,y))continue
  const x1=dx?(w.left-a.x)/dx:-Infinity,x2=dx?(w.right-a.x)/dx:Infinity
  const z1=dz?(w.back-a.z)/dz:-Infinity,z2=dz?(w.front-a.z)/dz:Infinity
  if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<Math.min(1,Math.max(x1,x2),Math.max(z1,z2)))return true
 }
 return false
}
// Only blocked walks need a detour. Link visible corners once per castle stage.
const pathsByHeight=new Map()
function corners(y){
 const key=walls.map(b=>solid(b,y)?1:0).join('')
 if(pathsByHeight.has(key))return pathsByHeight.get(key)
 if(pathsByHeight.size>=6)pathsByHeight.delete(pathsByHeight.keys().next().value)
 const nodes=[]
 for(const w of walls)if(solid(w,y)){
  for(const x of [w.left-.16,w.right+.16])for(const z of [w.back-.16,w.front+.16]){
   const v=point(x,z)
   if(z< -80||z>56||Math.abs(x)>86||walls.some(b=>solid(b,y)&&insideWall(v,b)))continue
   const item={v,links:[]}
   for(const other of nodes)if(!blocked(v,other.v,y)){
    item.links.push(other);other.links.push(item)
   }
   nodes.push(item)
  }
 }
 pathsByHeight.set(key,nodes)
 return nodes
}
function waypoint(start,end,y=0){
 if(!blocked(start,end,y))return end
 const nodes=corners(y)
 for(const n of nodes){
  n.cost=blocked(start,n.v,y)?Infinity:start.distanceTo(n.v)
  n.score=n.cost+n.v.distanceTo(end)
  n.first=n.v;n.done=false
 }
 while(true){
  let best=null
  for(const n of nodes)if(!n.done&&n.score<(best?.score??Infinity))best=n
  if(!best)return end
  if(!blocked(best.v,end,y))return best.first
  best.done=true
  for(const n of best.links){
   const cost=best.cost+best.v.distanceTo(n.v)
   if(cost<n.cost){n.cost=cost;n.score=cost+n.v.distanceTo(end);n.first=best.first}
  }
 }
}
function fence(x,z,n,angle=0){
 wall(x+Math.cos(angle)*n*.8,z-Math.sin(angle)*n*.8,angle ? .27 : n*1.6+.25,angle ? n*1.6+.25 : .27,1.3)
 let a=group(land,x,0,z);a.rotation.y=angle
 for(let i=0;i<=n;i++){
  box(a,0xecad69,i*1.6,.59,0,.25,1.18,.24,.045)
  box(a,cream,i*1.6,1.19,0,.31,.13,.32,.04)
 }
 for(let y of [.39,.88])box(a,0xffcb87,n*.8,y,.03,n*1.6,.19,.14)
}
fence(2,-5.4,7);fence(-13.2,-5,2,-pi/2);fence(13.2,-5,1,-pi/2)
fence(-13.2,11,7);fence(2,11,7)
for(const side of [-1,1])fence(side*13.2,7.8,2,-pi/2)
function barn(){
 wall(-5.75,-6.29,5.1,4.22)
 const a=group(land,-5.75,0,-6.45)
 const red=0xe85950
 box(a,red,0,1.54,0,5,3.08,3.9,.07)
 for(let i=-9;i<=9;i++)box(a,i%2?0xd94b49:red,i*.26,1.54,1.96,.24,3.08,.07)
 for(let i=-1;i<=1;i+=2){
  box(a,white,2.43*i,1.55,2,.18,3.1,.18)
  box(a,wood,i*.69,1.11,2.07,1.35,2.22,.15)
  for(let k=0;k<5;k++)box(a,0xc17543,i*(.17+.26*k),1.12,2.16,.235,2.12,.05)
  box(a,cream,i*1.39,1.18,2.22,.16,2.36,.12)
  box(a,cream,i*.67,1.08,2.24,.13,2.48,.1).rotation.z=-i*.54
  ball(a,dark,.23*i,1.3,2.33,.074)
  box(a,white,i*1.93,1.79,2.06,.72,.98,.12)
  box(a,teal,i*1.93,1.79,2.14,.56,.8,.06)
  box(a,white,i*1.93,1.79,2.18,.06,.8,.06)
  box(a,white,i*1.93,1.79,2.18,.56,.06,.06)
 }
 box(a,cream,0,2.32,2.23,3.08,.21,.17)
 box(a,cream,0,1.14,2.25,.1,2.26,.1)
 const shape=new T.Shape()
 shape.moveTo(-2.5,0);shape.lineTo(0,1.95);shape.lineTo(2.5,0)
 mesh(a,new T.ExtrudeGeometry(shape,{depth:3.9,bevelEnabled:false}),red,0,3,-1.95)
 for(let i of [-1,1]){
  const roof=group(a,1.39*i,4,0);roof.rotation.z=-i*.66
  box(roof,0x266780,0,0,0,3.64,.23,4.8,.075)
  for(let k=0;k<9;k++)box(roof,teal,0,.13,-2.12+k*.53,3.65,.09,.47,.04)
  box(roof,white,0,0,2.42,3.68,.26,.14,.04)
 }
 box(a,white,0,3,2.04,5.1,.18,.15)
 ball(a,cream,0,3.61,2,.49,.49,.1)
 ball(a,teal,0,3.61,2.07,.37,.37,.1)
 box(a,white,0,3.61,2.17,.08,.76,.07);box(a,white,0,3.61,2.17,.76,.08,.07)
}
barn()
wall(6.9,-7,2.65,2.65)
cyl(land,cream,6.9,1.9,-7,1.32,3.8,.85)
cyl(land,0xe56859,6.9,4.37,-7,1.24,1.52,0)
box(land,wood,6.9,.77,-5.81,.77,1.54,.22,.1)
const sails=group(world,6.9,3.49,-5.65)
for(let i=0;i<4;i++){
 let a=group(sails);a.rotation.z=i*pi/2
 box(a,wood,0,1.14,0,.13,2.28,.16)
 box(a,white,.25,1.53,0,.42,1.48,.12,.05)
 box(a,0xf59b63,.25,2.13,.07,.42,.15,.06)
}
ball(sails,gold,0,0,.08,.29);bake(sails)
function trail(x,z,w,d){
 ball(land,0xf9d59b,x,.002,z,w,.027,d).castShadow=false
}
for(let i=0;i<23;i++){
 let z=i*.7-5,x=-5.75+Math.min(5.7,i*.45)
 trail(x,z,1.42,1.13)
 for(let s of [-1,1])ball(land,0xffebbd,x+(rnd()-.5)*2,.035,z+.28*s,.08+rnd()*.15,.018,.095)
}
const pond=group(land,8,0,1.12)
ball(pond,0xf7cf93,0,.01,0,2.54,.09,2.87)
ball(pond,0x52d7df,0,.075,0,2.29,.095,2.6)
for(let i=0;i<19;i++){
 let a=i*2.4
 ball(pond,0xa7f7eb,Math.sin(a)*1.85,.174,Math.cos(a)*1.87,.24,.01,.04)
 if(i%3===0)ball(pond,0x60b967,Math.sin(a)*1.57,.19,Math.cos(a)*1.63,.34,.042,.28)
}
flower(pond,-1.18,.25,-1.1,pink,.27)
for(let i=0;i<400;i++){
 let x=rnd()*26-13,z=rnd()*17-6
 if(Math.abs(x-Math.min(0,-5.75+(z+5)*.64))<1.6||Math.hypot(x-8,z-1.3)<2.86)continue
 if(i%4===0)flower(land,x,.091,z,[white,gold,pink,0xc58afc][Math.floor(rnd()*4)],.11+rnd()*.1)
 else for(let k=-1;k<2;k++)ball(land,i%3?0x77c359:0xbde75d,x+k*.09,.066,z,.045,.12,.045).rotation.z=-k*.51
}
for(let i=0;i<30;i++){
 let x=rnd()*26-13,z=i<18?-5.5:11
 if(Math.abs(x)<2||x<-3&&z<0)continue
 ball(land,i%2?0x51b777:0x73c653,x,.29,z,.69,.62,.72)
}
bake(land,true)
const sides=[-1,1]

const places=['Rancho de Unicórnios','Floresta de Cristal','Cidade das Flores','Campo de Flores','Piquenique','Praia das Conchas','Ilha do Farol','Ilha Coral','Ilha Pirata','Mar Azul','Montanha de Neve','Bosque das Fadas','Base dos Heróis','Savana Selvagem','Lago das Lanternas','Mata das Copas','Vale da Lua','Parque do Sol','Campinho','Colinas do Vento','Trilha das Araucárias','Escola']
const forest=group(world),city=group(world)
function pine(x,z,s){
 trunk(x-32,z-30,.31*s)
 const g=group(forest,x,0,z);g.scale.setScalar(s)
 cyl(g,wood,0,1,0,.24,2)
 for(let j=0;j<3;j++)cyl(g,[0x247f79,0x2d9a7c,0x60c68c][j],0,1.85+j*.91,0,1.47-j*.21,2.15,.04)
}
function crystal(x,z,s){
 const g=group(forest,x,0,z);g.scale.setScalar(s)
 for(let j=-1;j<=1;j++){
  let a=group(g);a.rotation.z=j*.48
  let f=[0x67e7ed,0xb883fc,0xff8dca][j+1],h=j?1:1.7
  cyl(a,f,0,h/2,0,.24,h,.27)
  cyl(a,f,0,h+.28,0,.27,.56,0)
 }
}
box(forest,0x71c897,0,-.055,-1,24,.1,18)
for(let j=-7;j<=7;j++){
 pine(j*2,-7-rnd()*3,1+rnd()*.84)
 pine(j===7?12:j*2+1,-12,.9+rnd()*1.5)
 if(j%2===0)crystal(j*1.4,-5.7,1+rnd()*.7)
}
for(let s of sides)for(let i=-3;i<=4;i++){
 if(s===1&&i>=-2&&i<=3)continue
 if(s===-1&&i===3)continue
 pine((10.5+rnd()*2)*s,i*2,.85+rnd()*.5)
 if(i%2===0)crystal(s*9.18,i*2,.87)
}
for(let j=0;j<120;j++){
 let x=rnd()*20-10,z=rnd()*13-6
 if(Math.abs(x)<7&&Math.abs(z)<4)continue
 if(j%4===0){
  cyl(forest,white,x,.21,z,.14,.42,.09)
  ball(forest,j%8?pink:0x9954cf,x,.42,z,.31,.19,.31)
  ball(forest,white,x,.563,z+.12,.061)
 }else flower(forest,x,.07,z,j%2?white:gold,.16)
}
for(let i=-8;i<9;i++)ball(forest,0xcbe795,i*1.2,.01,Math.sin(i*.47),1.39,.044,1.23)
bake(forest,true)
const sparks=group(world)
for(let j=0;j<34;j++)ball(sparks,0xffff96,rnd()*18-9,rnd()*2+.6,rnd()*10-5,.048)
bake(sparks)
box(city,0xffd6ae,0,-.055,0,22,.1,14)
for(let j=-6;j<=6;j++)for(let k=-7;k<=7;k++){
 box(city,(k+j)%2?0xffeaca:0xffe1b9,k*1.47+j%2*.73,.006,j*1.09,1.42,.025,1.04)
}
function shop(x,z,angle,i){
 // City geometry is local to its parent at x=32.
 wall(32+x+(angle?-.34:0),z-30+(angle?0:.34),angle?4.5:3.94,angle?3.94:4.5)
 const g=group(city,x,0,z)
 g.rotation.y=angle
 const f=[0xf38492,0x41b4bd,0xc99af6,0xffac50][i%4],h=4+i%3*.56
 box(g,f,0,h/2,0,3.84,h,3.8,.09)
 box(g,white,0,h,0,4.08,.22,4)
 box(g,0x575581,0,h+.29,0,3.74,.46,3.78,.13)
 box(g,wood,0,1,1.94,.96,2,.08)
 ball(g,gold,.29,1,2,.076)
 for(let s of sides){
  for(let y of [1.17,h-.86]){
   box(g,white,1.14*s,y,1.94,1.03,1.29,.16)
   box(g,0x5894b2,1.14*s,y,2.03,.87,1.13,.08)
   box(g,white,1.14*s,y,2.09,.079,1.12,.05)
   box(g,white,1.14*s,y,2.09,.86,.079,.05)
  }
  box(g,wood,1.14*s,.47,2.18,1.01,.29,.42)
  for(let j=-1;j<=1;j++)flower(g,1.14*s+j*.29,.7,2.28,j?pink:gold,.17).rotation.x=.76
 }
 for(let j=-4;j<=4;j++){
  const tint=j%2?white:f
  box(g,tint,j*.416,2.21,2.33,.42,.15,.93).rotation.x=.35
  ball(g,tint,j*.416,2,2.74,.213,.19,.099)
 }
}
for(let i=-3;i<=3;i++)shop(i*4.18,-7.62,0,i+4)
for(let s of [1])for(let j=0;j<4;j++)if(j===0||j===3)shop(s*12,-3.2+4.3*j,-s*pi/2,j)
for(let x of [-7,-2,2,7]){
 cyl(city,0x52466d,x,1.35,-4.75,.082,2.7)
 ball(city,0xfff398,x,2.8,-4.75,.253,.35,.253)
 cyl(city,0x52466d,x,3.19,-4.75,.36,.26,.025)
}
for(let j=0;j<17;j++){
 let x=j-8,y=4.85+.92*Math.cos(j*.78)
 ball(city,dark,x,y,-4.25,.56,.028,.028).rotation.z=-.62*Math.sin(j*.78)
 cyl(city,[pink,gold,teal][j%3],x,y-.26,-4.25,0,.56,.33)
}
bake(city,true)
// All landmarks use world space. The two paths meet at three crossroads.
const stops=[[0,2],[-32,-28],[32,-28],[0,19],[-32,19],[32,19],[-32,49],[0,49],[32,49],[64,-62],[64,19],[-64,-62],[-64,19],[-64,-28],[-32,-62],[0,-62],[32,-62],[64,-28],[0,-28],[32,2]]
forest.position.set(-32,0,-30)
city.position.set(32,0,-30)
sparks.position.z=-30
const starSpots=[[-16,5],[16,5],[0,12],[-16,19],[16,19]]
const sections=[]
for(let side=-2;side<=2;side++){
 const g=group(world),cx=side*17
 sections.push(g)
 for(let row of [5,19]){
  for(let i=-8;i<=8;i++){
   const x=cx+i
   if(Math.abs(x)>33)continue
   ball(g,0xfad394,x,.017,row,1.27,.034,1.14)
   for(let k=0;k<2;k++)ball(g,0xffedb2,x+rnd()-.5,.054,row+rnd()*1.6-.8,.114,.012,.057)
  }
 }
 if(side%2===0){
  const x=side*16
  for(let z=6;z<=19;z++){
   ball(g,0xfad394,x,.016,z,1.12,.034,1.31)
  }
  for(let z of [5,19]){
   const sign=group(g,x===0&&z===5?4.55:x===32&&z===5?23.44:x-1.63,0,z-1.44)
   cyl(sign,wood,0,.76,0,.082,1.5)
   for(let j of [-1,1]){
    let arrow=group(sign,0,1.22+j*.21,0)
    box(arrow,j===1?0xef7590:teal,0,0,0,1.15,.355,.172,.04)
    cyl(arrow,j===1?0xef7590:teal,j*.648,0,0,.31,.38,.01).rotation.z=-j*pi/2
    flower(arrow,0,0,.11,white,.125).rotation.x=pi/2
   }
  }
 }
 // Small repeating clusters leave room to run on either side of the paths.
 for(let i=0;i<53;i++){
  let x=cx+rnd()*16-8,z=rnd()*29-4
  if(z<8&&(Math.abs(x)<12||Math.abs(x)>21)||Math.abs(z-5)<1.4||Math.abs(z-19)<1.45||Math.abs(x)<1.5||Math.abs(Math.abs(x)-32)<1.5)continue
  if(i%3)flower(g,x,.09,z,[pink,0xb390fe,gold,white][i%4],.15+rnd()*.14)
  else for(let j=-1;j<=1;j++)ball(g,0x6dc559,x+.14*j,.12,z,.072,.21,.075).rotation.z=-j*.6
 }
 for(let j=-3;j<=3;j++){
  const x=cx+j*2.65
  if(Math.abs(x)>10&&Math.abs(x)<23){
   const h=3+rnd()*3,size=1+rnd()*.5
   if(Math.abs(Math.abs(x)-16)>4){
    ball(g,0x78bd84,x,0,-11,3.1,h,4.6)
    wall(x,-11,5.9,7.9,h)
    tree(x,-6.8,size,g)
   }
  }
 }
 for(let j=0;j<3;j++){
  let x=cx-6+j*5
  if(Math.abs(x)>2&&Math.abs(x)<29)tree(x,10+rnd()*3,.7+rnd()*.27,g)
 }
 bake(g,true)
}
const shore=group(world)
ball(shore,0xffe1a1,34,0,20,12,.059,8.7)

for(let i=0;i<32;i++){
 let x=21+rnd()*27,z=24+rnd()*7
 ball(shore,0x98f6f9,x,.082,z,.43+rnd(),.027,.11)
}
for(let x of [24,38]){
 trunk(x,16,.23)
 let g=group(shore,x,0,16)
 cyl(g,wood,0,1.77,0,.226,3.6,.153)
 for(let j=0;j<8;j++){
  const branch=group(g,0,3.51,0);branch.rotation.y=j*pi/4
  ball(branch,j%2?0x2dba88:0x65cb62,1.05,0,0,1.34,.17,.46).rotation.z=-.23
 }
 for(let j of sides)ball(g,wood,j*.25,3.14,.2,.223)
}
for(let i=0;i<13;i++){
 const a=group(shore,24+i*1.4,.09,20.4+Math.sin(i*5)*.27)
 for(let j=-2;j<=2;j++)ball(a,i%2?pink:white,.07*j,.03,0,.074,.07,.21).rotation.y=-j*.27
}
bake(shore,true)
const picnic=group(world)
for(let x=-4;x<=4;x++)for(let z=-2;z<=2;z++)box(picnic,(x+z)%2?0xff8596:white,-32+x*.51,.03,16+z*.51,.51,.06,.51)
box(picnic,wood,-32,.34,15.66,1.44,.58,.89,.12)
for(let j=0;j<8;j++)ball(picnic,j%3?0xfe4452:gold,-32+Math.cos(j)*.51,.66,15.66+Math.sin(j)*.27,.17)
for(let x of [-39,-36,-28,-24])tree(x,14,1,picnic)
bake(picnic,true)
const garden=group(world)
for(let j=0;j<16;j++){
 let x=2.5+j%8*1.32,z=16.25+Math.sin(j*4)*1.05
 for(let s of sides){
  const h=1.21+rnd()*.66
  cyl(garden,0x479c59,x*s,h*.5,z,.053,h)
  flower(garden,x*s,h,z,j%3?gold:pink,.47).rotation.x=1.13
  ball(garden,0x38ad6d,x*s+.17,h*.54,z,.28,.106,.1).rotation.z=.57
 }
}
bake(garden,true)
const rainbow=group(world,0,0,16.1)
;[0xff6496,0xff965e,0xffe35c,0x49dca9,0x5ea7fc,0xb27ffe].forEach((f,i)=>{
 mesh(rainbow,new T.TorusGeometry(4.9-i*.38,.21,8,42,pi),f,0,.18,0)
})
for(let s of sides)for(let j=-1;j<=1;j++)ball(rainbow,white,s*(4.04+j*.77),.49,0,.99,j?.73:1.27,.89)
bake(rainbow)
const starShape=new T.Shape()
for(let j=0;j<10;j++){
 let a=j*pi/5,r=j%2?.32:.67
 starShape[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
}
starShape.closePath()
const starGeo=new T.ExtrudeGeometry(starShape,{depth:.12,bevelSize:.065,bevelThickness:.065,bevelSegments:2})
const treasures=starSpots.map(([x,z])=>{
 const g=group(world,x,1,z)
 mesh(g,starGeo,0xffcf16,0,0,0)
 for(let s of sides)ball(g,dark,s*.115,0,.202,.047,.072,.031)
 for(let j=0;j<6;j++)ball(g,white,Math.cos(j*1.05)*.85,Math.sin(j*1.05)*.85,0,.046)
 return g
})


const girls=['Alice','Clarinha','Liz','Helo','Maju','Carmen','Theo','Lukas','Davi','Rafa','Leo','Henri','Dudu','Mel','Vicente']
const girlVoices=girls.map((name,i)=>i===1?'clara':name.toLowerCase())
const shorts=i=>i>=6&&i!==13
const duduCut=i=>[9,10,12].includes(i)
const hairFlower=i=>[1,2,4].includes(i)
const longHair=i=>!shorts(i)&&i!==2&&i!==3
const hair=[0xffda61,0x965430,0x18141d,0x43213e,0xffda61],skin=[0xffc398,0xffdbad,0xf3b68b,0xca875e,0xffdbad],dress=[0xe51d40,0x24c7a0,0xffaa22,0xb675f5,0x45afff]
hair.push(0x18141d,0x18141d,0xffda61,0x241f30,0xb67b4e,0x18141d,0x703927,0x24202b,0x18141d,0x493134)
skin.push(skin[0],skin[3],0xffd5ae,0xf6bc95,0xffca99,0xffd4a1,0xfbc8a4,0xffc8a2,0xffae80,0xf7be99)
dress.push(0xe43f82,0x2a9cc5,0xff8935,0x42b370,0xef4944,0x4558d8,0x00a9a4,0xe4a429,0xa263ed,0x6b64cb)
function face(p,y,z,w,i){
 for(let s of sides){
  ball(p,dark,s*w,y,z,.071,.099,.051)
  if(i===1||i===0){
   ball(p,i===1?0x2799f5:0x884927,s*w,y-.005,z+.021,.065,.085,.049)
   ball(p,0x271d32,s*w,y+.01,z+.057,.034,.052,.022)
  }
  ball(p,white,s*w-.018,y+.04,z+(i===1||i===0?.073:.043),.023)
  ball(p,0xff8996,s*(w+.095),y-.115,z-.06,.085,.042,.035)
 }
}
function curl(parent,x,y,z,height,loops,radius,thickness,color,phase){
 const points=[]
 for(let j=0;j<=24;j++){
  const u=j/24,a=u*loops*2*pi+phase
  points.push(new T.Vector3(x+radius*Math.sin(a),y-height*u,z+radius*Math.cos(a)))
 }
 mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),32,thickness,7,false),color,0,0,0)
}
function hairstyle(head,i,h){
 ball(head,h,0,.04,-.06,.69,.671,.61)
 if(shorts(i)){
  for(const side of sides)ball(head,h,side*.56,.023,.172,.12,.226,.164)
  if(i===7){
   // Lukas
   ball(head,h,.09,.43,.34,.527,.202,.233).rotation.z=.32
   ball(head,h,-.38,.319,.353,.242,.116,.17).rotation.z=.68
  }else if(duduCut(i)){
   ball(head,h,0,.38,.35,.545,.146,.192)
   for(let k=-1;k<=1;k++)ball(head,h,k*.211,.304,.432,.173,.111,.102).rotation.z=-.28
  }else{
   const side=i%2?1:-1
   ball(head,h,side*.171,.407,.37,.474,.182,.208).rotation.z=side*.36
   ball(head,h,-side*.32,.396,.34,.301,.144,.182).rotation.z=-side*.56
  }
  if(i===8||i===14)for(let j=-1;j<=1;j++)ball(head,h,j*.13,.604,.124,.105,.184,.168).rotation.z=-.49
 }else if(longHair(i)){
  if(i===13){
   for(let j=0;j<12;j++)ball(head,h,.55*Math.cos(j*pi/6),.38+.057*Math.sin(j*3),.42*Math.sin(j*pi/6),.196)
   for(const side of sides)curl(head,side*.57,.19,.16,.85,2.4,.069,.119,h,side)
  }
  ball(head,h,0,-.217,-.297,.661,.69,.34)
  for(const s of sides){
   ball(head,h,s*.299,.381,.339,.393,.195,.18).rotation.z=-s*.46
   const lock=new T.CatmullRomCurve3([
    [.42,.36,.244],[.551,.16,.23],[.566,-.14,.21],
    [.564,-.42,.195],[.523,-.595,.2],[.447,-.66,.226]
   ].map(([x,y,z])=>new T.Vector3(s*x,y,z)))
   mesh(head,new T.TubeGeometry(lock,28,.123,12,false),h,0,0,0)
   ball(head,h,s*.447,-.66,.226,.123)
   ball(head,h,s*.54,-.166,-.046,.161,.604,.266)
  }
 }else if(i===2||i===3){
  const accent=i===2?0x302837:0x633451
  for(let j=0;j<14;j++){
   let a=j*pi/7
   ball(head,j%3?h:accent,.53*Math.sin(a),.35+.044*Math.sin(3*a),.421*Math.cos(a),.203)
   if(Math.cos(a)<.3)ball(head,h,.61*Math.sin(a),-.012,.54*Math.cos(a),.221)
  }
  for(let s of sides){
   for(let j=0;j<3;j++){
    curl(head,s*(.568+.053*j),.164,.266-.178*j,i===2?.86:.63,2.3,.074,.113,j===1?accent:h,s*2+j)
   }
   if(i===3){
    for(let j=0;j<8;j++){
     let a=j*pi/4
     ball(head,j%3?h:accent,s*(.523+.165*Math.cos(a)),.475+.165*Math.sin(a),-.16,.165)
    }
    ball(head,h,s*.52,.47,-.255,.278)
   }
  }
  if(i===2)for(let j=-2;j<=2;j++)curl(head,j*.218,.2,-.536,.979,2.2,.1,.141,j%2?h:accent,j)
 }
}
function shirt(g,f){
 cyl(g,f,0,.753,0,.35,.52,.252)
 cyl(g,white,0,.651,0,.334,.077,.322)
 ball(g,gold,0,.824,.291,.072)
 for(const side of sides)box(g,0x364980,side*.17,.452,0,.34,.234,.444,.067)
}
function girl(i){
 let root=group(world),seat=group(root),body=group(seat),head=group(body,0,1.51,0),legs=[],arms=[]
 const baseDress=group(body)
 let f=dress[i],h=hair[i],k=skin[i]
 hairstyle(head,i,h)
 ball(head,k,0,-.061,.096,.602,.545,.524)
 face(head,-.052,.579,.227,i)
 for(let j=-6;j<=6;j++){
  const u=j/6,x=.128*u,y=-.238+.063*u*u
  const z=.096+.524*Math.sqrt(1-(x/.602)**2-((y+.061)/.545)**2)
  ball(head,0x982f3c,x,y,z,.018,.018+.035*(1-u*u),.017)
  if(Math.abs(j)<6)ball(head,white,x,y+.012,z+.014,.015,.012+.009*(1-u*u),.012)
 }
 if(i===0){
  cyl(baseDress,f,0,.788,0,.31,.47,.236)
  cyl(baseDress,0xf34251,0,.485,0,.476,.29,.3)
  cyl(baseDress,f,0,.565,0,.461,.234,.285)
  cyl(baseDress,0xb9133b,0,.689,0,.317,.05)
  for(let j=0;j<14;j++){
   const pleat=group(baseDress);pleat.rotation.y=j*pi/7
   ball(pleat,f,0,.516,.377,.089,.177,.054).rotation.x=-.55
  }
 }else{
  if(shorts(i)){
   shirt(baseDress,f)
  }else{
  if(hairFlower(i))flower(head,-.44,.336,.525,white,.153).rotation.x=1.08
  cyl(baseDress,f,0,.71,0,.422,.59,.241)
  cyl(baseDress,white,0,.427,0,.427,.083,.405)
  ball(baseDress,gold,0,.79,.31,.084)
  }
 }
 bake(head);bake(baseDress)
 for(let s of sides){
  let arm=group(body,s*.3,.88,0),leg=group(seat,s*.175,.474,0)
  arm.rotation.z=s*.33
  ball(arm,i===0?k:f,0,-.116,0,.135,.185,.138)
  ball(arm,k,0,-.308,0,.112,.138,.116)
  ball(leg,i===0||shorts(i)?k:white,0,-.19,0,.123,.212,.122)
  ball(leg,shorts(i)?f:i===0?0x3bbfb9:wood,0,-.345,.054,.155,.13,.205)
  if(i===0)for(let x of [-.05,.05])ball(leg,0x196367,x,-.26,.184,.019)
  bake(leg);bake(arm);legs.push(leg);arms.push(arm)
 }
 root.visible=false
 return {root,head,body,legs,arms,seat,baseDress,shorts:shorts(i)}
}
const models=girls.map((_,i)=>girl(i))
const horse=8
const species=['Unicórnio','Pégaso','Dinossauro','Dragão','Raposa lunar','Coelho alado','Unicórnio alado','Dragão do mar','Cavalo'],names=['Estrela','Nuvem','Pipoca','Faísca','Lua','Algodão','Amora','Trovão','Canela']
const secondTags=new Map()
function pet(id,x,z,golden=false){
 const i=id===6||id===horse?0:id===7?3:id
 const root=group(world,x,0,z),body=group(root),head=group(body,0,1.48,.56),wings=[],feet=[]
 const f=golden?0xffce43:id===horse?0xce8450:id===6?0xffbadd:id===7?0x6ee4d2:[0xffeefb,0xaadfff,0x75db92,0xc299ff,0xff984b,0xffc7e6][i],m=id===horse?0x633630:[0xfc76b2,0x568bea,0x218f78,0x8050c9,0xffdea8,0x9587fa][i]
 ball(body,f,0,.86,0,.61,.59,.86)
 ball(body,white,0,.79,.43,.49,.46,.45)
 ball(head,f,0,0,0,.69,.658,.645)
 face(head,.036,.58,.293)
 if(i<4)ball(head,i<2?0xffcccf:0xffefb3,0,-.218,.58,.448,.264,.296)
 for(let s of sides){
  if(i<4)ball(head,i<2?0xc97085:wood,s*.154,-.162,.853,.038,.048,.023)
  if(i<2){
   ball(head,f,s*.435,.492,-.036,.157,.332,.134).rotation.z=-s*.37
   ball(head,pink,s*.45,.55,.063,.085,.185,.042).rotation.z=-s*.37
  }
 }
 if(i<2){
  for(let j=0;j<5;j++){
   let color=golden?(j%2?0xff9320:0xfff1a4):id===horse?(j===2?0xffead0:m):i===0?[pink,0xffae67,0xffdf60,0x50d7bb,0xa085ea][j]:j%2?m:white
   ball(head,color,(j-2)*.143,.471,.3-Math.abs(j-2)*.05,.192,.19,.234)
   ball(body,color,(j-2)*.105,.75+.084*Math.cos(j),-.959,.145,.442,.377).rotation.x=.57
   ball(body,color,0,1.71-j*.12,.05-j*.116,.185,.214,.236)
  }
  if(!i&&id!==horse)cyl(head,gold,0,.825,.235,.158,.762,.01).rotation.x=.27
 }else if(i>=4){
  for(let s of sides){
   ball(head,white,s*.104,-.17,.59,.165,.129,.118)
   if(i===4){
    cyl(head,f,s*.427,.591,0,.245,.64,.008).rotation.z=-s*.32
    cyl(head,0x79375c,s*.441,.608,.107,.137,.376,.003).rotation.z=-s*.32
   }else{
    ball(head,f,s*.292,.766,0,.172,.56,.144).rotation.z=-s*.22
    ball(head,pink,s*.307,.808,.073,.103,.418,.082).rotation.z=-s*.22
   }
  }
  ball(head,dark,0,-.115,.709,.075,.058,.045)
  if(i===4){
   ball(head,gold,0,.26,.602,.102,.141,.039)
   for(let j=-1;j<=1;j++){
    const tail=group(body,0,.64,-.57);tail.rotation.y=j*.81
    ball(tail,f,0,.37,-.52,.236,.308,.67).rotation.x=.62
    ball(tail,white,0,.692,-.94,.175,.212,.306).rotation.x=.62
   }
  }else ball(body,white,0,.876,-.87,.319)
 }else{
  for(let j=0;j<7;j++)ball(body,m,0,2.067-j*.22,.25-j*.205,.13,.213,.21)
  for(let j=0;j<8;j++)ball(body,f,0,.805-.38*Math.sin(j*.33),-.55-j*.154,.4-j*.038)
  if(i===3)for(let s of sides)cyl(head,gold,s*.386,.627,0,.144,.53,.015).rotation.z=-s*.34
 }
 bake(head)
 // Keep the head independent for feeding and affectionate nods.
 body.remove(head);bake(body);body.add(head)
 for(let s of sides){
  if(id===6||i===1||i===3||i===5){
   let wing=group(body,.434*s,1.15,0)
   for(let k=0;k<4;k++)ball(wing,i===1?white:m,s*(.42-k*.058),.24-k*.101,-.297+k*.168,.53-k*.044,.147,.136).rotation.z=s*(.61-k*.15)
   bake(wing);wings.push(wing)
  }
  for(let b of sides){
   let leg=group(body,s*.353,.659,b*.429)
   ball(leg,f,0,-.267,0,.182,.342,.185)
   ball(leg,i<2?m:0xffecac,0,-.521,.034,.197,.143,.225)
   bake(leg);feet.push(leg)
  }
 }
 const crown=group(head,0,.4,.446)
 for(let j=-2;j<=2;j++)flower(crown,j*.195,-j*j*.031,-j*j*.034,j%2?gold:white,.13).rotation.x=1
 bake(crown)
 const tag=document.createElement('div')
 tag.className='tag';$('tags').append(tag)
 tag.onclick=e=>e.currentTarget.second?secondPet(id):visit(id)
 root.rotation.y=x<0?.68:-.5
 return {root,head,feet,wings,body,tag,crown,i:id,x,z}
}
const home=[[-9,1],[.3,-3.2],[10,7.8],[-10,7.8],[-5,7.6],[5,7.6],[11.5,-.9],[-.1,8.8],[3.3,.3]]
// Locations of free animals and eggs before the children bring them home.
const discovery=[[-5,18],[5,-26],[-59,14],[-27,-61],[-34,-29.7],[34,-29.7],[70,12],[-59,-27]]
const pets=home.map(([x,z],i)=>pet(i,x,z))
const yard=farmyard({T,world,group,ball,cyl,bake,turn,blocked,pets,models})
const egg=group(world,discovery[3][0],0,discovery[3][1])
ball(egg,wood,0,.16,0,.62,.18,.55)
for(let i=0;i<11;i++)ball(egg,gold,.48*Math.cos(i*.571),.23,.43*Math.sin(i*.571),.17,.128,.15)
ball(egg,0xe3c2ff,0,.638,0,.405,.555,.405)
for(let i=0;i<8;i++)ball(egg,0x9962d4,.346*Math.sin(i*2.4),.54+.17*Math.sin(i*4),.35*Math.cos(i*2.4),.084)
bake(egg)
const duck=group(world)
ball(duck,white,0,.33,0,.29,.22,.41);ball(duck,white,0,.6,.23,.233)
ball(duck,gold,0,.55,.47,.148,.066,.124)
for(let s of sides)ball(duck,dark,s*.142,.652,.397,.031)
bake(duck)
const icons={
 flower:'<g fill="#ff7994">'+Array.from({length:5},(_,i)=>'<ellipse cx="16" cy="8" rx="6" ry="7" transform="rotate('+i*72+' 16 16)"/>').join('')+'</g><circle cx="16" cy="16" r="6" fill="#ffda50"/>',
 heart:'<path fill="#ff627f" d="M16 29C-13 10 8-5 16 8C24-5 45 10 16 29"/>',
 zoom:'<g stroke="#754854" stroke-width="3" fill="none"><circle cx="13" cy="13" r="9"/><path d="M20 20L29 29M8 13H18M13 8V18"/></g>',
 music:'<path fill="#754854" d="M10 6L28 2V23a6 5 0 1 1-3-4V10L13 13V26a6 5 0 1 1-3-4Z"/>',
 apple:'<path fill="#55ae56" d="M16 10Q16 0 27 2Q23 11 16 10"/><path fill="#ed4b5d" d="M16 10C-5 0 3 35 16 29C29 35 37 0 16 10"/>',
 brush:'<path stroke="#805146" stroke-width="5" d="M4 28L20 12"/><rect x="12" y="2" width="16" height="22" rx="7" fill="#b27949" transform="rotate(40 20 13)"/><circle cx="20" cy="13" r="6" fill="#fff3d6"/>',
 ball:'<circle cx="16" cy="16" r="14" fill="#6b9aff"/><path fill="none" stroke="white" stroke-width="5" d="M6 6Q22 16 6 26M26 6Q10 16 26 26"/>'
}
function svg(s){return '<svg viewBox="0 0 32 32">'+s+'</svg>'}
const icon=k=>svg(icons[k]),hex=n=>'#'+n.toString(16).padStart(6,'0')
function portrait(i){
 const h=hex(hair[i])
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 let art=circle(16,15,14,h)
 if(i===3)for(let s of sides)art+=circle(16+s*10,6,5.6,h)
 if(longHair(i))art+='<rect x="3" y="14" width="26" height="17" rx="7" fill="'+h+'"/><path d="M8 32Q16 21 24 32" fill="'+hex(dress[i])+'"/>'
 art+=circle(16,18,11,hex(skin[i]))
 art+='<path fill="'+h+'" d="M4 17Q15 14 16 7Q19 13 29 16L23 4H10Z"/>'
 if(longHair(i)){
  art+='<path fill="'+h+'" d="M3 12Q8 9 7 18Q6 25 9 28Q2 29 3 12M29 12Q24 9 25 18Q26 25 23 28Q30 29 29 12"/>'
 }else if(i===2||i===3){
  for(let s of sides)for(let j=0;j<5;j++){
   art+=circle(16+s*(11+Math.sin(j*2)),13+3.4*j,2.82,h)
  }
  for(let j=0;j<7;j++)art+=circle(5.8+3.4*j,10+Math.sin(j*3),3.15,h)
 }
 if(i===13){
  for(const side of sides)for(let k=0;k<5;k++)art+=circle(16+side*11,12+k*3.7,2.9,h)
  for(let k=0;k<6;k++)art+=circle(6+4*k,8+Math.sin(k),3.75,h)
 }
 if(i===7)art+='<path fill="'+h+'" d="M4 15Q18 14 24 5L11 4Z"/>'
 if(duduCut(i))art+='<path fill="'+h+'" d="M5 12L11 14V12L17 14V12L23 14L27 11L22 6H9Z"/>'
 if(shorts(i))art+='<path d="M6 32Q16 23 26 32" fill="'+hex(dress[i])+'"/>'
 else if(hairFlower(i)){
  for(let k=0;k<5;k++)art+=circle(8+2.25*Math.cos(k*1.257),9+2.25*Math.sin(k*1.257),1.72,'white')
  art+=circle(8,9,1.5,hex(gold))
 }
 for(let x of [11.5,20.5]){
  art+=circle(x,18.6,i===1?2.14:1.68,i===1?'#168bea':'#44233a')
  if(i===1)art+=circle(x,18.6,1,'#103863')
  art+=circle(x-.37,18,.51,'white')
 }
 return svg(art+'<path d="M12.6 22Q16 29 19.4 22Z" fill="white" stroke="#b14946" stroke-width=".8"/>')
}
$('emblem').textContent='☰'
$('zoom').innerHTML=icon('zoom')
$('music').innerHTML=icon('music')
let data={pasture:1,medals:{},rings:[],safari:[],voice:true,room:[0,0,0,0],looks:girls.map(()=>[0,0,0]),growth:[0,0],finds:[],toy:-1,buddyToy:-1,keysFound:[],chest:false,shells:[],stars:[],friends:[],day:1,care:[0,0,0,0],girl:0,dragon:false}
const originalSlot='rancho-encantado-v1'
const blank=structuredClone(data)
function preparePasture(entry){
 // Legacy saves tracked care for the three starter animals, but not invitations.
 if(entry?.care&&!entry.pasture){
  const known=[0,1,2].filter(i=>data.care[i]||data.dragon||data.day>1)
  data.friends=[...new Set([...data.friends,...known])]
 }
 while(data.care.length<pets.length)data.care.push(0)
 data.pasture=1
}
let storage=originalSlot,atMenu=false,hasSave=false,canStore=true
const slots=new Map()
try{
 for(const name of Object.keys(localStorage)){
  if(name!==originalSlot&&!name.startsWith(originalSlot+'-partida-'))continue
  try{
   const entry=JSON.parse(localStorage.getItem(name))
   if(entry&&girls[entry.girl]&&Array.isArray(entry.care))slots.set(name,entry)
  }catch{}
 }
 const latest=localStorage.getItem('rancho-ultima')
 if(slots.size){
  storage=slots.has(latest)?latest:slots.keys().next().value
  hasSave=true;Object.assign(data,structuredClone(slots.get(storage)))
 }
}catch{canStore=false}
preparePasture(slots.get(storage))
data.looks=girls.map((_,i)=>data.looks[i]||[0,0,0])
function save(){
 if(atMenu)return
 data.position=[player.position.x,player.position.z]
 data.partner=partnerId;data.partnerPosition=duo?[buddyPos().x,buddyPos().z]:null;data.updated=Date.now()
 slots.set(storage,structuredClone(data));hasSave=true
 try{
  localStorage.setItem(storage,JSON.stringify(data))
  localStorage.setItem('rancho-ultima',storage)
 }catch{
  if(canStore)say('O progresso fica só nesta aba.')
  canStore=false
 }
}
// Shared interfaces for touch, keyboard and gamepads.
// Only one voice plays at a time. A new interaction cancels obsolete replies.
const clips=typeof VOICE_BANK==='undefined'?{}:VOICE_BANK
const narrator=new Audio()
const cast={
 noel:['Papai Noel','🎅'],kraken:['Kraken','🐙'],
 carol:['Tia Carol','👩🏻‍🏫'],ju:['Tia Ju','🏄🏽‍♀️'],anna:['Miss Anna Clara','👩🏻‍🏫'],maga:['Magá','👵🏼'],
 ...Object.fromEntries(girlVoices.map((voice,i)=>[voice,[girls[i],i]])),
 lion:['Juba','🦁'],giraffe:['Lili','🦒'],elephant:['Tico','🐘'],
 marina:['Ayla','🧜‍♀️'],bella:['Tia Bela','👩🏻'],estrela:['Estrela','🦄'],nuvem:['Nuvem','🪽'],pipoca:['Pipoca','🦕'],
 faisca:['Faísca','🐲'],lua:['Lua','🦊'],algodao:['Algodão','🐰'],amora:['Amora','🦄'],
 canela:['Canela','🐴'],trovao:['Trovão','🐉'],floco:['Floco','⛄']
}
const castPets=['estrela','nuvem','pipoca','faisca','lua','algodao','amora','trovao','canela']
function reuseLine(key,source,actor){
 if(clips[source])clips[key]=[actor,...clips[source].slice(1)]
}
for(const task of ['food','comb','ball','feed','brush','play','ride'])
 reuseLine('p8'+task,task==='play'?'p6play':'p0'+task,'canela')
for(const i of [0,1,2])for(const line of ['wild','friend'])reuseLine('p'+i+line,'p4'+line,castPets[i])
for(const key of Object.keys(clips))if(key.includes('faisca'))reuseLine(key.replace('faisca','canela'),key,'canela')
for(const id of ['anna','carol','ju','maga'])reuseLine('hug_'+id+'_o','hug_'+id+'_a',id)
reuseLine('meetHorse','welcome','canela')
const balloon=$('speech')
let greeted=false,dialogueToken=0,speechTimer,lastChat=[],talking='',chatOwner=null,lastRegion='',lastRegionAt=0
// The title can play silently before the browser allows sound.
const opening=new Audio()
let openingAt=null,openingPending=true,openingBusy=false,afterOpening=null
function finishOpening(){
 openingBusy=false
 const next=afterOpening
 afterOpening=null
 next?.()
}
opening.onended=opening.onerror=finishOpening
function playOpening(replay=false){
 if(!atMenu||picker.current||book.open||(!replay&&!openingPending))return
 openingAt=performance.now()
 if(!data.voice||!clips.opening){openingPending=false;return}
 openingPending=false
 openingBusy=true
 if(!opening.src)opening.src='data:audio/ogg;base64,'+clips.opening[2]
 else opening.currentTime=0
 opening.play().then(()=>{openingAt=performance.now()}).catch(err=>{
  openingPending=err.name==='NotAllowedError'
  finishOpening()
 })
}
$('replayOpening').onclick=()=>playOpening(true)
function unlockOpening(e){
 if(!openingPending||e.target?.closest?.('#replayOpening'))return
 playOpening()
}
addEventListener('pointerdown',unlockOpening,true)
addEventListener('touchend',unlockOpening,true)
addEventListener('keydown',unlockOpening,true)
function stopChat(){
 afterOpening=null
 dialogueToken++
 clearTimeout(speechTimer)
 narrator.onended=narrator.onerror=null
 narrator.pause()
 balloon.hidden=true
 document.body.classList.remove('talking')
 talking='';chatOwner=null
}
function conversation(...ids){
 const script=ids.filter(id=>clips[id])
 if(!script.length)return
 stopChat()
 greeted=true
 lastChat=script
 const token=dialogueToken
 const modal=document.querySelector('dialog[open]')
 chatOwner=modal
 if(modal)modal.append(balloon)
 else document.body.append(balloon)
 let at=0
 function next(){
  if(token!==dialogueToken)return
  if(at===script.length){
   talking=''
   if(!modal)speechTimer=setTimeout(stopChat,1250)
   return
  }
  const [who,text,audio]=clips[script[at++]]
  const [name,avatar]=cast[who]
  talking=who
  $('actor').innerHTML=typeof avatar==='number'?portrait(avatar):avatar
  $('speaker').textContent=name
  $('words').textContent=text
  $('listen').textContent=data.voice?'↻':'🔇'
  balloon.hidden=false
  document.body.classList.add('talking')
  balloon.classList.toggle('reply',at%2===0)
  const wait=Math.max(1800,text.length*66)
  let done=false
  const finish=(delay=230)=>{
   if(done||token!==dialogueToken)return
   done=true
   speechTimer=setTimeout(next,delay)
  }
  if(!data.voice){finish(wait);return}
  narrator.onended=()=>finish()
  narrator.onerror=()=>finish(wait)
  narrator.src='data:audio/ogg;base64,'+audio
  narrator.play().catch(err=>{
   if(token!==dialogueToken)return
   if(err.name==='NotAllowedError'){
    $('listen').textContent='▶'
    greeted=false
   }
   finish(wait)
  })
 }
 if(openingBusy)afterOpening=next
 else next()
}
function replay(){
 conversation(...lastChat)
}
balloon.onclick=replay
balloon.onkeydown=e=>{
 if(['Space','Enter'].includes(e.code)){e.preventDefault();e.stopPropagation();replay()}
}
document.addEventListener('close',e=>{
 if(e.target===chatOwner&&!chatOwner.open)stopChat()
},true)
const exchanges={
 welcome:['hello','welcome'],menu:['menu','choose'],map:['map','mapGo'],
 house:['house','decorateHint'],closet:['closet','dressHint'],snow:['snow','flakes'],
 fairy:['fairy','wings'],'5':['5','shell']
}
// Explain controls once per visit. Conversations and mission dialogue stay repeatable.
const hintsHeard=new Set()
const controlHints=new Set([...girlVoices,...castPets.flatMap((_,i)=>['p'+i+'ride','p'+i+'fly']),'map','starGuide','star','journal','toysChest','house','closet','hats',
 'seaBoat','friends','savedGames','chooseKid','valleyTrain','trainTrip','treeHome','village',
 'playNotes','magicNotes','learnNotes','duetNotes','fly','shop'])
function speak(id){
 if(!id)return
 if(controlHints.has(id)){
  if(hintsHeard.has(id))return
  hintsHeard.add(id)
 }
 if(id==='snow'||id==='fairy'){
  if(lastRegion===id&&performance.now()-lastRegionAt<15000)return
  lastRegion=id;lastRegionAt=performance.now()
 }
 conversation(...(exchanges[id]||[id]))
}
function greeting(){if(!atMenu&&!greeted)speak('welcome')}
addEventListener('pointerdown',greeting)
addEventListener('keydown',greeting)
const lines=[['três chaves','lastKey'],['chave','key'],['chapéu pirata','gold'],['estrela mágica','star'],['estrela!','star'],['arco-íris','rainbow'],['coroa','love'],['castelo','castle'],['bom dia','day'],['que dia feliz','dayDone']]
function cue(text){
 if(text.startsWith('★'))return speak('star')
 const match=lines.find(([str])=>text.toLowerCase().includes(str))
 if(match)speak(match[1])
}
const girlLine=(id,i=data.girl)=>'g'+i+id
const petLine=(id,i=selected)=>'p'+i+id
const replies=['feed','brush','play']
function petChat(i,first){
 if(wild(i))return conversation(girlLine('invite'),petLine('wild',i))
 const task=[0,1,2].find(k=>!(data.care[i]&(1<<k)))
 if(task===undefined)return speak('full')
 const request=petLine(['food','comb','ball'][task],i)
 if(first){
  conversation(girlLine('ask'),request,...(data.care.some(Boolean)?[]:['hint']))
  return
 }
 const followUp=progress(data.care[i])===1?[girlLine('next'),request]:[request]
 // Let the animal finish its reaction even when the animation ends first.
 if(talking===castPets[i]&&lastChat.length===1)lastChat.push(...followUp)
 else conversation(...followUp)
}
let studio='',companion=-1,duo=false,partnerId=-1,p2Mount=-1
const book=$('book')
function beginBook(title,hint,voice){
 keys={}
 const section=book.open&&!!book.dataset.page
 if(section)book.dataset.page='section'
 else delete book.dataset.page
 $('exit7').textContent=section?'‹ Menu':'Voltar'
 if(chatOwner===book)stopChat()
 $('cards').replaceChildren()
 $('title7').textContent=title
 $('intro7').textContent=hint
 if(!book.open)book.showModal()
 if(book.dataset.page)queueMicrotask(()=>{
  if(book.open)$('cards').querySelector('button')?.focus({preventScroll:true})
 })
 book.scrollTop=0
 speak(voice)
}
function card(symbol,title,fn,sub='',wide=false){
 const b=document.createElement('button')
 b.innerHTML='<i>'+symbol+'</i><span>'+title+(sub?'<small>'+sub+'</small>':'')+'</span>'
 if(wide)b.className='wide'
 b.onclick=fn;$('cards').append(b)
 return b
}
function launch(fn){return ()=>{book.close();fn()}}
const touchLayout=matchMedia('(pointer: coarse)')
function syncMenu(){
 const mobile=touchLayout.matches
 $('emblem').textContent=mobile?'☰':'☰ Menu'
 $('emblem').ariaLabel=mobile?'Menu inicial':'Menu do jogo'
 $('emblem').title=mobile?'Salvar e voltar ao menu inicial':'Menu do jogo (Esc ou V)'
}
touchLayout.addEventListener('change',syncMenu)
syncMenu()
let menuPlayer=0
function gameMenu(j=0){
 if(action||studio||atMenu)return
 if(selected>=0)leave()
 stopChat()
 menuPlayer=j&&duo?1:0
 const id=party()[menuPlayer]
 beginBook('Menu do jogo',duo?'J'+(menuPlayer+1)+' • '+girls[id]:'O que você quer fazer?')
 book.dataset.page='menu'
 $('exit7').textContent='▶ Continuar'
 card('🎒','Mochila',()=>itemsMenu(menuPlayer),'Brinquedos e itens')
 card('🚲','Transportes',()=>travelMenu(menuPlayer),'Montar e voar')
 card('🗺️','Mapa',launch(()=>showMap(menuPlayer)),'Escolher destino')
 card('🏅','Aventuras',()=>hub(menuPlayer),'Missões e lugares')
 card('🤗','Brincar',()=>trails.choices(menuPlayer),'Gestos e danças')
 card('🎮','Comandos',controlsHelp,'Teclado e controle')
 extrasMenu(menuPlayer)
 if(duo)card('🔄','Mudar para J'+(2-menuPlayer),()=>gameMenu(1-menuPlayer),girls[party()[1-menuPlayer]])
 card('🏡','Menu inicial',launch(showWelcome),'Salvar e voltar',!duo)
}
function extrasMenu(j){
 card('🎁','Escolha livre',()=>freeMenu(j),'Todos os itens e transportes')
 card('🎨','Mais brincadeiras',()=>funMenu(j),'Casas, magia e decoração')
 card('📸','Fotografias',()=>photos.menu(j))
 if(duo)card('📣','Chamar J'+(2-j),()=>callFriend(j))
}
function openMenu(j=0){
 if(touchLayout.matches)hub(j)
 else gameMenu(j)
}
function closeBook(){
 if(book.dataset.page==='section')gameMenu(menuPlayer)
 else book.close()
}
$('resumeGame').onclick=()=>book.close()
function hub(j=0){
 if(action||studio)return
 if(selected>=0)leave()
 beginBook('Aventuras','Escolha o que fazer agora.')
 card('📒','Álbum de figurinhas',()=>album.open(j))
 card('🏅','Missões e prêmios',()=>missionBook(j))
 if(touchLayout.matches){
  extrasMenu(j)
  if(duo)card('🔄','Mudar para J'+(2-j),()=>hub(1-j))
  card('🚲','Transportes',()=>travelMenu(j))
  card('🎒','Mochila',()=>itemsMenu(j))
 }
 card('🎹','Vila da Música',launch(()=>visitGame(6)),'Instrumentos e oficinas')
 card('🏠','Casa da Alice',launch(()=>enterStudio('house')))
 card('👗','Guarda-roupa',launch(()=>enterStudio('outfit')))
 card('🐴','Animais e ovos',()=>nursery(j),'Encontrar e cuidar')
 if(touchLayout.matches)card('🎮','Comandos',controlsHelp)
 card('⛸️','Patinação no gelo',launch(()=>{stopRoute(j);guide(j,...rinkCenter,'Pista de patinação','rink')}),'Ao lado do Papai Noel')
 card('❄️','Montanha',launch(()=>go(64,-62,true,j)),'Boneco de neve')
 card('🦋','Bosque das Fadas',launch(()=>go(64,19,true,j)),'Flores mágicas')
 card('💞','Turma',friendsMenu)
 if(touchLayout.matches)card('🗺️','Mapa',launch(()=>showMap(j)))
 card(data.voice?'🔊':'🔇',data.voice?'Voz ligada':'Voz desligada',()=>{
  data.voice=!data.voice;save();stopChat();hub(j)
 })
 card('⭐','Mais opções',()=>options7(j))
 card('🔑','Tesouro pirata',launch(()=>hunt(j)))
 card('🚂','Trenzinho',()=>train.ticket(j),'Volta pelo mapa')
 if(touchLayout.matches)card('🏡','Menu inicial',launch(showWelcome),'Salvar e voltar')
}
function options7(j){
 beginBook('Mais opções','Use as setas ou o controle para escolher.')
 for(const [id,emoji,name] of [['goal','📖','Diário'],['music','🎵','Música'],['zoom','🔎','Zoom'],['home','🏡','Rancho']]){
  card(emoji,name,launch(()=>$(id).click()))
 }
 card('🧸','Baú de brinquedos',launch(()=>openToys(j)))
 card('🏫','Escola',launch(()=>guide(j,32,2,'Escola',19)))
 card('🏄','Tia Ju',launch(()=>guide(j,39,27.6,'Tia Ju','ju')))
}
$('hub').onclick=()=>hub()
$('exit7').onclick=closeBook
function controlsHelp(){schemes.settings()}
function showTeam(){
 document.body.classList.toggle('duo',duo)
}

let model,player,selected=-1,destination=null,action=null,time=0,keys={},closeUp=false
// The miniature and the toy in the character's hand share the same geometry.
const itemNames=['Larinha','João Macedo','Macaquinho',null,'Carrinho','Vara de pesca','Guitarra','Ursinho','Varinha mágica']
const borrowed=new Map()
const joao=1,smallBear=7
function plush(i){
 const toy=group(world), fur=[0xeac389,0xb87139,0x883e20][i]
 const hair=0x3a1c1b, thread=0x241820, linen=0xffebcb, dress=0xd2ab68
 const torso=i===joao?group(toy):toy
 const head=group(toy,0,.54,0)
 function stitch(p,f,coords,r=.012){
  const points=coords.map(a=>new T.Vector3(...a))
  mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),12,r,5,false),f,0,0,0)
 }
 function eye(s,x,y,z,size=.049){
  ball(head,thread,x*s,y,z,size,size*1.2,size*.63)
  ball(head,white,x*s-.012,y+.015,z+size*.58,size*.22)
 }
 if(i===0){
  ball(head,hair,0,.037,-.031,.459,.409,.349)
  ball(head,fur,0,-.019,.042,.443,.376,.332)
  for(let s of sides){
   eye(s,.197,.028,.34,.036)
   ball(head,0xffc82e,s*.349,.296,-.03,.098,.074,.11)
   ball(head,hair,s*.425,.368,-.049,.126,.133,.133)
   ball(head,0xe59b78,s*.268,-.062,.297,.066,.027,.018)
   ball(head,hair,s*.222,.292,.168,.213,.075,.072).rotation.z=-s*.24
  }
  stitch(head,white,[[-.096,-.106,.359],[0,-.143,.36],[.096,-.106,.359]],.011)
  ball(head,linen,0,-.043,.371,.026,.02,.018)
  const stripes=[0x40363b,0xeea949,0x546b73,0xc64744,0xffe5ae]
  for(let j=0;j<6;j++)cyl(toy,stripes[j%5],0,.164-j*.041,0,.237,.043)
  cyl(toy,dress,0,-.213,0,.358,.464,.254)
  for(let s of sides){
   box(toy,dress,.183*s,.091,.158,.089,.31,.077,.02).rotation.z=-s*.12
   const arm=group(toy,.196*s,.105,0)
   arm.rotation.z=s*1.14
   for(let j=0;j<9;j++)cyl(arm,stripes[j%5],0,-.041*j,0,.086,.043)
   ball(arm,fur,0,-.418,0,.085,.113,.083)
   ball(toy,fur,.139*s,-.692,0,.09,.34,.093).rotation.z=.064*s
   ball(toy,thread,.16*s,-.994,.037,.112,.139,.152)
   ball(toy,fur,.16*s,-.939,.109,.076,.056,.061)
   box(toy,thread,.16*s,-.923,.141,.194,.039,.06,.017)
  }
  box(toy,0xe4bd7c,0,-.237,.293,.298,.21,.06,.024)
  ball(toy,0xcf2529,-.014,-.257,.343,.081,.045,.022)
  ball(toy,0xcf2529,.044,-.194,.343,.044)
  ball(toy,gold,.092,-.196,.35,.023)
 }else{
  const ape=i===2
  ball(torso,fur,0,-.134,0,.374,.591,.327)
  for(let s of sides){
   const arm=group(toy,s*.435,-.104,0)
   ball(arm,fur,0,0,0,.131,.41,.151).rotation.z=s*(ape?.36:.56)
   ball(arm,ape?0xb67043:fur,s*(ape?.142:.184),-.326,.031,.111,.15,.124)
   const leg=group(toy,s*.186,-.43,0)
   leg.rotation.x=-.17
   leg.rotation.z=s*.126
   ball(leg,fur,0,-.25,0,.161,.367,.165)
   ball(leg,fur,0,-.511,.068,.178,.171,.223)
   ball(leg,ape?0xc08651:0xca905e,0,-.527,.241,.123,.101,.058)
  }
  if(ape){
   ball(head,fur,0,0,0,.373,.419,.304)
   for(let s of sides){
    ball(head,fur,.367*s,0,0,.125,.145,.083)
    ball(head,0xc88865,.369*s,0,.058,.082,.088,.035)
    ball(head,linen,.134*s,.09,.248,.11,.144,.06)
    eye(s,.132,.087,.303,.053)
    ball(head,thread,s*.063,-.027,.379,.037,.022,.026)
   }
   ball(head,linen,0,-.169,.296,.293,.214,.139)
   stitch(head,hair,[[-.212,-.174,.393],[0,-.157,.437],[.212,-.174,.393]])
   ball(toy,0xaac427,0,-.36,0,.425,.306,.373)
   cyl(toy,0xc1d838,0,-.218,0,.41,.067,.395)
  }else{
   ball(head,fur,0,0,0,.434,.402,.326)
   for(let s of sides){
    ball(head,fur,s*.336,.254,0,.145,.147,.096)
    ball(head,0xe5ad79,s*.336,.254,.062,.091,.093,.057)
    eye(s,.195,.05,.284,.037)
    ball(torso,0x694027,.129*s,.189,.276,.145,.081,.054).rotation.z=s*.39
    box(torso,0x704029,.066*s,.036,.307,.062,.254,.032).rotation.z=s*.29
   }
   ball(torso,0x512b20,0,.163,.326,.076)
   ball(head,linen,0,-.071,.277,.226,.193,.109)
   ball(head,hair,0,.034,.377,.083,.049,.041)
   stitch(head,hair,[[0,.021,.389],[0,-.047,.39],[0,-.108,.386]])
   stitch(head,hair,[[-.132,-.079,.367],[0,-.119,.387],[.132,-.079,.367]])
  }
 }
 if(i===joao)for(const part of toy.children)bake(part)
 else bake(toy)
 return toy
}
function toyCar(){
 const toy=group(world)
 box(toy,0xed344c,0,-.11,0,1.81,.59,.87,.17)
 box(toy,0xed344c,-.1,.23,0,1.13,.61,.78,.18)
 for(const s of sides){
  for(const d of sides){
   box(toy,0x87dcff,-.1+d*.24,.3,s*.385,.38,.31,.04,.04)
   cyl(toy,dark,d*.55,-.32,s*.42,.254,.15).rotation.x=pi/2
   cyl(toy,white,d*.55,-.32,s*.51,.124,.04).rotation.x=pi/2
  }
  ball(toy,cream,.87,-.08,s*.24,.077,.1,.094)
 }
 box(toy,0x87dcff,.46,.29,0,.07,.24,.58,.03)
 bake(toy);return toy
}
// The sitting bear has a broad rounded head, an embroidered muzzle and cream paws.
function sittingBear(){
 const toy=group(world),torso=group(toy),head=group(toy,0,.36,0)
 const fur=0xb85822,cream=0xffdfb8,thread=0x221923
 function seam(parent,coords){
  const line=new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p)))
  mesh(parent,new T.TubeGeometry(line,14,.012,5,false),thread,0,0,0)
 }
 ball(torso,fur,0,-.5,0,.419,.532,.367)
 ball(torso,cream,0,-.737,.268,.299,.264,.123)
 ball(head,fur,0,0,0,.778,.654,.565)
 for(const s of sides){
  ball(head,fur,s*.58,.474,-.075,.21,.205,.131)
  ball(head,cream,s*.58,.474,.019,.116,.115,.068)
  ball(head,white,s*.42,.134,.453,.132,.128,.062)
  ball(head,thread,s*.42,.133,.476,.112,.107,.061)
  ball(head,white,s*.42+.034,.18,.529,.022)
  ball(head,cream,s*.435,-.066,.469,.079,.046,.028)
  const arm=group(toy,s*.351,-.502,.222)
  arm.rotation.z=-s*.39;arm.rotation.x=-.33
  ball(arm,fur,0,0,0,.137,.367,.151)
  ball(arm,fur,0,-.259,0,.126,.15,.136)
  const foot=group(toy,s*.442,-.841,.104)
  foot.rotation.y=s*.5;foot.rotation.z=s*.32
  ball(foot,fur,0,0,0,.212,.184,.258)
  ball(foot,cream,0,0,.17,.186,.16,.116)
  for(let k=-1;k<=1;k++){
   const x=k*.064
   seam(foot,[[x,.13,.21],[x,.093,.263-Math.abs(x)*.15],[x,.041,.283-Math.abs(x)*.13]])
  }
 }
 ball(head,cream,0,-.132,.524,.305,.247,.118)
 ball(head,thread,0,-.039,.624,.176,.094,.049)
 ball(head,white,.092,-.014,.664,.017)
 for(const s of sides){
  seam(head,[[0,-.124,.643],[s*.035,-.197,.64],[s*.115,-.212,.635],[s*.158,-.156,.626]])
  for(const [x,y] of [[.062,-.133],[.107,-.146],[.132,-.118]])ball(head,thread,x*s,y,.637-x*.04,.012)
 }
 for(const part of toy.children)bake(part)
 return toy
}
// Keep existing toy and equipment IDs stable in saved games.
const toys=[plush(0),plush(1),plush(2)]
toys[4]=toyCar()
toys[smallBear]=sittingBear()
// Match the former large bear's height despite the different heads and legs.
const plushHeight=id=>new T.Box3().setFromObject(toys[id],true).getSize(new T.Vector3()).y
const joaoScale=.88*plushHeight(smallBear)/plushHeight(joao)
const buddyToys=toys.map(t=>t.clone())
const toyChest=group(world,-2.65,0,2.56)
box(toyChest,0x16aeaa,0,.55,0,1.84,1.06,1.13,.13)
box(toyChest,0xe95283,0,1.17,0,1.96,.42,1.27,.18)
for(const s of sides)box(toyChest,gold,s*.63,.73,0,.12,1.31,1.25,.05)
box(toyChest,gold,0,.98,.645,1.93,.09,.08)
badge(group(toyChest,0,.64,.62),.35)
bake(toyChest);wall(-2.65,2.56,1.86,1.15,1.37)
const fishingRod=5,guitar=6,wand=8
const itemIcons=['🪆','🧸','🐒',null,'🚗','🎣','🎸','🧸','🪄']
const hand=j=>j?'buddyToy':'toy',tool=j=>j?'buddyTool':'tool'
const tools=[fishingRod,guitar,wand]
const found=id=>id===guitar?data.guitar:id===wand?data.hasWand:true
function arrangeToys(){
 if(!data.toyVersion&&data.toy===3)data.toy=1
 for(const j of [0,1]){
  const key=hand(j)
  if((data.toyVersion??0)<3&&(data[key]===0||data[key]==null))data[key]=smallBear
  if(tools.includes(data[key])){data[tool(j)]=data[key];data[key]=-1}
  if(!toys[data[key]])data[key]=-1
  if(!tools.includes(data[tool(j)]))data[tool(j)]=-1
 }
 if((data.toyVersion??0)<5){
  for(const prefs of Object.values(data.favorites||{}))prefs.items=prefs.items.filter(i=>toys[i]||tools.includes(i))
  delete data.goldSword
  delete data.wins
 }
 data.toyVersion=5
 attachToy(0)
}
function arrangeBuddyToys(){attachToy(1)}
function attachToy(j){
 const list=j?buddyToys:toys
 list.forEach(t=>t.removeFromParent())
 const toy=list[data[hand(j)]]
 if(!toy||j&&!duo)return
 const m=j?models[partnerId]:model
 m.body.add(toy)
 const id=data[hand(j)]
 toy.scale.setScalar(id===joao?joaoScale:.49)
 if(id===joao||id===smallBear)toy.userData.swing={phase:0,speed:0,bend:0,height:null}
}
function equip(j,id,right=tools.includes(id)){
 if(right&&id!==fishingRod&&games.has(j,8))games.leave(j)
 data[right?tool(j):hand(j)]=id
 if(!right)attachToy(j)
 save()
}
// Favorites belong to the selected child, not the input device or player slot.
function favorites(j,group){
 data.favorites??={}
 const prefs=data.favorites[party()[j]]??={items:[],rides:[]}
 return prefs[group]
}
function favoriteButton(button,j,group,id,label){
 const list=favorites(j,group)
 const row=document.createElement('div'),star=document.createElement('button')
 row.className='favoriteRow';star.className='favoriteStar'
 button.replaceWith(row);row.append(button,star)
 const update=()=>{
  const yes=list.includes(id)
  star.setAttribute('aria-pressed',yes)
  star.ariaLabel=(yes?'Tirar dos favoritos • ':'Favoritar • ')+label
  star.textContent=yes?'★':'☆'
  star.title=star.ariaLabel
 }
 star.onclick=()=>{
  if(list.includes(id))list.splice(list.indexOf(id),1)
  else if(list.length<3)list.push(id)
  else{$('intro7').textContent='Você já tem 3 favoritos. Tire uma estrela para escolher outro.';chime(330);return}
  update();save();chime(880)
  $('intro7').textContent='★ '+list.length+'/3 favoritos • '+(group==='items'?'Use o atalho de trocar item.':'Toque para alternar. Segure para ver todos.')
 }
 update()
}
const lastFavorite=new Map()
function cycleItem(j){
 if(action||studio||atMenu||train.active||(j&&!duo))return
 const list=favorites(j,'items').filter(found),child=party()[j]
 const items=list.length?list:tools.filter(found)
 const previous=list.length?lastFavorite.get(child):data[tool(j)]
 const next=items[(items.indexOf(previous)+1)%items.length]
 const right=tools.includes(next)
 if(list.length===1&&data[right?tool(j):hand(j)]===next){
  equip(j,-1,right);say('👐 Item guardado');return
 }
 lastFavorite.set(child,next)
 equip(j,next);chime(587)
 say(itemIcons[next]+' '+itemNames[next])
}
const previews=new Map()
function itemPreview(i){
 if(!previews.has(i)){
  const object=(i===wand?gear[0].star:i===guitar?prizeGuitar:i===fishingRod?gear[0].pole:toys[i]).clone()
  object.visible=true
  object.position.setScalar(0);object.rotation.set(.04,.2,i===guitar?-.58:i===fishingRod||i===wand?-.48:0)
  object.scale.setScalar(1)
  const bounds=new T.Box3().setFromObject(object,true),size=bounds.getSize(new T.Vector3())
  object.position.sub(bounds.getCenter(new T.Vector3()))
  const scene=new T.Scene(),a=Math.max(size.x,size.y)*.56
  const camera=new T.OrthographicCamera(-a,a,a,-a,.1,16)
  camera.position.z=6
  const light=new T.DirectionalLight(0xfff5df,2)
  light.position.set(-3,6,4)
  scene.add(object,light,new T.HemisphereLight(0xfffaff,0xffdedf,1.82))
  scene.background=new T.Color(0xfff4da)
  const side=Math.min(180,innerWidth,innerHeight),pixels=Math.floor(side*renderer.getPixelRatio())
  renderer.setViewport(0,0,side,side);renderer.setScissor(0,0,side,side);renderer.setScissorTest(true)
  renderer.render(scene,camera)
  const image=document.createElement('canvas')
  image.width=image.height=160
  image.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-pixels,pixels,pixels,0,0,160,160)
  previews.set(i,image)
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
 }
 return previews.get(i)
}
function itemsMenu(j){
 if(action||studio||j&&!duo)return
 beginBook('Mochila • '+girls[party()[j]],'Marque até 3 estrelas para trocar seus itens favoritos.')
 const before=previews.size
 for(const right of [true,false]){
  const label=document.createElement('strong')
  label.textContent=right?'Mão direita • Ações':'Mão esquerda • Brinquedos'
  label.className='wide';$('cards').append(label)
  const current=data[right?tool(j):hand(j)]
  for(const id of right?tools:[smallBear,0,1,2,4]){
   const locked=!found(id),name=itemNames[id]
   const b=card('',name,launch(()=>{
    if(locked){
     if(id===guitar)return guide(j,guitarSpot.x,guitarSpot.z,'Guitarra','guitar')
     const p=gameSites[12].entry
     return guide(j,p.x,p.z,'Varinha','wand')
    }
    equip(j,current===id?-1:id,right)
    lastFavorite.set(party()[j],id)
   }),locked?id===guitar?'🔒 Vila da Música':'🔒 Bosque das Fadas':current===id?'✓ Guardar':'')
   b.className='packItem';b.querySelector('i').replaceWith(itemPreview(id))
   if(!locked)favoriteButton(b,j,'items',id,name)
  }
 }
 if(previews.size!==before)renderRanch()
 const more=document.createElement('strong');more.className='wide';more.textContent='Poderes e aventuras';$('cards').append(more)
 card('🏅','Missões e prêmios',()=>missionBook(j))
 if(data.medals[0])card('👻',hiddenChild(party()[j])?'Voltar a aparecer':'Invisibilidade',launch(()=>cloak(j)),'15 segundos')
 if(data.medals[5])card('🪩','Break',launch(()=>toggleDance(j,true)))
 card('❄️','Gelo',launch(()=>{
  if(data.icePower)return ice.cast(j)
  guide(j,64,-62,'Desafio do Floco','snow')
 }),data.icePower?'Lançar':'🔒 Desafio do Floco')
 card('🤗','Brincar',()=>trails.choices(j))
 card('🚲','Transportes',()=>travelMenu(j))
}


function makeGuitar(){
 const g=group(world),red=0xdf325d
 ball(g,red,.04,0,0,.36,.37,.108)
 ball(g,red,-.24,0,0,.32,.27,.102)
 for(const s of sides){
  ball(g,red,-.30,s*.2,0,.24,.12,.08).rotation.z=s*.28
  ball(g,cream,-.16,s*.075,.075,.21,.136,.039)
 }
 box(g,wood,-.8,0,0,1.2,.146,.087)
 box(g,gold,-1.41,0,0,.27,.19,.094,.035)
 for(let k=0;k<3;k++){
  box(g,dark,-.18+k*.14,0,.112,.058,.21,.023)
  box(g,white,-.69,(k-1)*.037,.134,1.64,.009,.01)
  for(const s of sides)ball(g,white,-1.33-k*.08,s*.117,0,.04)
 }
 for(let k=1;k<9;k++)box(g,gold,-.3-k*.11,0,.054,.015,.14,.015)
 ball(g,gold,.17,-.18,.084,.048)
 bake(g);return g
}
function makePole(){
 const g=group(world)
 cyl(g,wood,0,0,0,.057,.54)
 cyl(g,0x245c95,0,.99,0,.038,1.6,.017)
 cyl(g,gold,0,.19,0,.062,.07)
 cyl(g,teal,0,.01,.105,.11,.094).rotation.x=pi/2
 ball(g,gold,0,.01,.16,.055)
 for(const y of [.57,1.18,1.77])ring(g,white,0,y,.04,.045,.013)
 bake(g);return g
}
const guitarSpot=new T.Vector3(49,0,-38.5),prizeGuitar=makeGuitar()
prizeGuitar.position.copy(guitarSpot);prizeGuitar.scale.setScalar(1.65)
const musicStar=group(world,guitarSpot.x,3.44,guitarSpot.z)
badge(musicStar,.41);bake(musicStar)
const gear=[0,1].map(()=>{
 const electric=prizeGuitar.clone(),pole=makePole()
 const line=cyl(world,white,0,0,0,.014,1)
 electric.visible=line.visible=pole.visible=false
 const star=group(world)
 cyl(star,0x92469f,0,.42,0,.052,1)
 for(let i=0;i<5;i++){
  const a=group(star,0,.95,0);a.rotation.z=i*2*pi/5
  cyl(a,gold,0,.14,0,.17,.35,.013)
 }
 bake(star);star.visible=false
 return {electric,pole,line,star,cast:-10}
})
function guitarPrompt(j){
 if(data.guitar||(j?buddyPos():player.position).distanceTo(guitarSpot)>2.8)return
 return ['🎸 Pegar guitarra',()=>{
  stopRoute(j)
  data.guitar=true;equip(j,guitar)
  for(const [k,g] of guides.entries())if(g?.key==='guitar')guides[k]=null
  speak('guitarFound')
 }]
}
const vertical=new T.Vector3(0,1,0),lineEnd=new T.Vector3()
// Separate joints let the plush lag behind a step and settle after landing.
function holdBear(toy,m,j,dt,big){
 const state=toy.userData.swing
 const moved=m.root.position.distanceTo(contacts[party()[j]].last)
 const stride=Math.min(1,moved/Math.max(.001,dt*4))
 const height=m.seat.position.y+m.body.position.y
 const drop=state.height===null?0:T.MathUtils.clamp((state.height-height)/Math.max(.001,dt),-5,5)
 state.height=height
 state.phase+=Math.min(.86,moved*2.35)
 const target=.17*stride*Math.sin(state.phase)+.041*drop
 // Semi-implicit damped spring with bounded substeps for slow frames.
 const n=Math.max(1,Math.ceil(dt*90)),h=dt/n
 for(let k=0;k<n;k++){
  state.speed+=((target-state.bend)*165-11*state.speed)*h
  state.bend+=state.speed*h
 }
 const b=state.bend
 const [torso,head,armA,footA,armB,footB]=toy.children
 if(big){
  toy.position.set(.965,1.05+.035*Math.sin(time*2)+.26*b,.37)
  toy.rotation.set(-.09+.36*b,-.19,-.105+.23*b)
  m.arms[1].rotation.set(-.84+.35*b,0,1.31)
 }
 head.rotation.set(.62*b,0,-.04+.53*b)
 torso.scale.y=1+.23*b
 const arm=big?0:-.33,foot=big?-.17:-.12
 armA.rotation.x=arm+.95*b;armB.rotation.x=arm-.95*b
 footA.rotation.x=foot-1.25*b;footB.rotation.x=foot+1.25*b
}
function gearFrame(dt){
 prizeGuitar.visible=musicStar.visible=!data.guitar
 if(!data.guitar){
  prizeGuitar.position.y=.85+.12*Math.sin(time*3)
  prizeGuitar.rotation.set(0,.35*Math.sin(time*2),-.99)
  musicStar.rotation.y=time*2
 }
 playFrame()
 gear.forEach(({electric,pole,line,star,cast:at},j)=>{
  electric.visible=pole.visible=line.visible=star.visible=false
  notes[j].visible=false
  if(j&&!duo)return
  const id=held(j),m=j?models[partnerId]:model
  if(!m.seat.visible)return
  const [right,left]=m.arms,toy=(j?buddyToys:toys)[data[hand(j)]]
  if(toy&&data[hand(j)]===joao)holdBear(toy,m,j,dt,true)
  else if(toy){
   left.rotation.set(-1.18,0,.72)
   toy.position.set(.23,-.31,.11).applyQuaternion(left.quaternion).add(left.position)
   toy.rotation.set(-.2,-.08,-.14)
   if(data[hand(j)]===smallBear)holdBear(toy,m,j,dt,false)
  }
  if(id<0)return
  const obj=id===guitar?electric:id===wand?star:pole
  if(obj.parent!==m.body)m.body.add(obj)
  obj.visible=true
  right.rotation.set(-1.22,0,-.74)
  if(id===wand){
   const wave=time-at<.85?Math.sin((time-at)*14):0
   star.position.set(-.53,.75,.34)
   star.rotation.set(.31+.24*wave,0,.52+.48*wave)
  }else if(id===guitar){
   const beat=concert(j)?Math.sin((time-show.start)*8*pi):0
   if(concert(j)){
    const u=(time-show.start)%1
    notes[j].visible=true
    notes[j].position.copy(m.root.position)
    notes[j].position.y+=m.seat.position.y+1.9+u
    notes[j].position.x+=.98+.24*beat
    notes[j].scale.setScalar(.4+Math.sin(pi*u))
   }
   electric.position.set(-.23,.66,.43)
   electric.rotation.set(0,0,.36+.058*beat)
   electric.scale.set(-.78,.78,.78)
   right.rotation.set(-1.2+.53*beat,0,-.33)
  }else{
   const cast=games.casting(j)
   if(cast)turn(m.root,Math.atan2(cast.x-m.root.position.x,cast.z-m.root.position.z),dt)
   pole.position.set(-.54,.75,.31)
   pole.rotation.set(cast?.69:.19+.05*Math.sin(time*3),0,.34)
   if(!cast)return
   line.visible=true
   pole.localToWorld(lineEnd.set(0,1.77,.04))
   line.position.lerpVectors(lineEnd,cast,.5)
   line.scale.y=lineEnd.distanceTo(cast)
   line.quaternion.setFromUnitVectors(vertical,lineEnd.sub(cast).normalize())
  }
 })
}
function openToys(j=0){
 if(action||$('toyBox').open)return
 keys={}
 const field=j?'buddyToy':'toy'
 $('toyTitle').textContent='Baú de brinquedos • '+girls[j?partnerId:data.girl]
 function take(i){
  equip(j,i)
  chime(584);chime(782,.14);$('toyBox').close()
 }
 $('storeToy').onclick=()=>take(-1)
 $('toyBox').showModal();speak('toysChest')
 const studio=new T.Scene(),view=new T.OrthographicCamera(-1.12,1.12,1.12,-1.12,.1,10)
 view.position.z=5
 const light=new T.DirectionalLight(0xfff5df,2.05)
 light.position.set(-3,6,5)
 studio.add(light,new T.HemisphereLight(0xfffaff,0xffdedf,1.82))
 studio.background=new T.Color(0xffefd0)
 const size=Math.min(256,innerWidth,innerHeight),pixels=Math.floor(size*renderer.getPixelRatio())
 renderer.setViewport(0,0,size,size)
 renderer.setScissor(0,0,size,size);renderer.setScissorTest(true)
 $('shelf').replaceChildren()
 for(const i of [0,smallBear,1,2,4]){
  const sample=toys[i].clone()
  sample.scale.setScalar(.956);sample.rotation.set(.014,.09,0);sample.position.set(0,.03,0)
  studio.add(sample)
  renderer.render(studio,view)
  const image=document.createElement('canvas')
  image.width=image.height=224
  image.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-pixels,pixels,pixels,0,0,224,224)
  studio.remove(sample)
  const button=document.createElement('button')
  button.append(image,itemNames[i])
  button.classList.toggle('picked',i===data[field])
  button.onclick=()=>take(i)
  $('shelf').append(button)
 }
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
 renderRanch()
}
$('putBack').onclick=()=>$('toyBox').close()

function switchGirl(i){
 if(action||i===partnerId)return
 let pos=player?.position.clone()||new T.Vector3(-.6,0,1.61),angle=player?.rotation.y||.27
 if(player)player.visible=false
 model=models[i];player=model.root;player.visible=true
 player.position.copy(pos);player.rotation.y=angle
 data.girl=i;arrangeToys()
}
switchGirl(data.girl)
const tasks=['Alimentar','Escovar','Brincar'],items=['apple','brush','ball']
const progress=v=>Number(!!(v&1))+Number(!!(v&2))+Number(!!(v&4))
let area=0,mountId=-1,flying=false,altitude=0
const nestIds=[3,6,7]
const walksOnly=i=>i===2||i===4||i===horse
const hatchling=i=>i===6||i===7
const eggStage=i=>i===3?(data.dragon?3:data.dragonPats||0):data.growth[i-6]
function resident(i){
 if(i===horse)return true
 return nestIds.includes(i)?eggStage(i)>=3:data.friends.includes(i)
}
function wild(i){return !nestIds.includes(i)&&!resident(i)}
function canRide(i){return resident(i)&&!young(i)&&(i!==horse||!!data.horseReady)}
function layout(){
 for(const p of pets){
  const [x,z]=wild(p.i)?discovery[p.i]:home[p.i]
  p.x=x;p.z=z;p.root.position.set(x,0,z)
 }
}
let route=[],guided=false,gameTrip=-1,secondRoute=[],secondTrip=-1
const point=(x,z)=>new T.Vector3(x,0,z)
function go(x,z,announce=true,j=0){
 const stop=stops.findIndex(([a,b])=>x===a&&z===b)
 $('mapDialog').close()
 if(announce&&stop>=0&&stop<11)speak(stop===9?'snow':stop===10?'fairy':String(stop))
 if(!j)leave()
 const pos=j?buddyPos():player.position
 const path=[]
 // Northern destinations are linked by the two long trails.
 if(pos.z< -5||z< -5){
  const row=depth=>depth< -44?-58:depth< -5?-24:depth>32?49:depth>12?19:5
  const a=row(pos.z),b=row(z)
  if(Math.hypot(pos.x-x,pos.z-z)>12){
   const lanes=[-48,-16,0,16,48]
   const score=u=>Math.abs(pos.x-u)+Math.abs(x-u)+.15*Math.abs(u-x)
   const cross=lanes.reduce((u,v)=>score(u)<score(v)?u:v)
   path.push(point(pos.x,a))
   if(a!==b){
    path.push(point(cross,a))
    if(cross===16&&Math.min(a,b)<0&&Math.max(a,b)>0)
     path.push(...(a<b?[point(20,-5),point(20,5)]:[point(20,5),point(20,-5)]))
    path.push(point(cross,b))
   }
   path.push(point(x,b))
  }
 }else{
 // Follow the closest junctions. Walking, riding and flying use the same path.
 const column=x=>x< -48?-64:x<-16?-32:x>48?64:x>16?32:0
 const a=column(pos.x),b=column(x)
 const lane=v=>v<12?5:v<34?19:49
 let row=lane(pos.z),target=lane(z)
 if(Math.hypot(x-pos.x,z-pos.z)>4&&!(heroFlight(pos)&&x< -50&&z<10.75)){
  if(pos.z<4.3&&pos.x>5.3&&pos.x<10.7&&!(j?secondFlying:flying)){
   const edge=pos.x<8?5.15:10.85
   path.push(point(edge,pos.z),point(edge,5))
  }
  if(a===b&&Math.abs(x-pos.x)<3&&Math.abs(x-a)<2){
   path.push(point(a,pos.z))
  }else{
   path.push(point(pos.x,row))
   if(row!==target){
    const cross=Math.abs(pos.x-a)+Math.abs(x-a)<Math.abs(pos.x-b)+Math.abs(x-b)?a:b
    path.push(point(cross,row),point(cross,target))
   }
   path.push(point(x,target))
  }
 }
 }
 path.push(point(x,z))
 if(j){secondRoute=path;secondTrip=-1;chime(659);return}
 route=path;destination=route.shift();guided=true
 $('tip').textContent='Toque no chão para escolher outro caminho'
 chime(659)
}
const mapIcons=[
 '<path fill="#ea6876" d="M3 14L16 3 29 14V30H3Z"/><path stroke="#365875" stroke-width="4" d="M1 15L16 2 31 15" fill="none"/><path fill="#ffe8b8" d="M10 17H22V30H10Z"/>',
 '<rect fill="#925835" x="13" y="18" width="6" height="13"/><path fill="#20886c" d="M16 0L3 18H9L1 25H31L23 18H29Z"/>',
 '<path fill="#9c72cf" d="M2 10H14V30H2Z"/><path fill="#ff9061" d="M15 3H30V30H15Z"/><path stroke="white" stroke-width="4" d="M6 16H10M6 23H10M19 9H26M19 16H26M19 23H26"/>',
 icons.flower,
 '<path stroke="#99491f" stroke-width="3" fill="none" d="M7 16Q16 -8 25 16"/><path fill="#d99743" d="M1 12H31L26 29H6Z"/><path stroke="#fff3b8" stroke-width="3" d="M5 18H27M7 24H25"/>',
 '<circle cx="20" cy="10" r="8" fill="#ffb51e"/><path stroke="#39b6e3" stroke-width="5" fill="none" d="M2 21Q9 16 16 21T30 21M2 28Q9 23 16 28T30 28"/>'
]
mapIcons.push(
 '<path fill="#ef6259" d="M6 30L10 7H22L26 30Z"/><path stroke="white" stroke-width="5" d="M9 14H23M7 24H25"/><path fill="#444366" d="M5 7L16 0 27 7Z"/>',
 '<path stroke="#ef6682" stroke-width="5" fill="none" stroke-linecap="round" d="M16 29V4M16 22Q4 20 4 9M16 17Q28 16 28 6"/>',
 '<path fill="#914623" d="M2 9Q16 -3 30 9V29H2Z"/><path stroke="#ffca41" stroke-width="4" d="M2 16H30M8 7V29M24 7V29"/><circle fill="#ffcf40" cx="16" cy="18" r="4"/>'
)
mapIcons.push('<path d="M1 29L15 3L30 29Z" fill="#72a1db"/><path d="M8 16L15 3L23 16L18 14L14 18Z" fill="white"/>','<g fill="#b572ee"><ellipse cx="9" cy="11" rx="8" ry="9"/><ellipse cx="23" cy="11" rx="8" ry="9"/><circle cx="10" cy="23" r="6"/><circle cx="22" cy="23" r="6"/></g><rect x="14" y="6" width="4" height="22" rx="2" fill="#523450"/>')
mapIcons.push('<path fill="#df2850" d="M2 4L16 1 30 4V14Q30 25 16 31Q2 25 2 14Z"/><path fill="#ffea56" d="M17 4L8 17H15L13 27 24 12H17Z"/>','<circle cx="16" cy="17" r="15" fill="#a54a29"/><circle cx="16" cy="17" r="11" fill="#ffbe4b"/><circle cx="12" cy="15" r="2"/><circle cx="20" cy="15" r="2"/><ellipse cx="16" cy="21" rx="4" ry="3" fill="white"/><circle cx="16" cy="19" r="2"/>')
const mapNames=['Rancho','Floresta','Cidade','Flores','Piquenique','Praia','Farol','Coral','Piratas','Neve','Fadas','Heróis','Savana','Lago','Casa na árvore','Vale da Lua','Parque','Campinho','Colinas','Escola']
// Instant travel ends the current ride and clears only the selected player's route.
function warp(j,x,z,name){
 if(action||studio||train.active||j&&!duo)return
 if(j===0)$('snowInvite').hidden=true
 neighborhood.stop(j);stopChat();stopRoute(j);games.leave(j);lagoon.release(j)
 guides[j]=tracked[j]=null
 const pos=posOf(j),i=party()[j]
 if(j){partnerOff(true);setBuddyVehicle('')}
 else{
  endSpell()
  if(mountId>=0&&isSea(pos.x,pos.z))pos.set(home[mountId][0],0,home[mountId][1])
  dismount();altitude=0;flying=false;wheels=''
 }
 contacts[i].fall=-10;contacts[i].dance=0
 pos.set(x,0,z);limit(pos,false);clearWalls(pos)
 if(duo){
  const other=posOf(1-j)
  if(other.distanceTo(pos)<1.5){pos.x+=pos.x>80?-1.9:1.9;clearWalls(pos)}
 }
 contacts[i].last.copy(pos)
 if(!j){sailing=isSea(pos.x,pos.z);area=region(pos.x,pos.z)}
 refresh();save();chime(659);chime(988,.12)
 say('✨ '+name)
}
function callFriend(j){
 if(!duo)return
 const from=girls[party()[j]],guest=girls[party()[1-j]]
 beginBook('📣 '+guest+', vamos brincar?',from+' está em '+places[region(posOf(j).x,posOf(j).z)]+'. Quer ir até lá?',j===0&&data.girl===0?'callPlay':null)
 card('💞','Ir até '+from,launch(()=>{
  const p=posOf(j)
  warp(1-j,p.x,p.z,from)
 }))
 card('👋','Ficar aqui',()=>book.close())
}
function freeMenu(j){
 beginBook('Escolha livre • '+girls[party()[j]],'Escolha o que usar agora, mesmo sem ter ganhado o prêmio.','freeChoice')
 const section=txt=>{
  const h=document.createElement('strong');h.className='wide';h.textContent=txt;$('cards').append(h)
 }
 const option=(icon,label,fn)=>card(icon,label,launch(fn))
 if(duo)card('🔄','Mudar para J'+(2-j),()=>freeMenu(1-j))
 section('Brinquedos e ferramentas')
 for(const i of [smallBear,joao,0,2,4,...tools])option(itemIcons[i],itemNames[i],()=>equip(j,i))
 option('👐','Guardar tudo',()=>{equip(j,-1);equip(j,-1,true)})
 option('🪶','Travesseiro',()=>neighborhood.start(j,'pillow'))
 option('🎈','Bexigas de água',()=>neighborhood.start(j,'water'))
 option('☂️','Guarda-chuva',()=>{data.weather=1;data.noUmbrella=false;save()})
 option('❄️','Gelo',()=>ice.cast(j,null,true))
 option('👻','Invisibilidade',()=>cloak(j))
 option('👗','Roupas e acessórios',()=>enterStudio('outfit',party()[j]))
 const child=party()[j]
 option('❄️','Roupa de gelo',()=>{data.looks[child][0]=iceOutfit;wear(models[child],child);save()})
 option('🎸','Roupa de rock',()=>dressRock(child))
 option('🏴‍☠️','Chapéu de pirata',()=>changeHat(child,4,true))
 option('🎒','Mochila da escola',()=>{
  data.bags=data.bags.includes(child)?data.bags.filter(k=>k!==child):[...data.bags,child];save()
 })
 section('Transportes')
 function land(){
  const p=posOf(j)
  if(isSea(p.x,p.z))warp(j,31,20,'Praia')
 }
 option('🚶','A pé',()=>useVehicle(j,''))
 for(const id of vehicles)option(...rides[id],()=>{
  if((j?secondVehicle:wheels)===id)return
  if(!flyingRide(id))land()
  useVehicle(j,id,true)
 })
 option('🚂','Trenzinho',()=>train.ticket(j))
 option('⛸️','Patins no gelo',()=>warp(j,...rinkCenter,'Patinação'))
 section('No mar')
 for(const [id,icon,label] of [['boat','🏴‍☠️','Barco pirata'],['canoe','⛵','Canoa'],['octopus','🐙','Polvo'],['surf','🏄','Prancha'],['tail','🧜‍♀️','Cauda']]){
  option(icon,label,()=>lagoon.borrow(j,id,(x,z)=>warp(j,x,z,label)))
 }
 section('Montarias')
 for(const [i,name] of names.entries())option(petIcons[i],name,()=>{
  if(mountId===i||p2Mount===i)return say('Já tem alguém montando!')
  land()
  const pos=posOf(j)
  warp(j,pos.x,pos.z,name)
  borrowed.set(i,pets[i].root.position.clone())
  pets[i].root.visible=true;pets[i].root.position.copy(pos)
  if(j)mountPartner(pets[i],true)
  else ride(i,true)
 })
}
function returnPets(){
 if(!borrowed.size)return
 for(const [i,where] of borrowed){
  if(i===mountId||i===p2Mount)continue
  pets[i].root.position.copy(where);borrowed.delete(i)
  refresh()
 }
}
function showMap(j=0){
 if(action||$('journal').open||$('mapDialog').open)return
 keys={}
 const routes=$('routes')
 const buttons=$('mapPlayers')
 buttons.hidden=!duo
 let traveler=duo&&j===1?1:0
 function select(id){
  traveler=id
  Array.from(buttons.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===id))
 }
 if(duo){
  Array.from(buttons.children).forEach((b,i)=>{
   b.textContent='J'+(i+1)+' • '+girls[i?partnerId:data.girl]
   b.onclick=()=>{select(i);draw()}
  })
  select(traveler)
 }
 let instant=false
 function travelMode(value){
  instant=value
  $('walkMode').setAttribute('aria-pressed',!instant)
  $('warpMode').setAttribute('aria-pressed',instant)
 }
 travelMode(false)
 $('walkMode').onclick=()=>travelMode(false)
 $('warpMode').onclick=()=>travelMode(true)
 const symbols=['🏡','🌲','🏘️','🌻','🧺','🏖️','🗼','🐚','🏴‍☠️','🏔️','🦋','🦸','🦁','🎣','🌳','🌙','🎡','⚽','🌾','🏫']
 function pin(b,x,y){
  b.style.left=x+'%';b.style.top=y+'%';routes.append(b)
 }
 function draw(){
  $('starAction').textContent=rainbow.visible?(runLocks[traveler]?'🚶 Andar':'🌈 Supercorrida'):'⭐ Buscar a próxima estrela'
  $('guitarTab').hidden=!!data.guitar
  $('guitarTab').setAttribute('aria-pressed',guides[traveler]?.key==='guitar')
  $('juTab').setAttribute('aria-pressed',guides[traveler]?.key==='ju')
  $('bikeTab').hidden=!!data.bike
  $('bikeTab').setAttribute('aria-pressed',guides[traveler]?.key==='bike')
  $('carpetTab').hidden=!!data.carpet
  $('carpetTab').setAttribute('aria-pressed',guides[traveler]?.key==='carpet')
  $('funTab').setAttribute('aria-pressed',guides[traveler]?.key==='marina')
  illustrate(routes,{mapPaths,islands,pets,models,party:party(),train,zoo,staff,sites:gameSites,houses:neighborhood.houses,boat,canoe:lagoon.canoe})
  stops.forEach(([x,z],i)=>{
   const b=document.createElement('button')
   b.innerHTML='<span>'+symbols[i]+'</span>'+mapNames[i]
   b.setAttribute('aria-pressed',guides[traveler]?.key===i)
   b.onclick=()=>choose(x,z,mapNames[i],i)
   pin(b,mapX(x),mapZ(z))
  })
  for(let k=0;k<(duo?2:1);k++){
   const pos=k?buddyPos():player.position
   const marker=document.createElement('span')
   if(k)marker.className='secondMarker'
   else marker.id='marker'
   marker.innerHTML=portrait(k?partnerId:data.girl)
   marker.title='J'+(k+1)+' • '+girls[party()[k]]
   pin(marker,mapX(pos.x),mapZ(pos.z))
  }
 }
 $('newPlaces').onclick=()=>{ $('mapDialog').close();neighborhood.locations(traveler,choose) }
 $('rinkTab').onclick=()=>choose(...rinkCenter,'Pista de patinação','rink')
 $('santaTab').onclick=()=>choose(...santa,'Papai Noel e Rudolf','santa')
 $('pipeTab').onclick=()=>choose(...pipe,'Half-pipe','pipe')
 $('missionsTab').onclick=()=>{$('mapDialog').close();missionBook(traveler)}
 $('trainTab').onclick=()=>{$('mapDialog').close();train.ticket(traveler)}
 function choose(x,z,name,key){
  $('mapDialog').close()
  if(instant){
   // Land on the beach, leaving the pirate key for the child to find.
   if([6,7,8].includes(key))z+=3.7
   return warp(traveler,x,z,name)
  }
  stopRoute(traveler)
  if(guides[traveler]?.key===key){guides[traveler]=null;tracked[traveler]=null}
  else guide(traveler,x,z,name,key)
 }
 $('guitarTab').onclick=()=>choose(guitarSpot.x,guitarSpot.z,'Guitarra • Vila da Música','guitar')
 $('juTab').onclick=()=>choose(39,27.6,'Tia Ju','ju')
 $('bikeTab').onclick=()=>choose(bikeSpot.x,bikeSpot.z,'Bicicleta • Campinho','bike')
 $('carpetTab').onclick=()=>choose(carpetSpot.x,carpetSpot.z,'Tapete • Vale da Lua','carpet')
 $('funTab').onclick=()=>choose(32,29,'Ayla','marina')
 draw()
 const stars=$('atlasStars');stars.replaceChildren()
 starSpots.forEach(([x,z],i)=>{
  const b=document.createElement('button')
  b.textContent=data.stars.includes(i)?'✓':'⭐';b.ariaLabel='Estrela '+(i+1)
  b.disabled=data.stars.includes(i)
  b.onclick=()=>choose(x,z,'Estrela '+(i+1),'star'+i);stars.append(b)
 })
 $('starAction').onclick=()=>starAction(traveler)
 $('mapTask').textContent=!data.chest?'🔑 '+data.keysFound.length+'/3 • '+places[nextClue()+6]:data.stars.length===5?'Arco-íris no campo de flores!':'Pegue as estrelas para criar um arco-íris!'
 $('mapDialog').showModal();speak('map')
}
$('home').innerHTML=svg(mapIcons[0])
$('home').onclick=()=>{if(!action)go(0,2)}
$('atlas').onclick=showMap
$('cancel').onclick=()=>$('mapDialog').close()
function region(x,z){
 if(x>23&&x<41&&z> -9&&z<7)return 21
 if(isSea(x,z))return 9
 if(z< -45)return x< -48?12:x< -16?15:x<16?16:x<48?17:10
 if(z< -12)return x< -48?14:x< -16?1:x<16?19:x<48?2:18
 if(z< -6)return 20
 if(x< -48)return 13
 if(x>48)return 11
 if(z>32)return x<-16?6:x>16?8:7
 if(z>12)return x<-16?4:x>16?5:3
 return x< -16?4:x>16?5:0
}
function guideText(){
 const nearbyWild=(area===1||area===2)&&wild(area+3)
 $('tip').textContent=guided?'Toque no chão para escolher outro caminho':area===9?'Nade até Ayla ou embarque na ilha pirata!':area>=6?(data.chest?(area===8?'Toque no baú para trocar de chapéu!':'Tesouro encontrado!'):'Toque no baú para seguir as pistas!'):area===5?(data.shells.length<3?'Toque nas conchas para fazer um castelo!':'Seu castelo de areia está pronto!'):wheels?'Use as setas ou toque no chão para passear':nearbyWild?'Toque em '+names[area+3]+' para fazer um convite':area===0&&mountId<0?(data.horseReady?'Aventuras → Animais e ovos para explorar':'Cuide de Canela para montar!'):data.stars.length<5?'Procure as estrelas nos caminhos!':'Visite o arco-íris no campo de flores!'
 if(area===12)$('tip').textContent=!unlocked('cape')?'🦸 Resgate três bichinhos para ganhar a capa!':data.rings.length===3?'⭐ Toque na estrela para repetir!':'⚡ '+data.rings.length+' / 3 • Toque nos aros para voar!'
 if(area===13)$('tip').textContent='🐾 '+data.safari.length+' / 3 • Chegue perto dos animais!'
 if(area===10||area===11){
  const done=area===10?snowPal.visible:fairyBloom.visible
  $('tip').textContent=done?(area===10?'Toque no Floco para brincar!':'Aventura completa!'):area===10?'Toque nos três flocos de neve!':'Encontre as três borboletas!'
 }
 if(area>=14)$('tip').textContent='Siga as trilhas e procure as placas douradas!'
 if(area===21)$('tip').textContent='Toque nas professoras ou fale com a Magá na porta!'
 $('location').textContent=places[area]
 $('home').hidden=player.position.length()<6
}
const dash=superRun({T,world,starGeo})
function starAction(j=0){
 if(action)return
 tracked[j]={key:'stars'}
 $('mapDialog').close()
 if(rainbow.visible){
  setRunLock(j,!runLocks[j])
  return
 }
 const pos=j?buddyPos():player.position
 const next=treasures.filter(g=>g.visible).sort((a,b)=>a.position.distanceToSquared(pos)-b.position.distanceToSquared(pos))[0]
 if(next){go(next.position.x,next.position.z,false,j);speak('starGuide')}
}
$('starCount').onclick=()=>starAction()
function showStars(){
 treasures.forEach((g,i)=>g.visible=!data.stars.includes(i))
 rainbow.visible=data.stars.length===starSpots.length
 const b=$('starCount')
 b.textContent=rainbow.visible?'🌈 5/5':'⭐ '+data.stars.length+'/5'
 b.title=b.ariaLabel=rainbow.visible?'Alternar entre andar e correr':'Buscar a estrela mais próxima'
 $('run').classList.toggle('superRun',rainbow.visible)
 $('j2run').classList.toggle('superRun',rainbow.visible)
}
showStars()
// Three shells build the castle in stages, with no timer or inventory.
const shells=[26,32,38].map((x,i)=>{
 const g=group(world,x,.55,19.9)
 const f=[0xff6895,0x9a68de,0x23b7bc][i]
 for(let j=-2;j<=2;j++){
  const rib=group(g);rib.rotation.z=j*.41
  ball(rib,f,0,.35,0,.175,.453,.145)
  ball(rib,white,0,.66,.066,.115,.137,.073)
 }
 ball(g,white,0,.12,.121,.19)
 g.rotation.x=-.42
 bake(g)
 return g
})
const castle=[0,-1,1].map((s,i)=>{
 const g=group(world,35+s*1.37,0,15.85)
 const h=i?1.71:2.45,w=i?.67:.91
 wall(g.position.x,g.position.z,2*w,2*w,h+.4,g)
 cyl(g,0xf3b660,0,h/2,0,w,h,w*.88)
 cyl(g,0xffdc90,0,h,0,w+.06,.23)
 for(let j=0;j<8;j++){
  const a=group(g);a.rotation.y=j*pi/4
  box(a,0xffd284,0,h+.19,w*.81,.33,.4,.26,.04)
 }
 box(g,wood,0,.48,w*.96,.48,.94,.14,.063)
 ball(g,wood,0,.89,w*.92,.244,.244,.093)
 cyl(g,wood,0,h+.62,0,.042,1.24)
 cyl(g,[pink,teal,0x9a68de][i],.36,h+1.07,0,.245,.72,.01).rotation.z=-pi/2
 bake(g)
 return g
})
function beach(){
 shells.forEach((o,i)=>{
  o.visible=!data.shells.includes(i)
  castle[i].visible=i<data.shells.length
 })
}
beach()
function collectShell(pos){
 if(region(pos.x,pos.z)!==5)return
 shells.forEach((o,i)=>{
  if(!o.visible)return
  o.position.y=.49+.155*Math.sin(time*3+i)
  if(Math.hypot(o.position.x-pos.x,o.position.z-pos.z)>1.53)return
  data.shells.push(i)
  beach();save();guideText()
  chime(592);chime(790,.16)
  say(data.shells.length===3?'Seu castelo de areia ficou pronto!':'Mais uma torre! '+data.shells.length+' de 3')
 })
}

function explore(pos){
 const here=region(pos.x,pos.z)
 if(here!==area){area=here;guideText();if(here===2)speak('shop')
  if(here===12&&unlocked('cape')&&data.rings.length<3)conversation('heroes','heroHelp')
  if(here===13)conversation('wilds','wildHelp')
  if(here===10||here===11)speak(here===10?'snow':'fairy')}
 $('home').hidden=pos.length()<6
 collectShell(pos);collectStars(pos);searchEast(pos)
}
function collectStars(pos){
 for(let i=0;i<treasures.length;i++){
  const star=treasures[i]
  if(!star.visible)continue
  star.position.y=1.04+.15*Math.sin(time*3+i)
  star.rotation.y=.45*Math.sin(time*2)
  if(Math.hypot(star.position.x-pos.x,star.position.z-pos.z)>1.7)continue
  data.stars.push(i);showStars();save()
  chime(784);chime(988,.12);chime(1175,.24)
  if(rainbow.visible){
   say('🌈 Supercorrida para sempre! • 5/5');speak('superRun')
  }else say('★ '+data.stars.length+' de 5')
  guideText()
 }
}
function ride(i,free=false){
 if((!free&&!canRide(i))||!nearPet(i,0)||action)return
 if(flyingRide(wheels)){flying=false;altitude=0}
 wheels=''
 mountId=i
 const p=pets[i]
 speak(petLine('ride',i));player.position.copy(p.root.position);player.position.y=0;player.rotation.y=p.root.rotation.y
 p.root.scale.setScalar(1.24)
 p.head.position.z=.86
 leave();refresh();chime(740)
}
function toggleFlight(){
 if(mountId<0||walksOnly(mountId))return
 if(flying&&isSea(player.position.x,player.position.z))return say('Pouse na areia da ilha!')
 flying=!flying;if(flying)speak(mountId===1?'fly':petLine('fly',mountId))
 if(!flying){limit(player.position);if(destination)limit(destination)}
 $('fly').textContent=flying?'Pousar':'Voar'
 chime(flying?880:440)
}
function dismount(){
 if(wheels){
  if(flyingRide(wheels)){
   flying=false;altitude=0;limit(player.position);clearWalls(player.position)
   sailing=isSea(player.position.x,player.position.z)
  }
  wheels='';leave();refresh();return
 }
 if(mountId<0)return
 if(isSea(player.position.x,player.position.z))return say('Pouse na areia da ilha!')
 if(flying)toggleFlight()
 const p=pets[mountId]
 altitude=0
 p.root.scale.setScalar(1);p.head.position.z=.56
 p.root.position.copy(player.position)
 if(player.position.z>32){
  p.root.position.y=.17
  // Leave a clear landing point on small islands.
  if(islands.some(([x,z])=>Math.hypot(player.position.x-x,player.position.z-z)<1.5))
   p.root.position.x+=player.position.x>0?2.1:-2.1
 }
 clearWalls(p.root.position)
 p.x=p.root.position.x;p.z=p.root.position.z
 mountId=-1
 player.position.x+=player.position.x>0?-1.95:1.95
 limit(player.position);clearWalls(player.position)
 leave();refresh()
}
$('fly').onclick=toggleFlight
$('off').onclick=dismount
function invite(i,j=0){
 if(!wild(i)||borrowed.has(i))return
 if(!nearPet(i,j))return trackPet(i,j)
 data.friends.push(i)
 conversation(petLine('friend',i),girlLine('yes',j?partnerId:data.girl))
 if(!j||selected===i)leave()
 save()
 const p=pets[i];[p.x,p.z]=home[i];p.root.position.set(p.x,0,p.z);refresh()
 say(names[i]+' aceitou! Toque na casinha para voltar.')
 chime(523);chime(659,.16);chime(784,.32)
}

// Shared travel controls. Ground vehicles resume when the rider comes ashore.
let wheels='',sailing=false,distance=0
const bike=group(world),board=group(world),boat=group(world)
const tires=[],rollers=[]
function rod(p,f,a,b,r){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5)
 const tube=cyl(p,f,mid.x,mid.y,mid.z,r,start.distanceTo(end))
 tube.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
 return tube
}
function ring(p,f,x,y,z,r,width){
 return mesh(p,new T.TorusGeometry(r,width,8,32),f,x,y,z)
}
const frame=group(bike),mint=0x19c8b2,ink=0x37304d
for(const s of sides){
 const wheel=group(bike,0,.4,.72*s)
 tires.push(wheel)
 ring(wheel,ink,0,0,0,.34,.063).rotation.y=pi/2
 ring(wheel,white,0,0,0,.293,.029).rotation.y=pi/2
 for(let i=0;i<6;i++)box(wheel,white,0,0,0,.026,.58,.015).rotation.x=i*pi/6
 ball(wheel,pink,0,.218,0,.05)
 ball(wheel,gold,0,0,0,.084)
 bake(wheel)
 rod(frame,mint,[.086*s,.4,.72],[.086*s,1.02,.47],.047)
 rod(frame,pink,[.096*s,.4,-.72],[.096*s,.43,.02],.039)
 rod(frame,mint,[.096*s,.4,-.72],[.096*s,.81,-.16],.041)
 box(frame,ink,s*.32,1.18,.34,.204,.084,.093,.034)
}
rod(frame,mint,[0,.43,.02],[0,.97,-.18],.064)
rod(frame,pink,[0,.45,.02],[0,.88,.5],.071)
rod(frame,ink,[0,1,.47],[0,1.18,.34],.049)
box(frame,white,0,1.18,.34,.78,.059,.057)
box(frame,ink,0,.963,-.18,.366,.127,.43,.055)
cyl(frame,0xce8044,0,1,.764,.232,.346,.324)
cyl(frame,gold,0,1.142,.764,.338,.086)
flower(frame,0,1.01,1.059,white,.114).rotation.x=1.26
bake(frame)
const crank=group(bike,0,.43,.02),pedals=[]
for(const s of sides){
 rod(crank,ink,[.177*s,0,0],[.214*s,s*.147,0],.034)
 pedals.push(box(bike,ink,.227*s,0,0,.19,.053,.113))
}
box(board,0x8732bf,0,.244,0,.56,.112,1.72,.054)
box(board,0xff638c,0,.302,0,.53,.036,1.7)
for(const s of sides){
 const nose=group(board,0,.36,s*.951);nose.rotation.x=-s*.32
 ball(nose,pink,0,0,0,.28,.067,.259)
 flower(nose,0,.068,0,gold,.13)
 for(const j of sides){
  const wheel=group(board,j*.214,.117,.62*s)
  cyl(wheel,gold,0,0,0,.115,.122).rotation.z=pi/2
  ball(wheel,ink,j*.066,0,.057,.03)
  bake(wheel);rollers.push(wheel)
 }
}
const helmet=group(world)
mesh(helmet,new T.SphereGeometry(.785,24,12,0,pi*2,0,1.42),mint,0,1.53,-.044)
ring(helmet,white,0,1.649,-.044,.771,.034).rotation.x=pi/2
for(const s of sides)ball(helmet,ink,s*.19,2.246,.207,.045,.031,.115)
flower(helmet,0,1.88,.666,white,.147).rotation.x=1.12
bake(helmet)
// Small wooden sloop. Keep the mast aft of the rider.
ball(boat,0x723943,0,.218,0,.94,.52,1.78)
ball(boat,wood,0,.377,0,.98,.42,1.84)
ball(boat,gold,0,.52,0,.967,.248,1.81)
ball(boat,0x873f32,0,.57,0,.963,.222,1.8)
for(let j=-3;j<=3;j++){
 const depth=3.25*Math.sqrt(1-(j/4)**2)
 box(boat,j%2?0xe49a57:0xffbf72,j*.225,.69,0,.221,.16,depth,.035)
}
for(const s of sides){
 for(let j=-1;j<=1;j++){
  const x=s*(j?.913:.984)
  ball(boat,gold,x,.38,j*.63,.05,.143,.143)
  ball(boat,ink,x+s*.026,.38,j*.63,.045,.092,.092)
 }
 rod(boat,wood,[s*.76,.731,.85],[0,1,1.75],.085)
}
rod(boat,wood,[0,.83,1.52],[0,1.12,2.01],.069)
ball(boat,gold,0,1.12,2.01,.102)
const mast=group(boat,-.54,0,-1.09)
cyl(mast,wood,0,2.42,0,.063,3.6)
ball(mast,gold,0,4.23,0,.09)
rod(mast,wood,[-.94,3.55,0],[.94,3.55,0],.056)
for(let j=-3;j<=3;j++){
 const stripe=group(mast,j*.24,2.94,.09)
 for(let k=-2;k<=2;k++){
  box(stripe,j%2?0xfff0cc:0xe83553,0,k*.246,.17-.04*k*k,.243,.277,.074,.024).rotation.x=-k*.28
 }
}
box(mast,ink,.5,3.931,0,1,.524,.054,.03)
for(const s of sides){
 ball(mast,white,.5,3.99,s*.041,.144,.128,.03)
 for(const d of sides){
  ball(mast,ink,.5+d*.056,3.99,s*.072,.029)
  box(mast,white,.5,3.807,s*.044,.401,.034,.022).rotation.z=d*.29
 }
}
bake(boat)

const broom=group(world)
rod(broom,0x7a452c,[0,0,-1.18],[0,.15,1.08],.078)
rod(broom,0x965d38,[0,.15,1.08],[0,.33,1.43],.078)
for(let k=0;k<11;k++){
 const a=2*pi*k/11
 rod(broom,[0xba6728,0xf2a342,0x893952][k%3],[0,0,-.68],[.37*Math.sin(a),.35*Math.cos(a)-.09,-1.76+.12*Math.sin(3*a)],.095)
}
for(const z of [-.89,-.74,.82])cyl(broom,gold,0,z>0?.135:0,z,z>0?.1:.18,.09).rotation.x=pi/2
badge(group(broom,0,.34,1.45),.18)
bake(broom)
function flyBroom(o,m,height){
 const h=.66+height+.09*Math.sin(time*3.8)
 o.visible=true;o.position.copy(m.root.position);o.position.y=h
 // Tilt the broom sideways when viewed head-on so its bristles stay visible.
 const lean=.66*Math.cos(m.root.rotation.y)
 o.rotation.y=m.root.rotation.y+lean
 m.seat.rotation.y=lean
 m.seat.position.set(0,h-.34,0);m.seat.rotation.x=.12
 for(const [i,leg] of m.legs.entries()){
  leg.position.x=sides[i]*.24;leg.rotation.set(-.51,0,sides[i]*.33)
 }
 m.arms[1].rotation.set(-.74,0,-.48)
}
// Shared discovery, independent rides. The folded trim and tassels move with the cloth.
const carpetSpot=point(5,-58),carpetHeight=3.35
const carpet=group(world)
box(carpet,0x522483,0,0,0,2.28,.105,3.28,.05)
box(carpet,0xffbe44,0,.055,0,2.19,.025,3.18)
box(carpet,0x9c378d,0,.075,0,2.06,.025,3.05)
box(carpet,0x392871,0,.09,0,1.72,.022,2.69)
for(const side of sides){
 for(let k=-4;k<=4;k++){
  box(carpet,cream,side*.94,.096,k*.33,.112,.021,.112).rotation.y=pi/4
  rod(carpet,gold,[k*.236,0,side*1.6],[k*.246,-.07,side*1.84],.034)
 }
 for(const s of sides){
  ball(carpet,gold,s*1.1,-.01,side*1.69,.092)
  cyl(carpet,0xff719d,s*1.1,-.173,side*1.71,.125,.235,.05)
  box(carpet,0x42dacb,s*.61,.112,side*1.09,.24,.025,.24).rotation.y=pi/4
 }
}
for(const [size,y,color] of [[1,.12,gold],[.85,.14,0x24c5cb],[.67,.16,0x552995]]){
 box(carpet,color,0,y,0,size,.026,size).rotation.y=pi/4
}
const medallion=group(carpet,0,.18,0)
medallion.rotation.x=-pi/2;badge(medallion,.38)
bake(carpet)
const secondCarpet=carpet.clone(),giftCarpet=carpet.clone()
world.add(secondCarpet,giftCarpet)
carpet.visible=secondCarpet.visible=false
giftCarpet.position.copy(carpetSpot)
const carpetStar=group(giftCarpet,0,1.34,0)
badge(carpetStar,.43);bake(carpetStar)
const bikeSpot=point(69,-22)
const giftBike=bike.clone()
world.add(giftBike)
giftBike.position.copy(bikeSpot)
giftBike.rotation.y=-1.13
const bikeStar=group(giftBike,0,2,0)
badge(bikeStar,.38);bake(bikeStar)
function bikePrompt(j){
 if(data.bike||(j?buddyPos():player.position).distanceTo(bikeSpot)>3)return
 return ['🚲 Pegar bicicleta',()=>{
  if(data.bike)return
  data.bike=true;giftBike.visible=false
  stopRoute(j)
  guides.forEach((g,k)=>{if(g?.key==='bike')guides[k]=null})
  useVehicle(j,'bike')
  save();say('🚲 Bicicleta liberada!');chime(784);chime(1047,.15)
 }]
}
function carpetFrame(){
 giftBike.visible=!data.bike
 if(giftBike.visible){
  bikeStar.rotation.y=time*2
  bikeStar.position.y=2+.16*Math.sin(time*3)
 }
 giftCarpet.visible=!data.carpet
 if(!giftCarpet.visible)return
 giftCarpet.position.y=.62+.15*Math.sin(time*2)
 giftCarpet.rotation.set(.19,-.42,.055*Math.sin(time*3))
 carpetStar.rotation.y=time*1.9
}
function glide(o,m,height){
 const wave=Math.sin(time*3)
 o.visible=true
 o.position.copy(m.root.position);o.position.y=height+.26+.095*wave
 o.rotation.set(.045*wave,m.root.rotation.y,.05*Math.sin(time*2),'YXZ')
 m.seat.position.set(0,o.position.y+.19,0)
 m.seat.rotation.set(.045*wave,0,0)
 for(const k of [0,1]){
  m.legs[k].position.x=sides[k]*.23
  m.arms[k].rotation.set(-.3,0,sides[k]*(1.08+.12*wave))
 }
}
function carpetPrompt(j){
 if(data.carpet||(j?buddyPos():player.position).distanceTo(carpetSpot)>3)return
 return ['✨ Pegar tapete',()=>{
  data.carpet=true
  stopRoute(j)
  for(const [k,g] of guides.entries())if(g?.key==='carpet')guides[k]=null
  if(j){partnerOff();setBuddyVehicle('carpet');vehicleControls()}
  else{setWheels('carpet');buddyVehicleControls()}
  save();speak('carpetFound');say('✨ Tapete mágico!')
  for(let i=0;i<4;i++)chime(523*2**(i/4),i*.12)
 }]
}
const flyingRide=id=>['broom','carpet','cape','rudolf','ptero','unicorn','balloons','fairy'].includes(id)
const buddyAltitude=()=>secondVehicle==='carpet'?carpetHeight:secondFlying?2.18:0
const prizeRides={unicorn:1,cape:2,sled:3,skate:4,springs:6,ptero:7,balloons:9}
const vehicles=['bike','skate','broom','carpet','cape','sled','springs','ptero','unicorn','balloons','fairy','rudolf']
const pteroIcon=`<svg class="pteroIcon" role="img" aria-label="Pterodáctilo" viewBox="0 0 64 56">
 <g stroke="#24475e" stroke-width="2.4" stroke-linejoin="round">
 <path fill="#20b6b5" d="M31 29Q21 7 2 5Q13 18 13 36L24 32L31 45L41 33Q47 30 54 36Q52 21 62 6Q47 9 34 28Z"/>
 <path fill="#82ecbe" d="M9 11L24 32L30 36L23 22ZM55 13L41 33L35 37L43 22Z"/>
 <path fill="#fa8350" d="M35 21L17 4L39 11Z"/>
 <path fill="#35c8c5" d="M24 51Q29 43 25 35Q22 28 30 23Q27 11 38 10Q48 10 48 22L40 27Q44 40 24 51Z"/>
 <path fill="#ffd43b" d="M42 18Q54 19 62 28L40 25Z"/>
 </g><circle fill="white" cx="39" cy="16" r="4"/><circle fill="#233349" cx="40" cy="16" r="2.1"/>
</svg>`
const rides={sled:['🛷','Trenó'],springs:['👟','Tênis de molas'],ptero:[pteroIcon,'Pterodáctilo'],unicorn:['🦄','Unicórnio dourado'],balloons:['🎈','Balões voadores'],fairy:['🦋','Asas de fada'],rudolf:['🦌','Rudolf'],'':['🚶','A pé'],cape:['🦸','Capa de herói'],bike:['🚲','Bicicleta'],skate:['🛹','Skate'],broom:['🧹','Vassoura'],carpet:['✨','Tapete']}
function unlocked(id){
 if(!id)return true
 if(Object.hasOwn(prizeRides,id))return !!data.medals[prizeRides[id]]
 if(id==='broom')return [3,4,5].every(k=>data.finds.includes(k))
 return vehicles.includes(id)&&!!data[id]
}
function nextVehicle(id){
 const options=['',...vehicles.filter(unlocked)]
 return options[(options.indexOf(id)+1)%options.length]
}
function useVehicle(j,id,free=false){
 if(id==='octopus'){
  if(j?secondFlying:flying)useVehicle(j,'')
  return lagoon.mount(j)
 }
 if(!free&&!unlocked(id))return
 if(j?buddyWet():sailing){
  if(!id){
   lagoon.release(j)
   if(j)setBuddyVehicle('')
   else{wheels='';refresh()}
   return
  }
  if(!flyingRide(id))return say('Volte para a areia para usar esse transporte.')
  lagoon.release(j)
  if(!j){sailing=false;wheels=''}
 }
 if(j){
  if(p2Mount>=0)partnerOff()
  if(p2Mount<0)setBuddyVehicle(id,free)
 }else setWheels(id,free)
}
function travelMenu(j){
 if(action||studio||j&&!duo)return
 beginBook('Transportes • '+girls[party()[j]],'Marque até 3 favoritos. O cadeado mostra o caminho da missão.')
 const clues={
  bike:['Campinho',bikeSpot],carpet:['Vale da Lua',carpetSpot],
  skate:['Brinque no parque',gameSites[4].entry],
  broom:['Ache 3 borboletas',questItems.slice(3).find(g=>g.visible)?.position],
  ...Object.fromEntries(Object.entries(prizeRides).map(([id,k])=>[id,[games.list[k][1],gameSites[medalSites[k]].entry]])),
  fairy:['Encante 13 cristais',gameSites[12].entry],
  rudolf:['Entregue a carta',data.letter?campus.staff.bella.position:point(...santa)]
 }
 const active=j?secondVehicle:wheels
 card('🚶','A pé',launch(()=>useVehicle(j,'')))
 for(const id of vehicles){
  const [icon,label]=rides[id],[clue,spot]=clues[id],ready=unlocked(id)
  const b=card(icon,label,launch(()=>{
   if(ready)return useVehicle(j,active===id?'':id)
   if(id==='fairy'&&data.hasWand){equip(j,wand);return guideStone(j)}
   stopRoute(j);guide(j,spot.x,spot.z,label+' • '+clue,id)
  }),ready?(active===id?'Descer':'Usar'):'🔒 '+clue)
  if(ready)favoriteButton(b,j,'rides',id,label)
 }
 card('🐙','Polvo',launch(()=>{
  if(data.krakenFriend&&isSea(posOf(j).x,posOf(j).z))return lagoon.mount(j)
  questPath(j,krakenReady()?lagoon.kraken.position:gameSites[8].entry,krakenReady()?'Kraken':'Pesque 3 espécies','kraken')
 }),data.krakenFriend?'Usar no mar':'🔒 Amigo do kraken')
 card('🐴','Montarias',()=>nursery(j),'Animais e ovos')
 card('🚂','Trenzinho',()=>train.ticket(j),'Estações')
 card('⛵','Canoa à vela',launch(()=>guide(j,lagoon.canoe.position.x,lagoon.canoe.position.z,'Canoa à vela','canoe')),'Praia das Conchas')
 card('🏴‍☠️','Barco pirata',launch(()=>guide(j,boat.position.x,boat.position.z,'Barco pirata','boat')),'Embarque no píer')
 const child=party()[j],surf=shorts(child)
 card(surf?'🏄':'🧜‍♀️',surf?'Prancha':'Cauda',launch(()=>{
  if(!data.marinaDone)return guide(j,32,29,'Ayla','marina')
  data.plainSwim??={}
  data.plainSwim[child]=!data.plainSwim[child];save()
  say(data.plainSwim[child]?'Natação':'Entre no mar para usar!')
 }),data.marinaDone?(data.plainSwim?.[child]?'Usar no mar':'Trocar por natação'):'🔒 Ajude Ayla')
 card('🎒','Itens de interação',()=>itemsMenu(j))
 if(duo)card('🎮','Mudar para J'+(2-j),()=>travelMenu(1-j))
}
function transport(){
 return sailing?lagoon.aboard(0)?'boat':'swim':wheels
}
function setWheels(id,free=false){
 if(action||sailing||(!free&&!unlocked(id)))return
 if(games.has(0))games.leave(0)
 if(isSea(player.position.x,player.position.z)&&!flyingRide(id)){
  if(flyingRide(wheels))dismount()
  return
 }
 if(mountId>=0)dismount()
 if(flyingRide(wheels)&&!flyingRide(id))dismount()
 wheels=wheels===id?'':id;flying=flyingRide(wheels)
 leave();refresh();chime(flying?990:660)
}
function vehicleControls(){
 const button=$('bike')
 button.innerHTML='↻ '+(wheels?rides[wheels][0]:'🚲')+' <span>Trocar</span>'
 button.ariaLabel='Alternar transporte';button.title='Toque para trocar. Segure para ver a roda.'
 $('riding').hidden=sailing||(!wheels&&mountId<0)
 $('fly').hidden=mountId<0||walksOnly(mountId)
 $('off').textContent=mountId<0?'A pé':'Desmontar'
}
// Local rides need a nearby animal, dock or station. Don't trap the next
// press at the same stop when the ticket dialog was dismissed.
const stationUsed=[null,null]
function cycleVehicle(j=0){
 if(action||studio||j&&!duo)return
 const p=posOf(j),id=j?secondVehicle:wheels
 if(j?p2Mount>=0:mountId>=0){
  if(j)partnerOff();else dismount()
  if(!isSea(p.x,p.z)&&nextVehicle(''))useVehicle(j,nextVehicle(''))
  return
 }
 if(isSea(p.x,p.z)){
  if(flyingRide(id)){
   const list=vehicles.filter(k=>unlocked(k)&&flyingRide(k))
   return useVehicle(j,list[list.indexOf(id)+1]||'')
  }
  if(lagoon.cycle(j))return
  const fly=vehicles.find(k=>unlocked(k)&&flyingRide(k))
  if(fly)return useVehicle(j,fly)
  return say('🌊 Aproxime-se de um barco para embarcar!')
 }
 if(!id){
  const animal=pets.find(a=>nearMount(a.i,j))
  if(animal)return j?mountPartner(animal):ride(animal.i)
  const station=train.nearest(p)
  if(station.root.position.distanceTo(p)<3&&stationUsed[j]!==station){
   stationUsed[j]=station;return train.ticket(j)
  }
  stationUsed[j]=null
  if(lagoon.boardNear(j))return
 }
 const next=nextVehicle(id)
 if(next||id){
  useVehicle(j,next);return say(next==='ptero'?rides[next][1]:rides[next].join(' '))
 }
 travelMenu(j)
}
function isSea(x,z){
 return z>23.5&&!islands.some(([cx,cz])=>((x-cx)/10)**2+((z-cz)/7.7)**2<1)
}
function crossShore(pos,previous){
 const wet=isSea(pos.x,pos.z)
 if(wet&&mountId>=0&&!flying){
  if(walksOnly(mountId)){
   const pet=pets[mountId]
   pet.root.position.copy(previous);pet.root.position.y=previous.z>32?.17:0;pet.x=previous.x;pet.z=previous.z
   pet.root.scale.setScalar(1);pet.head.position.z=.56
   mountId=-1
   say(names[pet.i]+' espera você na praia!')
  }else toggleFlight()
 }
 if(sailing!==(wet&&!flying)){
  sailing=wet&&!flying
  if(sailing&&talking==='bella')stopChat()
  refresh()
 }
}
function drive(pos,moved){
 const id=transport(),cycling=id==='bike',skating=id==='skate'
 carpet.visible=id==='carpet';broom.visible=id==='broom';bike.visible=cycling;board.visible=skating
 distance+=moved
 const seat=model.seat
 seat.rotation.y=skating?1.04:0
 helmet.visible=cycling||skating
 if(helmet.parent!==model.body)model.body.add(helmet)
 helmet.scale.setScalar(data.girl===3?1.19:1.073)
 helmet.position.y=1.56*(1-helmet.scale.y)
 if(!id||sailing||!['bike','skate','broom','carpet'].includes(id))return
 if(carpet.visible)return glide(carpet,model,altitude)
 if(broom.visible)return flyBroom(broom,model,altitude)
 const vehicle=cycling?bike:board
 vehicle.position.copy(pos);vehicle.rotation.y=player.rotation.y
 if(cycling){
  for(const w of tires)w.rotation.x=distance/.403
  crank.rotation.x=distance*1.45
  seat.position.set(0,.596,-.176);seat.rotation.x=.1
  model.body.position.y=0
  for(let j=0;j<2;j++){
   const s=j?1:-1,p=pedals[j],l=model.legs[j],arm=model.arms[j]
   p.position.y=.43+s*.147*Math.cos(crank.rotation.x)
   p.position.z=.02+s*.147*Math.sin(crank.rotation.x)
   l.rotation.x=0
   l.position.set(s*.226,p.position.y-.1,p.position.z+.127)
   arm.rotation.set(-1.14,0,0)
  }
 }else{
  for(const w of rollers)w.rotation.x=distance/.115
  const push=moved>0?Math.max(0,Math.sin(distance*1.18)):0
  seat.position.y=.31-.061*push
  model.legs[0].position.x=-.336
  model.legs[1].position.x=.29+.18*push
  model.legs[1].position.z=.423*push
  model.legs[1].position.y-=.222*push
  model.arms[1].rotation.z=1.15
 }
}
const islands=[[-32,49],[0,49],[32,49]]
const water=group(world)
box(water,0x37bede,0,.011,49,210,.12,51)
for(let i=0;i<380;i++){
 const x=rnd()*98-49,z=24+rnd()*48
 ball(water,i%3?0x6fdcea:0xc4faff,x,.078,z,.27+rnd()*.67,.012,.025+rnd()*.055)
}
bake(water,true)
const isleGroups=[]
for(let i=0;i<3;i++){
 const g=group(world,islands[i][0],0,49)
 isleGroups.push(g)
 ball(g,0x9cf6ed,0,.073,0,11,.033,8.47)
 ball(g,0xffdc91,0,.1,0,10,.063,7.7)
 ball(g,0xa9df7c,0,.15,-1.4,7.42,.04,4.18)
 for(let j=0;j<38;j++){
  const x=rnd()*13-6.5,z=rnd()*6-4
  flower(g,x,.269,z,[pink,white,gold][j%3],.173)
 }
 for(let x of [-7,6]){
  trunk(g.position.x+x,g.position.z-2.8,.24)
  const palm=group(g,x,.1,-2.8)
  cyl(palm,wood,0,1.81,0,.24,3.62,.128)
  for(let j=0;j<9;j++){
   const leaf=group(palm,0,3.55,0)
   leaf.rotation.y=j*pi*2/9
   ball(leaf,j%2?0x48bf69:0x289e7a,.98,0,0,1.32,.149,.417).rotation.z=-.21
  }
  for(let s of sides)ball(palm,wood,s*.216,3.18,.19,.229)
 }
 if(i===0){
  wall(-35,46,2.5,2.5,7)
  for(let j=0;j<5;j++)cyl(g,j%2?white:0xf05151,-3,.7+j,-3,1.25-j*.114,1,1.136-j*.114)
  cyl(g,ink,-3,5.24,-3,1.05,.19)
  cyl(g,0xffef7b,-3,5.84,-3,.635,1.18)
  cyl(g,0xf04f46,-3,6.8,-3,1.066,.91,0)
  box(g,teal,-3,.97,-1.85,.81,1.57,.153,.07)
  for(let j=0;j<8;j++)cyl(g,ink,-3+.69*Math.sin(j*pi/4),5.83,-3+.69*Math.cos(j*pi/4),.045,1.21)
 }else if(i===1){
  for(let j=0;j<3;j++){
   let reef=group(g,(j-1)*3.65,.19,-3.6)
   for(let k=-3;k<=3;k++){
    const branch=group(reef);branch.rotation.z=k*.35
    const c=[0xff8589,0xb870eb,0x3ab4ab][j]
    const h=1.4+rnd()
    cyl(branch,c,0,h*.5,0,.135,h,.114)
    ball(branch,c,0,h,0,.19)
   }
  }
  for(let side of sides){
   for(let j=-3;j<=3;j++)ball(g,j%2?0xffa5d1:0xffc9e4,side*4.7+j*.252,.81,1.38,.36,.88,.178).rotation.z=-j*.24
   ball(g,white,side*4.7,.56,1.7,.46)
  }
 }else{
  for(let k=0;k<8;k++)box(g,wood,-3,.19,-5-.39*k,2.3,.17,.36)
  for(const s of sides){
   cyl(g,wood,-3+s,.32,-7.45,.12,.85)
   box(g,0xe5564e,0,.21,2.36,.24,.05,1.64).rotation.y=s*.72
  }
 }
 bake(g)
}
wall(33.81,47.51,1.98,1.24,1.95)
const chest=group(world,33.81,.176,47.51)
box(chest,wood,0,.52,0,1.98,.986,1.24,.082)
for(let s of sides)box(chest,gold,s*.729,.531,0,.147,1.01,1.28,.037)
box(chest,gold,0,.776,.64,.367,.37,.091,.04)
ball(chest,ink,0,.79,.702,.073)
const lid=group(chest,0,.98,-.59)
box(lid,0x91472d,0,.203,.59,2.024,.509,1.274,.123)
for(let s of sides)box(lid,gold,s*.729,.21,.59,.147,.534,1.322,.06)
const prize=group(chest)
for(let j=0;j<26;j++)cyl(prize,j%2?gold:0xffdc46,rnd()*1.6-.8,1.02+rnd()*.244,rnd()*.88-.44,.182,.083)
for(let j=-1;j<=1;j++)mesh(prize,new T.OctahedronGeometry(.29),[pink,mint,0x9566ff][j+1],j*.39,1.4,0)
bake(prize)
const clues=[[-32,49],[0,49],[32,49]]
const locks=clues.map(([x,z],i)=>{
 const key=group(world,x,1.41,z)
 const c=[0xfc5384,0x7948dd,0xffac19][i]
 ring(key,c,0,.45,0,.32,.106)
 box(key,gold,0,-.237,0,.173,.87,.178,.042)
 box(key,gold,.154,-.616,0,.368,.169,.174,.036)
 box(key,gold,.13,-.329,0,.294,.131,.148,.03)
 key.rotation.z=-.54
 bake(key)
 return key
})
const cap=new T.Group()
ball(cap,0x2769b6,0,2.083,0,.74,.42,.735)
ball(cap,0x194a90,0,2.026,.53,.69,.073,.654)
ball(cap,white,0,2.18,.708,.11,.11,.042)
bake(cap)
const hats=[null]
for(let i=1;i<=4;i++){
 const h=new T.Group()
 if(i===1){
  ball(h,0xffd37c,0,2.015,0,1.01,.09,.96)
  ball(h,0xf5b656,0,2.083,0,.65,.39,.624)
  cyl(h,pink,0,2.131,0,.651,.137)
  flower(h,-.31,2.16,.58,white,.177).rotation.x=1.15
 }else if(i===2){
  cyl(h,0x7446b8,0,2.009,0,.88,.09)
  cyl(h,0x955be5,0,2.346,0,.66,.731,.066)
  cyl(h,gold,0,2.16,0,.582,.109,.499)
  ball(h,gold,0,2.745,0,.109)
  for(const s of sides)ball(h,white,s*.194,2.355,.292,.064)
 }else if(i===3){
  ball(h,0x41afd5,0,2,0,.712,.48,.693)
  cyl(h,0x8beaea,0,1.97,0,.739,.178)
  ball(h,white,0,2.536,0,.193)
 }else{
  ball(h,ink,0,2.14,-.04,.737,.406,.621)
  ball(h,gold,0,1.992,0,.979,.106,.775)
  ball(h,ink,0,2.04,0,.993,.108,.786)
  flower(h,0,2.24,.58,white,.163).rotation.x=1.23
 }
 if(i===4){
  ball(h,ink,-.226,1.48,.68,.155,.137,.068)
  rod(h,ink,[-.58,1.68,.45],[-.2,1.48,.71],.023)
  rod(h,ink,[-.2,1.48,.71],[.57,1.31,.49],.02)
  ball(h,0x29be72,.61,1.22,.22,.175,.251,.18)
  ball(h,0xfb514a,.61,1.44,.25,.166)
  ball(h,gold,.61,1.39,.42,.075,.084,.084)
  for(const s of sides){
   ball(h,white,.61+s*.077,1.48,.375,.047)
   ball(h,ink,.61+s*.077,1.48,.416,.025)
   ball(h,0x237acf,.61+s*.148,1.21,.17,.061,.144,.105)
   ball(h,gold,.61+s*.062,1.02,.24,.052)
  }
  ball(h,0x29be72,.61,1,.03,.09,.25,.07).rotation.x=.55
 }
 bake(h);hats.push(h)
}
data.looks.forEach((look,i)=>{if(look.length<3)look[2]=data.chest&&!data.hideHat&&i===data.girl?4:0})
wall(30.1,-31.75,1.83,1.83,2.05)
const millinery=group(world,30.1,0,-31.75)
cyl(millinery,teal,0,.48,0,.67,.96,.6)
cyl(millinery,cream,0,1,0,1.04,.17)
const signHat=hats[1].clone()
signHat.position.y=-1.57;signHat.scale.setScalar(1.4);millinery.add(signHat)
const shopTag=document.createElement('button')
shopTag.className='tag';shopTag.textContent='👒 Chapelaria';shopTag.hidden=true
shopTag.onclick=()=>enterStudio('hats')
$('tags').append(shopTag)
function changeHat(i,n,free=false){
 if(n===4&&!data.chest&&!free)return speak('hatLock')
 if(studio==='hats')stopChat()
 data.looks[i][2]=n
 if(n&&data.looks[i][1]!==3)data.looks[i][1]=0
 if(n)data.looks[i][4]=false
 wear(models[i],i);save();chime(830)
}
function nextClue(){
 const index=locks.findIndex((_,i)=>!data.keysFound.includes(i))
 return index<0?2:index
}
function hunt(j=0){
 if(action)return
 tracked[j]={key:'keys'}
 if(data.chest&&(j?secondArea():area)===8){
  const kid=j?partnerId:data.girl
  data.hideHat=data.looks[kid][2]===4;changeHat(kid,data.hideHat?0:4)
  say(data.hideHat?'Chapéu guardado!':'Chapéu pirata!')
  return
 }
 const i=nextClue()
 go(...clues[i],data.chest,j)
 if(data.chest)say('Vamos visitar o navio!')
 else if(data.keysFound.length===3)say('Temos as três chaves! Vamos até o navio!')
 else speak('clue'+i)
}
$('hunt').onclick=()=>hunt()
function refreshHunt(){
 locks.forEach((key,i)=>key.visible=!data.keysFound.includes(i))
 $('huntCount').textContent=data.chest?'✓':data.keysFound.length+'/3'
 prize.visible=data.chest
}
function seaUpdate(pos,dt){
 for(const [i,key] of locks.entries()){
  key.position.y=1.41+.19*Math.sin(time*3)
  key.rotation.y=.39*Math.sin(time*2)
  if(key.visible&&(Math.hypot(pos.x-clues[i][0],pos.z-clues[i][1])<1.75||paired(point(...clues[i]),1.75))){
   data.keysFound.push(i)
   refreshHunt();save();chime(784);chime(987,.17)
   say(data.keysFound.length===3?'As três chaves! Vá até o navio!':'Chave encontrada! Toque no baú para a próxima pista.')
  }
 }
 if(!data.chest&&data.keysFound.length===3&&(Math.hypot(pos.x-32,pos.z-47.9)<2.48||paired(point(32,47.9),2.48))){
  data.chest=true;changeHat(Math.hypot(pos.x-32,pos.z-47.9)<2.48?data.girl:partnerId,4);refreshHunt();save();guideText()
  say('🏴‍☠️ Chapéu, tapa-olho e papagaio!');speak('seaPrize')
  for(let i=0;i<5;i++)chime(523*2**(i/4),i*.11)
 }
 lid.rotation.x+=((data.chest?-1.76:0)-lid.rotation.x)*(1-Math.exp(-5*dt))
 if(data.chest)prize.position.y=.074*Math.sin(time*4)
}
refreshHunt()
// Keep Bela's original likeness and her pirate quest at the school.
function makeBela(x,z){
 const g=group(world,x,0,z),skinTone=0xd59870,brunette=0x30212c
 g.rotation.y=.49
 for(const s of sides){
  cyl(g,0x456598,s*.186,.527,0,.16,.81,.193)
  ball(g,white,s*.18,.137,.06,.181,.14,.259)
  ball(g,skinTone,s*.444,1.215,0,.13,.366,.14).rotation.z=s*.197
  ball(g,white,s*.384,1.452,0,.186,.224,.204).rotation.z=s*.25
  ball(g,skinTone,s*.508,.915,0,.139,.156,.136)
 }
 cyl(g,white,0,1.274,0,.448,.743,.354)
 ball(g,0xfa8eaf,0,1.189,.409,.222,.141,.039)
 flower(g,0,1.199,.45,white,.093).rotation.x=1.42
 const head=group(g,0,2.058,0),features=group(head,0,-2.058,0)
 ball(features,brunette,0,2.124,-.11,.701,.724,.581)
 ball(features,brunette,0,1.682,-.289,.678,.866,.288)
 ball(features,skinTone,0,2.058,.087,.588,.557,.506)
 face(features,2.058,.546,.213,0)
 for(const s of sides){
  ball(features,brunette,s*.305,2.52,.268,.401,.183,.213).rotation.z=-s*.53
  ball(features,brunette,s*.553,1.77,.151,.151,.799,.218).rotation.z=-s*.08
  ball(features,brunette,s*.221,2.236,.54,.121,.027,.026).rotation.z=-s*.09
  ball(features,gold,s*.493,1.87,.385,.055)
  rod(g,gold,[s*.203,1.624,.358],[0,1.415,.391],.014)
 }
 ball(g,gold,0,1.416,.403,.042)
 for(let j=-5;j<=5;j++){
  const u=j/5
  ball(features,0x8c393a,u*.155,1.851+.061*u*u,.557,.024,.056-.03*u*u,.021)
  if(Math.abs(j)<5)ball(features,white,u*.155,1.864+.054*u*u,.576,.023,.026,.014)
 }
 g.remove(head);bake(head);bake(g);g.add(head);g.head=head
 return g
}
const campus=school({T,world,group,box,cyl,ball,ring,rod,flower,face,bake,wall,white,gold,makeBela})
const staff=Object.entries(campus.staff).map(([id,root])=>{
 const tag=document.createElement('button')
 tag.className='tag';tag.textContent=cast[id][0]
 const person={id,root,tag,turn:0}
 tag.onclick=e=>talkTeacher(person,e.currentTarget.second?1:0)
 $('tags').append(tag)
 return person
})
function talkTeacher(person,j){
 if(action||studio||atMenu||book.open)return
 const {id}=person
 if(guides[j]?.key===(id==='ju'?'ju':19))guides[j]=null
 stopRoute(j)
 if(schoolVisit(person,j))return
 if(id==='bella')return askBela()
 conversation(id+(person.turn++%2?'More':'Hi'))
}
function teacherPrompt(j,pos){
 if(pos.x<21||pos.x>44)return
 let nearest=null,distance=3.2
 for(const person of staff){
  const d=pos.distanceTo(person.root.position)
  if(d<distance){nearest=person;distance=d}
 }
 if(nearest)return ['💬 '+cast[nearest.id][0],()=>talkTeacher(nearest,j)]
}
function askBela(){
 if(action)return
 keys={}
 $('hint').textContent=data.chest?'Que lindo chapéu! Vamos visitar o navio?':'Oi, '+girls[data.girl]+'! Vamos procurar as chaves do pirata?'
 $('clue').textContent=data.chest?'Visitar navio':'🔑 '+places[6+nextClue()]
 $('bella').showModal()
 if(data.chest)conversation(girlLine('hat'), 'pirateDone')
 else if(data.keysFound.length===3)conversation(girlLine('yes'),'lastKey')
 else if(data.keysFound.length)conversation('pirateNext',girlLine('yes'),'clue'+nextClue())
 else conversation('schoolBela',girlLine('pirate'),'pirateHint')
 chime(660);chime(880,.15)
}
$('clue').onclick=()=>{$('bella').close();hunt()}
$('bye').onclick=()=>$('bella').close()

// The two optional hatchlings grow independently of the original dragon quest.
const nests=[6,7].map(i=>{
 const g=group(world,discovery[i][0],0,discovery[i][1])
 ball(g,wood,0,.202,0,.63,.19,.53)
 for(let j=0;j<12;j++)ball(g,gold,.51*Math.cos(j*.524),.295,.42*Math.sin(j*.524),.141,.126,.146)
 ball(g,i===6?0xffa8d1:0x70d8dc,0,.755,0,.434,.59,.446)
 for(let j=0;j<8;j++)ball(g,white,.389*Math.sin(j*2.41),.704+.21*Math.sin(j*4),.39*Math.cos(j*2.41),.083)
 bake(g);return g
})
const petIcons=['🦄','🪽','🦕','🐲','🦊','🐰','🦄','🐉','🐴']
// Compare the acting player's feet with the animal, including flight height.
function withinReach(j,p){
 const pos=j?buddyPos():player.position
 const y=j?buddyAltitude():altitude
 return y<1.5&&Math.hypot(pos.x-p.x,pos.z-p.z)<2.65
}
function nearPet(i,j){
 const p=pets[i]
 return p.root.visible&&i!==mountId&&i!==p2Mount&&withinReach(j,p.root.position)
}
function nearMount(i,j){
 return canRide(i)&&i!==selected&&nearPet(i,j)
}
function trackPet(i,j){
 const [x,z]=resident(i)?[pets[i].root.position.x,pets[i].root.position.z]:discovery[i]
 stopRoute(j);guide(j,x,z,names[i],'pet'+i)
}
function nursery(j=0){
 if(action)return
 beginBook('Animais e ovos','Escolha quem procurar. Siga a seta até o seu amigo!')
 for(const i of [horse,0,1,2,4,5,...nestIds]){
  const found=resident(i),inEgg=!found&&!wild(i)
  const where=found?(canRide(i)?'Encontrar':'Cuidar'):places[region(...discovery[i])]
  const mount=nearMount(i,j)
  card(inEgg?'🥚':petIcons[i],names[i],launch(()=>{
   if(!mount)return trackPet(i,j)
   if(j)return mountPartner(pets[i])
   if(mountId>=0)dismount()
   if(mountId<0&&!sailing)ride(i)
  }),mount?'Montar agora':where)
 }
 if(duo)card('🎮','Mudar para J'+(2-j),()=>nursery(1-j))
}
function incubator(i,j=0){
 if(resident(i))return
 if(!withinReach(j,point(...discovery[i])))return trackPet(i,j)
 const stage=eggStage(i)
 beginBook('Ovo de '+names[i],'💗'.repeat(stage)+'🤍'.repeat(3-stage),stage&&i!==3?petLine(stage===1?'crack':'last',i):'egg')
 card('💗','Dar carinho',()=>{
  if(i===3){
   data.dragonPats=stage+1
   data.dragon=data.dragonPats===3
  }else data.growth[i-6]++
  save();refresh();chime(466+90*stage)
  if(resident(i)){
   book.close();say(names[i]+' nasceu e foi para o rancho!');conversation('baby',petLine('born',i))
  }else incubator(i,j)
 },'Faltam '+(3-stage),true)
}
function young(i){return hatchling(i)&&data.growth[i-6]<9}
function grow(i){
 if(!young(i)||data.care[i]!==7)return false
 data.growth[i-6]+=3
 if(young(i))data.care[i]=0
 say(young(i)?names[i]+' cresceu! Mais três cuidados para virar adulto.':names[i]+' já pode levar você para passear!')
 conversation(young(i)?'grow':'adult',petLine(young(i)?'food':'ride',i))
 return true
}

layout()
function refresh(){
 guideText()
 vehicleControls()

 let total=data.care.reduce((a,v)=>a+progress(v),0)
 $('goal').innerHTML=icon('heart')+total+' / '+(pets.filter(p=>resident(p.i)).length*3)
 $('day').textContent='Dia '+data.day+'  •  '+(total<5?'Manhã':total<9?'Tarde':'Entardecer')
 egg.visible=!data.dragon
 $('next').hidden=!dailyCareDone()
 sun.color.set(total<5?0xffefce:total<9?0xffdfaa:0xffc08e)
 for(let p of pets){
  p.root.visible=borrowed.has(p.i)||wild(p.i)||resident(p.i)
  if(hatchling(p.i)){
   nests[p.i-6].visible=!p.root.visible
   if(p.i!==mountId&&p.i!==p2Mount)p.root.scale.setScalar([0, .49, .73, 1][Math.floor(data.growth[p.i-6]/3)])
  }
  p.crown.visible=data.care[p.i]===7
  p.tag.innerHTML=(young(p.i)?'🐾 ':'')+names[p.i]+(wild(p.i)?' • Convidar':icon('heart')+progress(data.care[p.i]))
  const twin=secondTags.get(p.tag)
  if(twin)twin.innerHTML=p.tag.innerHTML
 }
}
refresh()
let noteTimeout
function say(s){
 cue(s)
 $('notice').textContent=s
 if(s.includes('Pterodáctilo'))$('notice').insertAdjacentHTML('afterbegin',pteroIcon)
 $('notice').hidden=false
 clearTimeout(noteTimeout);noteTimeout=setTimeout(()=>$('notice').hidden=true,3400)
}
function journal(){
 keys={}
 $('entries').innerHTML=pets.filter(p=>resident(p.i)).map(p=>'<p>'+species[p.i]+' '+names[p.i]+' '+icon('heart')+' '+progress(data.care[p.i])+'/3</p>').join('')
 $('explain').textContent='Alimente, escove e brinque com Canela para montar. Procure os outros animais e ovos em Aventuras → Animais e ovos. Use Transportes para encontrar veículos e Itens para escolher o que levar na mão.'
 $('journal').showModal();speak('journal')
}
$('goal').onclick=$('help').onclick=journal
$('albumTab').onclick=()=>{$('journal').close();album.open()}
$('back').onclick=()=>$('journal').close()
$('next').onclick=()=>{
 data.day++;data.rings=[];data.safari=[];data.care.fill(0);save();refresh();leave();$('journal').close();say('Bom dia! As criaturas querem brincar.')
}
function leave(){
 gameTrip=-1
 selected=-1;destination=null;route=[];guided=false;guideText()
 $('tip').hidden=false;$('care').hidden=true
}
function visit(i){
 if(action||!pets[i].root.visible)return
 if(mountId===i||i===p2Mount)return
 if(sailing||isSea(player.position.x,player.position.z))return
 if(mountId>=0||wheels)dismount()
 leave();selected=i
 const p=pets[i].root.position
 destination=p.clone().add(new T.Vector3(p.x>0?-2.18:2.18,0,.67))
 destination.y=0;limit(destination)
 $('tip').hidden=true
}
function openCare(first=true){
 const i=selected
 if(!nearPet(i,0))return leave()
 petChat(i,first)
 $('tip').hidden=true
 $('care').hidden=false
 $('care').innerHTML=species[i]+' '+names[i]+' • '+progress(data.care[i])+'/3 <button id="close" aria-label="Fechar">×</button><div></div>'
 $('close').onclick=()=>{stopChat();leave()}
 const extra=document.createElement('button')
 if(wild(i)){
  $('care').innerHTML=species[i]+' '+names[i]+' <button id="close">×</button><div></div>'
  $('close').onclick=()=>{stopChat();leave()}
  extra.id='invite';extra.textContent='Convidar para o rancho'
  extra.onclick=()=>invite(i)
  $('care').lastChild.append(extra)
  return
 }
 extra.id='mount';extra.textContent=young(i)?(data.growth[i-6]<6?'Filhote':'Jovem'):'Montar';extra.disabled=!canRide(i)
 if(i===horse&&!data.horseReady)extra.textContent='🔒 Cuide de mim'
 extra.onclick=()=>ride(i)
 tasks.forEach((task,k)=>{
  let b=document.createElement('button'),done=data.care[i]&(1<<k)
  if(k===[0,1,2].find(j=>!(data.care[i]&(1<<j))))b.classList.add('requested')
  b.innerHTML=icon(items[k])+task+(done?' ✓':'')
  b.classList.toggle('done',!!done)
  b.onclick=()=>{if(i!==selected||!nearPet(i,0))return leave();speak(petLine(replies[k],i));action={k,i,start:time};$('care').hidden=true;chime(520)}
  $('care').lastChild.appendChild(b)
 })
 $('care').lastChild.append(extra)
 const vet=document.createElement('button')
 vet.textContent='🩺 Veterinária'
 vet.onclick=()=>life.clinic(0,i)
 $('care').lastChild.append(vet)
}
const props=items.map(()=>group(world))
ball(props[0],0xf74242,0,0,0,.23,.22,.23)
ball(props[0],0x549f39,.084,.24,0,.14,.06,.08).rotation.z=.56
box(props[1],wood,0,.09,0,.54,.143,.29,.06)
box(props[1],cream,0,-.052,0,.455,.15,.26,.03)
ball(props[2],0x438aff,0,0,0,.29)
ball(props[2],white,0,0,0,.295,.12,.295)
const hearts=[]
for(let j=0;j<4;j++){
 let a=group(world)
 for(let s of sides)ball(a,pink,s*.066,0,0,.099,.162,.087).rotation.z=-s*.61
 hearts.push(a)
}
function dailyCareDone(){return pets.every(p=>!resident(p.i)||data.care[p.i]===7)}
function befriendHorse(i){
 if(i!==horse||data.horseReady||data.care[i]!==7)return false
 data.horseReady=true
 say('🐴 Você já pode montar no Canela!')
 return true
}
function finish(){
 const {i,k}=action
 action=null
 data.care[i]|=1<<k
 chime(660);chime(880,.14)
 if(befriendHorse(i)){
  openCare(false)
 }else if(grow(i)){
  leave()
 }else if(dailyCareDone()){
  say('Que dia feliz! Abra o diário para começar outro dia.');leave()
 }else if(data.care[i]===7){say(names[i]+' ganhou uma coroa de flores!');leave()}
 else openCare(false)
 save();refresh()
}
let ac,music=true
function chime(hz,delay=0,length=.47){
 if(!ac||!music)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.connect(g);g.connect(ac.destination);o.frequency.value=hz
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.053,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.start(t);o.stop(t+length)
}
function sound(){
 if(!window.AudioContext)return
 if(!ac&&music)ac=new AudioContext()
 if(music&&ac.state==='suspended')ac.resume()
}
addEventListener('pointerdown',sound)
cozyMusic(()=>ac,()=>music&&!show&&!openingBusy&&!document.hidden&&!dash.playing&&!games.dancing&&!$('village').open)
$('music').onclick=()=>{
 music=!music;$('music').style.opacity=music?1:.55
 $('music').innerHTML=svg(icons.music+(music?'':'<path stroke="#f5546f" stroke-width="4" d="M4 4L29 29"/>'))
 if(music)sound();else{muteShow();dash.audio(false);ac?.suspend()}
}
// A short fluttering buzz and a trail of puffs behind the player.
const puff=group(world)
for(let k=0;k<6;k++)ball(puff,k%2?0xddf59c:0xbce57b,0,0,0,.18)
puff.visible=false
let puffStart=-9,puffCount=0
const noses=[]
function playPum(ctx,variant){
 const start=ctx.currentTime
 // The low flutter and the squeaky ending have independent envelopes.
 function burst(delay,length,low,high,flutter,level){
  const t=start+delay,buzz=ctx.createOscillator(),volume=ctx.createGain(),filter=ctx.createBiquadFilter()
  buzz.type='sawtooth'
  filter.frequency.value=delay?1240:820
  filter.Q.value=.6
  buzz.connect(filter).connect(volume).connect(ctx.destination)
  for(let k=0;k<=100;k++){
   const u=k/100,at=t+u*length
   const wobble=Math.sin(2*pi*flutter*(u-.23*u*u))
   const pitch=low+(high-low)*u+Math.sin(pi*u)*(delay?138:24)
   buzz.frequency.linearRampToValueAtTime(pitch*(1+.18*wobble+.07*Math.sin(37*u)),at)
   const envelope=Math.min(1,u*15,(1-u)*7)
   volume.gain.linearRampToValueAtTime(level*envelope*(.78+.22*wobble),at)
  }
  buzz.start(t);buzz.stop(t+length)
 }
 burst(0,.58,125,46,13+variant,.45)
 burst(.67,.21,175+variant*28,82,3,.32)
}
// Keep the last three lines shared across both players, even when the speaker changes.
const recentJokes=[],jokeBags=new Map()
function nextJoke(id){
 const personal='pum'+id[0].toUpperCase()+id.slice(1)
 const lines=[...Array.from({length:5},(_,i)=>'joke'+i+id),personal].filter(key=>clips[key])
 if(!lines.length)return
 const available=lines.filter(key=>!recentJokes.includes(clips[key][1]))
 const bag=jokeBags.get(id)||new Set()
 let choices=available.filter(key=>!bag.has(key))
 if(!choices.length){
  bag.clear()
  choices=available
 }
 if(!choices.length)return
 const first='joke2'+id
 const key=!recentJokes.length&&choices.includes(first)?first:choices[Math.floor(Math.random()*choices.length)]
 bag.add(key);jokeBags.set(id,bag)
 recentJokes.push(clips[key][1])
 if(recentJokes.length>3)recentJokes.shift()
 return key
}
function toot(j=0,preferred){
 if(time-puffStart<1.8||studio||action)return
 const i=j?partnerId:data.girl,m=models[i]
 if(!m)return
 sound();stopChat()
 const audible=ac&&music
 if(audible)playPum(ac,puffCount%3)
 puffStart=time
 const v=m.root.position
 puff.position.copy(v);puff.position.y=m.seat.position.y+.62
 puff.rotation.y=m.root.rotation.y
 const nearby=[]
 function add(root,voice,height,offset=0){
  if(!root.visible||root===m.root)return
  const d=Math.hypot(root.position.x-v.x,root.position.z-v.z,root.position.y+offset-m.seat.position.y)
  if(d>5.6)return
  nearby.push({d,voice})
  const el=document.createElement('span')
  el.className='yuck';el.textContent='🤢';$('tags').append(el)
  noses.push({el,root,height:height+offset})
 }
 models.forEach((other,k)=>add(other.root,girlVoices[k],2.48,other.seat.position.y))
 pets.forEach(p=>add(p.root,castPets[p.i],2.5))
 for(const a of zoo)add(a.g,a.voice,a.y+1.18)
 for(const {id,root} of staff)add(root,id,3.2)
 add(snowPal,'floco',3.75)
 nearby.sort((a,b)=>a.d-b.d)
 if(nearby.length){
  const id=nearby.find(a=>a.voice===preferred)?.voice??nearby[0].voice
  puffCount++
  const react=()=>speak(nextJoke(id))
  if(audible)speechTimer=setTimeout(react,920)
  else react()
 }else say('Prrrrrum! 💨')
}
function puffFrame(){
 const t=time-puffStart
 puff.visible=t<1.36
 if(puff.visible)puff.children.forEach((o,k)=>{
  const u=T.MathUtils.clamp((t-k*.06)/.99,0,1)
  o.position.set(Math.sin(k*4)*u*.75,u*u*1.24,-.37-u*1.47)
  o.scale.setScalar(.33*Math.sin(pi*u))
 })
 for(const {el,root,height} of noses){
  if(t>1.65){el.remove();continue}
  const pos=root.position.clone();pos.y+=height+.17*Math.sin(t*11)
  const {x,y,pane}=screenPoint(pos)
  el.hidden=x<pane.x||x>pane.right||y<pane.y||y>pane.bottom
  el.style.left=x+'px';el.style.top=y+'px'
 }
 if(t>1.65)noses.length=0
}
const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
const drags=new Map()
addEventListener('blur',()=>drags.clear())
renderer.domElement.style.touchAction='none'
renderer.domElement.oncontextmenu=e=>e.preventDefault()
renderer.domElement.onpointerdown=e=>{
 if(atMenu||train.active)return
 if(studio)return pointWorld(e)
 const j=split&&(stacked?e.clientY>=views[0].bottom:e.clientX>=views[0].right)?1:0
 if(e.button===1){e.preventDefault();return resetView(j)}
 if(e.pointerType==='mouse'&&e.button===0)return pointWorld(e)
 e.target.setPointerCapture(e.pointerId)
 drags.set(e.pointerId,{j,x:e.clientX,y:e.clientY,moved:e.button===2})
}
renderer.domElement.onpointermove=e=>{
 const d=drags.get(e.pointerId)
 if(!d)return
 const x=e.clientX-d.x,y=e.clientY-d.y
 if(!d.moved&&Math.hypot(x,y)<8)return
 d.moved=true;d.x=e.clientX;d.y=e.clientY
 orbit(d.j,-x*.008,y*.006)
}
renderer.domElement.onpointercancel=e=>drags.delete(e.pointerId)
renderer.domElement.onpointerup=e=>{
 const d=drags.get(e.pointerId)
 drags.delete(e.pointerId)
 if(d&&!d.moved)pointWorld(e)
}
function pointWorld(e){
 if(atMenu||train.active)return
 const j=split&&(stacked?e.clientY>=views[0].bottom:e.clientX>=views[0].right)?1:0
 if(action)return
 const pane=views[j],cam=pane.cam,px=e.clientX-pane.x,py=e.clientY-pane.y
 const here=j?secondArea():area
 ray.setFromCamera({x:px/pane.width*2-1,y:1-py/pane.height*2},cam)
 for(const s of train.stations)if(ray.intersectObject(s.root).length)return train.ticket(j,s)
 const walkTo=(x,z)=>go(x,z,false,j)
 if(prizeGuitar.visible&&ray.intersectObject(prizeGuitar).length){
  if(guitarPrompt(j))return interact(j)
  return walkTo(guitarSpot.x,guitarSpot.z)
 }
 if(giftBike.visible&&ray.intersectObject(giftBike).length){
  if(bikePrompt(j))return interact(j)
  return walkTo(bikeSpot.x,bikeSpot.z)
 }
 if(giftCarpet.visible&&ray.intersectObject(giftCarpet).length){
  if(carpetPrompt(j))return interact(j)
  return walkTo(carpetSpot.x,carpetSpot.z)
 }
 for(const o of [lagoon.marina,boat,lagoon.canoe]){
  if(!ray.intersectObject(o).length)continue
  const p=j?buddyPos():player.position
  if(p.distanceTo(o.position)<4.9&&lagoon.prompt(j))return interact(j)
  return walkTo(o.position.x,o.position.z)
 }
 for(const {pearl} of lagoon.dolphins)if(pearl.visible&&ray.intersectObject(pearl).length)return walkTo(pearl.position.x,pearl.position.z)
 for(const [i,{root}] of gameSites.entries()){
  if(ray.intersectObject(root).length||i===4&&ray.intersectObject(games.park).length)return visitGame(i,j)
 }
 if(here===12){
  if(beacon.visible&&ray.intersectObject(beacon).length)return replayHeroes()
  for(const g of hoops)if(g.visible){
   const v=g.position.clone().project(cam)
   if(Math.hypot((1+v.x)*pane.width/2-px,(1-v.y)*pane.height/2-py)<36||ray.intersectObject(g).length)return walkTo(g.position.x,g.position.z)
  }
 }
 for(const [i,a] of zoo.entries())if(ray.intersectObject(a.g).length)return helpWild(i,j)
 if(snowball.visible){
  const v=snowball.position.clone().project(cam)
  if(Math.hypot((1+v.x)*pane.width/2-px,(1-v.y)*pane.height/2-py)<33||ray.intersectObject(snowball).length)return walkTo(targetSnow.x,targetSnow.z)
 }
 if(awake&&ray.intersectObject(snowPal).length)return snowAsk()
 if(ray.intersectObject(millinery).length)return enterStudio('hats')
 if(ray.intersectObject(cottage).length)return enterStudio('house')
 for(let i=0;i<2;i++)if(nests[i].visible&&ray.intersectObject(nests[i]).length)return incubator(i+6,j)
 for(let i=0;i<models.length;i++)if(i!==data.girl&&i!==partnerId&&models[i].root.visible&&ray.intersectObject(models[i].root).length)return friendPage(i,j)
 for(const person of staff)if(ray.intersectObject(person.root).length)return talkTeacher(person,j)
 if(ray.intersectObject(chest).length)return hunt(j)
 for(const key of locks)if(key.visible&&ray.intersectObject(key).length)return walkTo(key.position.x,key.position.z)
 if(ray.intersectObject(toyChest).length)return openToys(j)
 for(const star of [...treasures,...shells,...questItems]){
  if(!star.visible)continue
  const v=star.position.clone().project(cam)
  const dx=(v.x+1)*pane.width/2-px,dy=(1-v.y)*pane.height/2-py
  if(Math.hypot(dx,dy)<29||ray.intersectObject(star).length)return walkTo(star.position.x,star.position.z)
 }
 if(egg.visible&&ray.intersectObject(egg).length)return incubator(3,j)
 const hit=ray.intersectObjects(pets.filter(p=>p.root.visible).map(p=>p.root))[0]
 if(hit){
  let o=hit.object
  while(o.parent!==world)o=o.parent
  const id=pets.findIndex(p=>p.root===o)
  return j?secondPet(id):visit(id)
 }
 const groundPoint=ray.ray.intersectPlane(ground,new T.Vector3())
 if(j){
  if(groundPoint){limit(groundPoint,secondFlying);secondRoute=[groundPoint];secondTrip=-1}
  return
 }
 leave()
 destination=groundPoint
 if(destination)limit(destination)
}
function limit(v,airborne=flying){
 v.x=T.MathUtils.clamp(v.x,-86,86);v.z=T.MathUtils.clamp(v.z,-80,56)
 if(airborne)return
 let dx=(v.x-8)/2.56,dz=(v.z-1.12)/2.94,r=Math.hypot(dx,dz)
 if(r<1){
  const a=Math.atan2(dz,dx)
  v.x=8+2.56*Math.cos(a);v.z=1.12+2.94*Math.sin(a)
 }
}
// Touch toggles stay latched. Keyboard and controller sprints last only while held.
const runLocks=[false,false],padRun=[false,false]
function powered(j){
 return rainbow.visible&&isRunning(j)&&!action&&!seated(j?partnerId:data.girl)&&
  (j?p2Mount<0&&!secondVehicle&&!isSea(buddyPos().x,buddyPos().z):mountId<0&&!transport())
}
function dashFrame(){
 if(!rainbow.visible)return
 let play=false
 for(let j=0;j<(duo?2:1);j++){
  const id=j?partnerId:data.girl,m=models[id],active=powered(j)
  const moving=active&&m.root.position.distanceToSquared(contacts[id].last)>.00001
  dash.draw(j,m,moving,time)
  if(moving)play=true
 }
 dash.audio(music&&play)
}
function isRunning(j){
 const shift=duo?(j?keys.ShiftLeft:keys.ShiftRight):keys.ShiftLeft||keys.ShiftRight
 return runLocks[j]||padRun[j]||!!shift
}
function setRunLock(j,on){
 runLocks[j]=on
 const button=$(j?'j2run':'run'),label=on?'Andar':'Correr',icon=on?'🚶':'🏃'
 button.setAttribute('aria-pressed',String(on))
 button.innerHTML=j?'J2 '+icon:icon+' <span>'+label+'</span>'
 button.ariaLabel=(j?'J2 ':'')+label
}
for(const j of [0,1])$(j?'j2run':'run').onclick=()=>{
 setRunLock(j,!runLocks[j])
}
onkeydown=e=>{
 if(schemes.capture(e)||schemes.key(e))return
 if(train.active){
  e.preventDefault()
  if(!e.repeat){
   if(e.code==='Escape')train.end()
   else if(['Enter','Space','KeyE','KeyF'].includes(e.code))train.request()
  }
  return
 }
 if($('village').open&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
  if(e.repeat){e.preventDefault();return}
  if(village.key(e)){e.preventDefault();return}
 }
 if(atMenu&&!book.open){
  if(e.code==='Tab')return
  if(document.activeElement===$('replayOpening')&&['Space','Enter'].includes(e.code))return
  e.preventDefault()
  if(e.code==='Escape')return backPanel()
  if(['Space','Enter'].includes(e.code)&&activePanel().contains(document.activeElement)&&!e.repeat)return document.activeElement.click()
  if(e.code.startsWith('Arrow'))navigatePanel(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1)
  else if(!e.repeat&&['Space','Enter','KeyE'].includes(e.code))navigatePanel(0,true)
  return
 }
 if(studio||document.querySelector('dialog[open]')){
  if(book.open&&e.code==='Escape'&&book.dataset.page){
   e.preventDefault()
   if(!e.repeat)closeBook()
   return
  }
  if(e.code==='Escape'&&studio)exitStudio()
  if(e.code.startsWith('Arrow')){e.preventDefault();navigatePanel(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1)}
  return
 }
 const code=schemes.code(e.code)
 if(code==='Space')e.preventDefault()
 sound();keys[code]=true
 if(action||e.repeat)return
 if(!$('care').hidden&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','KeyE'].includes(code)){
  e.preventDefault();keys[code]=false
  navigatePanel(['ArrowLeft','ArrowUp'].includes(code)?-1:['ArrowRight','ArrowDown'].includes(code)?1:0,['Enter','KeyE'].includes(code))
  return
 }
 if(!$('snowInvite').hidden&&['KeyE','Enter','Escape'].includes(code)){
  e.preventDefault();$(code==='Escape'?'noSnow':'yesSnow').click();return
 }
 if(code==='Escape'&&games.has(0))return games.leave(0)
 if(!studio&&code==='KeyL')return ice.cast(0)
 if(!studio&&code==='KeyN'&&duo)return ice.cast(1)
 if(code==='Digit1')return useTool(0)
 if(code==='Digit2'&&duo)return useTool(1)
 if(code==='Home')return resetView()
 if(code==='KeyO')return hear(0)
 if(code==='Digit0'&&duo)return hear(1)
 if(code==='KeyQ')return cycleItem(0)
 if(code==='KeyZ'&&duo)return cycleItem(1)
 if(code==='KeyJ')return train.ticket()
 if(code==='Space')return mountId>=0?toggleFlight():jump(0)
 if(code==='KeyC')jump(0)
 if(code==='KeyX'&&duo)jump(1)
 if(code==='KeyI')return schemes.begin(code,'social',0,()=>trails.choices(0))
 if(code==='KeyU'&&duo)return schemes.begin(code,'social',1,()=>trails.choices(1))
 if(code==='KeyP')toot()
 if(code==='KeyT')toggleDance()
 if(code==='KeyY'&&duo)toggleDance(1)
 if(code==='KeyH'&&duo)toot(1)
 if(code==='KeyV')openMenu()
 if(code==='KeyF'&&duo)interact(1)
 if(code==='KeyG'&&duo)return schemes.begin(code,'ride',1,()=>quickRide(1))
 if(code==='KeyM')showMap()
 if(code==='KeyB')return schemes.begin(code,'ride',0,()=>quickRide(0))
 if(code==='KeyK')unlocked('skate')?setWheels('skate'):travelMenu(0)
 if(code==='KeyR')mountId<0&&!wheels?(selected>=0&&!destination&&!wild(selected)&&ride(selected)):dismount()
 if(code==='Escape'){
  e.preventDefault()
  if(selected>=0||destination)leave()
  else if(touchLayout.matches)showWelcome()
  else gameMenu()
 }
 if(code==='KeyE')interact(0)
}
onkeyup=e=>{
 const code=schemes.code(e.code)
 keys[code]=false;schemes.release(code)
}
onblur=()=>keys={}
let quality=1,split=false,stacked=false
const focus=new T.Vector3(),view=new T.Vector3(3,17,26)
const partnerCam=cam.clone(),partnerSun=sun.clone()
world.add(partnerSun);partnerSun.visible=false
const views=[{cam,focus,sun},{cam:partnerCam,focus:new T.Vector3(),sun:partnerSun}]
const buddyPos=()=>models[partnerId].root.position
// Each player tracks crossings independently, even before the camera splits.
const arrivals=views.map(()=>{
 const label=document.createElement('div')
 label.className='areaName'
 document.body.append(label)
 return {label,region:-1,animation:null}
})
function showArrivals(){
 for(const [j,state] of arrivals.entries()){
  const id=j?secondArea():area
  const pane=views[split?j:0],label=state.label
  if(id!==state.region){
   state.region=id
   state.animation?.cancel()
   if(id<0||j&&!split&&id===area)continue
   label.textContent=(duo&&!split&&area!==secondArea()?'J'+(j+1)+' • ':'')+places[id]
   state.animation=label.animate([
    {opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.71},{opacity:0}
   ],{duration:2700,easing:'ease-in-out'})
  }
  if(state.animation?.playState!=='running')continue
  const shared=duo&&!split&&area!==secondArea()
  label.style.left=(pane.x+pane.width/2)+'px'
  label.style.top=(pane.y+pane.height*.3+(shared&&j?40:0))+'px'
  label.style.maxWidth=pane.width*.76+'px'
  label.style.fontSize=Math.max(16,Math.min(32,pane.width/19,pane.height/16))+'px'
 }
}
function layoutViews(){
 if(!split)for(const tag of secondTags.values())tag.hidden=true
 stacked=innerHeight>innerWidth
 const halfW=split&&!stacked?Math.floor(innerWidth/2):innerWidth
 const halfH=split&&stacked?Math.floor(innerHeight/2):innerHeight
 views.forEach((pane,j)=>{
  const x=j&&split&&!stacked?halfW:0,y=j&&split&&stacked?halfH:0
  const width=x?innerWidth-x:halfW,height=y?innerHeight-y:halfH
  Object.assign(pane,{x,y,width,height,right:x+width,bottom:y+height})
  const aspect=width/height
  const w=Math.max(split?9:12,Math.min(22,13.1*aspect))*(closeUp?.74:1),h=w/aspect
  Object.assign(pane.cam,{left:-w/2,right:w/2,bottom:-h/2,top:h/2})
  pane.cam.updateProjectionMatrix()
 })
 document.body.classList.toggle('split',split)
 document.body.classList.toggle('stacked',stacked)
}
function resize(){
 layoutViews()
 renderer.setPixelRatio(maxPixels()*quality);renderer.setSize(innerWidth,innerHeight)
}
onresize=resize;resize()
$('zoom').onclick=()=>{closeUp=!closeUp;resize()}
// Different distances for splitting and rejoining prevent flicker at the edge.
const basePitch=Math.atan2(17,Math.hypot(3,26))
const angles=views.map(()=>({yaw:0,pitch:basePitch}))
function orbit(j,x,y){
 if(!x&&!y)return
 const a=angles[split?j:0],speed=schemes.cfg.sensitivity/100
 a.yaw+=x*speed
 a.pitch=Math.max(.43,Math.min(1.2,a.pitch+y*speed))
}
function resetView(j){
 for(const a of j===undefined?angles:[angles[split?j:0]]){a.yaw=0;a.pitch=basePitch}
}
function camera(dt){
 const pos=player.position,buddy=duo?buddyPos():null
 const apart=duo&&pos.distanceTo(buddy)>(split?5.5:8.5)
 const changed=apart!==split
 if(changed&&apart)Object.assign(angles[1],angles[0])
 if(changed){split=apart;layoutViews();shadowAt=-Infinity}
 const near=selected>=0&&!destination
 const aim=near?pos.clone().lerp(pets[selected].root.position,.5):pos
 const goal=new T.Vector3(aim.x,.97,aim.z+(near?.66:-1.15))
 if(transport())goal.y+=flyingRide(wheels)?altitude+.46:.51
 if(mountId>=0){goal.y+=.82+altitude*.82;goal.z+=.38}
 let framing=near?(closeUp?1.34:1.65):1
 if(duo&&!split){
  goal.x=(pos.x+buddy.x)*.5;goal.z=(pos.z+buddy.z)*.5-.72
  goal.y=1+Math.max(model.seat.position.y,models[partnerId].seat.position.y)*.5
  framing=Math.min(1,cam.right*1.45/(Math.abs(pos.x-buddy.x)+4),cam.top*1.48/(Math.abs(pos.z-buddy.z)*.65+5))
 }
 function follow({cam,focus},center,zoom){
  const ease=changed||focus.distanceTo(center)>12?1:1-Math.exp(-dt*(split?6:4))
  cam.zoom+=(zoom-cam.zoom)*ease
  cam.updateProjectionMatrix()
  focus.lerp(center,ease)
  const {yaw,pitch}=angles[cam===views[0].cam?0:1]
  cam.position.setFromSphericalCoords(view.length(),Math.PI/2-pitch,Math.atan2(3,26)+yaw).add(focus);cam.lookAt(focus);cam.updateMatrixWorld()
 }
 follow(views[0],goal,framing)
 if(split){
  follow(views[1],new T.Vector3(buddy.x,1+models[partnerId].seat.position.y*.74,buddy.z-1.15),1)
  const text='J2 • '+places[region(buddy.x,buddy.z)]
  if($('secondPlace').textContent!==text)$('secondPlace').textContent=text
 }
 mapLabels(near,0)
 if(split)mapLabels(near,1)
}
// Update the frustum and the shadow caster for each view of the same world.
function drawView({cam,focus,sun:light}){
 sun.visible=light===sun;partnerSun.visible=light===partnerSun
 light.color.copy(sun.color)
 light.position.set(focus.x-8,16,focus.z+7)
 light.target.position.set(focus.x,0,focus.z);light.target.updateMatrixWorld()
 // Keep distant scenery out of both the color and shadow passes.
 for(const [i,g] of sections.entries())g.visible=Math.abs(focus.x-(i-2)*17)<25
 land.visible=Math.abs(focus.x)<36
 forest.visible=focus.x<-1
 city.visible=focus.x>1
 // Project a conservative ground rectangle, including tall scenery.
 const {yaw,pitch}=angles[cam===views[0].cam?0:1]
 const theta=yaw+Math.atan2(3,26),c=Math.abs(Math.cos(theta)),s=Math.abs(Math.sin(theta))
 const w=cam.right/cam.zoom,d=cam.top/cam.zoom/Math.sin(pitch)
 const width=w*c+d*s,depth=w*s+d*c
 for(const tile of sceneryTiles){
  const b=tile.geometry.boundingBox,x=focus.x-tile.parent.position.x,z=focus.z-tile.parent.position.z
  const height=Math.max(0,b.max.y)/Math.tan(pitch)
  tile.visible=b.max.x>x-width-height*s-3&&b.min.x<x+width+height*s+3&&b.max.z>z-depth-height*c-3&&b.min.z<z+depth+height*c+3
 }
 const actors=atMenu||train.active?[]:split?[models[party()[cam===views[0].cam?0:1]]]:party().map(i=>models[i])
 setSight(cam,actors)
 renderer.render(world,cam)
}
function renderRanch(){
 if(!split)return drawView(views[0])
 const update=renderer.shadowMap.needsUpdate
 renderer.setScissorTest(true)
 for(const pane of views){
  const {x,bottom,width,height}=pane
  renderer.setViewport(x,innerHeight-bottom,width,height)
  renderer.setScissor(x,innerHeight-bottom,width,height)
  renderer.shadowMap.needsUpdate=update
  drawView(pane)
 }
 renderer.setScissorTest(false)
 renderer.setViewport(0,0,innerWidth,innerHeight)
 sun.visible=true;partnerSun.visible=false
}
function paneFor(pos){
 return split&&Math.hypot(pos.x-buddyPos().x,pos.z-buddyPos().z)<Math.hypot(pos.x-player.position.x,pos.z-player.position.z)?1:0
}
function screenPoint(v,j=paneFor(v)){
 const pane=views[j]
 v.project(pane.cam)
 return {x:pane.x+(1+v.x)*pane.width/2,y:pane.y+(1-v.y)*pane.height/2,pane,j}
}
// Each camera owns its labels. Moving across the midpoint between two players
// must not move a clickable target from one half of the screen to the other.
function viewTag(original,j){
 if(!j)return original
 let tag=secondTags.get(original)
 if(!tag){
  tag=original.cloneNode(true)
  tag.second=true
  tag.onclick=original.onclick
  original.parentElement.append(tag)
  secondTags.set(original,tag)
 }
 return tag
}
function positionTag(tag,x,y){
 if(tag.hidden)tag.hidden=false
 tag.style.left=Math.round(x)+'px'
 tag.style.top=Math.round(y)+'px'
}
const signAreas=[[],[]]
function mapLabels(near,j){
 const rects=signAreas[j]
 rects.length=0
 function place(original,obj,height,margin,hidden=false,halfWidth=54){
  const tag=viewTag(original,j)
  const v=obj.position.clone();v.y+=height
  const {x,y,pane}=screenPoint(v,j)
  const top=pane.y+(pane.y?56:94)
  if(hidden||near&&!j||x<pane.x+margin||x>pane.right-margin||y<top||y>pane.bottom-(pane.bottom===innerHeight?91:12)){
   tag.hidden=true;return
  }
  // Leave a small gap before dropping back down to prevent repeated swaps.
  const gap=tag.lifted?6:0
  let bottom=y
  while(rects.some(r=>Math.abs(x-r.x)<halfWidth+r.halfWidth+gap&&Math.abs(bottom-r.y)<36+gap))bottom-=43
  tag.lifted=bottom<y
  if(bottom<top-24){tag.hidden=true;return}
  rects.push({x,y:bottom,halfWidth})
  positionTag(tag,x,bottom)
 }
 for(const {tag,root} of train.stations)place(tag,root,2.75,46,!!action)
 place(shopTag,millinery,2.28,54)
 for(const {id,root,tag} of staff){
  const width=(innerWidth<=740?12:16)+tag.textContent.length*(innerWidth<=740?3.3:4.1)
  place(tag,root,id==='carol'?3.36:3.05,width,false,width)
 }
 for(const p of pets)place(p.tag,p.root,2.86*p.root.scale.y,42,!p.root.visible||p.i===mountId||p.i===p2Mount||selected===p.i)
}
function turn(o,angle,d){
 o.rotation.y+=Math.atan2(Math.sin(angle-o.rotation.y),Math.cos(angle-o.rotation.y))*(1-Math.exp(-11*d))
}
const dust=Array.from({length:20},(_,i)=>{
 const glint=ball(world,[gold,white,pink,0x81ffff][i%4],0,0,0,.065)
 glint.castShadow=false
 return glint
})
// Ground contacts use circles in the x-z plane. Keep pets planted and slide
// a guided walker along the tangent instead of blocking her route.
function avoidStill(pos,old,auto=false,second=false){
 const dx=pos.x-old.x,dz=pos.z-old.z
 function circle(o,r){
  let x=pos.x-o.x,z=pos.z-o.z
  const d=Math.hypot(x,z)
  if(d>=r)return
  if(d<.001){x=1;z=0}else{x/=d;z/=d}
  const target=second?secondRoute[0]:destination
  if(auto&&target){
   if(Math.hypot(target.x-o.x,target.z-o.z)<r){
    if(second)secondRoute.shift()
    else{
     destination=route.shift()||null
     if(!destination){guided=false;guideText();if(selected>=0)openCare()}
    }
   }else{
    const sign=x*dz-z*dx<0?-1:1
    const a=sign*Math.min(.32,Math.hypot(dx,dz)/r)
    const sin=Math.sin(a),cos=Math.cos(a)
    ;[x,z]=[x*cos-z*sin,x*sin+z*cos]
   }
  }
  pos.x=o.x+r*x;pos.z=o.z+r*z
 }
 for(const p of pets)if(p.root.visible&&p.i!==mountId&&p.i!==p2Mount)circle(p.root.position,young(p.i)?.95:1.44)
 if(Math.abs(pos.x)<10&&Math.abs(pos.z)<8)for(const a of yard.animals)circle(a.root.position,a.dog?.93:.72)
 circle(lagoon.marina.position,1.62)
 if(!auto)for(const car of train.cars)circle(car.position,1.6)
 if(pos.x>24&&pos.x<43)for(const {root} of staff)circle(root.position,1.2)
 if(snowPal.visible)circle(snowPal.position,1.44)

 // A map trip should end beside a waiting player instead of pushing them.
 if(duo&&auto){
  const other=second?player.position:buddyPos()
  const radius=transport()||mountId>=0||secondVehicle||p2Mount>=0||buddyWet()?1.88:1.35
  circle(other,radius)
 }
 if(pos.x< -55&&pos.z>11)for(const a of zoo)circle(a.g.position,1.48)
}
const contacts=models.map(()=>({last:point(0,0),fall:-10,dance:0}))
function seated(i){return time-contacts[i].fall<1.55}
let lastSorry=-10
const recentApologies=[],lastBump=new Map()
function apologize(mover){
 if(time-lastSorry<=1.5)return
 const again=time-(lastBump.get(mover)??-Infinity)<30
 const options=['sorry','sorryOops','sorryClumsy']
 if(again)options.push('sorryAgain')
 const fresh=options.filter(id=>!recentApologies.includes(id))
 // When the repeat apology no longer fits, reuse the oldest ordinary line.
 const line=again&&fresh.includes('sorryAgain')?'sorryAgain':
  fresh.length?fresh[Math.floor(Math.random()*fresh.length)]:recentApologies.find(id=>options.includes(id))
 speak(girlLine(line,mover))
 recentApologies.push(line)
 if(recentApologies.length>3)recentApologies.shift()
 lastBump.set(mover,time)
 lastSorry=time
}
function toggleDance(j=0,breakOnly=false,other=null){
 const i=j?partnerId:data.girl
 if(i<0||action||ice.frozen(i)||seated(i))return
 stopRoute(j)
 const c=contacts[i]
 c.breaking=!!data.medals[5]
 c.dance=!breakOnly&&c.dance>time?0:time+6
 if(other?.child){
  const k=models.indexOf(other.child)
  if(k>=0&&!ice.frozen(k)&&!games.role(k)){
   if(party().includes(k)){
    stopRoute(party().indexOf(k))
    contacts[k].dance=c.dance
    contacts[k].breaking=c.breaking
   }else walkers[k].dance=c.dance
  }
 }
 if(c.dance){sound();chime(523);chime(659,.14);chime(784,.28)}
}
$('dance').onclick=()=>toggleDance()
function dancePose(m,i,riding){
 const t=6+time-contacts[i].dance
 if(!riding&&contacts[i].breaking&&t>1&&t<5){
  const u=Math.min(1,(t-1)*3,(5-t)*3)
  m.seat.position.y+=1.58*u
  m.seat.rotation.set(0,(t-1)*pi*3,2.36*u,'YXZ')
  m.legs.forEach((leg,k)=>leg.rotation.x=sides[k]*(1.1+.45*Math.sin(t*8))*u)
  m.arms.forEach((arm,k)=>arm.rotation.z=sides[k]*2.53*u)
  return
 }
 const beat=Math.sin(t*7),bounce=Math.abs(beat)
 m.body.rotation.z=.21*beat
 if(!riding){
  m.seat.position.y+=.24*bounce
  m.seat.rotation.y=.46*Math.sin(3.5*t)+2*pi*T.MathUtils.smoothstep(t,2.4,3.4)
 }
 for(let k=0;k<2;k++){
  const side=k?1:-1
  m.arms[k].rotation.set(-.45+.48*beat,0,side*1.72+.88*beat)
  if(!riding)m.legs[k].rotation.x=-.9*Math.max(0,beat*side)
 }
}
function resolveBumps(dt){
 const main=data.girl
 const airborne=i=>(i===main||i===partnerId)&&heroFlight(models[i].root.position)||(i===main?flying:i===partnerId&&(secondFlying||p2Mount>=0&&buddyWet()))
 const running=i=>i===main?!!transport()||mountId>=0||!!action:i===partnerId?secondVehicle||p2Mount>=0||buddyWet():i===companion&&isSea(models[i].root.position.x,models[i].root.position.z)
 for(let pass=0;pass<3;pass++)for(let a=0;a<models.length;a++)for(let b=a+1;b<models.length;b++){
  if(hiddenChild(a)||hiddenChild(b)||!models[a].root.visible||!models[b].root.visible||airborne(a)!==airborne(b))continue
  const p=models[a].root.position,q=models[b].root.position
  const gap=Math.hypot(p.x-q.x,p.z-q.z)
  const radius=running(a)||running(b)?1.85:1.32
  if(gap>=radius)continue
  const normal=gap>.001?Math.atan2(q.z-p.z,q.x-p.x):0
  const dx=Math.cos(normal)*(radius-gap),dz=Math.sin(normal)*(radius-gap)
  const controlled=i=>i===main||i===partnerId
  // Attribute the impact to the player actually moving into the other child.
  const speed=(v,i)=>((v.x-contacts[i].last.x)*Math.cos(normal)+(v.z-contacts[i].last.z)*Math.sin(normal))/dt
  const va=controlled(a)&&dt>0?speed(p,a):0,vb=controlled(b)&&dt>0?-speed(q,b):0
  const mover=va>vb?a:b,fallen=mover===a?b:a
  const hit=!ice.frozen(a)&&!ice.frozen(b)&&pass===0&&contacts[a].last.distanceTo(contacts[b].last)>radius+.00001&&Math.max(va,vb)>.32&&Math.max(va,vb)<22&&
   time-Math.max(contacts[a].fall,contacts[b].fall)>2.1&&!running(fallen)&&!airborne(fallen)
  if(hit){
   contacts[fallen].fall=time
   contacts[fallen].dance=0
   walkers[fallen].dance=0
   chime(209,0,.18);chime(148,.1,.21)
   apologize(mover)
  }
  const weight=ice.frozen(a)?0:ice.frozen(b)?1:seated(a)&&!running(b)?0:seated(b)&&!running(a)?1:a===main?0:b===main?1:a===partnerId?0:b===partnerId?1:.5
  p.x-=dx*weight;p.z-=dz*weight;q.x+=dx*(1-weight);q.z+=dz*(1-weight)
 }
 for(const [i,m] of models.entries()){
  const v=m.root.position
  if(m.root.visible){
   const height=i===main?altitude+trails.jumpHeight(0):i===partnerId?(buddyAltitude()||trails.jumpHeight(1)):0
   clearWalls(v,contacts[i].last,height)
  }
  if(i!==main&&i!==partnerId)walkers[i].pos.copy(v)
  if(i===partnerId){
   if(p2Mount>=0){const o=pets[p2Mount].root;o.position.x=v.x;o.position.z=v.z}
   if(secondBoard.visible)secondBoard.position.copy(v)
  }
  m.body.rotation.x=m.body.rotation.z=m.body.position.z=0
  if(i===main||i===partnerId){
   if(v.distanceToSquared(contacts[i].last)>.00001||i===main&&(action||destination))contacts[i].dance=0
   const dancing=contacts[i].dance>time
   if(i===main&&$('dance').getAttribute('aria-pressed')!==String(dancing))$('dance').setAttribute('aria-pressed',String(dancing))
   if(dancing&&!ice.frozen(i))dancePose(m,i,running(i))
  }
  if(!seated(i)||running(i))continue
  const t=time-contacts[i].fall
  const sit=T.MathUtils.smoothstep(t,0,.24)*(1-T.MathUtils.smoothstep(t,1,1.55))
  // Rotate around the hips and let the head settle just above the grass.
  m.seat.position.y-=.29*sit
  m.body.rotation.x=-1.22*sit
  m.body.position.y+=.34*sit
  m.body.position.z=.44*sit
  for(let k=0;k<2;k++){
   m.legs[k].rotation.x=-1.39*sit
   m.arms[k].rotation.z=(k?1:-1)*(.33+sit*1.14)
  }
 }
}
function animate(dt){
 for(const [i,m] of models.entries())contacts[i].last.copy(m.root.position)
 time+=dt;campus.frame(time)
 if(nearView(yard.animals[0].root.position))yard.frame(dt,time)
 const pos=player.position
 let dir=inputDir(0)
 if(action||ice.frozen(data.girl)||seated(data.girl))dir.setScalar(0)
 else if(dir.lengthSq())leave()
 else if(destination){
  const next=waypoint(pos,clearWalls(destination,null,altitude),altitude)
  dir.subVectors(next,pos)
  if(dir.length()<.1&&next===destination){
   dir.setScalar(0);destination=route.shift()||null
   if(!destination){
    guided=false;guideText()
    if(selected>=0)openCare()
   }
  }
 }
 const gliding=rink.move(0,pos,dir,!!destination,dt)
 const remaining=dir.length()
 const walk=remaining>0
 const previous=pos.clone()
 const fast=powered(0),running=isRunning(0)
 const pace=dt*(games.has(0,1)?7.2:flying?11:sailing?lagoon.aboard(0)||lagoon.mounted(0)?9:6.2:wheels==='bike'?8.9:wheels==='sled'?10:wheels==='skate'?7.25:mountId>=0?7.8:fast?12.5:running?8.15:guided?6.3:4.65)
 altitude+=T.MathUtils.clamp((wheels==='carpet'?carpetHeight:flying?2.48:0)-altitude,-dt*3.7,dt*3.7)
 if(walk){
  const before=pos.clone()
  if(gliding)pos.addScaledVector(dir,pace*1.24)
  else pos.addScaledVector(dir.normalize(),destination?Math.min(remaining,pace):pace)
  limit(pos)
  if(destination&&dt>.001&&pos.distanceTo(before)<.001){
   if(guided){destination=route.shift()||point(0,5)}
   else leave()
  }
  turn(player,Math.atan2(dir.x,dir.z),dt)
 }else if(selected>=0){
  const p=pets[selected].root.position
  turn(player,Math.atan2(p.x-pos.x,p.z-pos.z),dt)
 }
 if(!flying&&!ice.frozen(data.girl))avoidStill(pos,previous,!!destination)
 clearWalls(pos,previous,altitude+trails.jumpHeight(0))
 crossShore(pos,previous)
 const riding=mountId>=0
 const moved=pos.distanceTo(previous)
 const stride=moved>.0001&&!transport()?Math.sin(time*(running?19:13))*(running?1.35:1):0
 const step=riding?0:stride
 const bob=flying?.118*Math.sin(time*3):Math.abs(stride)*.085
 model.seat.position.set(0,riding?1.28+altitude+bob:0,riding?-.33:0)
 model.seat.rotation.set(riding?.125:0,0,0,'XYZ')
 model.body.position.y=.036*Math.sin(time*3)+Math.abs(step)*.096
 for(let j=0;j<2;j++){
  model.legs[j].position.set(0,.474,0)
  model.arms[j].rotation.z=j?.33:-.33
  model.legs[j].position.x=(j?1:-1)*(riding?.475:.175)
  model.legs[j].rotation.z=riding?(j?.68:-.68):0
  model.legs[j].rotation.x=riding?-.64:step*(j?-.72:.72)
  model.arms[j].rotation.x=riding?-1.06:action?-1.2+Math.sin(time*14)*.31:step*(j?.56:-.56)
 }
 drive(pos,moved)
 player.position.y=0
 const onIsland=pos.z>32&&!isSea(pos.x,pos.z)
 if(onIsland&&wheels!=='carpet'){
  model.seat.position.y+=.17
  if(wheels==='bike')bike.position.y=.17
  if(wheels==='skate')board.position.y=.17
 }
 seaUpdate(pos,dt)
 dust.forEach((glint,j)=>{
  glint.visible=flying
  if(!flying)return
  const phase=(time*1.25+j/dust.length)%1
  if(phase<dt*1.25||glint.position.y<.3){
   glint.position.copy(pos)
   glint.position.x+=Math.cos(j*5)*.73
   glint.position.z+=Math.sin(j*5)*.73
   glint.position.y=altitude+.59
  }
  glint.position.y-=dt*1.2
  glint.scale.setScalar(.089*Math.sin(phase*pi))
 })
 const u=action?(time-action.start)/2:0
 for(let p of pets){
  let a=time*2+p.i*1.74,here=selected===p.i,act=action?.i===p.i?action.k:-1
  const v=p.root.position
  if(p.i===p2Mount)continue
  if(p.i===mountId){
   v.copy(pos);v.y=altitude+bob+(onIsland?.17:0)
   p.root.rotation.y=player.rotation.y;p.head.rotation.y=0
   p.body.position.y=0
   p.head.rotation.x=.07*Math.sin(time*5)
   p.wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(time*8)*(flying?.85:.26))
   p.feet.forEach((l,j)=>l.rotation.x=flying?.69:stride*(j===0||j===3?.67:-.67))
   continue
  }
  // Keep paws planted. Only the head follows a nearby visitor.
  const look=here?Math.atan2(pos.x-v.x,pos.z-v.z)-p.root.rotation.y:0
  const yaw=T.MathUtils.clamp(Math.atan2(Math.sin(look),Math.cos(look)),-.83,.83)
  p.head.rotation.y+=((here?yaw:.097*Math.sin(a*.62))-p.head.rotation.y)*(1-Math.exp(-7*dt))
  p.body.position.y=act===2?.58*Math.abs(Math.sin(u*pi*3)):0
  const chatting=castPets[p.i]===talking&&!balloon.hidden
  p.head.rotation.x=act===0?.18+.28*Math.sin(u*19):chatting?.105*Math.sin(time*12):.055*Math.sin(a)
  p.head.rotation.z=act===1?.2*Math.sin(u*12):.07*Math.sin(a*.7)
  p.wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*.28*Math.sin(a*2))
  p.feet.forEach((l,j)=>l.rotation.x=act===2?.48*Math.sin(19*u+j):0)
 }
 for(let k=0;k<3;k++){
  let o=props[k];o.visible=action?.k===k
  if(!o.visible)continue
  const target=pets[action.i].root.position
  o.position.copy(pos).lerp(target,k===2?.43+.24*Math.cos(u*6*pi):k===1?.68:.35)
  o.position.y=k===2?.33+1.18*Math.abs(Math.sin(u*6*pi)):k===1?2.17:1.27+.12*Math.sin(19*u)
  if(k===1)o.position.x+=.32*Math.sin(18*u)
  if(k===2)o.rotation.z=u*12
 }
 hearts.forEach((h,j)=>{
  const q=u*2-.26*j
  h.visible=q>0&&q<1
  if(!h.visible)return
  h.position.copy(pets[action.i].root.position)
  h.position.x+=.68*Math.sin(j*2);h.position.y=2.43+q*1.6
  h.scale.setScalar(1.42*Math.sin(q*pi))
 })
 if(u>=1)finish()
 sparks.position.y=.26*Math.sin(time*2);sparks.position.x=-32+.34*Math.cos(time)
 sails.rotation.z=time*.27
 duck.position.set(8+.76*Math.sin(time*.48),.05+.03*Math.sin(time*4),1.3+.84*Math.cos(time*.48))
 duck.rotation.y=time*.48+pi/2
 snowflakes.position.y=.64*Math.sin(time)
 partnerFrame(dt)
 if(duo)collectStars(models[partnerId].root.position)
 friendsFrame(dt);resolveBumps(dt);explore(pos);snowFrame();westFrame()
 for(const [i,m] of models.entries())m.hat.visible=!(i===data.girl&&helmet.visible||i===partnerId&&secondHelmet.visible)
 camera(dt);puffFrame()
}
// Two playgrounds across the trails west of the forest and picnic.
const west=group(world)
for(let k=0;k<25;k++)ball(west,0xffe29b,-40-k,.081,19,1,.033,1.1)
for(let j=-5;j<=5;j++){
 const x=-64+j*2.47,h=3+(j*j+1)%5
 box(west,[0x3c479c,0x6d58ba,0x315ba0][(j+6)%3],x,h/2,-70,2.39,h,2,.13)
 for(let y=1;y<h;y++)for(let s of sides)box(west,(y+j)%3?0xffe88b:0x5cd9fa,x+s*.48,y,-68.98,.53,.48,.067)
 cyl(west,white,x,h+.56,-70,.043,1.25)
 ball(west,pink,x,h+1.22,-70,.113)
}
for(let i=0;i<6;i++){
 const x=-74+i*4.1
 if(Math.abs(x+64)<2.3)continue
 trunk(x,11.6,.24)
 cyl(west,wood,x,1.48,11.6,.24,2.96,.146)
 for(const s of sides)ball(west,i%2?0x55974b:0x77af45,x+s*.72,3.06+s*.18,11.6,1.86,.68,1.56)
}
for(let i=0;i<62;i++){
 const x=-75+i*17%23,z=13+i*7%10
 for(let k=-1;k<=1;k++)ball(west,i%2?0xd69036:0x9dae36,x+k*.097,.178,z,.055,.21,.061).rotation.z=-k*.5
}
ball(west,0x49cadd,-72,.08,15,1.8,.04,2.4)
bake(west,true)
function badge(g,size){
 for(let i=0;i<5;i++){
  const tip=group(g);tip.rotation.z=i*2*pi/5
  cyl(tip,gold,0,size*.44,0,size*.43,size*1.11,.035)
 }
 ball(g,0xffdf41,0,0,.065,size*.58,size*.58,size*.29)
}
const beacon=group(world,-64,5.15,-68.4)
badge(beacon,1.49);bake(beacon)
const hoops=[[-68,-63.55],[-60,-63.55],[-64,-57]].map(([x,z])=>{
 const g=group(world,x,2.51,z)
 ring(g,gold,0,0,0,1.26,.131)
 ring(g,white,0,0,.081,1.25,.059)
 badge(g,.47);bake(g);return g
})
const capes=[0,1].map(j=>{
 const g=group(world)
 for(let k=-3;k<=3;k++){
  const strip=group(g,k*.097,0,-.176)
  strip.rotation.y=-k*.102;strip.rotation.x=-.27+.024*Math.cos(k*3)
  const length=1.46+.18*Math.cos(k*2)
  box(strip,j?0x4241d3:0xeb2040,0,0,-length/2,.264,.064,length,.021)
  box(strip,gold,0,0,-length+.08,.264,.075,.092)
 }
 bake(g);g.visible=false;return g
})
const zoo=['lion','giraffe','elephant'].map((voice,i)=>{
 const g=group(world,-68+i*4,0,i===1?15.3:17.2)
 const c=[0xffae35,0xffc747,0x819dcc][i],y=[1.56,2.61,1.68][i]
 ball(g,c,0,1,-.32,.734,.639,.93)
 for(const s of sides)for(const t of sides){
  cyl(g,c,s*.407,.493,-.32+t*.525,.198,.83)
  ball(g,i===1?wood:cream,s*.407,.18,-.29+t*.525,.227,.125,.26)
 }
 if(i===1){
  cyl(g,c,0,1.79,.214,.32,1.57,.248)
  for(let j=0;j<4;j++)ball(g,wood,j%2?.12:-.105,1.36+j*.27,.459,.11,.119,.065)
  for(const s of sides){
   rod(g,wood,[s*.25,3,.3],[s*.28,3.42,.31],.051)
   ball(g,wood,s*.28,3.42,.31,.105)
   for(let j=0;j<3;j++)ball(g,wood,s*.689,1.03+.126*(j%2),-.83+j*.414,.089,.149,.161)
  }
 }
 bake(g)
 const head=group(g,0,y,.37)
 if(i===0)for(let j=0;j<12;j++)ball(head,0xbc5129,.72*Math.cos(j*pi/6),.68*Math.sin(j*pi/6),-.135,.343)
 ball(head,c,0,0,0,.724,.655,.678)
 for(const s of sides){
  ball(head,c,s*.64,i===2?.03:.448,-.15,i===2?.578:.263,i===2?.63:.22,.181)
  ball(head,pink,s*(i===2?.88:.68),i===2?.06:.451,.012,i===2?.28:.147,i===2?.414:.112,.058)
  ball(head,ink,s*.279,.092,.62,.08,.112,.059)
  ball(head,white,s*.261,.129,.671,.028)
 }
 if(i===2){
  for(let j=0;j<8;j++)ball(head,c,0,-.13-.12*j+.021*j*j,.621+.11*j,.179-.007*j)
 }else{
  ball(head,cream,0,-.181,.588,.48,.294,.251)
  if(i===0)ball(head,ink,0,-.104,.825,.132,.084,.044)
  else for(const s of sides)ball(head,wood,s*.157,-.15,.821,.044)
 }
 bake(head);g.rotation.y=(1-i)*.46
 const fx=group(g)
 for(let j=0;j<6;j++)ball(fx,i===2?0x3bbcff:i===1?0x55b33c:gold,Math.cos(j*1.047)*.85,0,Math.sin(j*1.047)*.79,.096,i===1?.236:.14,.097)
 bake(fx);fx.visible=false
 return {g,head,fx,y,voice,until:0}
})
function helpWild(i,j){
 if(action)return
 const a=zoo[i],p=a.g.position
 if(!withinReach(j,p)){
  stopRoute(j)
  return guide(j,p.x,p.z,cast[a.voice][0],'safari')
 }
 stopRoute(j)
 beginBook(cast[a.voice][0],'O que vamos fazer?',a.voice+'Ask')
 const options=[['🪮','Escovar'],['🌿','Dar folhas'],['💦','Dar banho']]
 card(...options[i],launch(()=>{
  if(!withinReach(j,p))return
  a.until=time+2.4
  const won=data.safari.length===2&&!data.safari.includes(i)
  if(!data.safari.includes(i))data.safari.push(i)
  save();guideText();chime(784)
  conversation(a.voice+'Yes',won?'wildWin':girlLine('yes',party()[j]))
 }),'',true)
}
function heroFlight(v){
 const j=v===player.position?0:1
 return (j?secondVehicle:wheels)==='cape'||games.has(j,2)
}
function westFrame(){
 const here=area===12||secondArea()===12
 beacon.visible=data.rings.length===3
 beacon.rotation.y=.48*Math.sin(time*2)
 for(let j=0;j<2;j++){
  const cape=capes[j],m=j?models[partnerId]:model
  cape.visible=!!m&&heroFlight(m.root.position)
  if(!cape.visible)continue
  if(cape.parent!==m.body)m.body.add(cape)
  cape.position.set(0,.96,0);cape.rotation.x=.13*Math.sin(time*7);cape.rotation.y=.34*Math.cos(time*3)
  const height=games.has(j,2)?1.28:j?buddyAltitude():altitude
  m.seat.position.y=height+.096*Math.sin(time*4)
  m.seat.rotation.x=.23
  m.arms[1].rotation.x=-2.68
  for(const l of m.legs)l.rotation.x=.56
 }
 hoops.forEach((g,i)=>{
  g.visible=unlocked('cape')&&!games.has(0,2)&&!games.has(1,2)&&!data.rings.includes(i)
  if(!g.visible||!here)return
  g.rotation.y=.22*Math.sin(time*2+i)
  const v=point(g.position.x,g.position.z)
  if((guided&&route.length||v.distanceTo(player.position)>1.08)&&!paired(v,1.08))return
  data.rings.push(i);g.visible=false;save();guideText();chime(830);chime(1100,.17)
  if(data.rings.length===3)speak('heroWin')
 })
 for(const a of zoo){
  if(area!==13&&secondArea()!==13){a.fx.visible=false;continue}
  a.fx.visible=time<a.until
  a.head.rotation.z=.07*Math.sin(time*2+a.y)
  a.head.rotation.x=a.fx.visible?.25*Math.sin(time*9):.068*Math.sin(time*3)
  if(a.fx.visible){
   a.fx.position.y=a.y+.29+.54*Math.sin(time*6)
   a.fx.rotation.y=time*3
  }
 }
}

function replayHeroes(){
 data.rings=[];save();guideText();conversation('heroes','heroHelp')
}
// Connected trails east of the city and beach.
const peaks=group(world),grove=group(world)
for(let j=0;j<8;j++){
 const x=51+j*3.57,h=5+rnd()*4
 wall(x,-72,8.9,8.8,h)
 cyl(peaks,0x87a7cf,x,h/2,-8,4.9,h,.052)
 cyl(peaks,white,x,h*.807,-8,1.95,h*.4,0)
}
for(let j=0;j<9;j++){
 const x=53+j*2.63
 for(let k=0;k<3;k++){
  cyl(peaks,0x397886,x,1.31+k*.84,-4,1.31-k*.21,1.8,.01)
  cyl(peaks,white,x,1.61+k*.84,-4,1.036-k*.21,1.44,.021)
 }
 trunk(x,-68,.52)
 if(Math.abs(x-64)<2)continue
 trunk(x,11.9,.26)
 cyl(grove,0x774551,x,1.2,11.9,.26,2.4)
 ball(grove,j%2?0xba7bde:0xfc88af,x,2.63,11.9,1.35,1.28,1.17)
 for(let n=-1;n<=1;n++)ball(grove,0xffed9d,x+n*.64,2.52+.37*Math.sin(n*3+j),12.95,.122)
}
for(let j=0;j<36;j++){
 let x=52+rnd()*22,z=13+rnd()*10
 flower(grove,x,.145,z,j%3?pink:gold,.25)
 if(j<12){
  cyl(grove,cream,x,.48,z,.21,.86,.145)
  ball(grove,j%2?0xcf5da9:0xa864d8,x,.95,z,.56,.37,.53)
  ball(grove,white,x-.1,1.21,z+.29,.084)
 }
}
for(let j=0;j<=24;j++){
 const x=40+j
 if(x>42)ball(peaks,x<52?0xffd094:0xb9daef,x,.041,5,1.25,.042,1.06)
 ball(grove,0xffdbab,x,.062,19,1.26,.057,1.13)
 if(j%3===1&&x<53)tree(x,11,1,grove)
}
for(let j=0;j<15;j++)ball(grove,0xffefcd,64,.085,5+j,1.09,.04,1.19)
bake(peaks,true);bake(grove,true)
peaks.position.z=-64
const snowflakes=group(world,64,0,-62)
for(let i=0;i<60;i++)ball(snowflakes,white,rnd()*20-10,rnd()*7+1,rnd()*11-5,.043)
bake(snowflakes)
const snowPal=group(world,64,0,-65.15)
ball(snowPal,white,0,.85,0,.949)
ball(snowPal,white,0,2.12,0,.751)
cyl(snowPal,pink,0,1.56,0,.776,.234)
box(snowPal,pink,.42,1.21,.811,.241,.873,.131)
cyl(snowPal,ink,0,2.72,0,.83,.127)
cyl(snowPal,ink,0,3.083,0,.505,.66)
cyl(snowPal,0xff8130,0,2.07,.875,.14,.48,.008).rotation.x=pi/2
for(let s of sides){
 ball(snowPal,ink,s*.258,2.24,.69,.073)
 ball(snowPal,pink,s*.439,2.068,.574,.088,.053,.058)
}
for(let k=-3;k<=3;k++)ball(snowPal,ink,k*.081,1.88+k*k*.012,.707,.033)
bake(snowPal)
const fairyBloom=group(world)
for(let j=-3;j<=3;j++){
 const x=64+j*1.36,h=2+.6*Math.cos(j)
 cyl(fairyBloom,teal,x,h/2,14.6,.092,h)
 flower(fairyBloom,x,h,14.6,j%2?gold:0xff94dc,.72).rotation.x=1.28
 ball(fairyBloom,white,x,h,15.01,.214)
}
bake(fairyBloom)
const questItems=[]
for(let n=0;n<6;n++){
 const g=group(world,[59,69,64][n%3],1.14,(n<3?-62:18)+(n%3===2?3.1:-.7))
 if(n<3){
  for(let j=0;j<6;j++){
   const spoke=group(g);spoke.rotation.z=j*pi/3
   box(spoke,0x2ba1ea,0,.356,0,.133,.697,.132)
   for(let s of sides)box(spoke,0x3283d9,s*.093,.455,0,.088,.277,.12).rotation.z=-s*.77
  }
  ball(g,white,0,0,0,.154)
 }else{
  for(let s of sides){
   ball(g,0xb82d83,s*.336,.211,0,.346,.437,.116).rotation.z=-s*.63
   ball(g,0xffac49,s*.342,.211,.105,.208,.274,.042).rotation.z=-s*.63
   ball(g,pink,s*.335,-.264,0,.27,.246,.122)
  }
  ball(g,ink,0,0,0,.108,.43,.121)
 }
 bake(g);questItems.push(g)
}
function questStatus(){
 questItems.forEach((g,i)=>g.visible=!data.finds.includes(i))
 snowPal.visible=questItems.slice(0,3).every(g=>!g.visible)
 fairyBloom.visible=questItems.slice(3).every(g=>!g.visible)
}
questStatus()
const snowArms=sides.map(s=>{
 const arm=group(snowPal,s*.73,1,0)
 rod(arm,wood,[0,0,0],[s*.81,.65,0],.069)
 ball(arm,pink,s*.84,.67,0,.189,.227,.156)
 ball(arm,pink,s*.67,.72,.07,.1)
 bake(arm);return arm
})
const snowball=group(world)
ball(snowball,0x70d6fb,0,0,0,.46)
ball(snowball,white,0,.068,.052,.434)
ring(snowball,0x209dde,0,-.36,0,.64,.058).rotation.x=pi/2
bake(snowball);snowball.visible=false
let wakeAt=0,awake=snowPal.visible,snowScore=0,throwAt=0
const targetSnow=point(0,0)
function snowAsk(){
 if(!awake||action||studio)return
 if(area===10)leave()
 keys={};snowball.visible=false
 $('snowInvite').hidden=false;speak('snowAsk')
}
function throwSnow(){
 targetSnow.set([61,67,64][snowScore],0,[-61,-62,-59][snowScore])
 throwAt=time;snowball.visible=true
 $('tip').textContent='❄️ '+snowScore+' / 3 • Pegue a bolinha azul!'
}
$('yesSnow').onclick=()=>{
 $('snowInvite').hidden=true;snowScore=0;throwSnow()
 conversation(girlLine('yes'),'snowPlay')
}
$('noSnow').onclick=()=>{
 $('snowInvite').hidden=true;speak('snowLater');guideText()
}
function snowFrame(){
 if(!snowPal.visible)return
 if(!awake&&performance.now()>=wakeAt){
  awake=true
  if(area===10||secondArea()===10)snowAsk()
 }
 if(!awake)return
 if((area!==10||Math.abs(player.position.x-64)>9)&&(secondArea()!==10||Math.abs(buddyPos().x-64)>9)){
  if(!$('snowInvite').hidden||snowball.visible){$('snowInvite').hidden=true;snowball.visible=false;guideText()}
  return
 }
 snowPal.rotation.y=.29*Math.sin(time*2)
 snowPal.rotation.z=.08*Math.sin(time*3)
 snowPal.position.y=.22*Math.abs(Math.sin(time*3))
 snowArms[1].rotation.z=.46+.47*Math.sin(time*8)
 snowArms[0].rotation.z=.25*Math.sin(time*4)
 if(!snowball.visible)return
 const u=Math.min(1,(time-throwAt)/.84)
 snowball.position.lerpVectors(snowPal.position,targetSnow,u)
 snowball.position.y=2.1-1.51*u+8.3*u*(1-u)+.082*Math.sin(time*6)
 if(u<1||player.position.distanceTo(targetSnow)>1.26&&!paired(targetSnow,1.26))return
 chime(735+snowScore*180)
 if(++snowScore<3)throwSnow()
 else{
  snowball.visible=false;speak('snowWin')
  $('tip').textContent='⭐ 3 / 3 • Toque no Floco para jogar de novo!'
  if(!data.icePower){
   data.icePower=true
   for(const i of party()){
    data.looks[i][0]=iceOutfit
    wear(models[i],i)
   }
   save()
   $('tip').textContent='❄️ Você ganhou a capa azul! Use Interações → Lançar gelo.'
  }
  chime(1310,.17)
 }
}
function searchEast(pos){
 for(let [i,g] of questItems.entries()){
  if(!g.visible)continue
  g.position.y=1.28+.22*Math.sin(time*3+i)
  g.rotation.z=i<3?time*.97:.28*Math.cos(time*3)
  if(Math.hypot(g.position.x-pos.x,g.position.z-pos.z)>1.63)continue
  data.finds.push(i);questStatus();save();chime(760);chime(993,.18)
  if(i<3&&snowPal.visible){awake=false;wakeAt=performance.now()+3000}
  const complete=i<3?snowPal.visible:fairyBloom.visible
  say(complete?(i<3?'O boneco de neve ficou pronto!':'🧹 Você ganhou a vassoura voadora!'):'Achou! '+data.finds.filter(k=>(k<3)===(i<3)).length+' de 3')
  speak(complete?(i<3?'snowEnd':'fairyEnd'):'found')
  guideText()
 }
}
function guideQuest(j=0){
 const here=j===1?secondArea():area
 if(here===10&&awake)return snowball.visible?go(targetSnow.x,targetSnow.z,false,j):snowAsk()
 const obj=questItems.find((g,j)=>g.visible&&(here===10?j<3:j>=3))
 if(obj)go(obj.position.x,obj.position.z,false,j)
}

// Alice's cottage and the cutaway room.
wall(15,-2.83,5.1,3.86)
const cottage=group(world,15,0,-3)
box(cottage,0xffd4ab,0,1.64,0,5,3.28,3.52,.095)
for(const s of sides){
 box(cottage,0xdc5379,s*1.22,3.89,0,3.27,.25,4.34,.095).rotation.z=-s*.58
 box(cottage,white,s*1.22,3.85,2.21,3.27,.14,.15).rotation.z=-s*.58
 box(cottage,white,s*1.49,1.72,1.82,1.24,1.43,.16,.055)
 box(cottage,0x84d7dd,s*1.49,1.72,1.921,1.07,1.23,.082)
 box(cottage,white,s*1.49,1.72,1.98,.087,1.22,.08)
 box(cottage,white,s*1.49,1.72,1.98,1,.087,.08)
 flower(cottage,s*1.49,.92,2.05,pink,.32).rotation.x=1.2
}
for(let i=0;i<14;i++)box(cottage,0xffd4ab,0,3.25+i*.096,0,4.6-i*.323,.12,3.51)
box(cottage,0x288d92,0,1.13,1.85,1.3,2.24,.23,.105)
ball(cottage,gold,.42,1,2,.087)
flower(cottage,0,3.49,1.84,pink,.536).rotation.x=1.4
bake(cottage)
const interior=new T.Scene(),roomCam=new T.OrthographicCamera(-6,6,4,-4,.1,60)
const lamp=new T.DirectionalLight(0xffedd2,2.04)
lamp.position.set(-4,8,5);lamp.castShadow=true
Object.assign(lamp.shadow.camera,{left:-9,right:9,bottom:-9,top:9})
lamp.shadow.normalBias=.025
lamp.shadow.mapSize.set(1024,1024)
interior.add(lamp,new T.HemisphereLight(0xfffaff,0xffdfdc,1.83))
interior.background=new T.Color(0xf6cfd7)
const room=group(interior),deco=[]
function variant(slot,n){
 const g=group(interior)
 if(!deco[slot])deco[slot]=[]
 deco[slot][n]=g
 return g
}
for(let j=0;j<14;j++)box(room,j%2?0xf5c18e:0xffd2a0,0,-.15,j*.53-3.42,10,.3,.515,.03)
for(let j=0;j<4;j++){
 const wall=variant(0,j),color=[0xffadbf,0x8edcda,0xcbb2fd,0xffd880][j]
 box(wall,color,0,2.32,-3.61,10,4.64,.19,.05)
 box(wall,color,-4.93,2.28,0,.18,4.58,7.26,.05)
 for(let x=-4;x<=4;x++)for(let y=0;y<3;y++)flower(wall,x,1.6+y*1.16,-3.48,white,.115).rotation.x=pi/2
 bake(wall)
 const bed=variant(1,j)
 box(bed,color,-3.18,.76,-.86,2.25,.52,2.48,.17)
 for(let s=-1;s<=1;s++)flower(bed,-3.17+s*.57,1.05,-.74,white,.25)
 bake(bed)
 const rug=variant(2,j)
 if(j===0)flower(rug,0,.067,1,color,1.64).scale.y=.17
 if(j===1)box(rug,color,0,.052,1,3.82,.092,2.65,.04)
 if(j===2)for(let s of sides)ball(rug,color,s*.55,.05,1,.93,.07,1.55).rotation.y=-s*.56
 if(j===3){cyl(rug,color,0,.051,1,1.66,.09);cyl(rug,white,0,.11,1,1.28,.016);cyl(rug,color,0,.125,1,1.19,.017)}
 bake(rug)
 const surprise=variant(3,j)
 if(j<3){
  const doll=toys[j].clone()
  surprise.add(doll);doll.scale.setScalar(.88);doll.position.set(3.45,.99,1.72);doll.rotation.set(0,-.42,0)
 }else{
  cyl(surprise,0xe17a55,3.4,.46,1.8,.48,.92,.59)
  for(let k=-1;k<=1;k++){
   cyl(surprise,0x44aa6c,3.4+k*.347,1.33,1.8,.04,1)
   flower(surprise,3.4+k*.347,1.99-.31*Math.abs(k),1.8,k?pink:gold,.32).rotation.x=1
  }
  bake(surprise)
 }
}
box(room,white,0,.44,-3.4,9.82,.88,.18)
box(room,white,0,2.67,-3.42,3.22,2.51,.16,.08)
box(room,0x85ddff,0,2.67,-3.31,2.97,2.24,.1)
ball(room,0xffef87,.88,3.29,-3.217,.374,.374,.076)
for(let s of sides){
 ball(room,0x85cb82,.84*s,1.81,-3.206,.62,.248,.08)
 box(room,pink,1.65*s,2.66,-3.11,.46,2.81,.42,.17)
 box(room,0xd18151,3.13+s*.62,1.57,-2.93,1.19,3.08,1.15,.09)
 box(room,cream,3.13+s*.61,1.63,-2.32,1.08,2.74,.15,.075)
 ball(room,wood,3.13+s*.215,1.53,-2.18,.085)
 box(room,wood,-3.17+s*.913,.34,-1.32,.174,.68,3.56)
}
box(room,white,0,2.66,-3.13,.1,2.3,.075)
box(room,white,0,2.66,-3.13,3.1,.11,.075)
box(room,wood,-3.17,.66,-3.08,2.38,1.3,.27,.12)
box(room,white,-3.17,.6,-1.29,2.24,.46,3.37,.19)
box(room,white,-3.17,.95,-2.58,1.91,.38,.68,.17)
for(let x=-3;x<=3;x++)ball(room,x%2?gold:white,x,4.25-.21*Math.cos(x),-3.16,.135)
bake(room)
const outfitNames=['Original','Rosa','Turquesa','Violeta','Laranja','Azul','Jardineira','Marinheiro','Jaqueta','Céu de inverno','Futebol','Jardim','Capa de gelo','Estrela do rock']
const iceOutfit=outfitNames.indexOf('Capa de gelo'),rockOutfit=outfitNames.indexOf('Estrela do rock')
const outfitColors=[0,0xd052ab,0x26bead,0x624ccf,0xff8238,0x4689ff,0xffd447,0x17569a,0xea4957,0x9554d4,0x46be8c,0xff9dc4,0x228cee,0x352346]
// Each shoe replaces the baked lower leg. The same geometry is shared by the
// wardrobe display and the walking, riding and train models.
const shoeNames=['Original','Tênis de cachorrinho','Sandália de tucano','Galocha']
const shoeIcons=['👟','🐶','🩴','🌧️']
const footwear=new Map()
function shoe(style,side,tone){
 const key=[style,side,style===2?tone:0].join('/')
 if(footwear.has(key))return footwear.get(key)
 const g=new T.Group(),navy=0x242849,blue=0x4485ec,rose=0xff639b
 if(style===1){
  box(g,white,0,-.424,.074,.333,.1,.46,.046)
  ball(g,0x83cef7,0,-.342,.078,.163,.123,.222)
  box(g,blue,0,-.27,.105,.288,.064,.163,.03).rotation.x=.27
  ball(g,cream,0,-.304,.217,.146,.116,.103)
  for(const s of sides){
   ball(g,0x985239,s*.125,-.296,.203,.056,.095,.064).rotation.z=s*.37
   ball(g,navy,s*.058,-.279,.303,.016,.022,.015)
   ball(g,white,s*.053,-.271,.314,.006)
   ball(g,white,s*.032,-.337,.305,.041,.031,.026)
  }
  ball(g,navy,0,-.321,.336,.028,.018,.017)
  ball(g,0xf45c85,0,-.365,.307,.016,.026,.015)
 }else if(style===2){
  box(g,0xf13e88,0,-.446,.07,.324,.056,.454,.027)
  box(g,0xffb3c2,0,-.411,.07,.314,.036,.438,.018)
  ball(g,tone,0,-.352,.055,.128,.07,.196)
  for(let i=-2;i<=2;i++)ball(g,tone,i*.043,-.364,.232-.012*Math.abs(i),.028,.035,.042)
  box(g,rose,0,-.324,.147,.315,.085,.125,.04)
  cyl(g,rose,0,-.251,0,.143,.062)
  ball(g,gold,side*.133,-.25,.02,.026)
  // The two birds face each other over the open toes.
  const bird=group(g,0,-.251,.161)
  bird.rotation.x=-.43
  ball(bird,navy,side*.061,-.008,0,.08,.097,.049)
  ball(bird,white,side*.046,.014,.023,.054,.064,.036)
  ball(bird,navy,side*.045,.033,.058,.014)
  ball(bird,0xff9127,-side*.062,.019,.032,.098,.043,.032).rotation.z=side*.16
  ball(bird,gold,-side*.046,.037,.037,.074,.028,.034)
  ball(bird,navy,-side*.141,.003,.038,.024,.033,.032)
  ball(bird,0x23cdc6,side*.092,-.053,.035,.04,.057,.019)
 }else{
  box(g,0x187973,0,-.433,.067,.332,.082,.45,.039)
  ball(g,0xffbc22,0,-.345,.073,.166,.121,.227)
  cyl(g,0xffbc22,0,-.236,-.015,.14,.264,.162)
  cyl(g,0xff8838,0,-.123,-.015,.171,.058)
  box(g,0x187973,0,-.104,-.148,.056,.116,.04,.019)
  for(const s of sides)ball(g,white,s*.06,-.284,.204,.021)
  ball(g,0xff813d,0,-.315,.286,.063,.024,.027)
 }
 bake(g);footwear.set(key,g)
 return g
}
function dressFeet(m,i,style){
 if(m.shoeStyle===style)return
 m.shoeStyle=style
 m.legs.forEach((leg,k)=>{
  leg.children[0].visible=!style
  if(leg.footwear)leg.footwear.removeFromParent()
  if(!style)return
  const pair=group(leg)
  leg.footwear=pair
  ball(pair,skin[i],0,-.19,0,.122,.212,.122)
  pair.add(shoe(style,sides[k],skin[i]).clone())
 })
}
const display=group(interior,1,0,1),samples=group(display,0,1.32,0)
cyl(display,0x8660c6,0,.22,0,.84,.22)
cyl(display,cream,0,.34,0,.87,.08)
function displayShoes(){
 display.visible=studio==='shoes'&&!!data.looks[stylist][3]
 if(!display.visible)return
 samples.clear()
 for(const side of sides){
  const item=shoe(data.looks[stylist][3],side,skin[stylist]).clone()
  samples.add(item);item.scale.setScalar(1.96);item.position.x=side*.351
 }
}
function earmuffs(){
 const g=new T.Group()
 const arch=new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>{
  const a=pi*i/20
  return new T.Vector3(.723*Math.cos(a),.785*Math.sin(a),.054)
 }))
 mesh(g,new T.TubeGeometry(arch,24,.063,8,false),0x8452ba,0,0,0)
 for(const s of sides){
  ball(g,0xffe7f5,s*.703,-.062,.068,.192,.293,.262)
  ball(g,0xe85396,s*.806,-.062,.068,.143,.251,.226)
  ball(g,0xff9ccf,s*.882,-.048,.068,.094,.208,.191)
  const star=group(g,s*.969,-.04,.07)
  star.rotation.y=s*pi/2;badge(star,.124)
 }
 bake(g);return g
}
const earPair=earmuffs()
const outfitCache=new Map()
function addOutfits(m){
 m.styles=[m.baseDress]
 for(let i=1;i<outfitColors.length;i++){
  const key=m.shorts?'shirt'+i:'dress'+i
  if(outfitCache.has(key)){
   m.styles[i]=outfitCache.get(key).clone();m.body.add(m.styles[i]);continue
  }
  const g=group(m.body),f=outfitColors[i]
  if(i===rockOutfit){
   cyl(g,f,0,.72,0,.36,.57,.29)
   for(const s of sides){
    box(g,0x242039,s*.163,.44,0,.32,.29,.43,.06)
    ball(g,0xd82467,s*.29,.88,0,.14,.16,.15)
    for(let k=0;k<3;k++)ball(g,gold,s*.24,.65+.094*k,.239,.028)
   }
   badge(group(g,0,.78,.331),.178)
   cyl(g,0xd82467,0,.55,0,.371,.076)
  }else if(i===iceOutfit){
   cyl(g,f,0,.75,0,.36,.55,.26)
   if(m.shorts){
    for(const s of sides)box(g,0x2456bb,s*.17,.45,0,.33,.28,.44,.06)
   }else cyl(g,0x3679e4,0,.48,0,.52,.37,.33)
   cyl(g,0x9ffaff,0,.64,0,.36,.09,.35)
   for(const side of sides)ball(g,0x93efff,side*.295,.93,0,.16,.125,.24)
   for(let j=-3;j<=3;j++){
    const fold=ball(g,j%2?0x70daff:0x44b9fb,j*.123,.606,-.448+.014*j*j,.138,.57,.078)
    fold.rotation.x=.46;fold.rotation.z=j*.084
    ball(g,white,j*.162,.123,-.664+.014*j*j,.051)
   }
   for(let k=0;k<3;k++)box(g,white,0,.84,.331,.032,.246,.042).rotation.z=k*pi/3
   ball(g,0x9affff,0,.837,.362,.05)
  }else if(i>=6){
   const trim=[0x336195,white,0xffdc45,0xa1f6ff,white,0xff406c][i-6]
   cyl(g,f,0,.74,0,.36,.56,.265)
   for(const side of sides){
    ball(g,f,side*.28,.91,0,.154,.16,.17)
    box(g,i===6?trim:0x24365a,side*.17,.45,0,.34,.25,.45,.067)
   }
   if(i===6){
    box(g,trim,0,.64,.31,.44,.34,.08,.04)
    for(const side of sides){
     box(g,trim,.17*side,.9,.263,.077,.25,.085)
     ball(g,gold,.17*side,.77,.35,.041)
    }
   }else if(i===7){
    for(let k=0;k<4;k++)cyl(g,trim,0,.55+k*.12,0,.354-.02*k,.051)
   }else if(i===8){
    box(g,trim,0,.73,.33,.074,.34,.04)
    ball(g,trim,0,.94,0,.325,.074,.33)
   }else if(i===10){
    box(g,trim,0,.77,.334,.065,.29,.035)
    box(g,trim,-.043,.89,.33,.135,.06,.036)
   }else{
    cyl(g,f,0,.535,0,.51,.31,.338)
    cyl(g,trim,0,.67,0,.37,.071)
    for(let k=0;k<10;k++)ball(g,trim,Math.sin(k*pi/5)*.45,.43,Math.cos(k*pi/5)*.45,.064)
    flower(g,0,.85,.306,trim,.125).rotation.x=1.3
   }
  }else if(m.shorts)shirt(g,f)
  else{
  cyl(g,f,0,.77,0,.367,.496,.272)
  cyl(g,f,0,.52,0,.51,.37,.317)
  cyl(g,i%2?white:gold,0,.68,0,.368,.068,.333)
  for(let k=0;k<12;k++){
   const a=k*pi/6
   if(i%2)ball(g,white,Math.sin(a)*.449,.461,Math.cos(a)*.449,.044)
   else flower(g,Math.sin(a)*.472,.421,Math.cos(a)*.472,white,.068).rotation.set(1.03,a,0,'YXZ')
  }
  flower(g,0,.804,.33,i%2?gold:white,.094).rotation.x=1.26
  }
  bake(g);m.styles[i]=g;outfitCache.set(key,g)
 }
 m.hat=group(m.head,0,-1.51,0)
 m.muffs=earPair.clone();m.head.add(m.muffs);m.muffs.visible=false
 m.accessories=[]
 for(let i=m.shorts?2:1;i<=3;i++){
  const g=group(m.head,0,-1.51,0)
  if(i===1){
   for(let s of sides)ball(g,pink,s*.178,2.17,.168,.228,.172,.099).rotation.z=s*.24
   ball(g,white,0,2.17,.229,.106)
  }
  if(i===2){
   cyl(g,gold,0,2.14,0,.337,.17,.347)
   for(let j=0;j<7;j++)cyl(g,gold,.304*Math.sin(j*.898),2.317,.304*Math.cos(j*.898),.134,.26,.004)
   ball(g,pink,0,2.172,.344,.085)
  }
  if(i===3){
   for(let s of sides)ring(g,0xb23480,s*.222,1.472,.627,.174,.029)
   box(g,0xb23480,0,1.47,.627,.101,.048,.042)
  }
  bake(g);m.accessories[i]=g
 }
}
function wear(m,i,look=data.looks[i]){
 const [color,extra,hat,style=0,muffs=false]=look
 dressFeet(m,i,style)
 m.muffs.visible=!!muffs
 m.hat.clear()
 if(hat&&hats[hat])m.hat.add((m.shorts&&hat===1?cap:hats[hat]).clone())
 m.styles.forEach((g,j)=>g.visible=j===color)
 m.accessories.forEach((g,j)=>g.visible=j===extra)
}
models.forEach((m,i)=>{addOutfits(m);wear(m,i)})
const insideGirls=[]
function prepareChild(i){
 if(i<0||insideGirls[i])return
 const m=girl(i);interior.add(m.root);addOutfits(m);insideGirls[i]=m
}
let stylist=0
function updateStudio(){
 if(studio==='house'){prepareChild(data.girl);prepareChild(partnerId)}
 else prepareChild(stylist)
 deco.forEach((variants,i)=>variants.forEach((g,j)=>g.visible=data.room[i]===j))
 insideGirls.forEach((m,i)=>{
  m.root.visible=studio==='house'?i===data.girl||i===partnerId:i===stylist
  m.root.position.set(studio!=='house'?0:i===partnerId?1.02:duo?-.93:0,data.room[2]===0?.166:.113,.91)
  if(studio==='shoes'&&data.looks[stylist][3])m.root.position.x=-.71
  m.root.rotation.y=.17
  wear(m,i)
 })
 displayShoes()
 if(studio==='shoes'){
  $('studioTitle').textContent=girls[stylist]+' • '+shoeNames[data.looks[stylist][3]||0]
  Array.from($('edit').children).slice(1,5).forEach((button,k)=>button.setAttribute('aria-pressed',k===(data.looks[stylist][3]||0)))
  return
 }
 if(studio==='outfit')$('muffs').setAttribute('aria-pressed',!!data.looks[stylist][4])
 if(studio==='hats')$('edit').children[2].textContent=shorts(stylist)?'🧢 Boné':'👒 Flores'
 $('studioTitle').textContent=studio==='house'?'Casa da Alice':(studio==='hats'?'Chapelaria':'Guarda-roupa')+' • '+girls[stylist]+(studio==='outfit'?' • '+outfitNames[data.looks[stylist][0]]:'')
}
function enterStudio(mode,child=data.girl){
 if(action)return
 leave();keys={};studio=mode;stylist=child
 document.body.classList.add('inside');$('studio').hidden=false
 $('edit').replaceChildren()
 const edit=(text,fn,done=false)=>{
  const b=document.createElement('button');b.textContent=text
  if(done)b.className='primary7'
  b.onclick=()=>{fn();if(studio){updateStudio();save();chime(760)}}
  $('edit').append(b);return b
 }
 if(mode==='house'){
  ;['🌷 Parede','🛏 Cama','🌼 Tapete','🧸 Enfeite'].forEach((s,j)=>edit(s,()=>{
   data.room[j]=(data.room[j]+1)%4
  }))
  edit('👗 Roupas',()=>enterStudio('outfit'))
 }else{
  edit('🙂 Criança',()=>{stylist=(stylist+1)%girls.length})
  if(mode==='shoes'){
   shoeNames.forEach((name,k)=>edit(shoeIcons[k]+' '+name,()=>data.looks[stylist][3]=k))
   edit('👗 Roupas',()=>enterStudio('outfit',stylist))
  }else if(mode==='hats'){
   ;['🚫 Tirar','👒 Flores','🪄 Magia','❄️ Gorro',data.chest?'🏴‍☠️ Pirata':'🔒 Pirata'].forEach((name,i)=>edit(name,()=>changeHat(stylist,i)))
  }else{
  edit('👕 Roupa',()=>{const look=data.looks[stylist]
   do{look[0]=(look[0]+1)%outfitColors.length}
   while(look[0]===iceOutfit&&!data.icePower||look[0]===rockOutfit&&!data.rock)})
  edit('👟 Calçados',()=>enterStudio('shoes',stylist))
  edit('🎧 Abafador',()=>{
   const look=data.looks[stylist]
   look[3]??=0
   look[4]=!look[4]
   if(look[4]){look[2]=0;if(look[1]!==3)look[1]=0}
  }).id='muffs'
  edit('👑 Acessório',()=>{const look=data.looks[stylist];look[1]=(look[1]+1)%4;if(shorts(stylist)&&look[1]===1)look[1]=2;if(look[1]!==3)look[2]=0;if(look[1]===1||look[1]===2)look[4]=false})
  edit('↺ Original',()=>data.looks[stylist]=[0,0,0])
  edit('🏠 Casa',()=>enterStudio('house'))
  edit('👒 Chapéus',()=>enterStudio('hats',stylist))
  }
 }
 edit('Sair',exitStudio,true)
 updateStudio()
 if(mode==='shoes')stopChat()
 else speak(mode==='house'?'house':mode==='hats'?'hats':'closet')
}
function exitStudio(){
 stopChat();studio='';keys={};document.body.classList.remove('inside');$('studio').hidden=true
 models.forEach((m,i)=>wear(m,i));save()
}
function insideFrame(now){
 park.aquarium(now*.001,studio==='house')
 const wide=innerWidth/innerHeight,closet=studio!=='house'
 const w=closet?Math.max(studio==='shoes'?4.25:3.66,wide*4.86):Math.max(11.6,wide*10.1),h=w/wide
 Object.assign(roomCam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
 roomCam.updateProjectionMatrix()
 roomCam.position.set(closet?0:3.3,closet?3.4:9,15)
 roomCam.lookAt(0,closet?1.34:1.03,closet?.95:0)
 insideGirls.forEach((m,i)=>{if(m.root.visible)m.root.rotation.y=.16+.31*Math.sin(now*.0018+i)})
 if(display.visible)samples.rotation.y=.56*Math.sin(now*.0018)
 renderer.render(interior,roomCam)
}

// Each unselected friend follows her own walking circuit and pauses at landmarks.
const paths=[
 [[5,6],[0,10],[-6,5]], [[-7,4],[-12,5],[-5,6]],
 [[30,-29],[35,-26],[31,-32]], [[-32,-24],[-28,-28],[-37,-29]], [[27,20],[32,16],[37,20]],
 [[-6,16],[4,21],[5,15]], [[-67,-60],[-62,-58],[-66,-64]],
 [[-36,18],[-29,20],[-34,15]], [[10,6],[16,5],[13,1]],
 [[60,-60],[66,-57],[69,-63]], [[19,19],[26,15],[23,21]],
 [[-26,5],[-21,3],[-19,7]], [[60,17],[69,21],[67,15]],
 [[-67,21],[-60,18],[-62,22]], [[60,-25],[68,-19],[73,-29]]
]
const walkers=models.map((_,i)=>({pos:point(...paths[i][0]),target:1,rest:i+.4}))
const secondBoard=board.clone(),secondHelmet=helmet.clone()
const secondBroom=broom.clone(),secondBike=bike.clone()
world.add(secondBoard,secondBroom,secondBike)
const secondHeart=hearts[0].clone()
world.add(secondHeart)
let helperUntil=0,secondVehicle='',secondFlying=false
function setBuddyVehicle(id,free=false){
 if(!free&&!unlocked(id))return
 if(id&&games.has(1))games.leave(1)
 secondVehicle=id
 if(p2Mount<0)secondFlying=flyingRide(id)
 buddyVehicleControls()
}
function buddyVehicleControls(){
 $('j2ride').innerHTML='J2 ↻ '+(secondVehicle?rides[secondVehicle][0]:'🚲')
 $('j2ride').ariaLabel='J2 Transportes'
}

function friendsMenu(){
 beginBook('A turma','Escolha alguém para visitar ou chamar para brincar.','friends')
 girls.forEach((name,i)=>{
  if(i===data.girl||i===partnerId)return
  const v=walkers[i].pos
  card(portrait(i),name,()=>friendPage(i),companion===i?'Com você':places[region(v.x,v.z)])
 })
}
const followGap=3.1,personalSpace=2.75
function friendPage(i,j=0){
 if(i===data.girl||i===partnerId||action)return
 keys={}
 beginBook(girls[i],companion===i?'Adoro passear com você!':'Oi, '+girls[j?partnerId:data.girl]+'! Vamos passear?',girlLine('talk',i))
 card(portrait(i),companion===i?'Até logo!':'Venha comigo!',launch(()=>{
  companion=companion===i?-1:i
  if(companion===i)walkers[i].pos.copy(player.position).addScaledVector(point(-.8,.6),followGap)
  if(companion===i)speak(girlLine('follow',i))
  else speak(girlLine('bye',i))
 }),'',true)
 card('🤗','Brincar',()=>trails.choices(j,models[i].root))
 card('📍','Encontrar',launch(()=>go(walkers[i].pos.x,walkers[i].pos.z,true,j)))
 card('💗','Dançar',launch(()=>{speak(girlLine('yes',i));walkers[i].dance=time+5;walkers[i].pos.copy(j?buddyPos():player.position).add(point(1.8,0));chime(660);chime(780,.22)}))
}
function animateFriend(m,speed,dance=false){
 m.root.visible=true;m.seat.position.set(0,0,0);m.seat.rotation.set(0,0,0)
 m.body.position.y=dance?.35*Math.abs(Math.sin(time*6)):.046*Math.abs(speed)
 m.arms.forEach((arm,j)=>{
  const s=j?1:-1
  arm.rotation.set(s*speed*.62,0,s*(dance?1.85+.64*Math.sin(time*6):.33))
  m.legs[j].position.set(s*.175,.474,0)
  m.legs[j].rotation.set(-s*speed*.73,0,0)
 })
}
function secondArea(){return duo?region(buddyPos().x,buddyPos().z):-1}
function nearView(pos){
 const near=p=>Math.abs(pos.x-p.x)<=24&&Math.abs(pos.z-p.z)<=28
 return near(player.position)||duo&&near(buddyPos())
}
function friendsFrame(dt){
 if(companion===partnerId||companion===data.girl)companion=-1
 for(let i=0;i<models.length;i++){
  if(i===data.girl||i===partnerId)continue
  const state=walkers[i],m=models[i],v=state.pos
  if(ice.frozen(i)){animateFriend(m,0);continue}
  const role=games.role(i)
  let dance=time<state.dance,follow=i===companion
  if(role){
   const dir=role.goal.clone().sub(v),d=dir.length()
   if(d>.05)v.addScaledVector(dir.normalize(),Math.min(d,dt*3.3))
   clearWalls(v,contacts[i].last);m.root.position.copy(v)
   turn(m.root,d>.1?Math.atan2(dir.x,dir.z):0,dt)
   animateFriend(m,d>.1?Math.sin(time*9):0,dance)
   if(role.hide)m.seat.scale.setScalar(.52)
   if(role.star)m.arms[1].rotation.z=2.5
   continue
  }
  if(!follow)lagoon.swim(m,i,false,time,false,false)
  if(!follow&&!dance&&!nearView(v)){
   m.root.visible=false;m.root.position.copy(v);continue
  }
  let target=follow?player.position:point(...paths[i][state.target])
  const next=waypoint(v,follow?target:clearWalls(target))
  const dir=next.clone().sub(v),dist=dir.length(),speed=follow?10.6:1.13
  let step=0
  if(seated(i))step=0
  else if(dance)turn(m.root,.2+Math.sin(time*5)*.5,dt)
  else if(!follow&&state.rest>0){
   state.rest-=dt
   turn(m.root,.18,dt)
  }else if(follow&&next===target&&dist<personalSpace-.001){
   // Give a little space on turns without constantly correcting small changes.
   step=Math.sin(time*8+i)
   v.addScaledVector(dir.normalize(),-Math.min(dt*3,personalSpace-dist))
   turn(m.root,Math.atan2(dir.x,dir.z),dt)
  }else if(dist>(follow&&next===target?followGap+.001:.09)){
   step=Math.sin(time*(follow?13:6)+i)
   const remaining=follow&&next===target?dist-followGap:dist
   v.addScaledVector(dir.normalize(),Math.min(dt*speed,remaining))
   turn(m.root,Math.atan2(dir.x,dir.z),dt)
  }else if(!follow){
   state.target=(state.target+1)%paths[i].length
   state.rest=2.2+i*.38
  }
  avoidStill(v,contacts[i].last)
  clearWalls(v,contacts[i].last)
  animateFriend(m,step,dance)
  if(!step&&!dance&&(v.distanceTo(player.position)<5||paired(v,5)||talking===girlVoices[i]))m.arms[1].rotation.z=2.2+.45*Math.sin(time*7)
  m.root.position.copy(v)
  if(follow)lagoon.swim(m,i,isSea(v.x,v.z),time,!!step,false)
  if(!follow&&isSea(v.x,v.z)){v.copy(point(...paths[i][0]))}
  if(!nearView(v))m.root.visible=false
 }
}
function nearest(pos,j=0){
 const options=[]
 const add=(obj,fn,i=-1)=>options.push({d:pos.distanceTo(obj.position),fn,i})
 for(const p of pets)if(nearPet(p.i,j))add(p.root,()=>visit(p.i),p.i)
 add(millinery,()=>enterStudio('hats'))
 for(const person of staff)add(person.root,()=>talkTeacher(person,j))
 add(cottage,()=>enterStudio('house'))
 for(const [k,nest] of [egg,...nests].entries())if(nest.visible)add(nest,()=>incubator(nestIds[k],j))
 for(const [i,m] of models.entries())if(i!==partnerId&&i!==data.girl&&m.root.visible)add(m.root,()=>friendPage(i,j))
 return options.sort((a,b)=>a.d-b.d)[0]
}
function interact(j){
 if(action||studio||document.querySelector('dialog[open]'))return
 const prompt=localPrompt(j)
 if(prompt)return prompt[1]()
 const here=j?secondArea():area
 if(here===12&&!games.has(j,2)&&!unlocked('cape'))return visitGame(2,j)
 if(here===12&&unlocked('cape')){
  const ring=hoops.find(g=>g.visible)
  return ring?go(ring.position.x,ring.position.z,false,j):replayHeroes()
 }
 if(here===10&&snowball.visible)return guideQuest(j)
 if(!j&&mountId>=0)return walksOnly(mountId)?dismount():toggleFlight()
 if(j&&p2Mount>=0){
  if(walksOnly(p2Mount))return partnerOff()
  secondFlying=!secondFlying;if(secondFlying)speak(p2Mount===1?'fly':petLine('fly',p2Mount))
  return
 }
 const pos=j?models[partnerId].root.position:player.position
 const near=nearest(pos,j)
 if(!near||near.d>4.8){
  if(here===10||here===11)return guideQuest(j)
  return openMenu(j)
 }
 if(!j||near.i<0)return near.fn()
 return careAsPartner(near.i)
}
function careAsPartner(i){
 if(i===selected||!nearPet(i,1))return
 if(wild(i))return invite(i,1)
 if(time<helperUntil)return
 const k=[0,1,2].find(k=>!(data.care[i]&(1<<k)))
 if(k===undefined){speak('full');say(names[i]+' já recebeu todos os cuidados!');return}
 data.care[i]|=1<<k
 helperUntil=time+1.1
 secondHeart.position.copy(pets[i].root.position)
 say('J2 • '+tasks[k]+' • '+names[i])
 speak(petLine(replies[k],i));chime(750)
 if(!grow(i))befriendHorse(i)
 save();refresh()
}
function partnerOff(force=false){
 if(p2Mount<0)return
 const p=pets[p2Mount]
 if(isSea(p.root.position.x,p.root.position.z)){
  if(!force)return
  p.root.position.set(home[p.i][0],0,home[p.i][1])
 }
 p.root.scale.setScalar(1);p.root.position.y=p.root.position.z>32?.17:0;p.head.position.z=.56
 clearWalls(p.root.position)
 p2Mount=-1;secondFlying=false
}
function secondPet(id){
 const v=pets[id].root.position
 if(nearPet(id,1))careAsPartner(id)
 else go(v.x,v.z,false,1)
}
function mountPartner(p,free=false){
 if(!free&&!nearMount(p.i,1))return
 if(p2Mount>=0)partnerOff()
 if(p2Mount>=0)return
 setBuddyVehicle('')
 p2Mount=p.i;buddyPos().copy(p.root.position);buddyPos().y=0
 p.root.scale.setScalar(1.24);p.head.position.z=.86
 speak(petLine('ride',p.i))
}
function partnerFrame(dt){
 secondCarpet.visible=secondBroom.visible=secondBike.visible=secondBoard.visible=secondHeart.visible=secondHelmet.visible=false
 if(!duo)return
 const m=models[partnerId],v=m.root.position
 const dir=inputDir(1),air=buddyAltitude()
 if(dir.lengthSq()){secondRoute=[];secondTrip=-1}
 const auto=secondRoute.length>0
 if(ice.frozen(partnerId)||seated(partnerId))dir.setScalar(0)
 else if(auto){
  const target=clearWalls(secondRoute[0],null,air)
  const next=waypoint(v,target,air)
  dir.subVectors(next,v)
  if(next===target&&dir.length()<.1){secondRoute.shift();dir.setScalar(0)}
 }
 const gliding=rink.move(1,v,dir,auto,dt)
 const fast=powered(1),running=isRunning(1)
 const move=dir.lengthSq()>.001
 if(move){
  const speed=games.has(1,1)?7.2:flyingRide(secondVehicle)?11:lagoon.aboard(1)||lagoon.mounted(1)?9:p2Mount>=0||secondVehicle?8.3:fast?12.5:running?8.15:auto?6.3:5.2
  const step=auto?Math.min(dir.length(),dt*speed):dt*speed
  if(gliding)v.addScaledVector(dir,step*1.24)
  else v.addScaledVector(dir.normalize(),step)
  limit(v,secondFlying)
  turn(m.root,Math.atan2(dir.x,dir.z),dt)
 }
 if(!secondFlying&&!ice.frozen(partnerId))avoidStill(v,contacts[partnerId].last,auto,true)
 clearWalls(v,contacts[partnerId].last,air+trails.jumpHeight(1))
 if(move&&auto&&dt>.001&&v.distanceTo(contacts[partnerId].last)<.001)secondRoute.shift()
 const stride=move?Math.sin(time*(running?19:12))*(running?1.35:1):0,sea=isSea(v.x,v.z)
 if(sea&&p2Mount>=0&&walksOnly(p2Mount)){
  const p=pets[p2Mount]
  p.root.position.set(home[p.i][0],0,home[p.i][1])
  partnerOff()
 }
 animateFriend(m,sea||secondVehicle||p2Mount>=0?0:stride)
 if(p2Mount>=0){
  const p=pets[p2Mount],air=secondFlying||sea
  p.root.position.copy(v);p.root.position.y=air?2.18:.06*Math.abs(stride)
  p.root.rotation.y=m.root.rotation.y
  p.feet.forEach((leg,k)=>leg.rotation.x=air?.66:stride*(k===0||k===3?.67:-.67))
  p.wings.forEach((wing,k)=>wing.rotation.z=(k?1:-1)*Math.sin(time*7)*.68)
  m.seat.position.set(0,1.28+p.root.position.y,-.33)
  m.legs.forEach((l,k)=>l.position.x=k?.54:-.54)
 }else if(secondVehicle==='carpet'){
  glide(secondCarpet,m,air)
 }else if(secondVehicle==='broom'){
  flyBroom(secondBroom,m,2.18)
 }else if(!sea&&['bike','skate'].includes(secondVehicle)){
  const cycle=!sea&&secondVehicle==='bike'
  const o=cycle?secondBike:secondBoard
  secondHelmet.visible=!sea
  if(secondHelmet.parent!==m.body)m.body.add(secondHelmet)
  o.visible=true;o.position.copy(v);o.rotation.y=m.root.rotation.y
  m.seat.position.y=.32
  m.seat.rotation.y=1.04
  if(cycle){
   m.seat.position.set(0,.596,-.176);m.seat.rotation.set(.1,0,0)
   for(const wheel of tires)secondBike.children[bike.children.indexOf(wheel)].rotation.x+=v.distanceTo(contacts[partnerId].last)/.403
   m.arms.forEach(a=>a.rotation.set(-1.14,0,0))
   m.legs.forEach((l,k)=>l.rotation.x=-.45+sides[k]*.54*stride)
  }
 }
 if(time<helperUntil){
  secondHeart.visible=true;secondHeart.position.y=3.1-(helperUntil-time)
  m.arms[1].rotation.x=-1.5
 }
 collectShell(v);searchEast(v)
}
function paired(pos,r){
 return duo&&models[partnerId].root.position.distanceTo(pos)<r
}
const childLabels=girls.map(name=>{
 const tag=document.createElement('span')
 tag.hidden=true;tag.textContent=name
 $('labels').append(tag)
 return tag
})
const nameAnchor=new T.Vector3()
function playerLabels(){
 const compact=innerWidth<=740,h=compact?21:24
 const ids=party()
 for(let i=0;i<models.length;i++)if(i!==data.girl&&i!==partnerId)ids.push(i)
 for(let j=0;j<=(split?1:0);j++){
  const used=[]
  // Give the controlled children first choice, then use a stable order when
  // two walkers cross. Never push a name sideways away from its owner.
  for(const i of ids){
   const m=models[i],tag=viewTag(childLabels[i],j)
   const role=i===data.girl?1:i===partnerId?2:0
   if(!m.root.visible||(!m.seat.visible&&!(role&&trails.transformed(role-1)))||(!duo&&role===1)||selected>=0&&!duo){
    tag.hidden=true;continue
   }
   const name=(role?'J'+role+' · ':'')+girls[i]
   const w=10+name.length*(compact?3.1:3.7)
   m.head.getWorldPosition(nameAnchor)
   nameAnchor.y+=1.02*m.seat.scale.y
   const {x,y,pane}=screenPoint(nameAnchor,j)
   const top=pane.y+(pane.y?30:compact?60:80)
   if(x<pane.x+w||x>pane.right-w||y<top||y>pane.bottom-8){
    tag.hidden=true;continue
   }
   const gap=tag.lifted?6:0
   const overlap=used.some(r=>Math.abs(r.x-x)<r.w+w+gap&&Math.abs(r.y-y)<h+gap)
   const sign=signAreas[j].some(r=>Math.abs(r.x-x)<r.halfWidth+w+gap&&y>r.y-32-gap&&y-h<r.y+gap)
   tag.lifted=(overlap||sign)&&y-h-2>=top
   const bottom=tag.lifted?y-h-2:y
   if(tag.textContent!==name)tag.textContent=name
   if(tag.dataset.role!==String(role))tag.dataset.role=role
   positionTag(tag,x,bottom)
   used.push({x,y:bottom,w})
  }
 }
}
showTeam()

// On a touchscreen J1 can keep tapping destinations while J2 steers.
const touchDir=point(0,0),stick=$('stick')
function touchMove(e){
 if(!stick.hasPointerCapture(e.pointerId))return
 const rect=stick.getBoundingClientRect()
 touchDir.set((e.clientX-rect.left)/rect.width*2-1,0,(e.clientY-rect.top)/rect.height*2-1)
 touchDir.clampLength(0,1)
 stick.firstChild.style.transform='translate('+touchDir.x*22+'px,'+touchDir.z*22+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);touchMove(e)}
stick.onpointermove=touchMove
stick.onlostpointercapture=()=>{touchDir.setScalar(0);stick.firstChild.style.transform=''}
$('j2jump').onclick=()=>jump(1)

// Poll both standard gamepads even while a panel is open.
let axes=[point(0,0),point(0,0)],lastButtons=[[],[]],lastDirection=[0,0],repeatAt=[0,0]
function inputDir(j){
 const k=code=>keys[code]?1:0
 const v=axes[j].clone()
 if(j)v.add(touchDir)
 if(!j)v.add(point(k('ArrowRight')-k('ArrowLeft'),k('ArrowDown')-k('ArrowUp')))
 if(j||!duo)v.add(point(k('KeyD')-k('KeyA'),k('KeyS')-k('KeyW')))
 return v.applyAxisAngle(vertical,angles[split?j:0].yaw)
}
function activePanel(){
 return document.querySelector('dialog[open]')||(atMenu?(picker.current?$('picker'):$('startButtons')):studio?$('edit'):!$('care').hidden?$('care'):!$('snowInvite').hidden?$('snowInvite'):null)
}
function backPanel(){
 const panel=activePanel()
 if(panel===book)closeBook()
 else if(panel?.open)panel.close()
 else if(atMenu){if(picker.current)$('pickCancel').click();return}
 else if(panel===$('snowInvite'))$('noSnow').click()
 else if(studio)exitStudio()
 else leave()
}
function navigatePanel(direction=0,confirm=false){
 const pane=activePanel()
 if(!pane)return
 const choices=Array.from(pane.querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetWidth)
 if(!choices.length)return
 let idx=choices.findIndex(b=>b.classList.contains('padSelected'))
 if(idx<0&&pane===book&&pane.dataset.page)idx=choices.indexOf(document.activeElement)
 if(idx<0)idx=pane===$('care')&&choices.length>1?Math.max(1,choices.findIndex((c,i)=>i>0&&!c.classList.contains('done'))):0
 else idx=(idx+direction+choices.length)%choices.length
 document.querySelectorAll('.padSelected').forEach(b=>b.classList.remove('padSelected'))
 const target=choices[idx]
 target.classList.add('padSelected')
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})
 if(confirm){target.click();if(activePanel()!==pane)target.classList.remove('padSelected')}
}
let lastPadFrame=0
function readPads(now){
 const frame=Math.min(.05,(now-lastPadFrame)/1000)
 lastPadFrame=now
 let pads=[]
 try{pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean).slice(0,2)}catch{}
 for(let j=0;j<2;j++){
  axes[j].set(0,0,0);padRun[j]=false
  const pad=pads[j]
  if(!pad){
   if(lastButtons[j].length)for(const n of [4,8,11,3])schemes.release('pad'+j+'-'+n,true)
   lastButtons[j]=[];lastDirection[j]=0;continue}
  const b=pad.buttons.map(button=>button.pressed||button.value>.55)
  const edge=n=>b[n]&&!lastButtons[j][n]
  const x=pad.axes[0]||0,z=pad.axes[1]||0
  const dx=b[14]?-1:b[15]?1:Math.abs(x)>.22?x:0
  const dz=b[12]?-1:b[13]?1:Math.abs(z)>.22?z:0
  const inWheel=$('dial').open
  for(const n of [4,8,11,3])if(!b[n]&&lastButtons[j][n])schemes.release('pad'+j+'-'+n)
  if(schemes.pad(j,dx,dz,edge)||inWheel){lastButtons[j]=b;continue}
  if(b.some(Boolean)){if(b.some((_,i)=>edge(i)))playOpening();sound();greeting()}
  if(train.active){
   if(edge(1)||edge(9))train.end()
   else if(edge(0))train.request()
  }else if(activePanel()){
   const dir=dx>.52||dz>.52?1:dx<-.52||dz<-.52?-1:0
   if(edge(1)||edge(9))backPanel()
   else if(edge(0))navigatePanel(0,true)
   else if(dir&&(lastDirection[j]!==dir||now>=repeatAt[j])){
    navigatePanel(dir);repeatAt[j]=now+(lastDirection[j]===dir?205:395)
   }else if(!activePanel().querySelector('.padSelected'))navigatePanel()
   lastDirection[j]=dir
  }else if(!j||duo){
   const hold=(n,kind,tap,long)=>schemes.begin('pad'+j+'-'+n,kind,j,tap,long)
   const axis=n=>Math.abs(pad.axes[n])>.2?pad.axes[n]:0
   orbit(j,axis(2)*frame*2.4,axis(3)*frame*1.4)
   axes[j].set(dx,0,dz);padRun[j]=!!b[6]
   if(edge(10))ice.cast(j)
   else if(edge(11))hold(11,null,()=>cycleItem(j),()=>resetView(j))
   else if(edge(5))jump(j)
   else if(edge(8))hold(8,'social',()=>trails.choices(j))
   else if(edge(7))held(j)>=0?useTool(j):toot(j)
   else if(edge(0))interact(j)
   else if(edge(1)&&games.has(j))games.leave(j)
   else if(edge(3))hold(3,null,()=>openMenu(j),()=>hear(j))
   else if(edge(9))openMenu(j)
   else if(edge(2))showMap(j)
   else if(edge(4)||edge(1)){
    if(edge(4))hold(4,'ride',()=>quickRide(j))
    else if(j){partnerOff();setBuddyVehicle('')}
    else dismount()
   }
  }
  lastButtons[j]=b
 }
 $('padHelp').hidden=pads.length===0
 if(pads.length)$('padHelp').textContent='A Interagir • LT/L2 Correr • RB Pular • B Voltar • X Mapa • Y Menu'
}

const party=()=>duo?[data.girl,partnerId]:[data.girl]
const ice=winterMagic({T,world,models,group,ball,cyl,ring,bake,now:()=>time,party,data,chime,walls,solid,insideWall})
const games=createGames({T,world,group,ball,box,ring,cyl,rod,bake,flower,
 wall,walkers,pet,girls,models,data,save,speak,chime,say,party,
 site:i=>gameSites[i],jump:j=>jump(j),height:j=>trails.jumpHeight(j),
 clearWalls,available:i=>i!==companion,now:()=>time})
const artCanvas=document.createElement('canvas')
artCanvas.width=480;artCanvas.height=290
const artTexture=new T.CanvasTexture(artCanvas)
artTexture.colorSpace=T.SRGBColorSpace
const painting=group(interior,-3.14,2.73,-3.01)
box(painting,wood,0,0,0,2.47,1.58,.1)
put(painting,new T.Mesh(new T.PlaneGeometry(2.31,1.4),new T.MeshBasicMaterial({map:artTexture})),0,0,.06)
function hang(){
 painting.visible=false
 if(!data.art)return
 const img=new Image(),src=data.art
 img.onload=()=>{
  if(data.art!==src)return
  artCanvas.getContext('2d').drawImage(img,0,0)
  artTexture.needsUpdate=true;painting.visible=true
 }
 img.src=src
}
hang()
let spell=null
const shimmer=ring(world,0x9544f2,0,.18,0,.62,.06)
shimmer.rotation.x=pi/2;shimmer.visible=false
function endSpell(){
 if(spell){
  spell.child.seat.scale.setScalar(1);spell.child.seat.visible=true
  shimmer.visible=false;spell=null
 }
}
function castSpell(effect){
 endSpell()
 if(mountId>=0||wheels)dismount()
 spell={effect,child:model,end:time+24}
 say(['Você virou gigante!','Você ficou pequenininha!','Você ficou invisível!'][effect])
 chime(524);chime(784,.16);chime(1048,.32)
}
function magicFrame(){
 if(!spell)return
 if(spell.child!==model||time>=spell.end||transport()||mountId>=0)return endSpell()
 const {effect,end}=spell
 const k=Math.min(1,(end-time)*2,(time+24-end)*2)
 model.seat.scale.setScalar(1+[.65,-.55,0][effect]*k)
 model.seat.visible=effect!==2
 shimmer.visible=true
 shimmer.position.set(player.position.x,.23,player.position.z)
 shimmer.scale.setScalar(1+.12*Math.sin(time*7))
}
const village=createVillage({$,data,save,speak,stopChat,portrait,hang,castSpell,home:()=>enterStudio('house'),
 audio:()=>{if(!music)$('music').click();sound();return ac}})
function openVillage(){
 leave();keys={};touchDir.setScalar(0);village.menu()
}
const mapPaths=landscape({T,world,group,box,cyl,ball,ring,bake,flower,wall})
// Use the same recipient for the gesture, name, portrait and voice.
function nearbyFriends(j){
 const id=party()[j],pos=models[id].root.position,near=[]
 function add(root,voice,child=null){
  if(!root.visible)return
  const d=pos.distanceTo(root.position)
  if(d<4.8)near.push({root,child,voice,name:cast[voice][0],d})
 }
 models.forEach((m,i)=>{
  if(i!==id&&m.seat.visible&&!seated(i)&&m.seat.position.y<1.7)add(m.root,girlVoices[i],m)
 })
 for(const p of pets)if(nearPet(p.i,j))add(p.root,castPets[p.i])
 for(const {id,root} of staff)add(root,id)
 if(awake)add(snowPal,'floco')
 for(const a of zoo)if(withinReach(j,a.g.position))add(a.g,a.voice)
 return near.sort((a,b)=>a.d-b.d)
}
const trails=trailGames({T,$,world,group,box,cyl,ball,ring,bake,flower,wall,pet,models,girls,
 data,save,beginBook,card,launch,speak,toot,say,chime,dance:toggleDance,castIce:ice.cast,high:j=>(j?secondVehicle:wheels)==='springs',equipWand:j=>{
  equip(j,wand);gear[j].cast=time
  if(!data.fairy&&data.blooms.length===trails.stones.length){data.fairy=true;say('🦋 Você ganhou asas de fada!');chime(987)}
 },seated:i=>seated(i)||ice.frozen(i),nearbyFriends,shorts,goTo:go,now:()=>time,
 party:()=>duo?[data.girl,partnerId]:[data.girl],
 ready:j=>!action&&(j||!spell)&&(j?p2Mount<0&&(!secondVehicle||secondVehicle==='springs')&&!buddyWet():mountId<0&&(!transport()||transport()==='springs')),
 stop:j=>{if(j){secondTrip=-1;secondRoute=[]}else leave()}
})
$('jump').onclick=()=>jump(0)
function startSite(i,j=0){
 stopRoute(j)
 if(i===6)return openVillage()
 if([7,9,11,12,15].includes(i))return trails.play(i,j)
 if(j){partnerOff();setBuddyVehicle('')}else dismount()
 $('snowInvite').hidden=true
 guides[j]=null
 if(i===8)equip(j,fishingRod)
 games.start(i,j)
}
wall(32,-64,5.6,1.8,7)
// Each entrance faces the path.
const gameSites=[
 ['Esconde-esconde',-37,-28],
 ['Corrida',-9,-30],
 ['Resgate',-70,-61.4],
 ['Bolas de neve',56.7,-62],
 ['Parque',32,-64],
 ['Dança',37,-28],
 ['Vila da Música',52,-42],
 ...outings.map(([icon,label,x,z])=>[label,x,z])
].map(([label,x,z],i)=>{
 const [icon,name]=i>=7?outings[i-7]:i===6?['🎹',label]:games.list[i],root=group(world,x,0,z)
 const entry=point(x,z+2.1)
 const tag=document.createElement('button')
 tag.className='tag gameTag';tag.hidden=true;tag.dataset.game=i
 tag.textContent=icon+' '+label;tag.ariaLabel='Brincar de '+name
 tag.onclick=e=>visitGame(i,e.currentTarget.second?1:0)
 $('tags').append(tag)
 cyl(root,0x8e51bd,0,.065,2.1,1.16,.13)
 cyl(root,0xffcf52,0,.14,2.1,1,.04)
 for(let k=0;k<3;k++)box(root,white,0,.18,1.72+.34*k,.76-.25*k,.05,.19)
 if(i===0){
  for(const s of [-1,0,1])ball(root,s?0x219965:0x51bd50,s*.92,.72,0,.9,s?.81:1.24,.75)
  for(const s of sides){
   ball(root,white,s*.31,1.38,.66,.31,.38,.19)
   ball(root,ink,s*.27,1.39,.84,.135,.2,.09)
   flower(root,s*1.12,1.27,.55,0xff80b1,.23).rotation.x=1
  }
 }else if(i===1){
  for(const s of sides){
   cyl(root,pink,1.53*s,1.3,0,.12,2.6)
   ball(root,gold,1.53*s,2.69,0,.22)
  }
  for(let a=0;a<10;a++)for(let b=0;b<3;b++)
   box(root,(a+b)%2?ink:white,(a-4.5)*.3,1.84+b*.3,0,.3,.3,.11)
  box(root,0x9963dc,0,.56,0,3,.22,.22)
 }else if(i===2){
  for(const s of [-1,0,1]){
   const h=s?1.6:2.5
   box(root,0x3862ac,s*1.12,h/2,0,1.07,h,1,.08)
   box(root,0xeb3556,s*1.12,h,0,1.12,.2,1.1)
   for(const a of sides)for(let b=0;b<2;b++)box(root,gold,s*1.12+a*.23,.45+b*.57,.52,.27,.34,.06)
  }
  ball(root,0xe93954,0,2,.58,.88,.86,.14)
  for(const r of [0,pi/2])box(root,white,0,2,.75,1.11,.32,.08).rotation.z=r
 }else if(i===3){
  for(let a=-1;a<=1;a++)for(let b=0;b<2;b++)
   box(root,b?white:0xa9dfff,a*1.07,.27+b*.53,0,1.04,.51,1,.1)
  for(const s of sides)ball(root,white,.49*s,1.51,0,.5)
  ball(root,white,0,2.29,0,.5)
  cyl(root,pink,1.35,1.8,0,.05,1.77)
  box(root,0xa05cd1,1,2.34,0,.74,.53,.09)
 }else if(i===5){
  for(const s of sides){
   box(root,ink,s*1.25,.93,0,.81,1.86,.74,.09)
   for(const y of [.52,1.35])ring(root,pink,s*1.25,y,.38,.27,.068)
  }
  cyl(root,ink,0,1,0,.08,2)
  ball(root,0x74e7ff,0,2,0,.79)
  for(let k=-1;k<=1;k++)for(let a=0;a<12;a++)
   ball(root,[white,pink,gold][(a+k+3)%3],.72*Math.cos(a*pi/6),2+k*.35,.72*Math.sin(a*pi/6),.13)
  for(let a=-2;a<=2;a++)box(root,[pink,gold,0x67efff][Math.abs(a)],a*.61,.1,.78,.58,.2,.86)
 }else if(i===6){
  box(root,0x693887,0,1,0,3.4,1.95,1,.15)
  box(root,0xef6198,0,2,0,3.54,.24,1.14,.09)
  for(let j=0;j<8;j++){
   box(root,[0xff718c,0xff9744,gold,0x99e955,0x54dacb,0x49b7fe,0x9669fa,0xffa5cb][j],(j-3.5)*.408,.98,.58,.393,.28,.88,.04)
   if(![2,6,7].includes(j))box(root,ink,(j-3)*.408,1.16,.38,.22,.16,.6,.035)
  }
  for(const s of sides){
   ball(root,gold,s*.96,2.37,0,.26,.18,.18)
   cyl(root,gold,s*.96+.19,2.8,0,.055,.91)
   box(root,gold,s*.96+.33,3.16,0,.29,.19,.12)
  }
 }
 if(i>=7)trails.prop(root,i)
 bake(root)
 if(i<7&&i!==4)wall(x,z,3.3,1.18,2.8)
 return {root,entry,tag,icon,name,label}
})
function stopRoute(j){
 if(j){secondRoute=[];secondTrip=-1}else leave()
}
function buddyWet(){
 return duo&&p2Mount<0&&!secondFlying&&isSea(buddyPos().x,buddyPos().z)
}
const guides=[null,null]
function guide(j,x,z,name,key){
 const goal=clearWalls(point(x,z))
 tracked[j]={key,name}
 guides[j]={goal,key,name,next:0}
 say('➤ '+name)
}
const lagoon=ocean({T,world,group,cyl,ball,box,ring,rod,bake,flower,boat,data,save,chime,say,speak,wear,shorts,guide,
 stop:stopRoute,players:()=>party().map((id,j)=>{
  const m=models[id]
  return {id,m,grounded:j?p2Mount<0&&!secondVehicle:mountId<0&&!wheels,swimming:j?buddyWet():sailing,moving:m.root.position.distanceToSquared(contacts[id].last)>.00001}
 })
})
// Right-hand actions.
const toolLabels={5:'🎣 Pescar',6:'🎸 Tocar',8:'🪄 Magia'}
const held=j=>data[tool(j)]
const notes=gear.map(()=>{
 const note=group(world)
 for(const x of [-.14,.14]){
  ball(note,gold,x,0,0,.118,.083,.067)
  cyl(note,gold,x+.075,.16,0,.033,.32)
 }
 box(note,gold,.075,.31,0,.34,.084,.067)
 bake(note);note.visible=false
 return note
})
let show=null
const concert=j=>show?.players.has(j)
function muteShow(){show?.stop?.()}
function resetPlay(){
 neighborhood.reset();weather.reset()
 borrowed.clear()
 rink.reset();tracks.forEach(track=>track.hide())
 muteShow();show=null
 restoreOpacity();park.clear();tricks.fill(-10);invisibleUntil.fill(0);stationUsed.fill(null)
 for(const note of notes)note.visible=false
 for(const m of models)m.head.rotation.x=0
}
function useTool(j){
 if(action||studio||atMenu||train.active||j&&!duo)return
 const id=held(j),i=party()[j]
 if(ice.frozen(i)||seated(i))return
 if(games.has(j,8))return games.prompt(j)[1]()
 if(games.has(j))return
 if(id===wand)return trails.spell(j,!data.hasWand)
 if(id===fishingRod){
  const p=gameSites[8].entry
  if(models[i].root.position.distanceTo(p)>3.5)return guide(j,p.x,p.z,'Pescaria mágica','lake')
  startSite(8,j)
  return games.prompt(j)?.[1]()
 }
 if(id===guitar){
  sound()
  if(!show)show={players:new Set(),start:time,stop:music&&ac?metal(ac):null}
  show.players.add(j)
 }
}
function playFrame(){
 const ids=party()
 if(show){
  for(const j of show.players)if(ids[j]==null||held(j)!==guitar)show.players.delete(j)
  if(!show.players.size||time-show.start>=8){muteShow();show=null}
 }
 const audience=p=>show&&[...show.players].some(j=>models[ids[j]].root.position.distanceToSquared(p)<49)
 if(show&&!data.rock){
  data.fans??=[]
  const count=data.fans.length
  const listen=(key,root)=>{if(root.visible&&audience(root.position)&&!data.fans.includes(key))data.fans.push(key)}
  models.forEach((m,i)=>{if(!show.players.has(ids.indexOf(i)))listen(i,m.root)})
  for(const {id,root} of staff)listen(id,root)
  if(data.fans.length>=5){
   data.rock=true
   for(const j of show.players)dressRock(ids[j])
   say('🎸 Cinco amigos no show! Roupa de rock liberada!');chime(990)
  }else if(data.fans.length!==count){save();say('🎸 Amigos no show • '+data.fans.length+'/5')}
 }
 const beat=show?Math.sin((time-show.start)*4*pi):0
 for(const [i,m] of models.entries()){
  m.head.rotation.x=audience(m.root.position)&&!ice.frozen(i)?.14+.39*beat:0
 }
 for(const {root,head} of pets)if(audience(root.position))head.rotation.x=.13+.34*beat
 for(const {root,head} of yard.animals)if(audience(root.position))head.rotation.x=.13+.34*beat
 for(const {root} of staff)root.head.rotation.x=audience(root.position)?.11+.32*beat:0
}

// The two players share the album. Rewards are selected independently.
const park=playground({T,group,ball,cyl,rod,box,ring,bake,world,interior,wall,face,badge,pet,data})
const medalSites=[0,1,2,3,4,5,13,14,8,10]
const posOf=j=>models[party()[j]].root.position
const krakenReady=()=>data.krakenFriend||data.catches?.length>=3
function questPath(j,p,name,key){
 stopRoute(j);guide(j,p.x,p.z,name,key)
}
function schoolPath(j){
 const next=staff.find(a=>!data.school?.includes(a.id))
 if(next)questPath(j,next.root.position,cast[next.id][0],'school')
}
function missionBook(j=0){
 beginBook('Missões e prêmios • '+girls[party()[j]],'Toque numa missão para seguir a seta. As conquistas são da dupla.')
 if(duo)card('🎮','Mudar para J'+(2-j),()=>missionBook(1-j))
 const entry=(icon,title,sub,done,fn)=>card(icon,title,launch(fn),(done?'✅ ':'')+sub)
 entry('🎅','Correio do Natal',data.rudolf?'Voar com Rudolf':data.letter?'Entregue à Tia Bela':'Pegue a carta com Papai Noel',data.rudolf,()=>{
  if(data.rudolf)return useVehicle(j,'rudolf')
  questPath(j,data.letter?campus.staff.bella.position:point(...santa),data.letter?'Tia Bela':'Papai Noel','letter')
 })
 entry('🎒','Dia na escola',data.schoolDone?'Usar ou tirar a mochila':'Atividades com a equipe • '+(data.school?.length||0)+'/5',data.schoolDone,()=>{
  if(!data.schoolDone)return schoolPath(j)
  const id=party()[j]
  data.bags=data.bags.includes(id)?data.bags.filter(k=>k!==id):[...data.bags,id];save()
 })
 entry('🎸','Estrela do rock',data.rock?'Vestir roupa de rock':'Toque para 5 amigos • '+(data.fans?.length||0)+'/5',data.rock,()=>{
  if(data.rock)return dressRock(party()[j])
  if(!data.guitar)return questPath(j,guitarSpot,'Guitarra','guitar')
  equip(j,guitar);questPath(j,point(31,1),'Toque para a turma na escola','show')
 })
 entry('🐙','Amigo do kraken',data.krakenFriend?'Montar no mar':krakenReady()?'Nade até o kraken':'Pesque 3 espécies • '+(data.catches?.length||0)+'/3',data.krakenFriend,()=>{
  if(!krakenReady())return questPath(j,gameSites[8].entry,'Pescaria','lake')
  if(data.krakenFriend&&isSea(posOf(j).x,posOf(j).z))return useVehicle(j,'octopus')
  questPath(j,lagoon.kraken.position,'Kraken','kraken')
 })
 entry('🌸','Jardineiro mágico',data.fairy?'Voar com asas de fada':'Encante os cristais • '+(data.blooms?.length||0)+'/13',data.fairy,()=>{
  if(data.fairy)return useVehicle(j,'fairy')
  if(!data.hasWand)return questPath(j,gameSites[12].entry,'Varinha','wand')
  equip(j,wand);guideStone(j)
 })
 entry('🛹','Half-pipe',unlocked('skate')?'Pule no meio ou na rampa':'Ganhe o skate no parque',data.trick,()=>{
  if(unlocked('skate')&&(j?secondVehicle:wheels)!=='skate')useVehicle(j,'skate')
  questPath(j,unlocked('skate')?point(...pipe):gameSites[4].entry,unlocked('skate')?'Half-pipe':'Parque','pipe')
 })
 games.list.forEach(([icon,title],k)=>entry(k===7?pteroIcon:icon,title,prizes[k],data.medals[k],()=>questPath(j,gameSites[medalSites[k]].entry,title,'medal'+k)))
}
function guideStone(j){
 const p=trails.stones.find((_,k)=>!data.blooms?.includes(k))
 if(p)questPath(j,p.rock.position,'Cristal mágico','stone')
}
function dressRock(i){
 data.looks[i][0]=rockOutfit;wear(models[i],i);save()
}
const lessons={
 bella:['Quem tem um chifre mágico?',['🐈','🦄','🐢'],1],
 carol:['Quantas estrelas? ⭐ ⭐ ⭐',['1','2','3'],2],
 ju:['Quem vive no mar?',['🐬','🐴','🐓'],0],
 anna:['Can you find the apple?',['🍇','🍌','🍎'],2],
 maga:['Qual é a cor do meu colete?',['🟢','🔵','🔴'],1]
}
function schoolVisit(person,j){
 const {id,root}=person
 const delivery=id==='bella'&&data.letter&&!data.rudolf
 if(posOf(j).distanceTo(root.position)>4){
  if(delivery)questPath(j,root.position,'Entregue a carta à Tia Bela','letter')
  return delivery
 }
 if(delivery){
  data.rudolf=true;save();chime(987);speak('belaThanks')
  say('💌 Carta entregue! Rudolf está em Transportes!')
  return true
 }
 if(data.school?.includes(id))return false
 const [question,options,answer]=lessons[id]
 beginBook(cast[id][0],question,'quiz'+id)
 options.forEach((option,k)=>{
  const choice=card(option,'',()=>{
   if(k!==answer){
    choice.disabled=true;choice.style.opacity=.38;chime(330)
    return
   }
   book.close();stopChat();chime(880)
   data.school??=[];data.school.push(id)
   if(data.school.length===staff.length){
    data.schoolDone=true;data.bags=party()
    say('🎒 Dia na escola! Você ganhou uma mochila!');speak('schoolGift')
   }else say('🏫 Muito bem! • '+data.school.length+'/5')
   save()
  })
  choice.ariaLabel=option
 })
 if(id==='bella')card('🏴‍☠️','Tesouro pirata',launch(askBela))
 else card('💬','Conversar',launch(()=>conversation(id+(person.turn++%2?'More':'Hi'))))
 return true
}
function missionPrompt(j){
 const p=posOf(j)
 if(games.has(j))return
 if(Math.hypot(p.x-santa[0],p.z-santa[1])<4.1)return [data.letter?'🎅 Papai Noel':'💌 Pegar carta',()=>{
  if(data.rudolf)return useVehicle(j,'rudolf')
  data.letter=true;save();chime(880);speak('noelLetter')
  questPath(j,campus.staff.bella.position,'Leve a carta para a Tia Bela','letter')
 }]
 if(p.distanceTo(lagoon.kraken.position)<5.6&&!data.krakenFriend&&!lagoon.aboard(j))return [krakenReady()?'🐟 Dar peixinhos':'🐙 Kraken',()=>{
  if(!krakenReady()){speak('octoQuest');return questPath(j,gameSites[8].entry,'Pesque 3 espécies para o kraken','lake')}
  if(!(j?buddyWet():sailing))return say('🌊 Entre na água para dar os peixinhos!')
  data.krakenFriend=true;save();chime(784);speak('octoThanks');useVehicle(j,'octopus')
  say('🐙 O kraken virou seu amigo! Você ganhou um polvo para montar no mar!')
 }]
 if(onRamp(p)){
  if((j?secondVehicle:wheels)==='skate')return ['🛹 Manobra',()=>jump(j)]
  return ['🛹 Half-pipe',()=>unlocked('skate')?useVehicle(j,'skate'):questPath(j,gameSites[4].entry,'Ganhe o skate no parque','skate')]
 }
}
const invisibleUntil=[0,0],faded=new Map(),ghostMaterials=new Map()
function hiddenChild(i){
 const j=i===data.girl?0:i===partnerId?1:-1
 return j>=0&&time<invisibleUntil[j]
}
function cloak(j){
 invisibleUntil[j]=hiddenChild(party()[j])?0:time+15
 chime(880);say(invisibleUntil[j]?'👻 Invisível por 15 segundos!':'👋 Voltei!')
}
function restoreOpacity(){
 for(const [mesh,material] of faded)mesh.material=material
 faded.clear()
}
function fadeChild(m){
 m.seat.traverseVisible(o=>{
  if(!o.isMesh)return
  const mat=o.material
  if(!ghostMaterials.has(mat)){
   const ghost=mat.clone()
   ghost.transparent=true;ghost.opacity=.18;ghost.depthWrite=false
   ghostMaterials.set(mat,ghost)
  }
  faded.set(o,mat);o.material=ghostMaterials.get(mat)
 })
}
const onRamp=p=>Math.abs(p.x-pipe[0])<5.54&&Math.abs(p.z-pipe[1])<3.24
const tricks=[-10,-10],flips=[false,false]
function jump(j){
 if((j?secondVehicle:wheels)!=='skate')return trails.jump(j)
 if(time-tricks[j]>.85&&!ice.frozen(party()[j])){
  tricks[j]=time;chime(620)
  const p=posOf(j)
  flips[j]=onRamp(p)&&Math.abs(p.x-pipe[0])>2.4
  if(onRamp(p)){
   say(flips[j]?'🛹 Kickflip!':'🛹 Giro de 360°!')
   if(!data.trick){data.trick=true;save()}
  }
 }
}
function rampPose(j,m,id){
 const p=m.root.position,deck=j?secondBoard:board
 const skating=id==='skate'&&deck.visible,on=onRamp(p)
 if((!on&&!skating)||flyingRide(id)||games.has(j))return
 const x=p.x-pipe[0],height=on?park.slope(x)+.038:0
 const u=Math.min(1,(time-tricks[j])/.82),spin=u<1?u*2*pi:0
 const jump=skating?(on?2.36:1.02)*4*u*(1-u):0
 m.seat.position.y+=height+jump
 if(!skating)return
 const tilt=on?Math.atan(.306*Math.sign(x)*Math.max(0,Math.abs(x)-1.35))*(1-4*u*(1-u)):0
 const turn=flips[j]?0:spin,yaw=m.root.rotation.y+turn
 deck.position.y=(p.z>32?.17:0)+height+jump
 deck.rotation.set(0,yaw,tilt,'ZXY')
 if(flips[j])deck.rotateZ(spin)
 m.seat.rotation.y=1.04+turn
 m.seat.rotateOnWorldAxis(new T.Vector3(-Math.sin(m.root.rotation.y),0,Math.cos(m.root.rotation.y)),tilt*.65)
}
function rewardFrame(){
 restoreOpacity();park.clear();park.frame(time)
 party().forEach((i,j)=>{
  const m=models[i],id=j?secondVehicle:transport()
  park.ride(j,m,id,j?buddyAltitude():altitude,time,i)
  if((j?p2Mount:mountId)<0)rampPose(j,m,id)
  if(hiddenChild(i))fadeChild(m)
 })
}

const localUI=[0,1].map(j=>{
 const arrow=document.createElement('div'),bar=document.createElement('div')
 arrow.className='localUI localArrow';arrow.textContent='➤'
 bar.className='localUI localAction';bar.dataset.player=j+1
 const act=document.createElement('button'),exit=document.createElement('button'),next=document.createElement('button')
 next.textContent='🎂 ↻';next.ariaLabel='Trocar aniversariante';next.onclick=()=>games.birthday(j)
 act.onclick=()=>interact(j);exit.onclick=()=>games.leave(j)
 exit.textContent='×';exit.ariaLabel='Sair da brincadeira'
 const use=document.createElement('button')
 use.onclick=()=>useTool(j);use.className='toolAction'
 bar.append(act,next,exit,use);document.body.append(arrow,bar)
 arrow.hidden=bar.hidden=true
 return {arrow,bar,act,next,exit,use}
})
function canSkate(j){
 const i=j?partnerId:data.girl
 return !action&&!games.has(j)&&!seated(i)&&!ice.frozen(i)&&!trails.transformed(j)&&
  (j?p2Mount<0&&!secondVehicle:mountId<0&&!wheels)
}
const rink=skatingRink({T,world,group,ball,box,ring,cyl,bake,wall,chime,say,eligible:canSkate,speak,win:()=>album.dancePrize()})
function freeToPlay(j){
 const id=party()[j]
 return !action&&!ice.frozen(id)&&!seated(id)&&!games.has(j)&&!trails.transformed(j)&&
   (j?p2Mount<0&&!secondVehicle&&!buddyWet():mountId<0&&!transport()&&!spell)
}
const env={T,$,speak,gameSites,world,group,box,cyl,ring,ball,bake,wall,flower,party,models,posOf,data,save,warp,
 now:()=>time,beginBook,card,launch,guide,stopRoute,say,chime}
const neighborhood=district({...env,canPlay:freeToPlay,colors:j=>!j&&!!spell})
const life=ranchLife({...env,names,pets,petIcons,castPets,cast,resident,nearPet,trackPet,refresh,pathsByHeight})
const weather=climate({...env,sun,indoor:p=>neighborhood.houses.some(h=>h.inside(p))})
const setSight=sightLines(T,paint,sceneryTiles,[cottage,campus.campus,...neighborhood.houses.map(h=>h.roof)])
const photos=cameraAlbum({...env,renderer,slot:()=>storage,render(j,n,poses){
 const pane=views[split?j:0],cam=pane.cam
 const {width,height}=renderer.domElement
 const x=pane.x*width/innerWidth,y=pane.y*height/innerHeight,w=pane.width*width/innerWidth,h=pane.height*height/innerHeight
 if(n){
  const yaw=Math.atan2(cam.position.x-pane.focus.x,cam.position.z-pane.focus.z)
  for(const [o] of poses)if(models.some(m=>m.root===o))o.rotation.y=yaw
 }
 const zoom=cam.zoom
 const together=duo&&!split
 const padding=together?posOf(0).distanceTo(posOf(1))*.5:0
 cam.zoom*=Math.max(1,Math.min(2.65,cam.right/((2.7+padding)*zoom),cam.top/((2.5+padding)*zoom)))
 cam.updateProjectionMatrix();renderRanch()
 cam.zoom=zoom;cam.updateProjectionMatrix()
 return {x,y,w,h}
}})
function funMenu(j){
 beginBook('Mais brincadeiras • '+girls[party()[j]],'Escolha uma aventura para fazer no mapa.','newFun')
 card('🏡','Casas e segredos',()=>neighborhood.locations(j,(x,z,name)=>warp(j,x,z,name)))
 card('🌦️','Tempo e guarda-chuva',weather.menu)
 card('🐜','Encolher ou crescer',()=>neighborhood.magic(j))
 card('🪶','Guerra de travesseiros',launch(()=>neighborhood.start(j,'pillow')))
 card('🎈','Bexigas de água',launch(()=>neighborhood.start(j,'water')))
 card('🐴','Personalizar animais',()=>life.list(j))
 card('🩺','Veterinária',()=>life.list(j,true))
 card('🪴','Decorar o rancho',()=>life.decorate(j))
 if(duo)card('🔄','Mudar jogador',()=>funMenu(1-j))
}

const tracks=footprints({world,group,ball,bake})
const album=stickerAlbum({$,data,save,beginBook,card,launch,guide,stopRoute,party,posOf,withinReach,places,stops,
 pets,names,petIcons,resident,trackPet,zoo,cast,yard,lagoon,rink,rinkCenter,say,chime,horse})
function animalPrompt(j){
 if(selected>=0&&!j)return
 const pos=j?buddyPos():player.position
 for(const i of nestIds){
  if(!resident(i)&&withinReach(j,i===3?egg.position:nests[i-6].position))
   return ['🥚 '+names[i],()=>incubator(i,j)]
 }
 let best=Infinity,prompt
 for(const [i,{g,voice}] of zoo.entries()){
  const d=pos.distanceToSquared(g.position)
  if(d>=best||!withinReach(j,g.position))continue
  best=d
  prompt=['🐾 '+cast[voice][0],()=>helpWild(i,j)]
 }
 for(const {i,root} of pets){
  const d=pos.distanceToSquared(root.position)
  if(d>=best||!nearPet(i,j)||i===selected)continue
  if(wild(i))prompt=['💗 Convidar '+names[i],()=>invite(i,j)]
  else if((j?p2Mount:mountId)>=0)continue
  else if(canRide(i)&&data.care[i]===7)prompt=['🐴 Montar '+names[i],()=>j?mountPartner(pets[i]):ride(i)]
  else prompt=['💗 Cuidar de '+names[i],()=>j?careAsPartner(i):visit(i)]
  best=d
 }
 return prompt
}
function localPrompt(j){
 if(games.has(j))return games.prompt(j)
 if(!j&&selected>=0)return
 const extra=neighborhood.prompt(j)
 if(extra)return extra
 if(rink.inside(posOf(j))&&canSkate(j))return [rink.label(j),()=>rink.spin(j,time)]
 const prompt=missionPrompt(j)||bikePrompt(j)||carpetPrompt(j)||guitarPrompt(j)||
  (!lagoon.aboard(j)&&teacherPrompt(j,j?buddyPos():player.position))||lagoon.prompt(j)||animalPrompt(j)
 if(prompt||lagoon.aboard(j)||(!j&&selected>=0))return prompt
 const pos=posOf(j)
 if(pos.distanceTo(toyChest.position)<2.75)return ['🧸 Abrir baú',()=>openToys(j)]
 const station=train.nearest(pos)
 if(station.root.position.distanceTo(pos)<3)return ['🚂 Embarcar',()=>train.ticket(j,station)]
 const site=gameSites.findIndex(({entry},i)=>entry.distanceTo(pos)<(i===8&&held(j)===fishingRod?3.5:2))
 if(site>=0)return [site===8?'🎣 Pescar':gameSites[site].icon+' '+gameSites[site].label,()=>startSite(site,j)]
 if((j?p2Mount:mountId)>=0)return
 if(!(j?secondVehicle:wheels)){
  const friend=nearbyFriends(j).find(a=>a.child&&a.d<2.4)
  if(friend)return ['🤗 Abraçar '+friend.name,()=>trails.motion(j,'hug',friend)]
 }
}
function updateLocalUI(){
 localUI.forEach(({arrow,bar,act,next,exit,use},j)=>{
  if(j&&!duo){tracks[j].hide();bar.hidden=arrow.hidden=true;return}
  const prompt=localPrompt(j),pane=views[split?j:0]
  const id=held(j)
  use.hidden=id<0||games.has(j)||id===fishingRod&&prompt?.[0]==='🎣 Pescar'
  act.hidden=!prompt
  bar.hidden=(!prompt&&use.hidden)||!!action
  if(!bar.hidden){
   act.title='Tecla '+schemes.caption(j?'KeyF':'KeyE')+' • A'
   const prefix=duo?'J'+(j+1)+' · ':''
   const label=prompt?prefix+prompt[0]:''
   const title=prefix+(toolLabels[id]||'')
   if(use.textContent!==title)use.textContent=title
   use.title='Tecla '+schemes.caption(j?'Digit2':'Digit1')+' • RT / R2'
   if(act.textContent!==label)act.textContent=label
   exit.hidden=!games.has(j)
   next.hidden=!prompt?.[2]
   if(!next.hidden){
    const playing=neighborhood.playing(j)
    next.textContent=playing?'✕':'🎂 ↻'
    next.ariaLabel=playing?'Parar de jogar':'Trocar aniversariante'
    next.onclick=playing?prompt[2]:()=>games.birthday(j)
   }
   bar.style.left=pane.x+pane.width*(duo&&!split?(j?.72:.28):.5)+'px'
   bar.style.top=pane.bottom-(stacked&&split&&!j?108:innerWidth<740?119:86)+'px'
  }
  const pos=j?buddyPos():player.position
  if(guides[j]&&pos.distanceTo(guides[j].goal)<(guides[j].key==='pearl'?1.8:2.15))guides[j]=null
  const route=guides[j]
  if(route&&(time>=route.next||!route.via||pos.distanceTo(route.via)<.55)){
   const h=j?buddyAltitude():altitude
   route.via=waypoint(pos,route.goal,h);route.next=time+.4
  }
  const goal=route?.via||games.target(j)
  tracks[j].draw(pos,goal,time)
  arrow.hidden=!goal
  if(!goal)return
  const a=screenPoint(pos.clone(),split?j:0),b=screenPoint(goal.clone(),split?j:0)
  const angle=Math.atan2(b.y-a.y,b.x-a.x)
  arrow.style.left=T.MathUtils.clamp(a.x+65*Math.cos(angle),pane.x+21,pane.right-21)+'px'
  arrow.style.top=T.MathUtils.clamp(a.y+65*Math.sin(angle),pane.y+25,pane.bottom-25)+'px'
  arrow.style.transform='translate(-50%,-50%) rotate('+angle+'rad)'
  arrow.style.color=j?'#67eeff':'#ffcf30'
 })
}

function visitGame(i,j=0){
 if(action||studio)return
 $('mapDialog').close()
 if(games.has(j,i))return interact(j)
 const {entry,name,icon}=gameSites[i]
 if((j?buddyPos():player.position).distanceTo(entry)<2)return startSite(i,j)
 go(entry.x,entry.z,false,j)
 if(j){secondTrip=i;return}
 gameTrip=i
 $('tip').textContent=icon+' '+name
}
function updateGameSites(){
 for(const [i,{tag,entry,root}] of gameSites.entries()){
  const distance=player.position.distanceTo(entry),close=distance<2,secondClose=paired(entry,2)
  if(i===6){
   if(close)$('location').textContent=gameSites[i].name
   else if($('location').textContent===gameSites[i].name)$('location').textContent=places[area]
  }
  const arrived=i===gameTrip&&!route.length&&close&&(distance<.4||!destination)
  if((arrived||i===secondTrip&&secondClose&&!secondRoute.length)&&!action&&!document.querySelector('dialog[open]')){
   startSite(i,arrived?0:1)
   return
  }
  for(let j=0;j<=(split?1:0);j++){
   const button=viewTag(tag,j),ready=j?secondClose:close
   const v=root.position.clone()
   v.y=i===4||i===7?4.4:3.1
   const {x,y,pane}=screenPoint(v,j)
   if(games.has(j,i)||action||selected>=0&&!j||(!ready&&(x<pane.x+58||x>pane.right-58||y<pane.y+85||y>pane.bottom-75))){
    button.hidden=true;continue
   }
   button.classList.toggle('ready',ready)
   const inset=Math.min(pane.width/2,innerWidth<740?113:142)
   const left=T.MathUtils.clamp(x,pane.x+inset,pane.right-inset)
   const bottom=T.MathUtils.clamp(y,pane.y+(pane.y?58:108),pane.bottom-72)
   positionTag(button,left,bottom)
   signAreas[j].push({x:left,y:bottom,halfWidth:72})
  }
 }
}

const train=railway({T,$,world,group,box,cyl,ball,ring,bake,badge,wall,girl,addOutfits,wear,
 whistle(){
  if(!ac||!music)return
  for(const hz of [523,659,784])for(const [delay,duration] of [[0,.22],[.31,.56]]){
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
   o.connect(g);g.connect(ac.destination)
   o.frequency.setValueAtTime(hz*.89,t)
   o.frequency.linearRampToValueAtTime(hz,t+.08)
   o.frequency.linearRampToValueAtTime(hz*.96,t+duration)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+.06)
   g.gain.setValueAtTime(.022,t+duration-.08);g.gain.linearRampToValueAtTime(0,t+duration)
   o.start(t);o.stop(t+duration)
  }
 },
 beginBook,card,launch,chime,speak,drawView,party:()=>duo?[data.girl,partnerId]:[data.girl],
 who:j=>j?models[partnerId]:model,
 board(ids){
  keys={};touchDir.setScalar(0);stopChat()
  for(const j of ids){lagoon.release(j);games.leave(j)}
  if(ids.includes(0)){
   leave();endSpell()
   if(mountId>=0&&isSea(player.position.x,player.position.z)){
    const p=pets[mountId]
    p.root.position.set(home[p.i][0],0,home[p.i][1])
    p.root.scale.setScalar(1);p.head.position.z=.56
    mountId=-1;flying=false;altitude=0
   }
   dismount();sailing=false
   carpet.visible=broom.visible=bike.visible=board.visible=helmet.visible=false
  }
  if(ids.includes(1)){
   secondRoute=[];secondTrip=-1;partnerOff(true);setBuddyVehicle('')
   secondCarpet.visible=secondBroom.visible=secondBike.visible=secondBoard.visible=secondHelmet.visible=false
  }
 },
 arrive(ids,station){
  stopChat()
  ids.forEach((j,i)=>{
   const v=j?buddyPos():player.position
   v.copy(station.root.position);v.y=0;v.z+=1.9
   if(ids.length===2)v.x+=i?1:-1
   else if(duo){
    const waiting=j?player.position:buddyPos()
    if(v.distanceTo(waiting)<1.85)v.x+=v.x<waiting.x?-2:2
   }
   clearWalls(v)
  })
  if(ids.includes(0))sailing=isSea(player.position.x,player.position.z)
  measureAt=frames=0;shadowAt=-Infinity
  refresh();save();chime(784);say('🚂 '+station.name)
 }
})
const clock=new T.Clock()
const drawWelcome=titleScene({T,renderer,group,ball,box,cyl,flower,girl,pet,bake,addOutfits,wear})
function showWelcome(){
 if(action||studio)return
 if(!atMenu&&hasSave)save()
 resetPlay();stopChat();keys={};touchDir.setScalar(0);atMenu=true
 $('welcome').hidden=false;document.body.classList.add('starting')
 playOpening(true)
 $('resume').disabled=$('saves').disabled=!hasSave
 $('resumeInfo').textContent=hasSave?girls[data.girl]+' • Dia '+data.day:'Comece um novo jogo'
 $('autoLabel').textContent=canStore?'O jogo salva sozinho neste navegador.':'O progresso fica só nesta aba.'
}
function startPlaying(){
 for(const person of staff)person.turn=0
 for(const state of arrivals)state.region=-1
 book.close();stopChat();keys={};atMenu=false;greeted=true
 $('welcome').hidden=true;document.body.classList.remove('starting')
 shadowAt=-Infinity;measureAt=frames=0
 $('startButtons').querySelectorAll('.padSelected').forEach(b=>b.classList.remove('padSelected'))
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
 sound();save()
}
function loadSlot(id,entry){
 resetView();tracked.fill(null);lastFavorite.clear()
 resetPlay()
 split=false;layoutViews();secondRoute=[];secondTrip=-1
 endSpell()
 storage=id
 for(const k of Object.keys(data))delete data[k]
 Object.assign(data,structuredClone(blank),structuredClone(entry))
 data.fairy||=data.blooms?.length===13
 data.bags??=[]
 preparePasture(entry)
 hang();ice.reset();trails.reset();dash.reset();games.reset();lagoon.reset();guides.fill(null)
 data.looks=girls.map((_,i)=>data.looks[i]||[0,0,0])
 data.looks.forEach((look,i)=>{if(look.length<3)look[2]=data.chest&&!data.hideHat&&i===data.girl?4:0})
 partnerId=companion=p2Mount=mountId=-1;duo=secondFlying=flying=false;setBuddyVehicle('')
 wheels='';altitude=0
 setRunLock(0,false);setRunLock(1,false)
 $('fly').textContent='Voar'
 for(const p of pets){
  p.root.scale.setScalar(1);p.head.position.z=.56;p.root.rotation.y=home[p.i][0]<0?.68:-.5
 }
 lastSorry=-10;lastBump.clear();recentApologies.length=0
 contacts.forEach(c=>{c.fall=-10;c.dance=0})
 walkers.forEach((w,i)=>{w.pos.copy(point(...paths[i][0]));w.target=1;w.rest=i+.4;w.dance=0})
 life.reset();layout();showStars();beach();refreshHunt();questStatus();models.forEach((m,i)=>wear(m,i))
 awake=snowPal.visible;snowball.visible=false;$('snowInvite').hidden=true
 switchGirl(data.girl)
 const pos=player.position
 pos.set(data.position?.[0]??-.6,0,data.position?.[1]??1.61)
 limit(pos);clearWalls(pos);player.rotation.y=.27
 sailing=isSea(pos.x,pos.z);area=region(pos.x,pos.z)
 focus.copy(pos);cam.zoom=1
 if(girls[data.partner]&&data.partner!==data.girl){
  partnerId=data.partner;duo=true
  const mate=models[partnerId].root
  mate.visible=true
  if(data.partnerPosition)mate.position.set(data.partnerPosition[0],0,data.partnerPosition[1])
  else mate.position.copy(pos).add(point(1.65,0))
  limit(mate.position);clearWalls(mate.position)
 }
 arrangeBuddyToys();showTeam();leave();refresh();album.reset()
}
const picker=createPicker({$,girls,portrait,speak,voices:girlVoices,stopChat,
 finish:({mode,id,entry,ids})=>{
  const [girl,partner=-1]=ids
  if(mode==='new'||mode==='saved'||girl!==data.girl||partner!==partnerId){
   loadSlot(id,{...entry,girl,partner,partnerPosition:partner===entry.partner?entry.partnerPosition:null})
  }
  startPlaying()
  if(mode==='new')conversation(girlVoices[girl],duo?'two':'meetHorse')
  else speak('backRanch')
 }
})
function newRanch(){
 const id=slots.size?originalSlot+'-partida-'+Date.now():originalSlot
 picker.open('new',id,{girl:0,voice:data.voice})
}
function savedRanches(){
 beginBook('Partidas salvas','Escolha um rancho para continuar.','savedGames')
 const sorted=Array.from(slots).sort((a,b)=>(b[1].updated||0)-(a[1].updated||0))
 for(const [id,d] of sorted){
  const date=d.updated?new Date(d.updated).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Partida anterior'
  const name=girls[d.girl]+(girls[d.partner]?' e '+girls[d.partner]:'')
  card(portrait(d.girl),name+' • Dia '+Number(d.day),()=>{
   picker.open('saved',id,d)
  },date+' • ⭐ '+(d.stars?.length||0)+' / 5',true)
 }
}
function quickRide(j){
 const list=favorites(j,'rides').filter(id=>unlocked(id)&&(!isSea(posOf(j).x,posOf(j).z)||flyingRide(id)))
 if(!list.length)return cycleVehicle(j)
 const active=j?secondVehicle:wheels
 const next=list.length===1&&active===list[0]?'':list[(list.indexOf(active)+1)%list.length]
 useVehicle(j,next);say(rides[next][1])
}
function wheelOptions(kind,j){
 if(kind==='social'){
  const near=nearbyFriends(j),other=near.find(a=>a.child)||near[0]
  const list=[['💃',other?.child?'Dançar juntos':'Dançar',()=>toggleDance(j,false,other)]]
  if(other)list.push(['🤗','Abraçar '+other.name,()=>trails.motion(j,'hug',other)],['😂','Cócegas',()=>trails.motion(j,'tickle',other)])
  list.push(['😜','Careta',()=>trails.motion(j,'silly',other)],['💨','Soltar pum',()=>toot(j,other?.voice)])
  if(data.medals[5])list.push(['🪩','Break',()=>toggleDance(j,true,other)])
  if(data.icePower)list.push(['❄️','Gelo',()=>ice.cast(j,other?.child?.root)])
  list.push(['💞','Mais opções',()=>trails.choices(j)])
  return list
 }
 const atSea=isSea(posOf(j).x,posOf(j).z)
 const list=[[atSea?'🌊':'🚶',atSea?'Nadar':'A pé',()=>useVehicle(j,'')]]
 const fav=favorites(j,'rides')
 for(const id of vehicles){
  if(!unlocked(id)||atSea&&!flyingRide(id))continue
  const [icon,title]=rides[id]
  list.push([icon,(fav.includes(id)?'★ ':'')+title,()=>{if((j?secondVehicle:wheels)!==id)useVehicle(j,id)}])
 }
 if(atSea&&data.krakenFriend)list.push(['🐙','Polvo',()=>useVehicle(j,'octopus')])
 list.push(['🐴','Montarias',()=>nursery(j)],['🚂','Trenzinho',()=>train.ticket(j)],['⭐','Todos e favoritos',()=>travelMenu(j)])
 return list
}
const schemes=controls({$,beginBook,card,duo:()=>duo,options:wheelOptions,
 clearInput:()=>{keys={};touchDir.setScalar(0);stopChat()},
 canPlay:j=>!action&&!atMenu&&!studio&&!train.active&&!document.querySelector('dialog[open]')&&(!j||duo),
 resetCamera:()=>resetView(),refresh:()=>refreshHud()
})
for(const [id,j] of [['pack',0],['pack2',1]]){
 const b=$(id)
 b.title='Toque para abrir a mochila. Segure para trocar o item.'
 schemes.wire(b,null,j,()=>itemsMenu(j),()=>cycleItem(j))
}
for(const [id,j] of [['bike',0],['j2ride',1]])schemes.wire($(id),'ride',j,()=>quickRide(j))
for(const id of ['social','gestures'])schemes.wire($(id),'social',0,()=>trails.choices(0))
schemes.wire($('j2care'),'social',1,()=>interact(1))

const tracked=[null,null]
function objective(j){
 if(rink.inside(posOf(j))&&canSkate(j))return rink.progress(j)
 const game=games.progress(j)
 if(game)return game
 const target=tracked[j],k=String(target?.key)
 const task=(icon,label,n,total,cue)=>[icon,label,n,total,cue]
 const single=(icon,label,cue)=>task(icon,label,null,null,cue)
 const care=i=>task('💗',names[i],[1,2,4].filter(n=>data.care[i]&n).length,3,i===horse?'hintCare':'hintPet')
 if(k==='rink'&&(guides[j]||rink.inside(posOf(j))))return single('⛸️','Patinação',guides[j]?'hintRoute':'rinkSolo')
 const medal=k.startsWith('medal')?Number(k.slice(5)):prizeRides[k]
 if(medal!=null&&!data.medals[medal])return single(...games.list[medal].slice(0,2),guides[j]?'hintRoute':games.list[medal][2])
 if(['letter','rudolf','santa'].includes(k)&&!data.rudolf)return task('💌',data.letter?'Tia Bela':'Papai Noel',data.letter?1:0,2,data.letter?'hintBela':'hintSanta')
 if(['school','19','ju'].includes(k)&&!data.schoolDone)return task('🎒','Escola',data.school?.length||0,5,'hintSchool')
 if(['guitar','show'].includes(k)&&!data.rock)return data.guitar?task('🎸','Show',data.fans?.length||0,5,'hintShow'):single('🎸','Guitarra','hintGuitar')
 if(['lake','kraken','13'].includes(k)&&!data.krakenFriend)return krakenReady()?single('🐙','Kraken','hintOctopus'):task('🎣','Pescar',data.catches?.length||0,3,'hintFish')
 if(['wand','fairy','stone'].includes(k)&&!data.fairy)return data.hasWand?task('🌸','Cristais',data.blooms?.length||0,13,'hintFlowers'):single('🪄','Varinha','hintWand')
 if(k==='pipe'&&!data.trick)return single('🛹',unlocked('skate')?'Half-pipe':'Parque',unlocked('skate')?'hintPipe':'playPark')
 if(k==='bike'&&!unlocked('bike'))return single('🚲','Bicicleta','hintBike')
 if(k==='carpet'&&!unlocked('carpet'))return single('✨','Tapete','hintCarpet')
 if(['marina','pearl'].includes(k)&&!data.marinaDone)return task('🐚','Ayla',data.pearls?.length||0,3,!data.marinaQuest?'hintAyla':data.pearls?.length===3?'seaBack':'seaHello')
 if((['snow','9'].includes(k)||snowball.visible)&&!data.icePower){
  const n=data.finds.filter(i=>i<3).length
  return n<3?task('❄️','Flocos',n,3,'hintSnow'):task('⛄','Floco',snowScore,3,'snowPlay')
 }
 if(['broom','10'].includes(k)&&!unlocked('broom'))return task('🦋','Borboletas',data.finds.filter(i=>i>=3).length,3,'hintButterfly')
 if(['6','7','8','keys'].includes(k)&&!data.chest)return task('🔑','Tesouro',data.keysFound.length,3,'hintKeys')
 if((k==='safari'||k==='12')&&data.safari.length<3)return task('🐾','Savana',data.safari.length,3,guides[j]?'hintRoute':'wildHelp')
 if(k.startsWith('pet')){
  const i=Number(k.slice(3))
  if(!resident(i))return single('🐾',target.name,'hintPet')
  if(data.care[i]!==7)return care(i)
 }
 if(k.startsWith('star')&&!rainbow.visible)return task('⭐','Estrelas',data.stars.length,5,'hintStars')
 if(guides[j])return single('🧭',guides[j].name,['boat','canoe'].includes(k)?'hintBoat':'hintRoute')
 if(!j&&selected>=0&&data.care[selected]!==7)return care(selected)
 if(!target&&data.horseReady&&rainbow.visible&&nearbyFriends(j).some(a=>a.child&&a.d<2.4))return single('🤗','Abraçar','hintHug')
 if(!data.horseReady)return care(horse)
 if(!rainbow.visible)return task('⭐','Estrelas',data.stars.length,5,'hintStars')
 return single('🗺️','Explorar','hintFree')
}
function hear(j){
 const [,name,n,total,cue]=objective(j)
 sound();conversation(cue)
 say(name+(total?' • '+n+'/'+total:''))
}
function drawMini(canvas,j,yaw){
 const ctx=canvas.getContext('2d'),pos=posOf(j),a=yaw+Math.atan2(3,26),c=Math.cos(a),s=Math.sin(a)
 ctx.fillStyle='#bbe5b0';ctx.fillRect(0,0,200,200)
 for(let y=0;y<200;y+=10)for(let x=0;x<200;x+=10){
  const dx=(x-95)/4,dz=(y-95)/4
  if(pos.z>-12&&isSea(pos.x+dx*c+dz*s,pos.z+dz*c-dx*s)){ctx.fillStyle='#8ad6ed';ctx.fillRect(x,y,10,10)}
 }
 ctx.save()
 ctx.translate(100,100);ctx.rotate(a);ctx.scale(4,4);ctx.translate(-pos.x,-pos.z)
 ctx.strokeStyle='#ffe3a0';ctx.lineWidth=1.8;ctx.lineCap='round'
 ctx.beginPath()
 for(const [x,z,u,v] of mapPaths){ctx.moveTo(x,z);ctx.lineTo(u,v)}
 ctx.stroke()
 ctx.fillStyle='#8ad6ed';ctx.beginPath();ctx.ellipse(-64,-36,10,7,0,0,Math.PI*2);ctx.fill()
 ctx.restore()
 ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 function mark(p,icon,edge=false){
  const dx=p.x-pos.x,dz=p.z-pos.z,r=Math.hypot(dx,dz)
  if(!edge&&r>22)return
  const scale=Math.min(4,84/(r||1))
  ctx.fillText(icon,100+(dx*c-dz*s)*scale,100+(dx*s+dz*c)*scale)
 }
 mark(point(...rinkCenter),'⛸️')
 for(const site of gameSites)mark(site.entry,site.icon)
 for(const station of train.stations)mark(station.root.position,'🚂')
 for(const {root} of staff)mark(root.position,'💬')
 for(const t of questItems)if(t.visible)mark(t.position,'✨')
 for(const t of locks)if(t.visible)mark(t.position,'🔑')
 for(const p of pets)if(p.root.visible)mark(p.root.position,'🐾')
 for(const a of zoo)mark(a.g.position,'🐾')
 for(const {root,seat} of models)if(root.visible&&seat.visible&&root!==models[party()[j]].root)mark(root.position,'🙂')
 for(const t of treasures)if(t.visible)mark(t.position,'⭐')
 const target=guides[j]?.goal||games.target(j)
 if(target)mark(target,'📍',true)
 ctx.beginPath();ctx.arc(100,100,11,0,2*Math.PI);ctx.fillStyle=j?'#165cb7':'#b82a75';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke()
}
const displays=views.map((_,j)=>{
 const row=document.createElement('div'),help=document.createElement('button'),center=document.createElement('button'),mini=document.createElement('button'),canvas=document.createElement('canvas')
 row.className='localUI goalRow';mini.className='localUI mini'
 canvas.width=canvas.height=200;mini.append(canvas);mini.ariaLabel='Abrir mapa'
 mini.onclick=()=>showMap(j)
 help.onclick=()=>hear(j);center.onclick=()=>resetView(j)
 center.textContent='🎥';center.title='Centralizar câmera'
 row.append(help,center);document.body.append(row,mini)
 mini.hidden=row.hidden=true
 return {row,help,center,mini,canvas,next:0}
})
$('miniToggle').onclick=()=>schemes.toggleMap()
let hudAt=-Infinity
function refreshHud(force=true){
 if(!force&&time>=hudAt&&time-hudAt<.1)return
 hudAt=time
 const map=schemes.cfg.map
 const toggle=$('miniToggle')
 if(toggle.getAttribute('aria-pressed')!==String(map)){
  toggle.setAttribute('aria-pressed',map);toggle.textContent='🧭 Minimapa '+(map?'ligado':'desligado')
 }
 displays.forEach(({row,help,center,mini,canvas},j)=>{
  row.hidden=!!(j&&!duo||atMenu||studio||action||train.active)
  mini.hidden=row.hidden||!map||!!(j&&!split)
  if(row.hidden)return
  const pane=views[split?j:0],a=angles[split?j:0]
  const [icon,name,n,total]=objective(j)
  const compact=pane.width<560||duo&&!split
  const label=(duo?'J'+(j+1)+' ':'')+(data.voice?'🔊 ':'💬 ')+icon+(compact&&total?'':' '+name)+(total?' '+n+'/'+total:'')
  if(help.textContent!==label)help.textContent=label
  help.title='Ouvir missão • '+name+' ('+schemes.caption(j?'Digit0':'KeyO')+')'
  center.hidden=!a.yaw&&a.pitch===basePitch
  row.style.left=pane.x+pane.width*(duo&&!split?(j?.69:.31):stacked&&split&&j?.68:.5)+'px'
  row.style.top=pane.y+(pane.y?27:innerHeight<500?73:innerWidth<740?83:99)+'px'
  if(!mini.hidden){
   const narrow=innerWidth<=740||innerHeight<=500
   const edge=innerHeight<500&&touchLayout.matches?107:narrow?53:74
   mini.style.left=pane.right-edge+'px'
   mini.style.top=pane.bottom-(stacked&&split&&!j?55:innerHeight<500?(duo?151:54):narrow?193:167)+'px'
   if(force||time>=displays[j].next||displays[j].next>time+.2){
    displays[j].next=time+.15;drawMini(canvas,j,a.yaw)
   }
  }
 })
}

$('newGame').onclick=newRanch
$('resume').onclick=()=>picker.open('resume',storage,data)
$('saves').onclick=savedRanches
$('emblem').onclick=()=>touchLayout.matches?showWelcome():gameMenu()
if(hasSave)loadSlot(storage,slots.get(storage))
atMenu=true;showWelcome()
function checkpoint(){if(!atMenu&&hasSave)save()}
addEventListener('pagehide',checkpoint)
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()})
setInterval(()=>{if(!atMenu&&hasSave&&(data.position?.[0]!==player.position.x||data.position?.[1]!==player.position.z||partnerId!==data.partner||duo&&(data.partnerPosition?.[0]!==buddyPos().x||data.partnerPosition?.[1]!==buddyPos().z)))save()},3500)

let lastRoom=null,shadowAt=-Infinity,measureAt=0,frames=0
function adjustRendering(now){
 if(!measureAt)measureAt=now
 frames++
 if(now-measureAt>2200){
  const fps=frames*1000/(now-measureAt)
  const next=fps<32?Math.max(.7,quality-.15):fps>54?Math.min(1,quality+.075):quality
  if(next!==quality){quality=next;renderer.setPixelRatio(maxPixels()*quality)}
  frames=0;measureAt=now
 }
 const update=now>=shadowAt||studio!==lastRoom
 lastRoom=studio
 renderer.shadowMap.needsUpdate=update
 if(update)shadowAt=now+(quality<.9?100:50)
}
renderer.shadowMap.autoUpdate=false
renderer.setAnimationLoop(now=>{
 readPads(now)
 let dt=Math.min(.06,clock.getDelta())
 const paused=document.hidden||document.querySelector('dialog[open]')
 if(atMenu||train.active||studio||paused)dash.audio(false)
 if(paused){
  measureAt=frames=0
  return
 }
 adjustRendering(now)
 if(atMenu)return drawWelcome(now,picker.current,(now-openingAt)/1000)
 if(train.active)return train.frame(dt,sun)
 if(studio)return insideFrame(now)
 returnPets()
 train.idle(dt)
 animate(dt)
 magicFrame()
 trails.frame(dt,time)
 ice.frame(dt)
 games.frame(dt,time);lagoon.frame(time,dt);carpetFrame();gearFrame(dt);rewardFrame()
 neighborhood.frame(time);weather.frame(time,dt)
 party().forEach((i,j)=>rink.frame(j,models[i],time,contacts[i].last))
 dashFrame()
 updateGameSites()
 album.frame(time,area,secondArea())
 showArrivals();playerLabels();updateLocalUI();refreshHud(false);renderRanch();photos.frame()
})
