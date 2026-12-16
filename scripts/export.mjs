import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=name=>read('dist/'+name,'utf8')
const {maps,drawMap}=runInNewContext(source('diagrams.js')+';({maps,drawMap})')
let html=source('index.html')
for(const file of ['course.js','diagrams.js','app.js']){
 html=html.replace(`<script src="${file}"></script>`,()=>'<script>'+source(file)+'</script>')
}
write('Keycloak-Lab.html',html)
mkdirSync('docs/figures',{recursive:true})
for(const [lang,code] of ['fr','en'].entries()){
 const tr=s=>s.split('|')[lang]||s.split('|')[0]
 let guide=tr('# Keycloak en neuf schémas|# Keycloak in nine diagrams')+'\n\n[README](../README.md) · [Français](fr.md) · [English](en.md)\n\n'+tr('Chaque image montre une étape du parcours. Les lignes numérotées retracent toute la séquence. Dans le site, sélectionnez un numéro pour figer cette étape ou utilisez **Lire** pour suivre le mouvement. Les échanges sont illustrés, sans requête réelle.|Each image highlights one step. The numbered lines trace the full sequence. On the site, select a number to hold a step or press **Play** to follow the flow. These diagrams illustrate exchanges without making live requests.')+'\n\n'
 for(const [i,data] of maps.entries()){
  const file='figures/'+code+'-'+(i+1)+'.svg',title=tr(data[0]),labels=data.slice(1,4).map(s=>tr(s.split(':')[1]))
  const step=[0,1,0,1,1,1,1,1,2][i]
  write('docs/'+file,drawMap(i,lang,step,false).replaceAll("\n \n","\n"))
  guide+=`## ${i+1}. ${title}\n\n![${title} — ${tr('étape|step')} ${step+1}](${file})\n\n`
  data.slice(4).forEach((s,j)=>{guide+=`${j+1}. **${labels[s[0]]} → ${labels[s[1]]}** — ${tr(s.slice(3))}\n`})
  guide+='\n'
 }
 write('docs/'+code+'.md',guide+'---\n\n@copyright Riadh MNASRI\n')
}
