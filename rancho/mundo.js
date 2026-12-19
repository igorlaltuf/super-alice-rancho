// The same coordinates drive the illustrated atlas, the walking routes and the 3D scenery.
export const outings=[
 ['🌳','Casa na árvore',-32,-64],['🎣','Pescaria',-64,-30],['🐾','Adoção',-12.7,-2],
 ['🎂','Aniversário',24,-27],['🐲','Transformação',0,-64],['🪄','Varinha',58,16],
 ['🏃','Pega-pega',-32,0],['🥔','Corrida de saco',9,-30],['⚽','Futebol',64,-23]
]
export function landscape({T,world,group,box,cyl,ball,ring,bake,flower,wall}){
 const tan=0xfbd28d,wood=0x935834,white=0xfff6da,pi=Math.PI
 const earth=group(world),paint=group(world)
 // Broad irregular bands give each destination its own terrain.
 function glade(x,z,w,d,color){
  for(let i=0;i<9;i++){
   const a=i*2.4
   ball(earth,color,x+w*.44*Math.cos(a),-.091,z+d*.41*Math.sin(a),w*(.62+i*.009),.09,d*.64).castShadow=false
  }
 }
 glade(-45,-40,36,32,0x58b687)
 glade(-32,-59,18,19,0x74c678)
 glade(-64,-27,19,18,0x61c7ad)
 glade(-65,-62,22,19,0x7ecde1)
 glade(0,-61,22,23,0xc898e3)
 glade(31,-57,17,16,0xf1cc77)
 glade(65,-64,22,20,0xcbe6ee)
 glade(64,-57,16,16,0xf3fbff)
 glade(80,-62,13,11,0xe6f7ff)
 glade(65,-28,20,17,0x85c561)
 glade(34,-28,16,15,0xfbd49b)
 glade(-66,13,21,15,0xe9b960)
 glade(0,-28,19,12,0xc1db68)
 glade(64,12,21,17,0x7ecabe)
 for(let x=-84;x<=84;x+=4)ball(earth,0xffdc96,x,-.042,23,.1+4.8,.046,2.4+1.21*Math.sin(x))
 bake(earth,true)
 for(const mesh of earth.children)mesh.castShadow=false
 const paths=[]
 // Curved trails have stone edging and occasional signposts.
 function trail(x,z,u,v,color=tan){
  paths.push([x,z,u,v])
  const length=Math.hypot(u-x,v-z),n=Math.ceil(length/1.36)
  for(let i=0;i<=n;i++){
   const k=i/n,wave=Math.sin(pi*k)*Math.sin(k*6.28)*.52
   const a=x+(u-x)*k+(u===x?wave:0),b=z+(v-z)*k+(v===z?wave:0)
   ball(paint,color,a,.042,b,1.38,.049,1.46)
   if(i%3===0)ball(paint,white,a+.82,.095,b+.08,.2,.023,.12)
  }
 }
 for(let x=-64;x<64;x+=32){
  trail(x,-58,x+32,-58,x===32?0xa9d1df:x===-32?0xf0cbe8:tan)
  trail(x,-24,x+32,-24)
 }
 for(const x of [-64,-32,0,32,64]){
  const lane=x===0?0:x+(x<0?16:-16)
  trail(lane,-58,lane,-24,x<0?0xc5d991:tan)
  if(lane===16){
   trail(16,-24,16,-11);trail(16,-11,20,-5);trail(20,-5,20,5)
  }else trail(lane,-24,lane,5)
  trail(x,-58,x,-62)
  trail(x,-24,x,-28)
 }
 for(const x of [-64,64]){
  trail(x,-24,x,19)
  trail(x,5,x-Math.sign(x)*32,5)
  trail(x,19,x-Math.sign(x)*32,19)
 }
 // Station approaches and short branches into the clearings.
 trail(-78,-24,-64,-24);trail(64,-24,79,-24)
 for(const x of [-23,42])trail(x,-58,x,-50)
 trail(-16,1,-13,1);trail(-32,5,-32,2);trail(48,-40,52,-40)
 for(let i=0;i<350;i++){
  const x=84*Math.sin(i*89.8),z=-76+(i*47%687)*.102
  if(i%4===0)flower(paint,x,.045,z,[white,0xff829c,0xffc432][i%3],.16)
  else for(let j=-1;j<=1;j++)ball(paint,z< -45&&x>42?0x86b8cc:0x63a967,x+j*.11,.13,z,.04,.15,.05).rotation.z=j*.47
 }
 function cluster(x,z,kind){
  const f=[0x267e6c,0x6baad6,0x8252ab,0x59883e,0xffaf54][kind]
  wall(x,z,4.6,1.1,2)
  for(let i=-1;i<=1;i++){
   const u=x+i*2,h=3+(i+1)%3*.69
   cyl(paint,wood,u,1.2,z,.24,2.4,.16)
   if(kind<2){
    for(let k=0;k<3;k++){
     cyl(paint,f,u,h*.42+k*.85,z,1.52-.23*k,2.2,.05)
     if(kind)cyl(paint,white,u,h*.42+k*.85+.32,z,1.22-.23*k,1.8,.04)
    }
   }else{
    for(let k=-1;k<=1;k++)ball(paint,k===0?f:[0,0,0xd58ff9,0x91be55,0xf9cf60][kind],u+k*.59,2.42+(k?0:.76),z,1.19,kind===3?.72:1.15,1.18)
    if(kind===2)for(let k=-1;k<=1;k++)ball(paint,0xfffa91,u+.6*k,2.6,z+.98,.12)
   }
  }
 }
 for(const [x,z] of [[-78,-40],[-71,-46],[-58,-47],[-56,-18],[-76,-14],[-43,-17],[-26,-44],[-39,-56],[-21,-70],[-37,-74],[-28,-10],[-61,-6]])cluster(x,z,0)
 for(const x of [53,60,69,76])cluster(x,-46+Math.sin(x)*1.2,1)
 for(const x of [-12,-5,3,10])cluster(x,-73+Math.cos(x)*2,2)
 for(const x of [-11,9])cluster(x,-49,2)
 for(const x of [-79,-69,-56])cluster(x,1,3)
 for(const x of [25,36,52,72])cluster(x,-11,4)
 wall(0,-84,180,9.8,8)
 for(let i=0;i<28;i++){
  const x=i*6.5-88,h=5+3*Math.sin(i*3.82)
  cyl(paint,x>40?0x829fc2:0x829d90,x,h/2,-84,5,h,.2)
  cyl(paint,white,x,h*.85,-84,1.64,h*.32,.1)
 }
 for(const [x,z] of [[-15,-19],[15,-19],[-46,-21],[46,-21],[-15,-54],[15,-54],[-46,-54],[46,-54]]){
  cyl(paint,wood,x,1,z,.1,2)
  for(const s of [-1,1]){
   box(paint,s===1?0xfa797b:0x198591,x,1.28+s*.27,z,1.46,.42,.18,.07)
   cyl(paint,white,x+s*.85,1.28+s*.27,z,.3,.44,0).rotation.z=-s*pi/2
  }
 }
 // The lake is a fishing spot, separate from the navigable ocean.
 ball(paint,0x297ca9,-64,.012,-36,10,.081,7)
 ball(paint,0x40c5d1,-64,.04,-36,9.5,.083,6.6)
 wall(-64,-36,16,10,1.5)
 for(let i=0;i<24;i++){
  const a=i*2*pi/24,x=-64+Math.cos(a)*9,z=-36+Math.sin(a)*6
  if(z>-32&&Math.abs(x+64)<3)continue
  ball(paint,0x649d5a,x,.158,z,.61,.07,.56)
  flower(paint,x,.28,z,i%2?0xff93da:0xffef91,.25)
  if(i%3===0){
   cyl(paint,wood,x,.8,z,.08,1.6)
   ball(paint,0xffca57,x,1.62,z,.32,.45,.32)
  }
 }
 for(let i=0;i<11;i++)box(paint,i%2?0xc78048:0xe1a359,-64,.19,-33+i*.44,3,.15,.41)
 // Pitch with two open goals and playable touchlines.
 for(let i=-5;i<=5;i++)box(paint,i%2?0x5abf66:0x6bc871,64+i*1.6,.062,-30,1.61,.072,11)
 ring(paint,white,64,.12,-30,1.58,.053).rotation.x=pi/2
 box(paint,white,64,.12,-30,.1,.04,10)
 for(const s of [-1,1]){
  box(paint,white,64,.12,-30+s*5,16,.04,.1)
  box(paint,white,64+s*8,.12,-30,.1,.04,10)
  const color=s===1?0x2e71d6:0xec4866
  for(const k of [-1,1])cyl(paint,color,64+s*8,1.2,-30+k*1.87,.105,2.4)
  box(paint,color,64+s*8,2.4,-30,.2,.2,3.92)
  for(let i=-4;i<=4;i++)box(paint,white,64+s*9,1,-30+i*.44,.035,2,.035)
  for(let i=0;i<=5;i++)box(paint,white,64+s*9,i*.4,-30,.04,.04,3.7)
 }
 bake(paint,true)
 return paths
}
