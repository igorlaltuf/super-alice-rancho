export function ranchLife({T,$,world,group,ball,cyl,box,ring,bake,flower,wall,pathsByHeight,data,save,names,pets,petIcons,castPets,cast,resident,nearPet,trackPet,beginBook,launch,card,refresh,chime,say,warp}){
 const defaults=[...names],white=0xfffaf0,wood=0x995638,pink=0xff659c
 const accessories=pets.map(({body,head,feet})=>{
  const bow=group(head,-.4,.47,.42)
  for(const s of [-1,1])ball(bow,pink,s*.145,0,0,.17,.128,.086)
  ball(bow,0xffcc38,0,0,.073,.09)
  const cap=group(head,0,.61,0)
  ball(cap,0x5c58b9,0,0,0,.53,.24,.45)
  ball(cap,0x74c7ff,0,-.051,.365,.42,.043,.31)
  const saddle=group(body,0,1.38,-.25)
  for(const s of [-1,1])box(saddle,0xff944b,.62*s,-.29,0,.084,.59,.72,.04)
  box(saddle,wood,0,0,0,1.21,.13,.72,.06)
  box(saddle,wood,0,.1,-.31,.94,.27,.12,.05)
  const band=group(feet[0],0,-.3,0)
  cyl(band,white,0,0,0,.195,.24)
  for(const k of [0,1])box(band,pink,0,0,.196,k?.144:.05,k?.05:.144,.024)
  const fur=[]
  for(const part of [body,head,...feet]){
   const attr=part.children[0].geometry.attributes.color
   fur.push({attr,original:attr.array.slice()})
  }
  for(const obj of [bow,cap,saddle,band]){bake(obj);obj.visible=false}
  return {bow,cap,saddle,band,fur}
 })
 const safeName=s=>String(s||'').replace(/[^\p{L}\p{M}0-9 -]/gu,'').trim().slice(0,18)
 const colors=[null,0xfa7299,0x75c5ff,0xad88fa,0xffc552,0x63deae]
 function apply(i){
  const prefs=data.petLooks?.[i]||{},a=accessories[i]
  names[i]=safeName(prefs.name)||defaults[i]
  cast[castPets[i]][0]=names[i]
  a.bow.visible=prefs.hat===1;a.cap.visible=prefs.hat===2;a.saddle.visible=!!prefs.saddle
  a.band.visible=!!prefs.band
  for(const {attr,original} of a.fur){
   attr.array.set(original)
   if(colors[prefs.color]){
    const color=new T.Color(colors[prefs.color])
    for(let k=0;k<attr.count;k++){
     const v=k*3
     if(Math.max(...original.subarray(v,v+3))>.16)attr.setXYZ(k,color.r*.76+original[v]*.24,color.g*.76+original[v+1]*.24,color.b*.76+original[v+2]*.24)
    }
   }
   attr.needsUpdate=true
  }
 }
 function style(i){
  data.petLooks??={}
  const a=data.petLooks[i]??={}
  beginBook('Meu amigo • '+names[i],'Dê um apelido e escolha a cor e os acessórios.')
  const row=document.createElement('div'),input=document.createElement('input')
  row.className='wide petName';input.maxLength=18;input.placeholder=defaults[i];input.value=names[i];input.ariaLabel='Nome do animal'
  row.append(input);$('cards').append(row)
  function change(key,val){a[key]=val;apply(i);save();refresh();style(i);chime(784)}
  const rename=card('✏️','Salvar nome',()=>change('name',safeName(input.value)))
  row.append(rename)
  input.onkeydown=e=>{if(e.key==='Enter')rename.click();if(e.key!=='Escape')e.stopPropagation()}
  ;['🐾 Original','🌸 Rosa','💎 Azul','🍇 Lilás','🌻 Amarelo','🍐 Verde'].forEach((s,k)=>{
   const [icon,label]=s.split(' ')
   card(icon,label,()=>change('color',k),(a.color||0)===k?'✓':'')
  })
  card('🎀','Laço',()=>change('hat',a.hat===1?0:1),a.hat===1?'Tirar':'Colocar')
  card('🧢','Boné',()=>change('hat',a.hat===2?0:2),a.hat===2?'Tirar':'Colocar')
  card('🐴','Sela',()=>change('saddle',!a.saddle),a.saddle?'Tirar':'Colocar')
  card('✅','Pronto',()=>$('book').close())
 }
 function list(j,vet=false){
  beginBook(vet?'Clínica veterinária':'Meus animais',vet?'Chegue perto do bichinho para examinar.':'Escolha um amigo do rancho para personalizar.')
  for(const {i} of pets){
   const owned=resident(i),near=nearPet(i,j)
   card(petIcons[i],names[i],!owned||vet&&!near?launch(()=>trackPet(i,j)):()=>vet?clinic(j,i):style(i),!owned?'Encontrar':vet?near?'Examinar':'Procurar':'Personalizar')
  }
 }
 function clinic(j,i,step=0){
  if(!nearPet(i,j))return list(j,true)
  data.petLooks??={}
  const a=data.petLooks[i]??={}
  const tasks=[['🩺','Ouvir o coração'],['🔎','Ver a patinha'],['🩹','Colocar curativo'],['💗','Dar carinho']]
  beginBook('Veterinária • '+names[i],['Vamos ouvir o coração?','Tum, tum! E a patinha?','Uma pequena marquinha. Vamos cuidar?','Falta um carinho!'][step],step===0?'vetIntro':null)
  card(...tasks[step],()=>{
   if(!step){chime(196);chime(164,.18)}
   else chime(660)
   if(step===2){a.band=true;apply(i);save()}
   if(step<3)return clinic(j,i,step+1)
   $('book').close();a.visits=(a.visits||0)+1;save();say('💗 '+names[i]+' está feliz!');chime(988,.24)
  },'❤️'.repeat(step+1),true)
  if(!step&&a.band)card('🐾','Tirar curativo',launch(()=>{a.band=false;apply(i);save()}))
 }
 // Fixed plots leave paths, doors and animal feeding spots clear.
 const plots=[[-11,3],[-6,1],[1,7],[8,3],[-7,9],[8,9]]
 const items=[['🌷','Flores'],['🪑','Banco'],['🏠','Casinha'],['🌳','Balanço'],['⛲','Fonte']]
 const slots=plots.map(([x,z])=>items.map((_,id)=>{
  const g=group(world,x,0,z)
  if(id===0)for(let n=0;n<9;n++)flower(g,n%3*.47-.47,.13,Math.floor(n/3)*.4-.4,[pink,0xffda36,white][n%3],.43)
  if(id===1){
   box(g,wood,0,.55,0,1.94,.14,.72);box(g,0x65b3ab,0,1,-.3,1.94,.64,.1)
   for(const s of [-1,1])box(g,wood,s*.68,.26,0,.16,.52,.64)
  }
  if(id===2){
   box(g,0xffc359,0,.65,0,1.7,1.3,1.42);box(g,0x673535,0,.47,.725,.78,.94,.06)
   for(const s of [-1,1])box(g,0xfb6262,s*.48,1.55,0,1.26,.15,1.8).rotation.z=-s*.52
  }
  if(id===3){
   for(const s of [-1,1]){
    cyl(g,wood,s*.93,1.34,0,.09,2.68)
    cyl(g,white,s*.52,1.68,0,.036,1.79)
   }
   box(g,wood,0,2.65,0,2.31,.19,.19);box(g,pink,0,.78,0,1.24,.16,.58)
  }
  if(id===4){
   cyl(g,white,0,.21,0,.89,.38);cyl(g,0x47cefa,0,.42,0,.8,.086)
   cyl(g,white,0,.77,0,.18,.7);cyl(g,0x6bcdff,0,1.2,0,.19,.53,.48)
   ball(g,white,0,1.5,0,.23)
  }
  bake(g);g.visible=false
  if(id)wall(x,z,1.8,id===2||id===4?1.54:.69,id===3?2.7:1.7,g)
  return g
 }))
 function display(){
  slots.forEach((slot,k)=>slot.forEach((g,n)=>g.visible=data.garden?.[k]===n))
  pathsByHeight.clear()
 }
 function decorate(j){
  beginBook('Decorar o rancho','Escolha uma peça e depois um lugar. Você pode trocar quando quiser.','decorIntro')
  for(const [id,[icon,name]] of [...items,['🧺','Guardar']].entries())card(icon,name,()=>{
   beginBook(icon+' '+name,'Onde no rancho?')
   plots.forEach(([x,z],k)=>{
    const old=items[data.garden?.[k]]
    card(old?.[0]||'🌱',['Oeste','Jardim','Centro','Leste','Sul esquerdo','Sul direito'][k],launch(()=>{
     data.garden??={};data.garden[k]=id===items.length?-1:id;display()
     warp(j,x,z+2.4,'Jardim do rancho')
    }),old?.[1]||'Livre')
   })
  })
 }
 return {list,style,clinic,decorate,reset(){pets.forEach(({i})=>apply(i));display()}}
}
