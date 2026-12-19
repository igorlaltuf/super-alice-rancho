// Photos stay in the browser. Store them separately from the autosave.
export function cameraAlbum({$,renderer,slot,beginBook,card,launch,party,models,render,say,chime}){
 let pending=null
 const fallback=new Map()
 function menu(j){
  beginBook('Estúdio de fotos','Escolha uma pose. A foto fica neste navegador.','photoPose')
  for(const [n,pose] of ['Como estou','Acenar','Braços abertos','Festa em dupla'].entries()){
   if(n===3&&party().length===1)continue
   card(['📷','👋','🤗','🎉'][n],pose,launch(()=>{pending={j,n}}))
  }
  card('🖼️','Fotos da partida',()=>gallery(j))
 }
 const key=()=>slot()+'-fotos-jardim'
 function load(){
  try{return JSON.parse(localStorage.getItem(key())||'[]')}catch{return []}
 }
 function gallery(j){
  const photos=fallback.get(key())||load()
  beginBook('Álbum de fotos',photos.length?'Escolha uma lembrança para guardar no aparelho.':'Tire sua primeira foto!')
  card('📸','Nova foto',()=>menu(j),'',true)
  photos.forEach((src,k)=>{
   const item=document.createElement('div'),img=document.createElement('img'),link=document.createElement('a')
   item.className='snapshot wide'
   img.src=link.href=src;img.alt='Foto '+(k+1)
   link.download='jardim-'+(photos.length-k)+'.jpg';link.textContent='⬇️ Baixar'
   const del=document.createElement('button')
   del.textContent='Excluir'
   del.onclick=()=>{
    if(del.textContent==='Excluir'){del.textContent='Confirmar exclusão';return}
    photos.splice(k,1);store(photos);gallery(j)
   }
   item.append(img,link,del);$('cards').append(item)
  })
 }
 function store(list){
  // Leave room for progress saves, even when the gallery grows.
  try{
   const size=Object.keys(localStorage).filter(k=>k!==key()).reduce((n,k)=>n+(localStorage.getItem(k)?.length||0),0)
   if(size+list.reduce((n,photo)=>n+photo.length,0)>3700000){
    fallback.set(key(),list);return false
   }
   localStorage.setItem(key(),JSON.stringify(list));fallback.delete(key());return true
  }
  catch{fallback.set(key(),list);return false}
 }
 function frame(){
  if(!pending)return
  const {j,n}=pending;pending=null
  const poses=[]
  if(n)party().forEach((id,k)=>{
   if(k!==j&&n!==3)return
   const m=models[id]
   poses.push([m.root,m.root.rotation.clone()])
   for(const [a,arm] of m.arms.entries()){
    poses.push([arm,arm.rotation.clone()])
    const angle=n===1?(a?2.8:.31):n===2?1.47:2.42
    arm.rotation.set(-.12,0,(a?1:-1)*angle)
   }
  })
  const frame=render(j,n,poses)
  const canvas=document.createElement('canvas'),scale=Math.min(1,850/Math.max(frame.w,frame.h))
  canvas.width=frame.w*scale;canvas.height=frame.h*scale
  canvas.getContext('2d').drawImage(renderer.domElement,frame.x,frame.y,frame.w,frame.h,0,0,canvas.width,canvas.height)
  poses.forEach(([o,r])=>o.rotation.copy(r))
  const photos=fallback.get(key())||load()
  photos.unshift(canvas.toDataURL('image/jpeg',.82))
  const ok=store(photos)
  chime(880);gallery(j)
  if(!ok)$('intro7').textContent='Sem espaço no navegador. Baixe a foto antes de sair.'
 }
 return {frame,menu}
}
