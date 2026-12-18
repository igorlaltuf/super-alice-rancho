// All sounds are synthesized locally, including the percussion in duet mode.
const palette=['#ff7e96','#ffaf68','#ffdc57','#8de47f','#59ded0','#78caff','#bfa2ff','#ff99d2']
const instruments=['🎹 Piano','🎸 Violão','🪈 Flauta','🌈 Xilofone','🥁 Bateria']
const songs=[
 ['⭐ Brilha, Brilha','1155665 4433221 5544332 5544332 1155665 4433221'],
 ['🦋 Borboletinha','55335533 5544321 22442244 5544321'],
 ['🎡 Ciranda, Cirandinha','55556543 44445432 33334321 2254321'],
 ['🔔 Frère Jacques','1231 1231 345 345 565431 565431 151 151']
].map(([name,notes])=>[name,notes.replaceAll(' ','')])
export function play(ac,i,type){
 if(!ac)return
 const now=ac.currentTime,f=261.626*2**([0,2,4,5,7,9,11,12][i]/12)
 function tone(freq,volume,length,wave='sine',end=0){
  const o=ac.createOscillator(),g=ac.createGain()
  o.type=wave;o.frequency.setValueAtTime(freq,now)
  if(end)o.frequency.exponentialRampToValueAtTime(end,now+length*.64)
  g.gain.setValueAtTime(0,now)
  g.gain.linearRampToValueAtTime(volume,now+.008)
  g.gain.exponentialRampToValueAtTime(.0001,now+length)
  o.connect(g);g.connect(ac.destination);o.start();o.stop(now+length)
 }
 if(type===4){
  const drum=i%4
  tone([156,330,750,210][drum],.16,.34,'sine',[43,142,310,88][drum])
  if(drum===1||drum===2){
   const n=ac.createBuffer(1,Math.ceil(ac.sampleRate*.17),ac.sampleRate),a=n.getChannelData(0)
   for(let j=0;j<a.length;j++)a[j]=(Math.random()-.5)*.36*Math.exp(-j/a.length*6)
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter()
   filter.type='highpass';filter.frequency.value=drum===1?1600:6500
   src.buffer=n;src.connect(filter);filter.connect(ac.destination);src.start()
  }
 }else if(type===1){tone(f/2,.15,1.15,'triangle');tone(f*1.5,.052,.32)}
 else if(type===2){tone(f*2,.095,1.4);tone(f*2.008,.053,1.2)}
 else if(type===3){tone(f*2,.15,.51);tone(f*6.02,.05,.16)}
 else{tone(f,.15,1.7);tone(f*2,.048,.89);tone(f*3,.025,.32)}
}

function applause(ac){
 if(!ac)return
 const noise=ac.createBuffer(1,Math.floor(ac.sampleRate*1.28),ac.sampleRate)
 const a=noise.getChannelData(0)
 for(let i=0;i<90;i++){
  const offset=Math.floor(Math.random()*ac.sampleRate*1.1)
  for(let j=0;j<ac.sampleRate*.07;j++)
   a[offset+j]+=(Math.random()-.5)*.17*Math.exp(-j/(ac.sampleRate*.013))
 }
 const source=ac.createBufferSource(),filter=ac.createBiquadFilter()
 source.buffer=noise;filter.type='bandpass';filter.frequency.value=1320
 source.connect(filter);filter.connect(ac.destination);source.start(ac.currentTime+.12)
}

