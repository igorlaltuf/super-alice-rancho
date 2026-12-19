// Uniform world projection shared by the illustration, landmark buttons and moving markers.
export const mapX=x=>50+x*100/190,mapZ=z=>(z+85)*100/152
export function illustrate(root,{mapPaths,islands,pets,models,party,train,zoo,staff,sites,houses,boat,canoe}){
 const canvas=document.createElement('canvas')
 canvas.width=1520;canvas.height=1216
 canvas.className='terrain';root.replaceChildren(canvas)
 const c=canvas.getContext('2d')
 c.scale(8,8);c.translate(95,85)
 function oval(x,z,w,d,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,z,w,d,0,0,Math.PI*2);c.fill()
 }
 function line(x,z,u,v,w,color){
  c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
 }
 function stamp(icon,x,z,size=4){
  c.font=size+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#375870';c.fillText(icon,x,z)
 }
 c.fillStyle='#79d6e9';c.fillRect(-95,-85,190,152)
 c.fillStyle='#acda89';c.fillRect(-95,-85,190,109)
 for(let i=-96;i<=96;i+=4){
  oval(i,24,4,2+Math.sin(i), '#ffe2a0')
  for(const h of [31,40,58])line(i,h+Math.sin(i),i+1.7,h+Math.sin(i),.3,'#c4f7ff')
 }
 for(const [x,z,w,h,t] of [[-60,-62,38,24,'#94d4ce'],[-36,-27,31,18,'#65b99b'],[-66,11,25,15,'#efd28a'],[0,-64,32,24,'#d4b0e4'],[32,-64,23,21,'#ffc784'],[69,-65,31,25,'#e6f8ff'],[32,-28,18,13,'#ffd499'],[64,16,21,10,'#79cab5']])oval(x,z,w,h,t)
 for(const [x,z] of islands){oval(x,z,11,8,'#ffe198');oval(x,z,8,5,'#89c980')}
 oval(-64,-36,10,7,'#55c8ed')
 c.lineCap='round'
 for(const [x,z,u,v] of mapPaths)line(x,z,u,v,2.1,'#ffe9ad')
 c.setLineDash([1.1,1]);c.strokeStyle='#976049';c.lineWidth=.75;c.beginPath()
 c.roundRect(-82,-52,164,73.7,10);c.stroke();c.setLineDash([])
 for(let i=0;i<17;i++)stamp('⛰️',-86+i*10,-46+Math.sin(i)*1.6,5.3)
 for(let i=0;i<23;i++)stamp(i%3?'🌲':'🌳',-50+23*Math.sin(i*8),-31+10*Math.cos(i*3),4.3)
 for(let i=0;i<9;i++)stamp('🏔️',49+i*4,-73,7)
 for(const {entry,icon} of sites)stamp(icon,entry.x,entry.z,4)
 for(const {x,z} of houses)stamp('🏠',x,z,6)
 for(const [x,z,t] of [[15,-3,'🏡'],[32,1,'🏫'],[32,-64,'🎡'],[80,-59,'⛸️'],[73,-62,'🎅'],[-32,-64,'🌳'],[64,-24,'⚽'],[0,0,'🏇'],[52,-42,'🎹']])stamp(t,x,z,6)
 for(const station of train.stations)stamp('🚉',station.root.position.x,station.root.position.z)
 for(const {position:p} of [boat,canoe])stamp('⛵',p.x,p.z,5)
 for(const {root} of staff)stamp('💬',root.position.x,root.position.z,3)
 for(const {g} of zoo)stamp('🐾',g.position.x,g.position.z,4)
 for(const {root} of pets)if(root.visible)stamp('🐾',root.position.x,root.position.z,4)
 models.forEach(({root},i)=>{
  if(!root.visible||party.includes(i))return
  const {x,z}=root.position
  oval(x,z,1.25,1.25,'white');oval(x,z,.91,.91,'#894fba')
 })
}
