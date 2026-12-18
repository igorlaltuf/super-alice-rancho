"""Gera as falas locais. Uso: python gerar.py DIRETORIO_MODELOS"""
import json,sys,subprocess
from pathlib import Path
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
from piper import PiperVoice

root=Path(__file__).parent
models=Path(sys.argv[1])
opt=ort.SessionOptions()
opt.intra_op_num_threads=4
kok=Kokoro.from_session(ort.InferenceSession(str(models/'kokoro.onnx'),sess_options=opt),str(models/'voices.bin'))
voices=dict(np.load(models/'voices.bin'))
pipers={}
# base, mistura, altura e andamento
profiles={
 'noel':('faber',0,.88,.92),
 'kraken':('faber',0,1.52,1.04),
 'carol':('af_sarah',.56,1.06,1.02),
 'ju':('helena',0,1.12,1.06),
 'anna':('af_heart',1,1,.93),
 'maga':('pf_dora',1,.91,.92),
 'lion':('faber',0,1.02,.96),
 'giraffe':('helena',0,1.34,1.1),
 'elephant':('faber',0,1.45,.96),
 'carmen':('helena',0,1.15,1.02),
 'theo':('faber',0,1.32,1.06),
 'lukas':('faber',0,1.24,0.98),
 'davi':('faber',0,1.43,1.04),
 'rafa':('faber',0,1.36,1.12),
 'leo':('faber',0,1.27,1.09),
 'henri':('faber',0,1.22,1.04),
 'dudu':('faber',0,1.49,1.11),
 'mel':('helena',0,1.29,0.99),
 'vicente':('faber',0,1.34,0.96),

 'bella':('helena',0,1,.98),
 'floco':('pm_alex',.65,1.22,1.04),
 'alice':('af_heart',.37,1.16,1.04),
 'clara':('helena',0,1.22,1.10),
 'liz':('bf_emma',.39,1.06,1.03),
 'helo':('af_kore',.45,1.11,.96),
 'maju':('jf_alpha',.37,1.27,1.12),
 'estrela':('af_bella',.43,1.40,1.08),
 'nuvem':('af_sky',.39,1.23,.91),
 'pipoca':('faber',0,1.55,1.12),
 'faisca':('pm_alex',.85,1.30,.99),
 'lua':('helena',0,1.39,1.05),
 'algodao':('jf_nezumi',.4,1.50,1.17),
 'amora':('af_sarah',.49,1.44,1.01),
 'trovao':('pm_santa',.76,1.58,1.05),
 'marina':('af_heart',.68,1.08,.94),
 'mare':('faber',0,1.19,.91)
}
for line in (root/'falas.txt').read_text().splitlines():
 if not line:continue
 key,speaker,text=line.split('|')
 dst=root/(key+'.ogg')
 if dst.exists():continue
 base,mix,pitch,speed=profiles[speaker]
 text=text.replace('Bella','Bela').replace('Liz','Lis').replace('Helo','Elô').replace('Theo','Téo').replace('Leo','Léo').replace('Henri','Enri').replace('Lukas','Lucas').replace('Maju','Majú')
 if base in ('helena','faber'):
  if base not in pipers:
   pipers[base]=PiperVoice.load(models/(base+'.onnx'))
  data=b''.join(c.audio_int16_bytes for c in pipers[base].synthesize(text))
  rate=22050
 else:
  style=voices['pf_dora']*(1-mix)+voices[base]*mix
  if key=='opening':
   # Hold the stressed E of "super" without slowing down the consonants.
   call,rate=kok.create('sˈupˈɛːːːɾ!',voice=style,is_phonemes=True,lang='pt-br',speed=.79)
   vowel=call[int(rate*.47):int(rate*.82)]
   stretched=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','1','-i','-',
     '-af','rubberband=tempo=0.43','-f','f32le','-'],input=vowel.astype('<f4').tobytes(),stdout=subprocess.PIPE,check=True)
   call=np.concatenate([call[int(rate*.14):int(rate*.47)],np.frombuffer(stretched.stdout,dtype='<f4'),call[int(rate*.82):]])
   first,_=kok.create('Aventuras',voice=style,lang='pt-br',speed=.96)
   last,_=kok.create('do Jardim um!',voice=style,lang='pt-br',speed=.84)
   def cheer(samples,start,peak,end):
    phase=np.linspace(0,1,len(samples))
    pitch=np.interp(phase,[0,.32,.55,.82,1],[start,peak,start,peak,end])
    return np.interp(np.cumsum(pitch),np.arange(len(samples)),samples,right=0)[:int(len(samples)/pitch.mean())]
   a=np.concatenate([cheer(call,1.14,1.39,1.26),cheer(first,1.14,1.30,1.19),np.zeros(int(rate*.06)),cheer(last,1.16,1.36,1.08)])
   speed=pitch=1
  else:
   a,rate=kok.create(text,voice=style,lang='en-us' if speaker=='anna' else 'pt-br',speed=.99)
  data=(a*30000/max(.08,np.abs(a).max())).astype('<i2').tobytes()
 filters=f'asetrate={round(rate*pitch)},aresample=24000,atempo={speed/pitch},highpass=f=90,apad=pad_dur=0.14,loudnorm=I=-17:TP=-2:LRA=9,aresample=24000'
 if key=='opening':
  filters='highpass=f=105,equalizer=f=2800:t=q:w=1:g=3,acompressor=threshold=0.075:ratio=4:attack=6:release=100:makeup=2.4,aecho=0.9:0.8:70|146:0.22|0.12,apad=pad_dur=0.12,loudnorm=I=-15:TP=-2:LRA=7,aresample=24000'
 subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(rate),'-ac','1','-i','-','-af',filters,'-c:a','libopus','-b:a','36k',str(dst)],input=data,check=True)
 print(key,flush=True)
