// Small animated diorama for the title screen.
export function titleScene({T,renderer,group,ball,box,cyl,flower,girl,pet,bake}){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,3,-3,.1,95)
 const sun=new T.DirectionalLight(0xfff8df,2.05)
 sun.position.set(-5,10,6);scene.add(sun,new T.HemisphereLight(0xfffbff,0xffd0ba,1.91))
 scene.background=new T.Color(0x96def8)
 const meadow=group(scene),white=0xfff9ea
 const alice=girl(0),star=pet(0,0,0)
 star.tag.remove();star.crown.visible=false
 scene.add(alice.root,star.root)
 alice.root.visible=true;alice.root.position.set(-.81,0,.56);alice.root.rotation.y=.21
 star.root.position.set(.81,0,-.01);star.root.rotation.y=-.67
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
  if(Math.abs(x)<2.18&&Math.abs(z)<1.46)continue
  flower(meadow,x,.08,z,[white,0xff78b7,0xffaa47,0xae8afb][k%4],.13+.07*Math.cos(k)).rotation.x=.65
 }
 for(const x of [-.81,.81])ball(meadow,0x67b458,x,.007,x<0?.56:0,.82,.032,.555)
 bake(meadow)
 const sparkles=group(scene)
 for(let k=0;k<17;k++)ball(sparkles,0xffef80,2.8*Math.cos(9*k),.7+(k*89%21)/10,.21+Math.sin(k),.031)
 bake(sparkles)
 return now=>{
  const t=now*.001,aspect=innerWidth/innerHeight,portrait=aspect<.96
  const h=portrait?Math.max(8.6,4.65/aspect):Math.max(5.25,8.9/aspect),w=h*aspect
  const cx=portrait?0:-w*.206,cy=portrait?1.29-h*.085:1.37
  Object.assign(cam,{left:-w/2,right:w/2,bottom:-h/2,top:h/2})
  cam.position.set(cx,cy+6,24);cam.lookAt(cx,cy,0);cam.updateProjectionMatrix()
  alice.arms[0].rotation.z=-2.45+.39*Math.sin(4.4*t)
  alice.body.position.y=.043*Math.sin(2.5*t)
  star.head.rotation.z=.082*Math.cos(t*2);star.head.rotation.y=.18*Math.sin(t)
  sparkles.position.y=.18*Math.sin(t*2.42)
  renderer.render(scene,cam)
 }
}
