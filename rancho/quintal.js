// Small farm animals roam independently of the rideable herd.
export function farmyard({T,world,group,ball,cyl,bake,turn,blocked,pets,models}){
 const white=0xfff6df,black=0x312339,honey=0xf7b452,brown=0xa85429
 function animal(dog,path){
  const [x,z]=path[0],root=group(world,x,0,z),body=group(root),head=group(body,0,dog?.75:.59,dog?.33:.19)
  const tail=group(body,0,dog?.61:.5,dog?-.47:-.25),legs=[]
  if(dog){
   ball(body,honey,0,.51,0,.325,.314,.56)
   ball(body,white,0,.51,.31,.275,.303,.201)
   cyl(body,0x148c9a,0,.719,.32,.287,.108)
   ball(body,0xffd22f,0,.646,.598,.069)
   ball(head,honey,0,.203,.17,.435,.411,.395)
   ball(head,white,0,.125,.489,.239,.178,.15)
   ball(head,black,0,.176,.619,.093,.065,.056)
   ball(head,0xee607c,0,.009,.598,.07,.089,.038)
   ball(tail,honey,0,.156,-.125,.088,.284,.096).rotation.x=-.75
   ball(tail,white,0,.338,-.29,.085,.133,.085).rotation.x=-.71
  }else{
   ball(body,white,0,.445,0,.332,.326,.399)
   ball(head,white,0,.161,.114,.271,.269,.27)
   for(const k of [-1,0,1]){
    ball(head,0xe83637,0,.439,.084+k*.097,.062,k?.088:.124,.072)
    ball(tail,0xa36946,k*.087,.066,-.142,.09,.221,.093).rotation.x=-.64
   }
   ball(head,0xef4941,0,.01,.304,.052,.096,.049)
   cyl(head,0xf99424,0,.127,.427,.091,.222,.006).rotation.x=Math.PI/2
  }
  for(const s of [-1,1]){
   if(dog)ball(head,brown,s*.386,.163,.152,.143,.315,.203).rotation.z=s*.3
   else ball(body,0xffdd9a,s*.279,.468,-.025,.088,.18,.234)
   const eye=ball(head,black,s*(dog?.16:.13),.233,dog?.521:.34,dog?.049:.036)
   ball(head,white,eye.position.x-.012,.248,eye.position.z+(dog?.041:.03),.013)
   for(const end of dog?[-1,1]:[0]){
    const leg=group(root,s*(dog?.172:.102),.355,end*.291)
    cyl(leg,dog?honey:0xe88319,0,-.148,0,dog?.088:.031,.303)
    ball(leg,dog?white:0xfaa525,0,-.288,.033,dog?.106:.058,.061,.126)
    bake(leg);legs.push(leg)
   }
  }
  body.remove(head,tail);bake(body);body.add(head,tail);bake(head);bake(tail)
  return {root,body,head,tail,legs,dog,path,index:1,phase:0,wait:0,delay:0}
 }
 const animals=[
  animal(true,[[-4.4,1.2],[-5.6,-1.6],[-1.7,-1.8],[-.3,.7],[-.7,4.56],[-5.8,4.8],[-7,1.6]]),
  animal(false,[[2,3.8],[4.5,3.1],[5,5.33],[1.2,5.67],[.9,2.6],[1.64,.04]])
 ]
 const next=new T.Vector3()
 function clear(p,q,o,r){
  const d=q.distanceToSquared(o)
  return d>=r*r||d>p.distanceToSquared(o)
 }
 function frame(dt,time){
  for(const a of animals){
   const {root,body,head,tail,dog,path}=a,p=root.position
   const [x,z]=path[a.index],d=Math.hypot(x-p.x,z-p.z)
   let step=0
   if(a.wait>0)a.wait=Math.max(0,a.wait-dt)
   else if(d<.12||a.delay>1.4){
    a.index=(a.index+1)%path.length;a.delay=0;a.wait=dog?1.65:2.3
   }else{
    const heading=Math.atan2(x-p.x,z-p.z)
    const stride=Math.min(d,dt*(dog?1.42:.84))
    for(const offset of [0,.78,-.78,1.52,-1.52]){
     const angle=heading+offset
     next.set(p.x+stride*Math.sin(angle),0,p.z+stride*Math.cos(angle))
     if(next.x< -8||next.x>5.18||next.z< -2.7||next.z>6.1||blocked(p,next,0))continue
     if(pets.some(b=>b.root.visible&&!clear(p,next,b.root.position,1.52))||
        models.some(m=>m.root.visible&&!clear(p,next,m.root.position,1.06))||
        animals.some(b=>a!==b&&!clear(p,next,b.root.position,1.04)))continue
     turn(root,angle,dt);p.copy(next)
     a.phase+=stride*(dog?9:14);step=Math.sin(a.phase)
     break
    }
    a.delay=Math.hypot(x-p.x,z-p.z)<d-stride*.1?0:a.delay+dt
   }
   for(const [k,leg] of a.legs.entries())leg.rotation.x=step*(k===0||k===3?1:-1)*.58
   body.position.y=Math.abs(step)*.046
   const dip=Math.min(1,a.wait*4)
   head.rotation.x=dog?dip*(.94+.15*Math.sin(time*9)):dip*(.75+.72*Math.sin(time*12))
   head.rotation.y=.22*Math.sin(time*3)
   tail.rotation.y=dog?.84*Math.sin(time*10):.14*Math.sin(time*5)
   body.rotation.x=dip*(dog?.28:.5)
  }
 }
 return {animals,frame}
}
