// Original 76 BPM loop. Schedule on the audio clock so frames can vary in length.
export function cozyMusic(context,enabled){
 let bus,noise,step=0,next=0
 const chords=[[50,57,60,64,65],[43,55,59,62,64],[48,55,59,62,64],[45,52,55,59,60]]
 const tune=[76,0,0,72,0,69,0,0,71,0,74,0,0,76,0,0,79,0,0,76,0,74,72,0,71,0,0,69,0,0,0,0]
 const beat=60/76
 function setup(ac){
  const filter=ac.createBiquadFilter()
  filter.frequency.value=2300;filter.Q.value=.3
  bus=ac.createGain();bus.gain.value=.36
  bus.connect(filter);filter.connect(ac.destination)
  const echo=ac.createDelay(),wet=ac.createGain()
  echo.delayTime.value=beat*.75;wet.gain.value=.14
  filter.connect(echo);echo.connect(wet);wet.connect(ac.destination)
  noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.3),ac.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 function schedule(ac,t){
  const k=step%8,chord=chords[Math.floor(step/8)%4]
  function envelope(node,at,level,length,attack=.015){
   const g=ac.createGain()
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+attack)
   g.gain.exponentialRampToValueAtTime(.0001,at+length)
   node.connect(g);g.connect(bus)
  }
  function tone(note,at,level,duration,type='sine'){
   const osc=ac.createOscillator();osc.type=type
   osc.frequency.value=440*2**((note-69)/12)
   envelope(osc,at,level,duration)
   osc.start(at);osc.stop(at+duration)
  }
  if(k===0||k===5){
   chord.slice(1).forEach((n,i)=>{
    tone(n,t+i*.014,k?.037:.064,k?1.55:3.5)
    tone(n+12,t+i*.014,.013,.57,'triangle')
   })
   tone(chord[0]-12,t,.14,k?1.5:2.7)
  }
  if(tune[step])tone(tune[step],t+.04,.042,1.37,'triangle')
  if(k===0||k===5){
   const kick=ac.createOscillator()
   kick.frequency.setValueAtTime(127,t);kick.frequency.exponentialRampToValueAtTime(48,t+.113)
   envelope(kick,t,.23,.38,.005);kick.start(t);kick.stop(t+.4)
  }
  if(k%2||k===2||k===6){
   const hat=k%2,src=ac.createBufferSource(),f=ac.createBiquadFilter()
   src.buffer=noise;f.type=hat?'highpass':'bandpass';f.frequency.value=hat?3400:1450
   src.connect(f);envelope(f,t,hat?.037:.078,hat?.086:.23,.004);src.start(t)
  }
  step=(step+1)%tune.length
 }
 setInterval(()=>{
  const ac=context()
  if(!ac||ac.state!=='running')return
  if(!enabled()){if(bus)bus.gain.setTargetAtTime(0,ac.currentTime,.045);next=0;return}
  if(!bus)setup(ac)
  if(next<ac.currentTime){next=ac.currentTime+.05;bus.gain.setTargetAtTime(.36,ac.currentTime,.08)}
  while(next<ac.currentTime+.18){
   schedule(ac,next);next+=beat*(step%2?.545:.455)
  }
 },85)
}
