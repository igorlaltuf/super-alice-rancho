// Four bars at 120 bpm, with palm-muted fifths and double kick.
export function metal(ac){
 const bus=ac.createGain(),amp=ac.createWaveShaper(),tone=ac.createBiquadFilter()
 bus.gain.value=.12;bus.connect(ac.destination)
 amp.curve=Float32Array.from({length:257},(_,k)=>Math.tanh((k-128)*.053))
 tone.frequency.value=2350;amp.connect(tone);tone.connect(bus)
 const noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.16),ac.sampleRate)
 const samples=noise.getChannelData(0)
 for(let k=0;k<samples.length;k++)samples[k]=Math.random()*2-1
 function play(src,out,t,length,level){
  const g=ac.createGain()
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.005)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  src.connect(g);g.connect(out);src.start(t);src.stop(t+length)
 }
 const start=ac.currentTime+.02
 for(let k=0;k<32;k++){
  const t=start+k*.25,n=[0,0,3,0,5,0,6,5,0,0,10,7,3,5,0,-1][k%16]
  if(n>=0)for(const ratio of [1,1.5,2.006]){
   const osc=ac.createOscillator()
   osc.type='sawtooth';osc.frequency.value=82.407*2**(n/12)*ratio
   play(osc,amp,t,n?.41:.23,.33)
  }
  if(k%4<2){
   const kick=ac.createOscillator()
   kick.frequency.setValueAtTime(155,t);kick.frequency.exponentialRampToValueAtTime(49,t+.075)
   play(kick,bus,t,.24,1.55)
  }
  const drum=ac.createBufferSource(),filter=ac.createBiquadFilter(),snare=k%4===2
  drum.buffer=noise;filter.type='highpass';filter.frequency.value=snare?800:6400
  filter.connect(bus);play(drum,filter,t,snare?.16:.07,snare?1.25:.48)
 }
 return ()=>bus.disconnect()
}
