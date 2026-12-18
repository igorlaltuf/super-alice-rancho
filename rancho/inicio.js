// Small animated diorama for the title screen.
export function titleScene({T,renderer,group,ball,box,cyl,flower,girl,pet,bake,addOutfits,wear}){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,3,-3,.1,95)
 const sun=new T.DirectionalLight(0xfff8df,2.05)
 sun.position.set(-5,10,6);scene.add(sun,new T.HemisphereLight(0xfffbff,0xffd0ba,1.91))
 scene.background=new T.Color(0x96def8)
 const meadow=group(scene),white=0xfff9ea
 const star=pet(0,0,0)
 star.tag.remove();star.crown.visible=false
 scene.add(star.root)
 const photo=group(scene),risers=group(photo)
 // Three staggered rows leave the middle spot free for the landing.
 const lineup=[[0,5,2,10],[1,8,4,11,3,14],[6,7,9,12,13]],classmates=[]
 for(const [row,ids] of lineup.entries()){
  const y=row*.565,z=.92-row*.93
  if(row){
   box(risers,0xa56342,0,y-.301,z,5.09,.59,1.03,.045)
   box(risers,0xf5b664,0,y-.039,z,5.15,.09,1.07,.035)
  }
  for(const [k,i] of ids.entries()){
   const child=girl(i)
   const x=row?(k-(ids.length-1)/2)*.839:[-.91,-1.75,.91,1.75][k]
   child.root.visible=true;child.root.scale.setScalar(.515)
   child.root.position.set(x,y,z);child.root.rotation.y=-x*.095
   photo.add(child.root)
   ball(risers,row?0xc38248:0x69ba54,x,y+.012,z,.344,.017,.21)
   classmates.push(child)
  }
 }
 bake(risers)
 box(meadow,0x94dc70,0,-.21,4,100,.4,23)
 for(let j=-7;j<=7;j++){
  ball(meadow,j%2?0x55bc98:0x69c787,j*2.44,.07,-8.5,3.5,1.37+.56*Math.cos(4*j),3.95)
  for(let i=-1;i<=1;i++)ball(meadow,white,j*4.14+i*.66,3.17+Math.cos(2*j)-.18*i*i,-9,.85,.58-.24*i*i,.53)
 }
 for(const [i,f] of [0xfa678f,0xff9859,0xffd853,0x6edc91,0x6ecfff,0xab85ef].entries()){
  const arc=new T.Mesh(new T.TorusGeometry(4.56-i*.186,.102,8,60,Math.PI),new T.MeshLambertMaterial({color:f}))
  arc.position.set(.04,-1,-6.27);meadow.add(arc)
 }
 for(let i=-15;i<=15;i++){
  box(meadow,0xf1b277,i*.88,.42,-2.89,.16,.92,.16)
  ball(meadow,white,i*.88,.88,-2.89,.113)
 }
 for(const y of [.32,.64])box(meadow,0xf8cd8a,0,y,-2.89,27,.135,.11)
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const x=s*(2.87+i*1.68)
  cyl(meadow,0x975530,x,1,-2,.18,2)
  ball(meadow,i%2?0x39b882:0x65bf51,x,1.88,-2,.91,1.09,.89)
  ball(meadow,0x7ac652,x+s*.61,1.58,-1.86,.62,.76,.69)
  for(let k=-1;k<=1;k++)ball(meadow,0xff5365,x+k*.47,1.7+.28*Math.sin(k*3+i),-1.17,.108)
 }
 for(let k=0;k<190;k++){
  const x=11*Math.sin(k*4.17),z=5*Math.sin(k*.75)+2.46
  if(Math.abs(x)<2.7&&Math.abs(z)<1.68)continue
  flower(meadow,x,.08,z,[white,0xff78b7,0xffaa47,0xae8afb][k%4],.13+.07*Math.cos(k)).rotation.x=.65
 }
 const starShadow=ball(scene,0x67b458,0,.014,.92,.82,.032,.555)
 bake(meadow)
 const sparkles=group(scene)
 for(let k=0;k<17;k++)ball(sparkles,0xffef80,2.8*Math.cos(9*k),.7+(k*89%21)/10,.21+Math.sin(k),.031)
 bake(sparkles)
 // Sample the same curved flight path at successive delays for the ribbon.
 const bands=[0xff426e,0xff8c32,0xffe34e,0x53e996,0x27c7ff,0x7561ff,0xd06bff],steps=42
 const cloth=new T.BufferGeometry(),colors=[],indices=[]
 for(const [i,hex] of bands.entries()){
  const color=new T.Color(hex)
  for(let k=0;k<=steps;k++){
   const v=colors.length/4,alpha=1-(k/steps)**3
   for(let j=0;j<2;j++)colors.push(color.r,color.g,color.b,alpha)
   if(k<steps)indices.push(v,v+1,v+2,v+2,v+1,v+3)
  }
 }
 const positions=new T.BufferAttribute(new Float32Array(colors.length/4*3),3)
 cloth.setIndex(indices);cloth.setAttribute('position',positions)
 cloth.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 const ribbon=new T.Mesh(cloth,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}))
 ribbon.frustumCulled=false;scene.add(ribbon)
 const wings=[-1,1].map(s=>{
  const wing=group(star.body,s*.46,1.12,-.17)
  for(let k=0;k<4;k++)ball(wing,k%2?0xffedf7:white,s*(.48-.06*k),.31-.125*k,-.37+.18*k,.69-.081*k,.16,.16).rotation.z=s*(.52-k*.1)
  bake(wing);return wing
 })
 const sample=new T.Vector3(),smooth=T.MathUtils.smoothstep
 function fly(t,w,h,portrait){
  const u=Math.min(1,Math.max(0,t/3.38)),land=smooth(u,.62,1)
  const initialSize=.435,finalSize=.52
  const yaw=1.28-1.95*land,scale=initialSize+(finalSize-initialSize)*land
  function path(a){
   const x=portrait?-w*.63:-w*.46
   const y=2.72
   const arc=Math.sin(Math.PI*a)
   return sample.set(x+(.05-x)*(1-(1-a)**2)+arc*.6,
    (y+.13*Math.sin(a*10))*(1-smooth(a,.64,1)),.92)
  }
  starShadow.visible=land>.1;starShadow.scale.set(.45*land,.018,.28*land)
  star.root.position.copy(path(u));star.root.rotation.set(0,yaw,(1-land)*.1*Math.cos(10*u),'YXZ')
  star.root.scale.setScalar(scale)
  for(const [i,wing] of wings.entries())wing.rotation.z=(i?1:-1)*(.77*Math.sin(20*t)*(1-land)-land*1.38)
  for(const [i,leg] of star.feet.entries())leg.rotation.x=(1-land)*(.8+.25*Math.sin(14*t+i*3))
  ribbon.visible=u<.94
  if(!ribbon.visible)return
  ribbon.material.opacity=1-smooth(u,.61,.94)
  for(let k=0;k<=steps;k++){
   const a=Math.max(0,u-k*.49/steps),p=path(a)
   const turn=1.28-1.95*smooth(a,.62,1),size=initialSize+(finalSize-initialSize)*smooth(a,.62,1)
   for(let i=0;i<bands.length;i++)for(let j=0;j<2;j++){
    const edge=(3.5-i-j)*.062*(1-.45*k/steps)
    positions.setXYZ((i*(steps+1)+k)*2+j,p.x-.9*size*Math.sin(turn),p.y+.76*size+edge,p.z-.9*size*Math.cos(turn))
   }
  }
  positions.needsUpdate=true
 }
 const originalLook=[0,0,0],previews=new Map()
 const shadows=[-1,1].map(()=>ball(scene,0x67b458,0,.017,.24,.63,.032,.42))
 function preview(now,pick){
  const t=now*.001,aspect=innerWidth/innerHeight,vertical=aspect<1
  const pair=pick.ids.length===2
  const h=vertical?Math.max(8.55,(pair?4.2:2.8)/aspect):Math.max(4.65,(pair?8.3:5.8)/aspect)
  const w=h*aspect,cx=vertical?0:-w*.255,cy=vertical?1.23-h*.304:1.18
  Object.assign(cam,{left:-w/2,right:w/2,bottom:-h/2,top:h/2})
  cam.position.set(cx,cy+4.5,24);cam.lookAt(cx,cy,0);cam.updateProjectionMatrix()
  shadows[1].visible=pair
  for(const m of previews.values())m.root.visible=false
  pick.ids.forEach((i,j)=>{
   if(!previews.has(i)){
    const m=girl(i);addOutfits(m);scene.add(m.root);previews.set(i,m)
   }
   const m=previews.get(i),active=j===pick.active
   const look=pick.entry.looks?.[i]||originalLook
   if(m.look!==look){
    wear(m,i,look);m.look=look
   }
   m.root.visible=true;m.root.position.set(pair?(j?1:-1)*.96:0,0,.24)
   shadows[j].position.x=m.root.position.x
   m.root.rotation.y=.21*Math.sin(t*1.32+j)
   m.body.position.y=.032*Math.sin(2.8*t+j)
   m.arms[0].rotation.z=active?-2.32+.4*Math.sin(5*t):-.36
   m.arms[1].rotation.z=.36+.05*Math.sin(t*3)
  })
 }
 return (now,pick,elapsed)=>{
  star.root.visible=photo.visible=!pick
  shadows[0].visible=shadows[1].visible=!!pick
  if(pick){
   starShadow.visible=ribbon.visible=false
   preview(now,pick)
   renderer.render(scene,cam)
   return
  }
  for(const m of previews.values())m.root.visible=false

  const t=now*.001,aspect=innerWidth/innerHeight,portrait=aspect<.96
  const h=portrait?Math.max(8.95,5.68/aspect):Math.max(5.68,10.55/aspect),w=h*aspect
  const cx=portrait?0:-w*.226,cy=portrait?1.16-h*.075:1.39
  Object.assign(cam,{left:-w/2,right:w/2,bottom:-h/2,top:h/2})
  cam.position.set(cx,cy+8,24);cam.lookAt(cx,cy,0);cam.updateProjectionMatrix()
  for(const [i,m] of classmates.entries()){
   const side=m.root.position.x<0?0:1
   m.arms[side].rotation.z=(side?1:-1)*(1.98+.4*Math.sin(4.4*t+i*2))
   m.body.position.y=.044*Math.sin(2.55*t+i)
  }
  fly(elapsed,w,h,portrait)
  star.head.rotation.z=.082*Math.cos(t*2);star.head.rotation.y=.18*Math.sin(t)
  sparkles.position.y=.18*Math.sin(t*2.42)
  renderer.render(scene,cam)
 }
}

