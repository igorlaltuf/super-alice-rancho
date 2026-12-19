import {prizes} from './premios.js'
// Each activity borrows the current players. Movement, cameras and collisions stay with the ranch.
export function createGames({T,world,group,ball,box,ring,cyl,rod,bake,flower,wall,walkers,
 pet,girls,models,data,save,speak,chime,say,party,site,jump,height,clearWalls,available,now}){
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
 const medal=[0,1,2,3,4,5,,,8,,9,,,6,7]
 const cues=['huntBush','runStars','roofPets','playSnow','playPark','playDance','playTag','playSack','playFish','playParty']
 const goals=[3,4,3,5,4,6,3,4,3,3]
 const active=[null,null],roles=new Map(),props=new Map()
 const kid=j=>models[party()[j]],pos=j=>kid(j).root.position
 const vec=(x,z)=>new T.Vector3(x,0,z)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const flames=group(world,24,2.28,-27)
 for(const k of [-1,0,1])ball(flames,yellow,k*.43,0,0,.1,.21,.11)
 const tune=[0,0,2,0,5,4,0,0,2,0,7,5,0,0,12,9,5,4,2,10,10,9,5,7,5]
 function makeProps(i){
  const root=group(world),spots=[],items=[]
  function spot(x,z){
   const p=clearWalls(vec(x,z)),g=group(root,p.x,0,p.z)
   spots.push(p);items.push(g)
   return g
  }
  if(i===0){
   for(const [x,z] of [[-41,-27],[-37,-33],[-32,-26]]){
    const g=spot(x,z)
    for(let k=-1;k<2;k++){
     ball(g,k?0x359350:0x5cb943,.59*k,.57,.57,.71,k?.6:.87,.49)
     flower(g,k*.65,1-.18*Math.abs(k),1,white,.15).rotation.x=1.3
    }
    bake(g)
   }
  }else if(i===1||i===14){
   const x=i===1?-9:9
   for(let k=0;k<4;k++){
    const g=spot(x,-24.7+k*2.88)
    if(k===3){
     for(const s of sides)cyl(g,navy,s*1.65,1.8,0,.065,3.6)
     for(let a=0;a<10;a++)for(let b=0;b<2;b++)box(g,(a+b)%2?white:navy,(a-4.5)*.33,3.3+b*.33,0,.33,.33,.12)
    }else{
     box(g,i===1?rose:aqua,0,.21,0,2.75,.25,.15)
     wall(g.position.x,g.position.z,2.75,.15,.34,g)
     flower(g,0,1.45,0,yellow,.48).rotation.x=1.2
    }
    bake(g)
   }
  }else if(i===2){
   for(const [x,z] of [[-68,-64],[-60,-64],[-64,-57]]){
    const g=spot(x,z)
    box(g,blue,0,1,0,1.45,2,1.35)
    box(g,rose,0,2,0,1.65,.17,1.55)
    wall(g.position.x,g.position.z,1.45,1.35,1.9,g)
    ball(g,cream,0,2.45,0,.48)
    for(const s of sides){
     ball(g,cream,s*.23,2.94,0,.14,.34,.12)
     ball(g,navy,s*.18,2.54,.42,.054)
    }
    ball(g,rose,0,2.4,.46,.079);bake(g)
   }
  }else if(i===3){
   spot(52,-61);spot(61,-58);spot(56,-66)
  }else if(i===4){
   spot(32,-62)
   const swing=spot(27,-61),slide=spot(37,-61),tramp=spot(32,-57)
   for(const s of sides)cyl(swing,blue,s*.8,1.65,0,.073,3.3)
   box(swing,yellow,0,3.3,0,1.84,.11,.16)
   for(const s of sides)cyl(swing,cream,s*.55,1.96,0,.035,2.6)
   box(swing,rose,0,.65,0,1.36,.14,.91)
   box(slide,yellow,0,1.05,0,1.25,.14,3.65).rotation.x=.55
   cyl(tramp,blue,0,.2,0,1.52,.4)
   cyl(tramp,rose,0,.42,0,1.22,.05)
  }else if(i===5){
   for(let k=0;k<4;k++)cyl(spot(35+4*(k%2),-25+3*Math.floor(k/2)),colors[k],0,.12,0,1,.24)
  }else if(i===8){
   const g=spot(-64,-29)
   ball(g,rose,0,0,0,.29)
   g.position.set(-64,.24,-34)
   const fish=spot(-64,-29)
   ball(fish,aqua,0,1.9,-1,.64,.34,.21)
   ball(fish,yellow,-.61,1.9,-1,.22,.36,.09)
   ball(fish,navy,.32,2,-.8,.057)
  }else if(i===10){
   const g=spot(26,-25)
   box(g,blue,0,.55,0,1,1,1)
   box(g,yellow,0,.55,0,.15,1.1,1.05)
   flower(g,0,1.13,0,rose,.37)
  }else if(i===13)spot(-36,1)
  const shine=group(root)
  if(i===13){
   for(let k=0;k<5;k++){
    const ray=group(shine);ray.rotation.z=k*2*pi/5
    cyl(ray,yellow,0,.57,0,.47,1.23,.025)
   }
  }else ring(shine,yellow,0,0,0,1.19,.097).rotation.x=pi/2
  return {root,spots,items,shine}
 }
 const gear=[{},{}]
 function dress(j,i){
  const kit=gear[j]
  if(i===1&&!kit.unicorn){
   const p=pet(0,0,0);p.tag.remove();p.crown.visible=false
   kit.unicorn=p
  }
  if(i===14&&!kit.sack){
   const g=kit.sack=group(world)
   cyl(g,0xc79558,0,.43,0,.46,.83,.55)
   cyl(g,cream,0,.8,0,.544,.09)
   bake(g)
  }
 }
 function leave(j){
  const a=active[j]
  if(!a)return
  active[j]=null
  const {unicorn,sack}=gear[j]
  if(unicorn)unicorn.root.visible=false
  if(sack)sack.visible=false
  if(a.ride?.j===j){
   a.ride=null
   const swing=a.items[1]
   swing.rotation.x=0;swing.position.copy(a.spots[1])
  }
  if(active.includes(a))return
  a.root.visible=false;a.items.forEach(o=>o.visible=false)
  for(const id of a.ids){
   walkers[id].pos.copy(roles.get(id).home);roles.delete(id)
   models[id].seat.scale.setScalar(1)
  }
  flames.visible=true
 }
 function start(i,j){
  if(active[j]?.i===i)return
  leave(j);dress(j,i)
  const other=active[1-j],m=medal[i]
  if(other?.i===i)active[j]=other
  else{
   if(!props.has(i))props.set(i,makeProps(i))
   const a=active[j]={...props.get(i),i,m,n:0,ids:[],until:0,turn:0}
   a.root.visible=true;a.items.forEach(o=>o.visible=true)
   if(i===0||i===3||i===13){
    for(const p of a.spots){
     const id=models.findIndex((_,k)=>!party().includes(k)&&available(k)&&!roles.has(k))
     a.ids.push(id)
     roles.set(id,{home:walkers[id].pos.clone(),goal:p.clone(),hide:i===0,star:i===13})
     walkers[id].pos.copy(p)
    }
   }
   if(i===10){data.birthday=party()[j];say('🎂 Parabéns, '+girls[data.birthday]+'!')}
  }
  speak(cues[m]);chime(660)
 }
 function score(a){
  chime(587+a.n*72);a.n++
  if(a.n<goals[a.m])return
  data.medals[a.m]=(data.medals[a.m]||0)+1;save()
  const prize=data.medals[a.m]===1?'🎁 Novo prêmio • '+prizes[a.m]:null
  say(prize||'🏅 '+list[a.m][1]+'!');chime(880,.18);chime(1175,.38)
  active.forEach((v,j)=>{if(v===a)leave(j)})
 }
 function target(j){
  const a=active[j]
  if(!a)return
  if(a.i===13||a.i===3)return walkers[a.ids[a.n%a.ids.length]].pos
  if(a.i===5)return a.spots[[0,3,2,1,2,0][a.n]]
  if(a.i===8||a.i===10)return
  return a.spots[a.n]
 }
 const snow=ball(world,white,0,0,0,.28)
 snow.visible=false
 function prompt(j){
  const a=active[j]
  if(!a)return
  const {i,m,n}=a,t=now(),goal=target(j)
  const near=!goal||dist(pos(j),goal)<(i===3?6:2.48)
  const action=(label,fn)=>[label+' '+n+'/'+goals[m],fn]
  const hint=()=>speak(cues[m])
  if(i===1||i===14)return action('⬆ Pular',()=>jump(j))
  if(i===8){
   if(!a.until)return action('🎣 Lançar',()=>{a.until=t+1.7;chime(382)})
   if(t<a.until)return action('🫧 Espere',hint)
   return action('✨ Puxar',()=>{
    data.catches??=[]
    const k=data.catches.length<5?data.catches.length:Math.floor(Math.random()*5)
    if(!data.catches.includes(k))data.catches.push(k)
    a.until=0;a.fish=t+1.4;say(['🐠','🐡','🐟','🦑','🦐'][k]+' '+data.catches.length+'/5');save();score(a)
   })
  }
  if(i===10)return [['🎵 '+girls[data.birthday],'🕯️ Soprar','🎁 Abrir'][n],()=>{
   if(!n){a.song=t;a.note=0}
   if(n===1)flames.visible=false
   score(a)
  },n===0]
  if(!near)return action(list[m][0]+' Siga a seta',hint)
  if(i===0)return action('🫣 Procurar',()=>{
   const id=a.ids[n];roles.get(id).hide=false;models[id].seat.scale.setScalar(1)
   walkers[id].dance=t+2;a.items[n].visible=false;say('Achei '+girls[id]+'!');score(a)
  })
  if(i===3)return action('❄️ Jogar',()=>{
   if(a.shot)return
   a.shot={t,from:pos(j).clone(),to:goal.clone()};chime(416)
  })
  if(i===4)return action(a.ride?'🎡 Viva!':'🎡 Brincar',()=>{
   if(!a.ride)a.ride={j,t,from:pos(j).clone()}
  })
  return action(list[m][0]+' '+list[m][1],hint)
 }
 function birthday(j){
  if(active[j]?.i!==10||active[j].n)return
  data.birthday=(data.birthday+1)%girls.length
  say('🎂 Parabéns, '+girls[data.birthday]+'!')
 }
 function frame(dt,t){
  landmark.rotate(t*.45)
  snow.visible=false
  const seen=new Set()
  active.forEach((a,j)=>{
   if(!a)return
   const {i,m,n,items,spots,ids}=a,p=pos(j),child=kid(j)
   if(dist(site(i).entry,p)>(i===8||i===10?5:17))return leave(j)
   const goal=target(j),d=goal?dist(p,goal):0
   if(i===1||i===14){
    const {unicorn,sack}=gear[j],o=i===1?unicorn.root:sack
    o.visible=true;o.position.copy(p);o.position.y=height(j);o.rotation.y=child.root.rotation.y
    if(i===1){
     child.seat.position.y+=1.25
     child.legs.forEach((leg,k)=>leg.position.x=sides[k]*.52)
     unicorn.feet.forEach((leg,k)=>leg.rotation.x=child.legs[k%2].rotation.x)
    }
    if(d<1.55&&(n===3||height(j)>.32)){items[n].visible=false;score(a);return}
   }
   if(seen.has(a))return
   seen.add(a)
   a.shine.visible=!!goal&&i!==13
   if(goal)a.shine.position.set(goal.x,.31+.06*Math.sin(t*6),goal.z)
   const closest=goal?Math.min(...active.map((v,k)=>v===a?dist(pos(k),goal):Infinity)):0
   if(i===2&&closest<2.35){items[n].visible=false;score(a)}
   if(i===3&&a.shot){
    const {from,to}=a.shot,u=clamp((t-a.shot.t)/.82)
    snow.visible=true;snow.position.lerpVectors(from,to,1-Math.abs(2*u-1));snow.position.y=1+1.37*Math.abs(Math.sin(u*2*pi))
    if(u>=.5)walkers[ids[n%3]].dance=t+.5
    if(u===1){a.shot=null;score(a)}
   }
   if(i===4&&a.ride){
    const {j:k,from}=a.ride
    if(active[k]!==a||dist(pos(k),from)>.6){
     items[1].rotation.x=0;items[1].position.copy(spots[1]);a.ride=null;return
    }
    const u=clamp((t-a.ride.t)/3.5),r=Math.sin(pi*u)
    const rider=kid(k),seat=rider.seat
    const dest=goal.clone(),blend=Math.min(1,r*6)
    if(!n){
     const angle=-pi/2+2*pi*u
     landmark.rotate(angle)
     dest.set(32+2.77*Math.cos(angle),3.49+2.77*Math.sin(angle),-63.57)
    }else if(n===1){
     const angle=.65*Math.sin(4*pi*u)
     dest.y=3.3-2.65*Math.cos(angle);dest.z+=2.65*Math.sin(angle)
     items[1].rotation.x=-angle
     items[1].position.z=goal.z+3.3*Math.sin(angle)
     items[1].position.y=3.3*(1-Math.cos(angle))
    }else if(n===2){
     dest.z+=(u-.5)*3;dest.y=2-1.85*u
    }else dest.y=.46+2*Math.abs(Math.sin(3*pi*u))
    dest.sub(pos(k)).applyQuaternion(rider.root.quaternion.clone().invert())
    seat.position.lerp(dest,blend)
    seat.rotation.z=.1*Math.sin(6*pi*u)
    if(u===1){a.ride=null;score(a)}
   }
   if(i===5){
    active.forEach((v,k)=>{
     if(v!==a)return
     kid(k).arms.forEach((arm,l)=>arm.rotation.z=sides[l]*(1.9+Math.sin(7*t)))
    })
    if(closest<1.18)score(a)
   }
   if(i===8){
    items[0].position.y=.24+.09*Math.sin(t*6)
    items[0].visible=!!a.until;items[1].visible=t<a.fish
    a.shine.visible=!!a.until&&t>=a.until;a.shine.position.set(-64,.37,-34)
    if(a.shine.visible&&!a.alert){chime(940);a.alert=true}
    if(!a.until)a.alert=false
   }
   if(i===10){
    items[0].visible=n===2
    if(a.note<tune.length&&t-a.song>=a.note*.22)chime(392*2**(tune[a.note++]/12))
   }
   if(i===13){
    a.shine.visible=true;a.shine.position.y=2.6;a.shine.scale.setScalar(.42)
    const role=roles.get(ids[0])
    if(dist(goal,role.goal)<.5||t>a.turn){
     role.goal=clearWalls(vec(-32+5*Math.cos(t),2+4*Math.sin(t)));a.turn=t+2.8
    }
    if(closest<1.94&&t>a.until){a.until=t+1.6;a.turn=0;score(a)}
   }
  })
 }
 return {list,birthday,park:landmark.base,start,leave,frame,prompt,target,role:id=>roles.get(id),
  casting:j=>active[j]?.i===8&&active[j].until?active[j].items[0].position:null,
  progress(j){const a=active[j];if(a)return [list[a.m][0],list[a.m][1],a.n,goals[a.m],cues[a.m]]},
  has:(j,i)=>!!active[j]&&(i===undefined||active[j].i===i),
  reset(){leave(0);leave(1);snow.visible=false},
  get dancing(){return active.some(a=>a?.i===10&&a.note<tune.length)}}
}