export function createVillage({$,data,save,speak,stopChat,audio,portrait,castSpell,hang,home}){
 const panel=$('village'),body=$('vBody'),title=$('vTitle'),hint=$('vHint')
 let keys=null
 function node(parent,tag,cls='',text=''){
  const o=document.createElement(tag);o.className=cls;o.textContent=text;parent.append(o);return o
 }
 function button(parent,label,fn,cls=''){
  const b=node(parent,'button',cls,label);b.onclick=fn;return b
 }
 const row=()=>node(body,'div','vRow')
 const scene=(cls='')=>node(body,'div','vScene '+cls)
 function page(name,tip,voice){
  keys=null;body.replaceChildren();panel.scrollTop=0
  title.textContent=name;hint.textContent=tip
  $('vBack').hidden=voice==='village'
  if(!panel.open)panel.showModal()
  speak(voice)
 }
 function reward(text){
  hint.textContent=text
  const ac=audio()
  play(ac,7,3)
  hint.animate([{transform:'scale(.94)'},{transform:'scale(1.04)'},{}],350)
 }
 const activities=[
  ['🎹','Instrumentos',()=>music(false)],['🎤','Show de talentos',()=>music(true)],
  ['🎨','Ateliê',art],['🧁','Confeitaria',bakery],['⛺','Acampamento',camp],
  ['🥚','Ovos misteriosos',eggs],['🌱','Horta mágica',garden],['🧪','Poções',potions]
 ]
 function menu(){
  page('Vila da Música','Escolha uma brincadeira','village')
  const grid=node(body,'div','vGrid')
  for(const [icon,label,fn] of activities){
   const b=button(grid,'',fn)
   node(b,'b','',icon);node(b,'span','',label)
  }
 }
 $('vBack').onclick=menu
 $('vClose').onclick=()=>panel.close()
 panel.onclose=()=>{keys=null;stopChat()}
 function music(show){
  page(show?'Show de talentos':'Piano arco-íris','',show?'talent':'playNotes')
  const modes=row(),instrumentsRow=row(),songsRow=row()
  const crowd=scene(show?'vCrowd vShow':'vCrowd'),pads=node(body,'div','vKeys'),drums=row()
  let type=0,mode=show?1:0,song=0,index=0
  const notes=[],friends=[]
  for(let i=0;i<5;i++){
   const kid=node(crowd,'span','vKid')
   kid.innerHTML=portrait((data.girl+i+1)%data.looks.length)
   if(show){
    kid.style.setProperty('--shirt',palette[i])
    node(kid,'b','vShirt')
   }
   friends.push(kid)
  }
  const target=()=>Number(songs[song][1][index])-1
  function mark(){
   notes.forEach((b,i)=>b.classList.toggle('vGlow',mode===2&&target()===i))
   hint.textContent=mode===0?'Toque nas cores ou use A S D F G H J K':mode===3?'Piano • A S D F G H J K   🥁   Bateria • 1 2 3 4':
    (mode===1?'Toque em qualquer tecla':'Siga a luz')+'   '+index+' / '+songs[song][1].length
  }
  function choose(){
   index=0
   ;[modes,instrumentsRow,songsRow].forEach((r,k)=>Array.from(r.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===[mode,type,song][k])))
   songsRow.hidden=mode===0||mode===3;drums.hidden=mode!==3
   instrumentsRow.lastChild.disabled=mode===3
   mark()
  }
  ;['🎶 Livre','🪄 Mágico','💡 Aprender','👫 Dupla'].forEach((name,i)=>button(modes,name,()=>{
   mode=i;if(i===3)type=0
   choose();speak(['playNotes','magicNotes','learnNotes','duetNotes'][i])
  }))
  instruments.forEach((name,i)=>button(instrumentsRow,name,()=>{type=i;choose();play(audio(),0,type)}))
  songs.forEach(([name],i)=>button(songsRow,name,()=>{song=i;choose()}))
  function strike(i,drum=false){
   const follow=mode===1||mode===2
   if(mode===1)i=target()
   const b=drum?drums.children[i]:notes[i]
   if(!b)return
   if(!$('speech').hidden)stopChat()
   play(audio(),i,drum?4:type)
   b.animate([{transform:'translateY(6px)',filter:'brightness(1.5)'},{}],230)
   friends.forEach((kid,k)=>kid.animate([{transform:'translateY(0)'},{transform:'translateY(-13px) rotate('+(k%2?15:-15)+'deg)'},{}],280+k*32))
   if(follow&&i===target())index++
   if(follow&&index===songs[song][1].length){
    index=0;mark()
    if(show)applause(audio())
    data.shows=(data.shows||0)+1;save()
    hint.textContent='👏 Bravo! '+songs[song][0]+' • ⭐ '+data.shows
    friends.forEach(kid=>kid.animate([{}, {transform:'translateY(-16px) scale(1.16)'},{}],{duration:310,iterations:4}))
    for(let n=0;n<14;n++){
     const clap=node(crowd,'i','','👏')
     clap.style.left=(n*37%94)+'%'
     clap.animate([{transform:'translateY(40px)'},{transform:'translateY(-55px)',opacity:0}],{duration:800,delay:n*48,fill:'both'}).onfinish=()=>clap.remove()
    }
   }else mark()
  }
  function pad(parent,label,i,drum=false){
   const hit=()=>strike(i,drum),b=button(parent,label,e=>{if(!e.detail)hit()})
   b.onpointerdown=e=>{e.preventDefault();hit()}
   b.style.background=palette[i]
   return b
  }
  const letters='ASDFGHJK'
  ;['Dó','Ré','Mi','Fá','Sol','Lá','Si','Dó'].forEach((n,i)=>{
   const b=pad(pads,n,i);node(b,'small','',letters[i]);notes.push(b)
  })
  for(let i=0;i<4;i++)pad(drums,'🥁 '+(i+1),i,true)
  keys=e=>{
   const i=letters.indexOf(e.key.toUpperCase())
   if(mode===3&&/^[1-4]$/.test(e.key))strike(Number(e.key)-1,true)
   else if(mode===1&&(/^(Key|Digit|Numpad)/.test(e.code)||e.code==='Space'))strike(0)
   else if(i>=0)strike(i)
   else return false
   return true
  }
  choose()
 }
 function art(){
  page('Ateliê de pintura','Desenhe e pendure sua obra na Casa da Alice.','artTime')
  const canvas=node(body,'canvas','vCanvas'),ctx=canvas.getContext('2d')
  canvas.width=480;canvas.height=290
  function clear(){ctx.fillStyle='#fff';ctx.fillRect(0,0,480,290)}
  clear()
  let color='#683fc9',painting=false
  if(data.art){
   const img=new Image()
   img.onload=()=>{if(!painting)ctx.drawImage(img,0,0)}
   img.src=data.art
  }
  function draw(e){
   const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*480/r.width,y=(e.clientY-r.top)*290/r.height
   if(e.type==='pointerdown'){
    painting=true;canvas.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(x,y)
   }else if(!canvas.hasPointerCapture(e.pointerId))return
   ctx.lineWidth=color==='#fff'?29:10;ctx.strokeStyle=color;ctx.lineCap=ctx.lineJoin='round'
   ctx.lineTo(x+.01,y);ctx.stroke()
  }
  canvas.onpointerdown=canvas.onpointermove=draw
  canvas.onpointerup=e=>{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)}
  const colors=row(),tools=row()
  ;['#683fc9','#ed304d','#ff8b1a','#ffcf00','#259e60','#138aee','#f975bd','#4b2a30','#fff'].forEach((c,i)=>{
   const b=button(colors,i===8?'🧽':'',()=>{
    color=c;for(const o of colors.children)o.setAttribute('aria-pressed',o===b)
   },'vColor')
   b.style.background=c;b.ariaLabel=['Roxo','Vermelho','Laranja','Amarelo','Verde','Azul','Rosa','Marrom','Borracha'][i]
   if(!i)b.click()
  })
  button(tools,'🗑️ Limpar',()=>{painting=true;clear()})
  button(tools,'🖼️ Pendurar',()=>{
   data.art=canvas.toDataURL();save();hang();panel.close();home()
  })
 }
 function bakery(){
  page('Confeitaria','Qual doce vamos fazer?','cakeTime')
  const plate=scene(),controls=row()
  let step=0
  const cake=node(plate,'div','vCake')
  const options=[['🧁 Bolinho','🎂 Bolo'],['🍫 Chocolate','🍓 Morango','🍋 Limão'],['🍒','🌸','🍬','🌈']]
  function next(){
   controls.replaceChildren()
   options[step].forEach((item,i)=>button(controls,item,()=>{
    if(step===0){cake.textContent=i?'🎂':'🧁';hint.textContent='Escolha a cobertura'}
    if(step===1){
     const icing=node(cake,'span');icing.style.background=['#743828','#ff91bc','#ffe664'][i]
     hint.textContent='Enfeite seu doce!'
    }
    if(step===2){
     node(cake,'b','',item.repeat(3));controls.replaceChildren()
     button(controls,'🍽️ Servir',()=>{
      cake.textContent='😋';reward('Que delícia!');controls.replaceChildren();button(controls,'Mais um!',bakery)
     })
    }else{step++;next()}
   }))
  }
  next()
 }
 function camp(){
  page('Acampamento','Escolha sua barraca','campTime')
  const sky=scene('vNight'),controls=row()
  const tent=node(sky,'div','vTent'),fire=node(sky,'div','vFire')
  ;['⛺','🏕️'].forEach(icon=>button(controls,icon,()=>{
   tent.textContent=icon;fire.textContent='🔥';controls.replaceChildren();hint.textContent='Vamos assar um marshmallow!'
   button(controls,'🍡 Assar',()=>{
    controls.replaceChildren()
    const stick=node(sky,'span','vStick','🍡')
    stick.animate([{transform:'translateY(-42px)'},{transform:'rotate(-35deg)',filter:'sepia(1)'}],{duration:1200,fill:'forwards'})
    hint.textContent='Encontre as cinco estrelas!'
    let found=0
    for(let i=0;i<5;i++){
     const star=button(sky,'☆',()=>{
      star.disabled=true;star.textContent='⭐';play(audio(),found++,3)
      if(found===5){reward('Uma noite estrelada!');button(controls,'Acampar de novo',camp)}
     },'vStar')
     star.style.left=4+i*19+'%';star.style.top=i%2?'26%':'4%'
    }
   })
  }))
 }
 function eggs(){
  page('Ovos misteriosos','Escolha um ovo e faça carinho nele!','rareTime')
  const nest=scene(),controls=row(),creatures=['🦄','🐉','🦕','🦖','🦚','🦩']
  const album=node(body,'div','vRow')
  function showAlbum(){album.textContent=creatures.map((c,i)=>data.rare?.includes(i)?c:'❔').join(' ')}
  showAlbum()
  for(let i=0;i<3;i++){
   let count=0
   const egg=button(nest,'🥚',()=>{
    if(!count)nest.replaceChildren(egg)
    count++;hint.textContent='💗'.repeat(count)
    egg.animate([{transform:'rotate(-16deg)'},{transform:'rotate(16deg)'},{}],240);play(audio(),count,3)
    if(count<4)return
    data.rare??=[]
    const remaining=creatures.map((_,j)=>j).filter(j=>!data.rare.includes(j))
    const id=remaining.length?remaining[Math.floor(Math.random()*remaining.length)]:i
    if(!data.rare.includes(id))data.rare.push(id)
    save();showAlbum();nest.textContent=creatures[id];reward('Nasceu! Veja seu álbum.')
    button(controls,'Mais um ovo',eggs)
   },'vEgg')
   egg.style.filter='hue-rotate('+i*115+'deg)'
  }
 }
 function garden(){
  page('Horta mágica','O que vamos plantar?','gardenTime')
  const plot=scene('vGrass'),controls=row()
  plot.textContent='🪴'
  ;['🍓','🍉','🍍','🍇'].forEach(f=>button(controls,f,()=>{
   plot.textContent='🌱';controls.replaceChildren();hint.textContent='Dê água à plantinha!'
   let n=0
   const water=button(controls,'💦 Regar',()=>{
    plot.textContent=['🌿','🌻',f][n++];play(audio(),n,3)
    plot.animate([{transform:'scale(.91)'},{}],310)
    if(n===3){
     plot.style.fontSize='min(32vw,148px)';water.remove();hint.textContent='Uma fruta gigante!'
     button(controls,'🧺 Colher',()=>{
      data.harvest=(data.harvest||0)+1;save();plot.textContent='🧺';reward('Frutas colhidas • '+data.harvest)
      controls.replaceChildren();button(controls,'Plantar de novo',garden)
     })
    }
   })
  }))
 }
 function potions(){
  page('Poções mágicas','Escolha dois ingredientes para o caldeirão.','mixTime')
  const pot=scene(),controls=row(),chosen=[]
  pot.textContent='⚗️'
  ;['🌺','🍄','🌙'].forEach((icon,i)=>button(controls,icon,()=>{
   chosen.push(i);pot.textContent+=icon
   if(chosen.length===2){
    controls.replaceChildren()
    const effect=(chosen[0]+chosen[1])%3
    button(controls,'✨ Misturar',()=>{panel.close();castSpell(effect)})
   }
  }))
 }
 return {menu,key:e=>keys?.(e)}
}
