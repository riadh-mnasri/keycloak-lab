import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=name=>read('dist/'+name,'utf8')
const {maps,drawMap}=runInNewContext(source('diagrams.js')+';({maps,drawMap})')
const {traces,protocols,sequence}=runInNewContext(source('details.js')+';({traces,protocols,sequence})')
let html=source('index.html').replace(/<!--pwa-->.*<!--endpwa-->/,'')
for(const file of ['course.js','diagrams.js','details.js','app.js']){
 html=html.replace(`<script src="${file}"></script>`,()=>'<script>'+source(file)+'</script>')
}
write('Keycloak-Lab.html',html)
mkdirSync('docs/figures',{recursive:true})
for(const [lang,code] of ['fr','en'].entries()){
 const tr=s=>s.split('|')[lang]||s.split('|')[0]
 let guide=tr('# Keycloak en neuf schémas|# Keycloak in nine diagrams')+'\n\n[README](../README.md) · [Français](fr.md) · [English](en.md)\n\n'+tr('La première image montre une étape. La seconde détaille la séquence complète. Les lignes numérotées retracent toute la séquence. Dans le site, sélectionnez un numéro pour figer cette étape ou utilisez **Lire** pour suivre le mouvement. Les échanges sont illustrés, sans requête réelle.|The first image highlights one step. The second shows the complete sequence. The numbered lines trace the full sequence. On the site, select a number to hold a step or press **Play** to follow the flow. These diagrams illustrate exchanges without making live requests.')+'\n\n'
 for(const [i,data] of maps.entries()){
  const file='figures/'+code+'-'+(i+1)+'.svg',title=tr(data[0]),labels=data.slice(1,4).map(s=>tr(s.split(':')[1]))
  const step=[0,1,0,1,1,1,1,1,2][i]
  write('docs/'+file,drawMap(i,lang,step,false).replaceAll("\n \n","\n"))
  guide+=`## ${i+1}. ${title}\n\n![${title} — ${tr('étape|step')} ${step+1}](${file})\n\n`
  data.slice(4).forEach((s,j)=>{guide+=`${j+1}. **${labels[s[0]]} → ${labels[s[1]]}** — ${tr(s.slice(3))}\n`})
  guide+='\n'+annotate(traces[i],i+1)
 }
 function annotate(data,id){
  const file='figures/'+code+'-sequence-'+id+'.svg'
  write('docs/'+file,sequence(data,lang).replace(/ +$/gm,''))
  return '### '+tr(data[0])+'\n\n!['+tr(data[0])+']('+file+')\n\n'+data.slice(4).map(([,label,body],i)=>(i+1)+'. **'+tr(label)+'** · '+tr(body)+'\n').join('')+'\n'
 }
 guide+=tr('## Protocoles et formats|## Protocols and formats')+'\n\n'
 for(const [i,[name,q,body,tip,url,data]] of protocols.entries()){
  guide+='## '+name+'\n\n**'+tr(q)+'**\n\n'+tr(body)+'\n\n'+annotate(data,'p'+i)+tr(tip)+' [Source]('+url+')\n\n'
 }
 write('docs/'+code+'.md',guide+'---\n\n@copyright Riadh MNASRI\n')
}
import {createHash} from 'node:crypto'
const files=['index.html','app.js','course.js','diagrams.js','details.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
const template=read('scripts/sw.template','utf8')
const hash=createHash('sha256').update(template)
files.forEach(file=>hash.update(read('dist/'+file)))
write('dist/sw.js',template.replace('__HASH__',hash.digest('hex').slice(0,16)).replace('__FILES__',JSON.stringify(['./',...files])))