// Stage changes locally until the player confirms. Leaving never edits a save.
export function createPicker({$,girls,portrait,speak,voices,stopChat,finish}){
 const panel=$('picker'),grid=$('pickGrid'),buttons=[],tabs=[$('pickOne'),$('pickTwo')]
 let pending=null
 function render(){
  const {ids,active}=pending
  const pair=ids.length===2
  $('solo').setAttribute('aria-pressed',!pair)
  $('pair').setAttribute('aria-pressed',pair)
  tabs.forEach((tab,j)=>{
   tab.hidden=j>=ids.length
   tab.setAttribute('aria-pressed',j===active)
   if(!tab.hidden)tab.innerHTML=portrait(ids[j])+'<span>Jogador '+(j+1)+'<strong>'+girls[ids[j]]+'</strong></span>'
  })
  buttons.forEach((b,i)=>{
   const j=ids.indexOf(i)
   b.dataset.player=j+1
   b.setAttribute('aria-pressed',j===active)
  })
  $('pickTitle').textContent=pair?'Escolha do jogador '+(active+1):'Com quem você quer jogar?'
 }
 girls.forEach((name,i)=>{
  const b=document.createElement('button')
  b.innerHTML=portrait(i)+'<span>'+name+'</span>'
  b.onclick=()=>{
   const {ids,active}=pending
   const other=ids.indexOf(i)
   if(other>=0)ids[other]=ids[active]
   ids[active]=i
   render();speak(voices[i])
  }
  buttons[i]=b
 })
 // Keep saved IDs and voice indices stable. Only the menu order changes.
 const order=girls.map((_,i)=>i).sort((a,b)=>girls[a].localeCompare(girls[b],'pt-BR'))
 grid.append(...order.map(i=>buttons[i]))
 tabs.forEach((tab,j)=>tab.onclick=()=>{pending.active=j;render()})
 $('solo').onclick=()=>{pending.ids.length=1;pending.active=0;render()}
 $('pair').onclick=()=>{
  if(pending.ids.length===1)pending.ids.push(pending.ids[0]===0?1:0)
  pending.active=1;render()
 }
 function close(){
  stopChat();panel.hidden=true;pending=null
  document.body.classList.remove('picking')
  panel.querySelectorAll('.padSelected').forEach(b=>b.classList.remove('padSelected'))
 }
 $('pickCancel').onclick=()=>{close();$('welcome').hidden=false}
 $('pickPlay').onclick=()=>{
  const choice=pending
  close();finish(choice)
 }
 function open(mode,id,entry){
  const ids=[entry.girl]
  if(girls[entry.partner]&&entry.partner!==entry.girl)ids.push(entry.partner)
  pending={mode,id,entry,ids,active:0}
  $('welcome').hidden=true;panel.hidden=false
  document.body.classList.add('picking')
  $('pickPlay').textContent=mode==='new'?'▶ Jogar':'▶ Continuar'
  render();speak('chooseKid')
 }
 return {open,get current(){return pending}}
}
