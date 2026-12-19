// The schoolyard joins the east trail, just north of the beach.
export function school({T,world,group,box,cyl,ball,ring,rod,flower,face,bake,wall,white,gold,makeBela}){
 const teal=0x218688,blue=0x4376bd,red=0xe45545,cream=0xffefd1,navy=0x354571
 const palette=[0xec5750,0xff9e39,0xffdd58,0x62bf84,0x55b5f1,0xb288ef]
 const campus=group(world,32,0,-5)
 wall(32,-5,14.3,4.6,5.2)
 box(campus,0xffc54c,0,1.85,0,14,3.7,4.4,.16)
 box(campus,teal,0,.38,0,14.12,.76,4.48,.1)
 box(campus,white,0,3.65,0,14.6,.22,4.95)
 for(const s of [-1,1]){
  box(campus,red,0,4.26,s*1.28,14.8,.31,2.98,.09).rotation.x=s*.42
  for(let i=-14;i<=14;i++)box(campus,0xff7561,i*.51,4.37,s*1.28,.1,.16,2.98).rotation.x=s*.42
  for(const x of [3.2,5.65]){
   box(campus,white,s*x,2.01,2.22,2.04,1.99,.22,.09)
   for(const side of [-1,1])for(const k of [-1,1])
    box(campus,k===1?0x9ee9ef:0x66c5db,s*x+side*.464,2.03+k*.438,2.35,.82,.78,.04)
   box(campus,teal,s*x,1.02,2.38,2.2,.14,.38,.05)
   for(let i=-2;i<=2;i++)flower(campus,s*x+i*.38,1.28,2.58,palette[i+2],.14).rotation.x=1.2
  }
  box(campus,cream,s*1.49,1.55,2.49,.32,3.12,.65,.08)
  box(campus,blue,s*.66,1.42,2.35,1.28,2.84,.19)
  box(campus,0xacefff,s*.66,1.94,2.47,.93,1.2,.09,.04)
  ball(campus,gold,s*.2,1.18,2.54,.09)
  // Giant coloured pencils frame the path into the playground.
  for(let i=0;i<6;i++){
   const x=s*7.72,z=2.75+i*1.08,h=1.15+.27*(i%2)
   cyl(campus,palette[i],x,h/2,z,.2,h)
   cyl(campus,0xffdfb3,x,h+.19,z,.2,.38,.06)
   cyl(campus,palette[i],x,h+.43,z,.07,.14,0)
  }
  wall(32+s*7.72,.45,.42,5.86,1.7)
 }
 box(campus,cream,0,3.52,2.5,5.7,1.12,.34,.15)
 box(campus,teal,0,2.91,2.61,4.8,.15,.96,.06)
 box(campus,0xffe6b2,0,.014,6,14.6,.06,7.8,.024)
 for(let i=0;i<6;i++){
  const x=[0,-.49,.49,0,-.49,.49][i]
  box(campus,palette[i],x,.056,9.06-[0,1,1,2,3,3][i]*.95,.88,.03,.81)
 }
 const arch=group(campus,0,4.04,2.4)
 for(let i=0;i<6;i++){
  const r=1.91-i*.18
  for(let k=0;k<21;k++){
   const a=Math.PI*k/20
   ball(arch,palette[i],r*Math.cos(a),r*Math.sin(a),0,.18,.135,.13)
  }
 }
 for(const s of [-1,1])for(let k=-1;k<=1;k++)ball(arch,white,s*1.56+k*.43,.12,0,.58,k?.29:.47,.28)
 bake(campus)
 const sign=document.createElement('canvas')
 sign.width=768;sign.height=144
 const pen=sign.getContext('2d')
 pen.font='bold 114px sans-serif';pen.textAlign='center';pen.textBaseline='middle'
 pen.fillStyle='#294575';pen.fillText('ESCOLA',384,78)
 const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
 const title=new T.Mesh(new T.PlaneGeometry(5.38,1.01),new T.MeshBasicMaterial({map,transparent:true}))
 title.position.set(0,3.52,2.69);campus.add(title)

 const chalk=document.createElement('canvas')
 chalk.width=256;chalk.height=512
 const context=chalk.getContext('2d')
 context.font='bold 93px sans-serif';context.textAlign='center';context.textBaseline='middle'
 context.fillStyle='white'
 for(const [i,x] of [0,-.49,.49,0,-.49,.49].entries()){
  context.fillText(i+1,128+x*128,448-[0,1,1,2,3,3][i]*128)
 }
 const numbers=new T.Mesh(new T.PlaneGeometry(2,3.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(chalk),transparent:true}))
 numbers.position.set(0,.08,7.635);numbers.rotation.x=-Math.PI/2;campus.add(numbers)

 function adult(id,x,z,skin,hair,shirt){
  const g=group(world,x,0,z),elder=id==='maga',surf=id==='ju',tall=id==='carol'
  const outfit=group(g)
  const trousers=surf?navy:elder?0x714489:tall?0x375887:0x2a817d
  for(const s of [-1,1]){
   cyl(outfit,trousers,s*.17,.53,0,.148,.85,.17)
   ball(outfit,surf?skin:white,s*.17,.115,.064,.17,.115,.248)
   ball(outfit,skin,s*(surf?.652:.414),surf?1.36:1.208,0,.124,.384,.131).rotation.z=s*(surf?1.22:.228)
   ball(outfit,shirt,s*.368,1.45,0,.18,.216,.191)
   ball(outfit,skin,s*(surf?.963:.49),surf?1.24:.9,0,.127,.15,.14)
  }
  cyl(outfit,shirt,0,1.26,0,.424,.79,.34)
  if(elder||id==='anna')cyl(outfit,trousers,0,.758,0,.552,.57,.39)
  if(elder){
   // Blue sleeveless vest over the cream blouse.
   cyl(outfit,0x1861be,0,1.237,0,.454,.743,.374)
   for(const s of [-1,1]){
    rod(outfit,cream,[s*.2,1.615,.324],[0,1.335,.427],.036)
    box(outfit,0x4286e5,s*.203,1.048,.385,.18,.143,.052,.02).rotation.y=s*.46
   }
   rod(outfit,0x9fd8ff,[0,1.337,.424],[0,.869,.457],.017)
   for(const h of [.94,1.107,1.269])ball(outfit,gold,0,h,.461,.029)
  }
  if(!surf&&!elder)for(const s of [-1,1])rod(outfit,white,[s*.19,1.6,.277],[0,1.21,.41],.018)
  if(!elder)box(outfit,surf?gold:white,0,1.2,.42,.21,.158,.04,.017)
  const head=group(g,0,2.06,0)
  ball(head,hair,0,.09,-.11,.67,.68,.596)
  ball(head,skin,0,0,.071,.583,.564,.53)
  face(head,0,.551,.214)
  for(let k=-4;k<=4;k++)ball(head,0x963e48,k*.037,-.219+k*k*.003,.56,.036,.026,.025)
  for(const s of [-1,1]){
   ball(head,hair,s*.27,.452,.298,.344,.159,.192).rotation.z=-s*.44
   ball(head,hair,s*.542,.08,.084,.12,.436,.28)
   ball(head,gold,s*.555,-.168,.19,.055)
   if(elder){
    ring(head,navy,s*.216,.008,.632,.157,.023)
    ball(head,0x83dfff,s*.214,.002,.596,.069,.088,.038)
    ball(head,0x20365c,s*.214,.009,.625,.029,.044,.021)
    ball(head,white,s*.214-.018,.039,.645,.016)
    ball(head,hair,s*.49,-.115,-.104,.151,.283,.292)
   }
   else if(!surf){
    const length=tall?.61:.86
    box(head,hair,s*.537,.035-length*.72,-.104,.198,length*2,.509,.087)
    box(head,hair,s*.25,.035-length*.68,-.403,.567,length*2,.317,.108)
   }
  }
  if(elder){
   ball(head,hair,0,.061,-.32,.591,.584,.421)
   box(head,navy,0,.02,.631,.13,.037,.03)
   flower(head,-.48,.44,.302,palette[0],.162).rotation.x=1.27
  }
  if(surf){
   ball(head,hair,0,.528,-.492,.332,.37,.375)
   const board=group(g)
   ball(board,teal,0,0,0,.663,.17,1.71)
   ball(board,0xffb62d,0,.056,0,.628,.149,1.655)
   ball(board,cream,0,.085,0,.12,.132,1.619)
   for(const s of [-1,1])ball(board,red,s*.295,.108,0,.069,.091,1.286)
   outfit.position.y=.19;head.position.y+=.19
   g.rotation.y=-.71
  }
  if(tall){outfit.scale.set(.85,1.24,.86);head.position.y+=.37}
  if(elder)g.scale.setScalar(.96)
  g.remove(head);bake(head);bake(g);g.add(head);g.head=head
  return g
 }
 const bela=makeBela(29.95,1.65)
 bela.rotation.y=.22
 const carol=adult('carol',26.55,.04,0xd69568,0x62362b,0xef7466)
 const anna=adult('anna',36.82,.56,0xedb891,0x251d28,0x9676d5)
 const maga=adult('maga',32,-1.36,0xe1a57e,0x221e2b,cream)
 const ju=adult('ju',39,27.6,0xd59165,0x522b24,0x21bec2)
 carol.rotation.y=.42;anna.rotation.y=-.3
 const staff={bella:bela,carol,anna,maga,ju}
 function frame(time){
  ju.position.y=.16+.111*Math.sin(time*2)
  ju.rotation.z=.08*Math.cos(time*2)
  ju.rotation.x=.067*Math.sin(time*2.2)
  ju.position.x=39+Math.sin(time*.58)*1.07
 }
 return {staff,frame,campus}
}
