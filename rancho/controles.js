// Physical key names are translated only in the world. Dialogs and the piano
// keep their native keyboard navigation.
const defaults=()=>({keys:{},sensitivity:100,size:100,map:false})
const store='jardim-controles-v1'
export function controls({$,beginBook,card,duo,clearInput,canPlay,options,resetCamera,refresh}){
 const cfg=defaults()
 try{Object.assign(cfg,JSON.parse(localStorage.getItem(store)))}catch{}
 function apply(){
  document.body.style.setProperty('--touchSize',cfg.size/100)
  try{localStorage.setItem(store,JSON.stringify(cfg))}catch{}
 }
 apply()
 const code=key=>cfg.keys[key]||key
 const physical=key=>Object.keys(cfg.keys).find(k=>cfg.keys[k]===key)||key
 const names={ArrowUp:'↑',ArrowLeft:'←',ArrowRight:'→',ArrowDown:'↓',ShiftLeft:'Shift esq.',ShiftRight:'Shift dir.',Space:'Espaço'}
 const caption=key=>names[physical(key)]||physical(key).replace(/^(Key|Digit)/,'')
 function toggleMap(){cfg.map=!cfg.map;apply();refresh()}
 const bindings=[
  ['Andar ↑','ArrowUp','KeyW','Analógico'],['Andar ←','ArrowLeft','KeyA','Analógico'],
  ['Andar ↓','ArrowDown','KeyS','Analógico'],['Andar →','ArrowRight','KeyD','Analógico'],
  ['Interagir','KeyE','KeyF','A'],['Correr','ShiftRight','ShiftLeft','LT / L2'],
  ['Pular','Space','KeyX','RB / R1'],['Brincar','KeyI','KeyU','Select / View'],
  ['Dançar','KeyT','KeyY','Brincar'],['Soltar pum','KeyP','KeyH','Brincar'],
  ['Transporte','KeyB','KeyG','LB / L1'],['Trocar item','KeyQ','KeyZ','R3'],
  ['Usar item','Digit1','Digit2','RT / R2'],['Lançar gelo','KeyL','KeyN','L3'],
  ['Ouvir missão','KeyO','Digit0','Segurar Y'],['Mapa','KeyM',null,'X / □'],
  ['Menu','KeyV',null,'Start'],['Centralizar','Home',null,'Segurar R3'],
  ['Montar ou descer','KeyR',null,'LB / L1'],['Trem','KeyJ',null,'Na estação']
 ]
 let pending=null
 function cancelEdit(){
  if(!pending)return
  pending.button.textContent=caption(pending.id)
  pending.button.classList.remove('listening')
  pending=null
 }
 $('book').addEventListener('close',cancelEdit)
 function capture(e){
  if(!pending?.button.isConnected){cancelEdit();return false}
  e.preventDefault()
  if(e.code==='Escape'){cancelEdit();return true}
  if(!/^(Key[A-Z]|Digit\d|Arrow(Left|Right|Up|Down)|Shift(Left|Right)|Space|Home|Numpad\d|Comma|Period|Slash|Semicolon|Minus|Equal)$/.test(e.code)){
   $('intro7').textContent='Use uma letra, número, seta, espaço ou Shift.'
   return true
  }
  const id=pending.id,prev=physical(id),other=code(e.code)
  // Swap bindings so another child never loses an action.
  cfg.keys[prev]=other;cfg.keys[e.code]=id
  const top=$('book').scrollTop
  pending=null;apply();settings()
  $('book').scrollTop=top
  $('intro7').textContent=prev===e.code?'Tecla mantida.':'Tecla salva! Se já estava em uso, as duas foram trocadas.'
  return true
 }
 function settings(){
  cancelEdit()
  beginBook('Comandos','Toque numa tecla para trocar. Esc cancela a troca.')
  const box=$('cards')
  for(const [key,label,min,max,step] of [['sensitivity','Giro da câmera',40,180,10],['size','Botões de toque',85,120,5]]){
   const row=document.createElement('div'),text=document.createElement('strong')
   row.className='setting wide'
   const update=()=>text.textContent=label+' • '+cfg[key]+'%'
   for(const dir of [-1,1]){
    const b=document.createElement('button')
    b.textContent=dir<0?'−':'+'
    b.ariaLabel=(dir<0?'Diminuir ':'Aumentar ')+label
    b.onclick=()=>{cfg[key]=Math.min(max,Math.max(min,cfg[key]+dir*step));apply();update()}
    row.append(b)
    if(dir<0)row.append(text)
   }
   update();box.append(row)
  }
  card('🧭','Minimapa',()=>{toggleMap();settings()},cfg.map?'Ligado':'Desligado')
  card('↺','Restaurar padrões',()=>{Object.assign(cfg,defaults());apply();resetCamera();refresh();settings()})
  const info=document.createElement('small')
  info.className='wide';info.textContent='Segure Transporte ou Brincar para abrir a roda. No celular, segure a mochila para trocar o item. Gire a câmera arrastando com o botão direito, com o dedo ou com o analógico direito. Clique com o botão do meio para centralizar.'
  box.append(info)
  const table=document.createElement('table')
  table.className='commandList'
  const tr=table.createTHead().insertRow()
  for(const name of ['Ação',duo()?'J1':'Teclado',duo()?'J2':'Alternativa','Controle']){
   const th=document.createElement('th');th.textContent=name;tr.append(th)
  }
  const body=table.createTBody()
  for(const [label,k1,k2,pad] of bindings){
   const row=body.insertRow();row.insertCell().textContent=label
   const shared=!k2
   for(const id of shared?[k1]:[k1,k2]){
    const cell=row.insertCell()
    if(shared)cell.colSpan=2
    if(!duo()&&id===k2&&k2!=='ShiftLeft'&&!['KeyW','KeyA','KeyS','KeyD'].includes(k2)){
     cell.textContent='—';continue
    }
    const b=document.createElement('button')
    b.textContent=caption(id);b.ariaLabel=label+' '+b.textContent
    b.onclick=()=>{
     cancelEdit();pending={button:b,id}
     b.classList.add('listening');b.textContent='…'
     $('intro7').textContent='Pressione uma tecla para '+label.toLowerCase()+'.'
    }
    cell.append(b)
   }
   row.insertCell().textContent=pad
  }
  box.append(table)
  const help=document.createElement('small')
  help.className='wide';help.textContent='Esc abre o menu. A câmera e o minimapa acompanham cada tela na dupla.'
  box.append(help)
 }
 const dial=$('dial'),ring=$('dialRing'),holding=new Map()
 let owner=null,index=-1,buttons=[],entries=[]
 function select(i){
  buttons[index]?.classList.remove('chosen')
  index=i
  const b=buttons[index]
  if(!b)return
  b.classList.add('chosen')
  $('dialName').textContent=entries[index][1]
 }
 function choose(i){
  const entry=entries[i]
  if(!entry)return
  dismiss()
  entry[2]()
 }
 function dismiss(){
  owner=null;index=-1;buttons=[];entries=[]
  if(dial.open)dial.close()
 }
 function cancel(){
  for(const press of holding.values())clearTimeout(press.timer)
  holding.clear();dismiss()
 }
 function open(kind,j,token=null){
  if(dial.open||!canPlay(j))return
  const list=options(kind,j)
  if(!list.length)return
  clearInput()
  owner={j,token};entries=list;index=-1
  $('dialTitle').textContent=(duo()?'J'+(j+1)+' • ':'')+(kind==='ride'?'Transportes':'Brincar')
  $('dialName').textContent='Escolha'
  ring.replaceChildren()
  buttons=list.map(([icon,name],i)=>{
   const b=document.createElement('button'),a=i*2*Math.PI/list.length
   b.innerHTML=icon;b.title=name;b.ariaLabel=name
   b.style.left=50+41*Math.sin(a)+'%';b.style.top=50-41*Math.cos(a)+'%'
   b.onpointerenter=()=>select(i)
   b.onfocus=()=>select(i)
   b.onclick=()=>choose(i)
   ring.append(b);return b
  })
  dial.style.setProperty('--diameter',Math.min(22,239/list.length)+'%')
  dial.showModal()
 }
 $('dialClose').onclick=cancel
 dial.oncancel=e=>{e.preventDefault();cancel()}
 function begin(token,kind,j,tap,long){
  if(holding.has(token)||!canPlay(j))return
  const press={j,tap,long:false}
  press.timer=setTimeout(()=>{
   press.long=true
   if(canPlay(j)){if(long)long();else open(kind,j,token)}
  },360)
  holding.set(token,press)
 }
 function release(token,aborted=false){
  const press=holding.get(token)
  if(!press)return
  clearTimeout(press.timer);holding.delete(token)
  if(owner?.token===token){
   owner.token=null
   if(aborted)cancel()
   else if(index>=0)choose(index)
  }else if(!press.long&&!aborted&&canPlay(press.j))press.tap()
 }
 function wire(el,kind,j,tap,long){
  el.oncontextmenu=e=>e.preventDefault()
  el.onpointerdown=e=>{
   if(e.button!==0)return
   el.setPointerCapture(e.pointerId)
   begin('touch'+e.pointerId,kind,j,tap,long)
  }
  el.onpointermove=e=>{
   if(owner?.token!=='touch'+e.pointerId)return
   const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('button')
   if(buttons.includes(hit))select(buttons.indexOf(hit))
  }
  el.onpointerup=e=>release('touch'+e.pointerId)
  el.onpointercancel=e=>release('touch'+e.pointerId,true)
  el.onclick=e=>{if(!e.detail&&canPlay(j))tap()}
 }
 function direction(x,y){
  if(Math.hypot(x,y)<.5)return
  const n=entries.length
  select((Math.round(Math.atan2(x,-y)*n/(Math.PI*2))+n)%n)
 }
 function key(e){
  if(!dial.open)return false
  if(e.code==='Tab')return true
  e.preventDefault()
  if(e.code==='Escape')cancel()
  else if((e.code==='Space'||e.code==='Enter')&&document.activeElement===$('dialClose')&&index<0)cancel()
  else if(e.code==='Enter'||e.code==='Space')choose(index)
  else if(e.code.startsWith('Arrow')){
   const step=['ArrowLeft','ArrowUp'].includes(e.code)?-1:1
   select(index<0?0:(index+step+entries.length)%entries.length)
  }
  return true
 }
 function pad(j,x,y,edge){
  if(!dial.open)return false
  if(owner.j===j){
   direction(x,y)
   if(edge(1)||edge(9))cancel()
   else if(edge(0))choose(index)
  }
  return true
 }
 addEventListener('blur',cancel)
 return {cfg,settings,code,caption,capture,begin,release,wire,pad,key,open,cancel,toggleMap}
}
