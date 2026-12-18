const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const voice={}
for(const row of read('conversas/falas.txt').trim().split(/\r?\n/)){
 if(!row)continue
 const [key,actor,line]=row.split('|')
 if(!actor||!line||voice[key])throw Error('Fala inválida ou repetida: '+key)
 voice[key]=[actor,line,fs.readFileSync('conversas/'+key+'.ogg').toString('base64')]
}
const code=require('esbuild').buildSync({entryPoints:['ranch.js'],bundle:true,minify:true,write:false,define:{VOICE_BANK:JSON.stringify(voice)}}).outputFiles[0].text
fs.writeFileSync('../Rancho-Encantado.html',read('index.html')
.replace('fredoka.ttf','data:font/ttf;base64,'+fs.readFileSync('fredoka.ttf').toString('base64'))
.replace('<!--game-->',()=>'<script>'+code+'</script>')+'\n<!--'+read('three-license.txt')+read('fredoka-license.txt')+read('conversas/creditos.txt')+'-->')
// The Pages export keeps the original game at the repository root untouched.
fs.mkdirSync('../docs',{recursive:true})
fs.copyFileSync('../Rancho-Encantado.html','../docs/index.html')
