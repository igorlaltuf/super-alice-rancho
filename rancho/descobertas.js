// A trail ends at the next waypoint, so it never points past the next bend.
export function footprints({world,group,ball,bake}){
 return [0,1].map(j=>{
  const root=group(world),color=j?0x1961dc:0xe63379
  const sole=group(root)
  for(const [z,w,d] of [[-.13,.105,.095],[.066,.13,.152]]){
   ball(sole,0xffffff,0,0,z,w+.034,.016,d+.03)
   ball(sole,color,0,.018,z,w,.018,d)
  }
  bake(sole)
  const prints=Array.from({length:8},(_,i)=>{
   const p=i?sole.clone():sole
   if(i)root.add(p)
   p.rotation.y=i%2?.13:-.13
   return p
  })
  const hide=()=>root.visible=false
  hide()
  function draw(pos,goal,time){
   if(!goal)return hide()
   const dx=goal.x-pos.x,dz=goal.z-pos.z,d=Math.hypot(dx,dz)
   root.visible=d>1
   root.position.set(pos.x,.23,pos.z)
   root.rotation.y=Math.atan2(dx,dz)
   prints.forEach((p,i)=>{
    const z=1+i*.73
    p.visible=z<d
    if(!p.visible)return
    p.position.set(i%2?.14:-.14,0,z)
    p.scale.setScalar(1+.22*Math.max(0,Math.sin(5*time-i*.85)))
   })
  }
  return {draw,hide}
 })
}

export function stickerAlbum({$,data,save,beginBook,card,launch,guide,stopRoute,party,posOf,withinReach,
 places,stops,pets,names,petIcons,resident,trackPet,zoo,cast,yard,lagoon,rink,rinkCenter,say,chime,horse}){
 const icons=['🏡','🌲','🏘️','🌻','🧺','🏖️','🗼','🐚','🏴‍☠️','🌊','🏔️','🦋','🦸','🦁','🎣','🌳','🌙','🎡','⚽','🌾','🌲','🏫']
 const location=[...stops.slice(0,9),[17,37],...stops.slice(9,19),[0,-9],stops[19]]
 const destinations=places.map((name,i)=>['place'+i,icons[i],name,()=>location[i]])
 destinations.push(['rink','⛸️','Pista de patinação',()=>rinkCenter])
 const at=p=>[p.x,p.z]
 const animals=names.map((name,i)=>['pet'+i,petIcons[i],name,null,j=>trackPet(i,j)])
 zoo.forEach(({voice,g},i)=>animals.push(['zoo'+i,['🦁','🦒','🐘'][i],cast[voice][0],()=>at(g.position)]))
 yard.animals.forEach(({dog,root},i)=>animals.push(['yard'+i,dog?'🐶':'🐔',dog?'Cachorro':'Galinha',()=>at(root.position)]))
 animals.push(['rudolf','🦌','Rudolf',()=>[75.3,-62]],['dolphin','🐬','Golfinho',()=>at(lagoon.dolphins[0].g.position)],
  ['kraken','🐙','Kraken',()=>at(lagoon.kraken.position)])
 const awards=[['iceDance','💞','Dupla no gelo',()=>rinkCenter]]
 const groups=[['Lugares',destinations],['Animais',animals],['Brincadeiras',awards]]
 const total=destinations.length+animals.length+awards.length
 let next=-1
 function reset(){
  next=-1
  data.stickers??={}
  pets.forEach(({i})=>{if(resident(i)&&(data.care[i]||i!==horse||data.horseReady))data.stickers['pet'+i]=true})
  for(const i of data.safari)data.stickers['zoo'+i]=true
  if(data.rudolf)data.stickers.rudolf=true
  if(data.krakenFriend)data.stickers.kraken=true
 }
 function collect(key){
  if(data.stickers[key])return false
  data.stickers[key]=true
  return true
 }
 function frame(time,region,second){
  if(time<next)return
  next=time+.24
  let changed=false
  const discover=key=>{if(collect(key))changed=true}
  party().forEach((_,j)=>{
   const pos=posOf(j)
   discover('place'+(j?second:region))
   if(rink.inside(pos))discover('rink')
   for(const {i,root} of pets)if(root.visible&&withinReach(j,root.position))discover('pet'+i)
   zoo.forEach(({g},i)=>{if(withinReach(j,g.position))discover('zoo'+i)})
   yard.animals.forEach(({root},i)=>{if(withinReach(j,root.position))discover('yard'+i)})
   if(withinReach(j,{x:75.3,z:-62}))discover('rudolf')
   if(lagoon.dolphins.some(({g})=>withinReach(j,g.position)))discover('dolphin')
   if(withinReach(j,lagoon.kraken.position))discover('kraken')
  })
  if(changed)save()
 }
 function open(j=0){
  const count=Object.keys(data.stickers).length
  beginBook('Álbum de figurinhas • '+count+'/'+total,'Visite os lugares e chegue perto dos animais. Toque numa figurinha para ver o caminho.')
  for(const [title,items] of groups){
   const heading=document.createElement('strong')
   heading.className='wide'
   heading.textContent=title+' • '+items.filter(([id])=>data.stickers[id]).length+'/'+items.length
   $('cards').append(heading)
   for(const [id,icon,name,coords,find] of items){
    const owned=data.stickers[id]
    const b=card(icon,name,launch(()=>{
     if(find)return find(j)
     stopRoute(j)
     guide(j,...coords(),name,id==='iceDance'?'rink':id)
    }),id==='iceDance'&&!owned?'Patinem em dupla':owned?'✓ Colecionei':'Procurar')
    b.className='sticker'+(owned?' collected':'')
   }
  }
 }
 function dancePrize(){
  const first=collect('iceDance')
  if(first)save()
  say(first?'💞 Figurinha nova • Dupla no gelo!':'✨ Que dança linda!')
  chime(1046,.3)
  return first
 }
 return {reset,frame,open,dancePrize}
}
