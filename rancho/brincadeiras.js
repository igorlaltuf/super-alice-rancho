// The ranch stays paused while the children play. Nothing here moves a saved pet.
export function createGames({T,$,world,renderer,group,ball,box,ring,cyl,rod,bake,flower,
 girl,pet,addOutfits,wear,girls,portrait,data,save,beginBook,book,card,launch,stopChat,speak,chime,sound,
 party,canPlay,clear,reset}){
 const pi=Math.PI,white=0xfff9e8,cream=0xffe4ad,yellow=0xffc438,rose=0xf5517a,aqua=0x18b7ae,navy=0x443667,blue=0x4181e4
 const colors=[rose,blue,yellow,aqua],sides=[-1,1],clamp=x=>Math.max(0,Math.min(1,x))
 const list=[
  ['🫣','Esconde-esconde','mgHide','Ache três amigos nos arbustos'],
  ['🦄','Corrida de unicórnios','mgRace','Pule as cercas da pista'],
  ['🦸','Resgate de super-heróis','mgRescue','Salve os animais nos telhados'],
  ['⛄','Guerra de neve','mgSnow','Acerte a turma com cinco bolinhas'],
  ['🎡','Parque de diversões','mgPark','Brinque nas quatro atrações'],
  ['🪩','Festa da dança','mgDance','Repita os passos na ordem'],
  ['🏃','Pega-pega','tagRun','Pegue a estrela!'],
  ['🥔','Corrida de saco','sack','Pule até a bandeira!'],
  ['🎣','Pescaria mágica','magicLake','Lance a linha e espere a luz!'],
  ['🎂','Festa de aniversário','candles','Hora do parabéns!']
 ]
 const hud=$('playHUD'),bar=$('playBar'),result=$('celebrate'),camera=new T.OrthographicCamera(-8,8,6,-6,.1,120)
 let game=null,stage,players,clock=0,mode,step,act,buttons=[],markers=[],cursor=[0,0],held=[false,false],turn=0
 const pool=new Map(),animals=new Map()
 function child(i){
  if(!pool.has(i)){
   const m=girl(i);addOutfits(m);pool.set(i,m)
  }
  const m=pool.get(i)
  stage.add(m.root);wear(m,i)
  for(const o of [m.root,m.body,m.seat,...m.arms,...m.legs]){
   o.rotation.set(0,0,0);o.scale.setScalar(1)
  }
  m.body.position.setScalar(0);m.seat.position.setScalar(0)
  m.root.visible=true;m.root.position.setScalar(0)
  m.arms.forEach((arm,k)=>{arm.rotation.z=sides[k]*.32;m.legs[k].position.x=sides[k]*.175})
  return m
 }
 function creature(i){
  if(!animals.has(i)){
   const p=pet(i,0,0);p.tag.remove();p.crown.visible=false;animals.set(i,p)
  }
  const p=animals.get(i)
  stage.add(p.root);p.root.position.setScalar(0);p.root.scale.setScalar(1);p.root.rotation.set(0,0,0)
  p.head.rotation.set(0,0,0);p.feet.forEach(f=>f.rotation.x=0)
  return p
 }
 function friends(n){
  const ids=girls.map((_,i)=>i).filter(i=>!party().includes(i))
  return Array.from({length:n},()=>child(ids.splice(Math.floor(Math.random()*ids.length),1)[0]))
 }
 function menu(){
  if(!canPlay())return
  if(game)exit()
  beginBook('Minijogos','⭐ '+Object.keys(data.medals).length+' de '+list.length+' brincadeiras completas','playHub')
  list.forEach(([emoji,name],i)=>card(emoji,name,launch(()=>i===9?chooseBirthday():start(i)),data.medals[i]?'⭐ '+data.medals[i]+' ×':''))
 }
 function end(text){
  if(!result.hidden)return
  data.medals[mode]=(data.medals[mode]||0)+1;save()
  result.hidden=false;bar.hidden=true;$('playTip').hidden=true
  $('playResult').textContent=text
  for(const [i,hz] of [523,659,784,1046].entries())chime(hz,i*.12)
  speak('mgBravo')
  $('againGame').focus({preventScroll:true})
 }
 function exit(){
  if(!game)return
  stopChat()
  game.cleanup?.()
  for(const m of [...pool.values(),...animals.values()])m.root.removeFromParent()
  // Only dispose geometry built for this round. The ranch shares primitive meshes.
  stage.traverse(o=>{if(o.isMesh&&o.material.vertexColors)o.geometry.dispose()})
  stage.clear();stage=null;game=null;step=act=null
  buttons=[];markers=[];bar.replaceChildren();hud.hidden=true;document.body.classList.remove('playing')
  reset()
 }
 function score(s){if($('playScore').textContent!==s)$('playScore').textContent=s}
 function tip(s){$('playTip').textContent=s}
 function button(symbol,label,color){
  const i=buttons.length,b=document.createElement('button')
  b.innerHTML='<b>'+symbol+'</b>'+label
  if(color)b.style.background=color
  b.onclick=()=>select(i,players.length===1?0:(mode===1||mode===7)?i:turn)
  buttons.push(b);bar.append(b);return b
 }
 function target(obj,dy,r,label,mark=''){
  const b=button('',label)
  b.className='target';b.ariaLabel=label;b.innerHTML=mark?'<em>'+mark+'</em>':''
  markers.push({obj,dy,r,b});hud.classList.add('targets')
 }
 function select(i,j){
  if(!game||!result.hidden||!buttons[i]||buttons[i].disabled)return
  sound();turn=(j+1)%players.length;cursor[j]=i;act(i,j)
 }
 function navigate(j,d){
  const n=buttons.length
  for(let k=0;k<n;k++){
   cursor[j]=(cursor[j]+d+n)%n
   if(!buttons[cursor[j]].disabled)break
  }
  buttons.forEach((b,i)=>b.classList.toggle('p'+(j+1),cursor[j]===i))
 }
 function input(j,d,ok,back){
  if(back)return exit()
  if(!result.hidden){
   if(d)(document.activeElement===$('againGame')?$('otherGame'):$('againGame')).focus()
   if(ok)(document.activeElement===$('otherGame')?$('otherGame'):$('againGame')).click()
   return
  }
  if(d&&mode!==1)navigate(j,d)
  if(ok){
   if(buttons[cursor[j]]?.disabled)navigate(j,1)
   select((mode===1||mode===7)?j:cursor[j],j)
  }
 }
 function pad(j,edge,x,z){
  if(game.axis&&result.hidden){game.axis(j,x,z);if(edge(1)||edge(9))exit();return}
  const dir=Math.abs(x)>.53?Math.sign(x):Math.abs(z)>.53?Math.sign(z):0
  if(edge(3))speak(list[mode][2])
  input(j,held[j]===dir?0:dir,edge(0),edge(1)||edge(9));held[j]=dir
 }
 function key(code){
  if(game.hold&&result.hidden&&/^(Arrow|Key[WASD])/.test(code))return game.hold(code,true)
  if(code==='KeyN')return menu()
  if(code==='KeyR')return speak(list[mode][2])
  const j=players.length===2&&['KeyA','KeyD','KeyW','KeyS','KeyF'].includes(code)?1:0
  const dir=['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(code)?-1:['ArrowRight','ArrowDown','KeyD','KeyS'].includes(code)?1:0
  if(/^Digit[1-9]$/.test(code))return select(+code.slice(-1)-1,0)
  input(j,dir,['Space','Enter','KeyE','KeyF'].includes(code),code==='Escape')
 }
 function start(i){
  if(!canPlay())return
  if(game)exit()
  clear();sound();stopChat()
  bar.classList.toggle("chase",i===6&&party().length===2)
  mode=i;clock=0;turn=0;cursor=[0,1];held=[0,0]
  game={width:14,height:10,aim:1.6,tilt:.48}
  stage=new T.Scene();stage.background=new T.Color(0x96e5fc)
  const sun=new T.DirectionalLight(0xfff3dd,2.1)
  sun.position.set(-6,12,6);stage.add(sun,new T.HemisphereLight(0xfffaff,0xffdcce,1.9))
  players=party().map(child)
  hud.hidden=false;bar.hidden=false;result.hidden=true
  hud.classList.remove('targets');$('playTip').hidden=false
  document.body.classList.add('playing')
  $('playName').textContent=list[i][0]+' '+list[i][1]
  score('');tip(list[i][3])
  ;[hide,race,rescue,snow,parkGame,dance,chase,sack,fishing,birthday][i]()
  cursor[1]=Math.min(1,buttons.length-1)
  speak(list[i][2]);frame(0)
 }
 function frame(dt){
  if(result.hidden){clock+=dt;step(dt)}
  const aspect=innerWidth/innerHeight
  const h=Math.max(game.height,game.width/aspect),w=h*aspect
  // Center the playfield between the title and the touch controls.
  const offset=(markers.length ? .057 : .016)*h
  Object.assign(camera,{left:-w/2,right:w/2,bottom:-h/2+offset,top:h/2+offset})
  camera.position.set(0,game.aim+35*Math.sin(game.tilt),35*Math.cos(game.tilt))
  camera.lookAt(0,game.aim,0);camera.updateProjectionMatrix()
  renderer.render(stage,camera)
  for(const {obj,dy,r,b} of markers){
   const v=obj.getWorldPosition(new T.Vector3());v.y+=dy;v.project(camera)
   b.style.left=(1+v.x)*50+'%';b.style.top=(1-v.y)*50+'%'
   b.style.width=b.style.height=(r*innerWidth/w)+'px'
  }
 }
 $('quitGame').onclick=exit;$('otherGame').onclick=menu;$('againGame').onclick=()=>start(mode)
 $('playPad').onclick=()=>speak(list[mode][2])
 function sack(){
  grass()
  game.tilt=.63;game.height=12;game.width=14
  const track=group(stage)
  for(const z of [-2.9,0,2.9])box(track,white,0,.026,z,13,.05,.095)
  for(let n=-5;n<=5;n++)for(let i=0;i<2;i++)box(track,(i+n)%2?navy:white,5+i*.38,.06,n*.5,.38,.08,.5)
  for(const s of sides){
   cyl(track,navy,5.2,1.35,s*3,.064,2.7)
   box(track,rose,5.6,2.4,s*3,.85,.59,.08)
  }
  bake(track)
  const runners=players.concat(friends(2-players.length)).map((m,i)=>{
   const bag=group(stage)
   cyl(bag,i?blue:rose,0,.54,0,.52,1.05,.63)
   cyl(bag,cream,0,.93,0,.65,.12)
   for(const s of sides)box(bag,white,s*.23,.49,.52,.09,.68,.06)
   bake(bag)
   m.root.rotation.y=1.1
   m.arms.forEach((arm,k)=>arm.rotation.z=sides[k]*1.23)
   if(i<players.length)button('⬆','J'+(i+1)+' • Pular',i?'#c0eaff':'#ffcee4')
   return {m,bag,shade:shadow(0,0),n:0,since:-5}
  })
  let winner=-1
  act=(i,j)=>{
   const r=runners[j]
   if(r.n===10||clock-r.since<.45)return
   r.since=clock;r.n++;chime(380+r.n*36)
  }
  step=()=>{
   if(players.length===1&&clock>2&&clock-runners[1].since>1.22)act(0,1)
   runners.forEach(({m,bag,shade,n,since},i)=>{
    const u=clamp((clock-since)/.45),x=-5+n-1+u,z=sides[i]*1.43,y=3.32*u*(1-u)
    bag.position.set(x,y,z);m.root.position.set(x,y+.16,z);shade.position.set(x,.11,z)
    m.body.rotation.z=Math.sin(u*pi)*.32
    if(n===10&&u===1&&winner<0)winner=i
   })
   score('🏁 '+runners.map(r=>r.n+'/10').join('   •   '))
   if(runners.every((r,j)=>j>=players.length||r.n===10&&clock-r.since>.65))
    end(players.length===1?'Dez saltos até a bandeira!':girls[party()[winner]]+' chegou primeiro! Viva a dupla!')
  }
 }
 function chase(){
  grass();game.tilt=.82;game.aim=.8;game.width=13;game.height=14
  const pair=players.concat(friends(2-players.length)),shades=[shadow(0,0),shadow(0,0)]
  const mark=group(stage)
  for(let k=0;k<5;k++){
   const arm=group(mark);arm.rotation.z=k*2*pi/5
   cyl(arm,yellow,0,.29,0,.26,.66,.015)
  }
  bake(mark)
  const heldKeys=new Set(),axes=[new T.Vector2(),new T.Vector2()],tap=[new T.Vector2(),new T.Vector2()]
  const dirs=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['KeyA','KeyD','KeyW','KeyS']]
  let hunter=0,caught=0,safeUntil=0
  function restart(){
   pair.forEach((m,i)=>m.root.position.set(sides[i]*3.2,0,0))
   safeUntil=clock+.55
   tip('✨ '+girls[party()[hunter]]+', pegue a estrela!')
  }
  restart()
  game.hold=(code,on)=>on?heldKeys.add(code):heldKeys.delete(code)
  game.axis=(j,x,z)=>axes[j].set(x,z)
  for(let j=0;j<players.length;j++)for(let i=0;i<4;i++){
   const b=button(['←','→','↑','↓'][i],'J'+(j+1),j?'#b8ddff':'#ffd8e1')
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);heldKeys.add(dirs[j][i])}
   b.onlostpointercapture=()=>heldKeys.delete(dirs[j][i])
  }
  act=i=>tap[Math.floor(i/4)].set([-.7,.7,0,0][i%4],[0,0,-.7,.7][i%4])
  step=dt=>{
   const target=1-hunter
   pair.forEach((m,j)=>{
    const v=m.root.position,d=axes[j].clone()
    const [l,r,u,b]=dirs[j].map(code=>+heldKeys.has(code))
    d.x+=r-l;d.y+=b-u
    if(j===1&&players.length===1)d.set(4*Math.cos(clock*1.17)-v.x,2.8*Math.sin(clock*1.17)-v.z)
    d.clampLength(0,1).multiplyScalar(dt*(j===hunter?5.9:players.length===1?2.15:4.25))
    if(!d.length())d.copy(tap[j])
    tap[j].set(0,0)
    if(clock<safeUntil)d.set(0,0)
    v.x=T.MathUtils.clamp(v.x+d.x,-5.2,5.2);v.z=T.MathUtils.clamp(v.z+d.y,-3.4,3.4)
    if(d.length())m.root.rotation.y=Math.atan2(d.x,d.y)
    m.legs.forEach((l,k)=>l.rotation.x=d.length()?sides[k]*.68*Math.sin(clock*14):0)
    shades[j].position.set(v.x,.03,v.z)
   })
   mark.position.copy(pair[target].root.position);mark.position.y=2.82+.13*Math.sin(clock*5);mark.rotation.x=-.75
   if(clock>safeUntil&&pair[0].root.position.distanceTo(pair[1].root.position)<1.29){
    chime(830);caught++
    if(caught===3)end('Três pegadas! Que turma veloz!')
    else{if(players.length===2)hunter=target;restart()}
   }
   score('⭐ '+caught+' / 3')
  }
 }
 function fishing(){
  grass();game.tilt=.59
  const lake=group(stage)
  ball(lake,0x49c6d9,0,.02,0,7.5,.1,4.4)
  for(let i=0;i<8;i++)box(lake,0xae6d39,0,.19,2.67+i*.34,4,.17,.32)
  for(let i=0;i<24;i++)ball(lake,0xc7faff,Math.cos(i*4)*5,.15,Math.sin(i*7)*2.8,.36,.03,.074)
  bake(lake)
  players.forEach((m,i)=>{
   m.root.position.set(sides[i]*.93,.28,3.3);m.root.rotation.y=2.73
   rod(stage,navy,[m.root.position.x,1.02,3.2],[.05,2.66,.12],.044)
  })
  const bob=group(stage),shine=ring(stage,yellow,0,.26,0,.67,.092)
  ball(bob,rose,0,0,0,.27);cyl(bob,white,0,0,0,.28,.12)
  cyl(bob,white,0,1.2,0,.016,2.3);bake(bob);shine.rotation.x=pi/2
  const prize=group(stage)
  const prizes=[0xff9f26,0x53afff,null,0xf78ec7,null].map((color,i)=>{
   const item=group(prize)
   if(i===2){
    for(const side of sides)cyl(item,side===1?0x80ffff:0x479fff,0,.45*side,0,.68,.9,.025).rotation.z=side===1?0:pi
   }else if(i===4){
    ring(item,yellow,-.68,0,0,.42,.12)
    box(item,yellow,.38,0,0,1.42,.22,.22)
    for(const x of [.51,.96])box(item,yellow,x,-.23,0,.21,.44,.2)
   }else{
    ball(item,color,0,0,0,.86,.56,.38)
    cyl(item,yellow,-.95,0,0,.51,.62,.07).rotation.z=-pi/2
    ball(item,navy,.4,.16,.34,.083)
    if(i===3)colors.forEach((c,k)=>ball(item,c,-.54+.19*k,0,.29,.1,.38,.12))
   }
   bake(item);return item
  })
  const names=['🐠 Peixe-sol','🐟 Peixe-lua','💎 Cristal azul','🌈 Peixe arco-íris','🗝️ Chave encantada']
  const cast=button('🎣','Lançar')
  let bite=0,until=0,n=0,kind=0
  act=()=>{
   if(until)return
   if(!bite){bite=clock+1+Math.random()*1.5;tip('Olhe a boia vermelha…');cast.textContent='🎣 Esperar';chime(458);return}
   if(clock<bite)return
   kind=Math.floor(Math.random()*names.length)
   n++;bite=0;until=clock+1.5
   data.catches??=[];if(!data.catches.includes(kind))data.catches.push(kind)
   save();chime(987);tip(names[kind]+' • Coleção '+data.catches.length+'/5')
   cast.classList.remove('lit');cast.textContent='🎉 Viva!'
  }
  step=()=>{
   bob.visible=!!bite;shine.visible=!!bite&&clock>=bite
   if(shine.visible){cast.classList.add('lit');cast.textContent='🎣 Puxar!';tip('Fisgou! Puxe a linha!')}
   bob.position.y=.41+.09*Math.sin(clock*(shine.visible?17:3))
   shine.scale.setScalar(1+.16*Math.cos(clock*8))
   prize.visible=!!until
   if(until)prizes.forEach((m,i)=>m.visible=i===kind)
   prize.position.y=.6+Math.sin((until-clock)/1.5*pi)*1.5
   prize.rotation.z=.21*Math.cos(clock*13)
   score('🎣 '+n+'/3')
   if(until&&clock>until){
    until=0;cast.textContent='🎣 Lançar'
    if(n===3)end('Três surpresas do lago!')
   }
  }
 }
 function chooseBirthday(){
  beginBook('Festa de aniversário','De quem é o aniversário?','candles')
  girls.forEach((name,i)=>card(portrait(i),name,launch(()=>{data.birthday=i;start(9)})))
 }
 function birthday(){
  grass();game.width=12;game.height=11
  const chosen=data.birthday??party()[0]
  const kids=[party().includes(chosen)?players[party().indexOf(chosen)]:child(chosen)]
  for(let k=1;k<=4;k++)kids.push(child((chosen+k)%girls.length))
  const partyScene=group(stage),candles=group(stage)
  for(let i=0;i<8;i++){
   const x=(i-3.5)*1.25
   cyl(partyScene,cream,x,1.83,-3,.023,3.6)
   ball(partyScene,colors[i%4],x,3.65+.42*Math.sin(i*5),-3,.53,.68,.53)
  }
  cyl(partyScene,cream,0,.55,1.6,1.65,1.1);cyl(partyScene,rose,0,1.16,1.6,1.73,.18)
  for(let i=0;i<2;i++)cyl(partyScene,i?yellow:white,0,1.51+i*.49,1.6,1.05-i*.31,.51)
  for(let i=-2;i<=2;i++){
   cyl(partyScene,aqua,i*.26,2.44,1.6,.06,.39)
   ball(candles,yellow,i*.26,2.76,1.6,.099,.17,.1)
  }
  bake(partyScene);bake(candles)
  const music=[0,0,2,0,5,4,0,0,2,0,7,5,0,0,12,9,5,4,2,10,10,9,5,7,5]
  let phase=0,tune=0,next=0,finish=0
  const b=button('🎵','Cantar')
  const gift=group(stage);box(gift,blue,0,0,0,1.1,1,1.1);box(gift,yellow,0,0,0,.19,1.06,1.15);bake(gift)
  gift.position.set(2.2,1.7,1.8)
  tip('Feliz aniversário, '+girls[chosen]+'!')
  act=()=>{
   if(phase===0){phase=1;next=clock;b.textContent='🎵 Parabéns!';b.disabled=true}
   else if(phase===2){phase=3;chime(978);b.textContent='🎁 Abrir presente'}
   else if(phase===3){phase=4;finish=clock+1;chime(1318)}
  }
  step=()=>{
   kids.forEach((m,i)=>{
    const pulse=phase?Math.abs(Math.sin(clock*6+i)):.02
    m.root.position.set([0,-2,2,-4,4][i],pulse*.32,i===0?-1:-.25)
    m.arms.forEach((a,k)=>a.rotation.z=sides[k]*(.45+1.9*pulse))
   })
   if(phase===1&&clock>=next){
    chime(349.23*2**(music[tune]/12),0,.38)
    next=clock+([5,11,18,24].includes(tune)?.55:tune===0||tune===6||tune===12||tune===19?.18:.27)
    if(++tune===music.length){phase=2;b.disabled=false;b.textContent='💨 Soprar!'}
   }
   candles.visible=phase<3;gift.visible=phase<4
   if(phase===4){score('🎁 🧸');if(clock>=finish)end('Parabéns, '+girls[chosen]+'! Que festa linda!')}
  }
 }
 function grass(snow=false){
  const g=group(stage)
  box(g,snow?0xecfcff:0x8fd775,0,-.18,0,90,.32,60)
  for(let i=-8;i<=8;i++){
   const x=i*2.1,z=-7-Math.cos(i*4)
   ball(g,snow?0xb2daed:0x61bf90,x,.2,z-3,3,2+Math.sin(i),3)
   cyl(g,0x955539,x,.88,z,.2,1.74)
   for(let k=0;k<3;k++)cyl(g,snow&&k%2?white:0x2c9e7c,x,1.43+k*.75,z,1.24-k*.2,2,.025)
  }
  for(let i=0;i<66;i++){
   const x=Math.sin(i*4.11)*12,z=Math.cos(i*3.28)*7
   if(snow)ball(g,0xc9e6fd,x,.003,z,.262,.021,.116)
   else flower(g,x,.03,z,colors[i%4],.14)
  }
  bake(g)
 }
 function shadow(x,z,w=.78){
  const a=ball(stage,mode===3?0x9ccce8:0x65af73,x,.009,z,w,.026,w*.64)
  a.castShadow=false;return a
 }
 function lineup(z){
  players.forEach((m,j)=>{
   const x=players.length===1?0:sides[j]*1.45
   m.root.position.set(x,0,z);shadow(x,z)
   const a=group(stage,x,.05,z)
   ring(a,colors[j],0,0,0,.86,.07).rotation.x=pi/2;bake(a)
  })
 }
 function hide(){
  grass();lineup(4.25)
  game.tilt=.64;game.aim=1;game.width=12
  const kids=friends(3),slots=[0,1,2,3,4,5],spots=[]
  const hidden=kids.map(()=>slots.splice(Math.floor(Math.random()*slots.length),1)[0])
  let found=0,nextHint=3,ending=0
  score('0 / 3')
  for(let i=0;i<6;i++){
   const x=(i%3-1)*3.72,z=i<3?-3.65:.62,g=group(stage,x,0,z)
   shadow(x,z,1.47)
   for(let n=-1;n<=1;n++)ball(g,n?0x3eaa73:0x209769,n*.7,n?.61:.86,0,n?.83:1,n?.71:.98,.87)
   for(let j=0;j<5;j++)flower(g,j*.45-.9,1+.27*Math.sin(j*4),.76,colors[(j+i)%4],.18).rotation.x=1.02
   bake(g)
   const m=kids[hidden.indexOf(i)]
   if(m){m.root.scale.setScalar(.85);m.root.position.set(x,0,z-.23);m.root.visible=false}
   spots.push({g,m,open:false,peek:-9})
   target(g,.86,2.68,'Arbusto '+(i+1),'?')
  }
  act=(i,j)=>{
   const a=spots[i]
   a.open=true;buttons[i].disabled=true;buttons[i].classList.add('done')
   players[j].root.rotation.y=Math.atan2(a.g.position.x-players[j].root.position.x,a.g.position.z-4.25)
   if(a.m){
    a.m.root.visible=true;found++;score(found+' / 3')
    chime(880);chime(1100,.14);speak('mgFound')
    if(found===3)ending=clock+1.6
   }else{chime(300);tip('Tente outro arbusto!');nextHint=clock+.6}
  }
  step=dt=>{
   if(clock>nextHint&&!ending){
    const left=spots.filter(a=>a.m&&!a.open)
    left[Math.floor(Math.random()*left.length)].peek=clock
    nextHint=clock+4;speak('mgLaugh')
   }
   for(const a of spots){
    const t=clock-a.peek
    a.g.rotation.z=!a.open&&t<1.4?.17*Math.sin(19*t):0
    if(a.open)a.g.scale.y=Math.max(.17,a.g.scale.y-dt*4)
    if(a.m){
     a.m.root.visible=a.open||t<1.4
     a.m.root.position.y=a.open?.22+.2*Math.abs(Math.sin(clock*5)):.82
     a.m.arms[1].rotation.z=2.3+.38*Math.sin(clock*9)
    }
   }
   if(ending&&clock>ending)end('Encontrou os três amigos!')
  }
 }
 function race(){
  grass();game.aim=1.6;game.tilt=.69;game.width=15;game.height=12.7
  const track=group(stage),fences=[9,19,29,39,49],finish=56
  box(track,0xf6ca91,22,.016,0,87,.07,8)
  for(let x=-6;x<=64;x+=2){
   box(track,white,x,.059,0,1.18,.022,.11)
   for(const s of sides){
    box(track,(x%4)?white:rose,x,.11,s*3.7,2,.14,.24)
    if(x%6===0)flower(track,x,.08,s*4.15,colors[Math.abs(x/6)%4],.38)
   }
  }
  for(const x of fences)for(const s of sides){
   for(const k of sides)cyl(track,0xac5b39,x,.43,s*1.78+k*1.21,.096,.85)
   box(track,0xf97755,x,.56,s*1.78,.16,.26,2.52)
   for(let k=-1;k<=1;k++)box(track,white,x,.56,s*1.78+k*.8,.19,.27,.34)
  }
  for(let k=-7;k<=7;k++)for(let j=0;j<2;j++)box(track,(k+j)%2?navy:white,finish+j*.48,.073,k*.48,.48,.04,.48)
  bake(track)
  const riders=[0,1].map(j=>{
   const u=creature(j?6:0),m=players[j]
   u.root.rotation.y=pi/2;u.root.scale.setScalar(.95)
   if(m){
    m.root.rotation.y=pi/2;m.legs.forEach((l,k)=>l.position.x=.49*sides[k])
    m.arms.forEach(a=>a.rotation.x=-1.03)
    button('⬆',players.length===1?'Pular':'J'+(j+1)+' • Pular',j?'#afe4ff':'#ffc4d9')
   }
   return {u,m,x:0,jump:-3,delay:0,n:0,good:0,shade:shadow(0,sides[j]*1.78)}
  })
  score('Prepare-se!');let ended=0
  act=(i,j)=>{
   const r=riders[j]
   if(clock-r.jump>1.03&&r.x<finish&&!ended){r.jump=clock;chime(650,.01,.2)}
  }
  step=dt=>{
   const waiting=clock<3.6
   if(ended&&clock>ended){
    end($('playTip').textContent+' • '+riders.slice(0,players.length).map((r,j)=>girls[party()[j]]+' • '+r.good+' saltos').join('  '))
    return
   }
   if(!waiting)for(const r of riders){
    const speed=r.m?5:4.63
    if(!r.m&&r.n!==2&&fences[r.n]-r.x<2.4&&clock-r.jump>1.05)r.jump=clock
    const behind=Math.max(0,Math.max(...riders.map(x=>x.x))-r.x-1.3)
    r.x=Math.min(finish+1,r.x+dt*(speed+behind*1.3)*(clock<r.delay ? .56 : 1))
    const height=1.89*Math.sin(pi*clamp((clock-r.jump)/1.02))
    if(r.x>=fences[r.n]){
     r.n++
     if(height>.58){r.good++;if(r.m)chime(910)}
     else{r.delay=clock+.8;if(r.m)chime(225)}
    }
   }
   const lead=Math.max(...riders.map(r=>r.x))
   track.position.x=-lead-1.7
   riders.forEach((r,j)=>{
    const x=r.x+track.position.x,z=sides[j]*1.78
    const h=1.89*Math.sin(pi*clamp((clock-r.jump)/1.02))+.11*Math.abs(Math.sin(clock*12))
    r.u.root.position.set(x,h+.05,z);r.shade.position.set(x,.079,z)
    r.u.feet.forEach((leg,k)=>leg.rotation.x=(k%2?1:-1)*Math.sin(clock*12)*.56)
    if(r.m)r.m.root.position.set(x-.25,h+1.31,z)
    if(r.m)buttons[j].classList.toggle('lit',fences[r.n]-r.x<4.15&&fences[r.n]-r.x>.45)
   })
   if(waiting){score('🏁 '+Math.ceil(3.6-clock));return}
   score('🏁 '+Math.min(100,Math.round(lead/finish*100))+'%   •   '+riders.slice(0,players.length).map(r=>'⭐ '+r.good).join('  '))
   if(lead>=finish&&!ended){
    ended=clock+1.38
    const winner=riders[0].x>=riders[1].x?0:1
    tip(Math.abs(riders[0].x-riders[1].x)<.08?'🏆 Chegaram juntos!':winner<players.length?'🏆 '+girls[party()[winner]]:'🏆 Amora')
    chime(1047)
   }
  }
 }
 function rescue(){
  game.tilt=.47;game.aim=2.98;game.width=13;game.height=16
  const city=group(stage)
  box(city,0x9adbe4,0,-.12,0,76,.21,56)
  for(let j=-9;j<=9;j++){
   const h=3+2*Math.sin(8*j)
   box(city,0x7893ce,j*2,h/2,-11,1.91,h,3)
   for(let k=0;k<3;k++)box(city,cream,j*2,k+.5,-9.45,.53,.36,.1)
  }
  lineup(4.2)
  const heroes=players.map((m,j)=>{
   const cloth=box(m.body,colors[j],0,.78,-.84,1.1,.074,1.35,.03)
   cloth.rotation.x=-.28
   return {m,cloth,origin:m.root.position.clone(),flight:null}
  })
  const roofs=[4,5,2].map((id,i)=>{
   const x=(i-1)*4.17,z=i===1?-3.4:-.45,h=i===1?3.9:2.51
   box(city,[0xdd7799,0x7460bb,0x36adab][i],x,h/2,z,3.05,h,2.62,.083)
   box(city,cream,x,h,z,3.29,.21,2.84,.06)
   for(let k=0;k<2;k++)for(const s of sides)box(city,0xffdf95,x+s*.67,.64+k, z+1.32,.62,.71,.07)
   const root=creature(id).root
   root.position.set(x,h+.14,z);root.scale.setScalar(.78)
   target(root,1.3,2.88,'Salvar animal '+(i+1),'♥')
   return {root,from:root.position.clone(),i}
  })
  bake(city)
  let count=0,done=0;score('❤️ 0 / 3')
  act=(i,j)=>{
   const hero=heroes[j]
   if(hero.flight)return
   buttons[i].disabled=true;buttons[i].classList.add('done')
   hero.flight={a:roofs[i],start:clock}
   chime(760)
  }
  step=()=>{
   heroes.forEach(({m,cloth,flight,origin},j)=>{
    if(!flight)return
    const {a,start}=flight,u=clamp((clock-start)/2.75)
    const f=Math.sin(pi*u)**2
    const v=m.root.position.copy(origin).lerp(a.from,f)
    v.y+=1.7*Math.sin(pi*u);v.x+=sides[j]*.85*f
    m.root.rotation.y=u<.5?pi:0
    cloth.rotation.x=.23*Math.sin(clock*11)
    m.arms[1].rotation.x=-2.7
    if(u>=.5)a.root.position.copy(v).add(new T.Vector3(-sides[j]*.87,.37,.49))
    if(u===1){
     heroes[j].flight=null;m.arms[1].rotation.x=0
     a.root.position.set((a.i-1)*3.67,.05,2.18)
     count++;score('❤️ '+count+' / 3');chime(988);speak('mgCatch')
     if(count===3)done=clock+1.8
    }
   })
   if(done&&clock>done)end('Os três bichinhos estão em segurança!')
  }
  game.cleanup=()=>heroes.forEach(h=>h.cloth.removeFromParent())
 }
 function snow(){
  grass(true);lineup(4.26);game.aim=1.05;game.tilt=.6;game.width=13
  for(const m of players)m.root.rotation.y=pi
  const rivals=[...friends(2).map(m=>m.root),snowFriend()]
  const shots=[],flakes=group(stage)
  for(let i=0;i<90;i++)ball(flakes,white,Math.sin(i*7)*10,(i*1.47)%9-1,Math.sin(i*3)*6,.054)
  bake(flakes)
  function snowFriend(){
   const g=group(stage)
   ball(g,white,0,.66,0,.77);ball(g,white,0,1.65,0,.64)
   cyl(g,rose,0,1.21,0,.67,.18)
   cyl(g,navy,0,2.16,0,.71,.11);cyl(g,navy,0,2.38,0,.46,.47)
   for(const s of sides){ball(g,navy,s*.213,1.7,.59,.056);rod(g,0x86512f,[0,.57,0],[s*1.17,1.46,0],.07)}
   cyl(g,0xff901a,0,1.55,.755,.124,.44,0).rotation.x=pi/2
   bake(g);return g
  }
  let hits=0,returns=0,ai=3.7,done=0
  const cooldown=[0,0],bump=[-2,-2,-2],dodge=[-2,-2]
  rivals.forEach((o,i)=>target(o,1.22,2.54,'Jogar neve '+(i+1),'❄'))
  function fire(from,to,i,enemy){
   const b=ball(stage,enemy?0x77c8ff:white,0,0,0,.285)
   const p=from.position.clone(),q=to.position.clone()
   p.y+=1.24;q.y=1.1
   shots.push({b,p,q,i,enemy,t:clock})
   chime(420,0,.17)
  }
  function tally(){score('❄️ '+hits+' / 5    •    ⛄ '+returns)}
  tally()
  act=(i,j)=>{
   if(clock<cooldown[j]||done)return
   fire(players[j].root,rivals[i],i,false);cooldown[j]=clock+.41
  }
  step=()=>{
   flakes.position.y=1.33*Math.cos(clock)
   rivals.forEach((o,i)=>{
    o.position.set((i-1)*3.62+.93*Math.sin(clock*1.65+i),Math.max(0,1-(clock-bump[i])*2.4)*.84,-2+Math.sin(clock*2+i*3)*1.34)
    o.rotation.z=Math.max(0,1-(clock-bump[i])*2)*.45
   })
   players.forEach((m,j)=>{
    const t=clock-cooldown[j]+.41
    m.arms[1].rotation.x=t<.41?-2*Math.sin(t*pi/.41):0
    m.root.position.y=.43*Math.sin(pi*clamp((clock-dodge[j])/.5))
   })
   if(clock>=ai&&!done){
    const j=Math.floor(Math.random()*players.length)
    fire(rivals[Math.floor(Math.random()*3)],players[j].root,j,true)
    ai=clock+2.36
   }
   for(let k=shots.length-1;k>=0;k--){
    const {b,p,q,i,enemy,t}=shots[k],u=clamp((clock-t)/.49)
    b.position.lerpVectors(p,q,u);b.position.y+=5*u*(1-u)
    if(u<1)continue
    b.removeFromParent();shots.splice(k,1)
    if(done)continue
    if(enemy){returns++;dodge[i]=clock;chime(242)}
    else if(q.distanceTo(rivals[i].position.clone().setY(1.1))<1.46){
     hits++;bump[i]=clock;chime(955)
     if(hits===2)speak('mgSnowHit')
     if(hits===5)done=clock+.92
    }
    tally()
   }
   if(done&&clock>done)end('Cinco acertos na neve! O Floco e a turma acertaram '+returns+'.')
  }
 }
 function wheel(parent){
  const base=group(parent),feet=group(base),spin=group(base,0,3.49,0),rim=group(spin)
  for(const s of sides){
   rod(feet,navy,[s*1.76,0,-.62],[0,3.49,-.62],.166)
   ring(rim,s===1?rose:white,0,0,.18*s,2.77,.106)
  }
  box(feet,blue,0,.15,0,4.6,.28,2,.134)
  const pods=[]
  for(let i=0;i<8;i++){
   const x=2.77*Math.cos(i*pi/4),y=2.77*Math.sin(i*pi/4)
   rod(rim,white,[0,0,0],[x,y,0],.057)
   const seat=group(spin,x,y,.43)
   box(seat,colors[i%4],0,-.27,0,1.33,.55,.86,.12)
   rod(seat,yellow,[-.61,.19,.4],[.61,.19,.4],.056)
   for(const s of sides)box(seat,white,s*.58,.09,0,.069,.61,.74)
   bake(seat);pods.push(seat)
  }
  ball(rim,yellow,0,0,.28,.56,.56,.187)
  flower(rim,0,0,.44,white,.45).rotation.x=pi/2
  bake(rim);bake(feet)
  return {base,pods,rotate(a){spin.rotation.z=a;pods.forEach(g=>g.rotation.z=-a)}}
 }
 const landmark=wheel(world)
 landmark.base.position.set(32,0,-64)
 function parkGame(){
  game.aim=2.6;game.width=16;game.height=14;game.tilt=.34
  grass()
  const rides=wheel(stage)
  rides.base.position.set(-4,0,-2.9)
  const play=group(stage),swings=[]
  for(const s of sides){
   rod(play,blue,[4+s*2.51,0,-1.48],[4+s*2.28,4.56,-3],.12)
   rod(play,rose,[4+s*2.51,0,-4.52],[4+s*2.28,4.56,-3],.12)
   const swing=group(stage,4+s,4.46,-3)
   for(const k of sides)rod(swing,white,[k*.54,0,0],[k*.54,-3.35,0],.046)
   box(swing,rose,0,-3.38,0,1.31,.17,.85,.082)
   bake(swing);swings.push(swing)
  }
  rod(play,yellow,[1.44,4.58,-3],[6.56,4.58,-3],.16)
  for(let i=0;i<6;i++)box(play,blue,-6.3+i*.21,.22+i*.44,3,.39,.195,2.23)
  box(play,aqua,-4.73,2.52,3,1.19,.22,2.34)
  box(play,yellow,-2.43,1.44,3,4.27,.2,2.34,.084).rotation.z=-.542
  for(const s of sides)box(play,rose,-2.43,1.64,3+s*1.17,4.45,.36,.125,.059).rotation.z=-.542
  for(let j=0;j<8;j++)cyl(play,blue,4.13+1.85*Math.cos(j*pi/4),.36,3+1.85*Math.sin(j*pi/4),.105,.71)
  cyl(play,navy,4.13,.76,3,2,.17)
  ring(play,aqua,4.13,.84,3,2,.186).rotation.x=pi/2
  bake(play)
  const seen=new Set(),riding=players.map(()=>({ride:-1,at:0}))
  const names=['Roda','Balanço','Escorrega','Pula-pula']
  names.forEach((name,i)=>button(['🎡','🌈','🛝','🦘'][i],name,['#ffe3a0','#bdedfc','#ffcede','#bcf9cb'][i]))
  score('0 / 4')
  let finish=0
  act=(i,j)=>{
   const r=riding[j]
   r.ride=i;r.at=clock
   seen.add(i);score('🎟️ '+seen.size+' / 4')
   buttons[i].classList.add('lit');chime(638+i*110)
   if(seen.size===4&&!finish)finish=clock+4.3
   if(seen.size===2)speak('mgWoo')
  }
  step=()=>{
   rides.rotate(clock*.82)
   swings.forEach((g,j)=>g.rotation.x=-.63*Math.sin(clock*2.35+j))
   players.forEach((m,j)=>{
    const r=riding[j],t=clock-r.at,k=r.ride,root=m.root
    root.rotation.set(0,0,0);root.scale.setScalar(k===0?.55:.82)
    const seated=k>=0&&k!==3
    m.legs.forEach(l=>l.rotation.x=seated?-1.34:0)
    m.arms.forEach((a,i)=>a.rotation.z=sides[i]*(k<0?.4:k===1?.75:1.99+.29*Math.sin(clock*7)))
    if(k<0)root.position.set(players.length>1?sides[j]*.72:0,0,.18)
    if(k===0){
     rides.base.updateMatrixWorld(true)
     root.position.set(0,-.23,0).applyMatrix4(rides.pods[j*4].matrixWorld)
    }
    if(k===1){
     const s=swings[j]
     s.updateMatrixWorld(true)
     root.position.set(0,-3.58,0).applyMatrix4(s.matrixWorld)
     root.rotation.x=s.rotation.x*.56
    }
    if(k===2){
     const u=clamp((t%3.5)/2.15)**1.6
     root.position.set(-4.25+4*u,2.51-2.17*u,3+sides[j]*.51);root.rotation.y=1.4
    }
    if(k===3){
     const u=(t/1.28)%1
     root.position.set(4.13+sides[j]*.85,.87+11.3*u*(1-u),3)
     root.rotation.z=.16*Math.sin(2*pi*u)
    }
   })
   if(finish&&clock>finish)end('Você brincou nos quatro brinquedos!')
  }
 }
 function dance(){
  game.aim=1.4;game.tilt=.42;game.width=12.3
  stage.background=new T.Color(0x302160)
  const g=group(stage)
  box(g,0x36266a,0,-.28,0,68,.5,44)
  box(g,0x512f85,0,2,-6,40,12,.5)
  for(let k=-7;k<=7;k++){
   box(g,colors[(k+8)%4],k*1.35,2.15,-5.65,.095,5.44,.1)
   ball(g,white,k*1.35,3.7+Math.sin(k),-5.54,.13)
  }
  for(let x=-4;x<=4;x++)for(let z=-2;z<=2;z++)
   box(g,colors[(x+z*3+16)%4],x*1.55,.014,z*1.55,1.49,.095,1.49,.045)
  for(const s of sides){
   box(g,navy,s*5.15,1.64,-2.55,1.68,3.3,1.46,.167)
   for(const y of [.93,2.43]){
    ring(g,yellow,s*5.15,y,-1.78,.59,.05)
    ball(g,0x8051c2,s*5.15,y,-1.79,.51,.51,.23)
   }
  }
  bake(g)
  const mirror=group(stage,0,4.54,-4.24)
  ball(mirror,0xb1ddfb,0,0,0,.91)
  for(let k=0;k<16;k++)box(mirror,k%2?white:yellow,.88*Math.sin(k*pi/8),0,.88*Math.cos(k*pi/8),.172,.24,.172)
  bake(mirror)
  const teacher=friends(1)[0]
  teacher.root.position.set(0,.11,-1.75);teacher.root.scale.setScalar(1.21)
  players.forEach((m,j)=>m.root.position.set(players.length===1?0:sides[j]*1.66,.1,2.1))
  const icons=['👏','🙌','⭐','💗'],tones=[523,659,784,1046]
  icons.forEach((v,i)=>button(v,['Palmas','Alto','Pular','Coração'][i],['#ffc5d8','#bde5ff','#ffe798','#baf1dd'][i]))
  let sequence=[],show=0,index=0,next=3.55,ready=false,beat=0,wait=.92,done=0
  const moves=new Map()
  function addStep(){
   const last=sequence.at(-1)
   sequence.push(last===undefined?Math.floor(Math.random()*4):(last+1+Math.floor(Math.random()*3))%4)
   show=index=0;ready=false;score('🎵 '+sequence.length+' / 4');tip('Olhe os passos!')
  }
  addStep()
  function perform(m,i){
   moves.set(m,{at:clock,i});chime(tones[i])
   buttons.forEach((b,k)=>b.classList.toggle('lit',k===i))
  }
  act=(i,j)=>{
   if(!ready||done)return
   perform(players[j],i)
   if(i!==sequence[index]){
    ready=false;show=index=0;next=clock+2.4;wait=1.22
    speak('mgTry');tip('Olhe outra vez!');return
   }
   index++
   if(index===sequence.length){
    if(index===4){done=clock+1.1;return}
    next=clock+1.55;wait=.92;addStep()
   }
  }
  step=()=>{
   mirror.rotation.y=clock*2
   if(clock>beat){chime([131,196,165,220][Math.floor(beat*2)%4],0,.31);beat+=.5}
   if(!ready&&clock>=next){
    if(show<sequence.length){perform(teacher,sequence[show++]);next=clock+wait}
    else{ready=true;speak('mgTurn')}
   }
   if(ready)tip('Sua vez!   '+sequence.map((v,k)=>k<index?'✅':icons[v]).join('  '))
   let lit=false
   for(const m of [teacher,...players]){
    const move=moves.get(m),t=move?clock-move.at:9
    const pulse=Math.sin(pi*clamp(t/.68)),i=move?.i
    if(t<.61)lit=true
    m.root.position.y=.11+.06*Math.abs(Math.sin(clock*6))+(i===2?pulse:0)
    m.body.rotation.z=.063*Math.sin(clock*6)
    m.arms.forEach((arm,k)=>{
     arm.rotation.z=sides[k]*(.3+(i===1?2.5:i===2?1.58:i===0||i===3?-.96:0)*pulse)
     arm.rotation.x=-(i===0?1.63:i===3?2.32:0)*pulse
    })
   }
   if(!lit)buttons.forEach(b=>b.classList.remove('lit'))
   if(done&&clock>done)end('Quatro sequências! A pista é de vocês!')
  }
 }
 return {list,get active(){return !!game},get dancing(){return game&&(mode===5||mode===9)},
  menu,chooseBirthday,start,key,pad,frame,release:code=>game?.hold?.(code,false),park:landmark.base,spin:t=>landmark.rotate(t*.23)}
}
