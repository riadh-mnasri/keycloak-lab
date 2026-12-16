const $=q=>document.querySelector(q), saved=(()=>{try{return JSON.parse(localStorage.kclab||'{}')}catch{return {}}})()
let {lang=0,n=0,done=[]}=saved,page=0,answer=-1,kind=0,auth=0,flow=0,checked=false
const t=s=>s.split('|')[lang]||s.split('|')[0], btn=(label,action,on=false)=>`<button class="${on?'active':''}" onclick="${action}">${label}</button>`
function go(i){detailStep=0;lessonSeen=-1;n=i;page=0;answer=-1;render();scrollTo(0,0)}
function check(i){answer=i;if(i===course[n][9]&&!done.includes(n))done.push(n);render();$('#feedback').scrollIntoView({block:'nearest'})}
function render(){
 try{localStorage.kclab=JSON.stringify({lang,n,done})}catch{}
 document.documentElement.lang=lang?'en':'fr'
 $('#menu').ariaLabel=t('Sommaire|Contents')
 $('nav').innerHTML=['Parcours|Course','Simulateur|Simulator','Glossaire|Glossary','Protocoles|Protocols'].map((s,i)=>btn(t(s),'detailStep=0;page='+i+';render();scrollTo(0,0)',page===i)).join('')
 $('.langs').innerHTML=['FR','EN'].map((s,i)=>btn(s,'lang='+i+';render()',lang===i)).join('')
 $('aside').className=''
 $('aside').innerHTML=`<div class="row">${t('Ma progression|My progress')}<span>${done.length} / 9</span></div><div class="bar"><div style="width:${100*done.length/9}%"></div></div>`+course.map(([s],i)=>(i%3?'':'<small>'+t(['Les fondamentaux|Fundamentals','Les applications|Applications','Les accès|Access control'][i/3])+'</small>')+btn(`<i class="${done.includes(i)?'done':''}">${done.includes(i)?'✓':i+1}</i>${t(s)}`,'go('+i+')',!page&&n===i)).join('')
 let [title,sub,intro,example,lab,result,q,a,b,right,why]=course[n].map(x=>typeof x==='string'?t(x):x)
 $('main').innerHTML=(page===3?protocolPage():page===2?`<h1>${t('Glossaire|Glossary')}</h1>`+course.map(([s,,p],i)=>`<details><summary>${t(s)}</summary><p>${t(p)}</p>${btn(t('Voir la leçon|View lesson'),'go('+i+')')}</details>`).join(''):page===1?sim():`
 <div class="hero"><section><small>${t('Leçon|Lesson')} ${n+1} / 9</small><h1>${title}</h1><p>${sub}</p></section>${$('#art').innerHTML}</div>
 <article><h2>${n?t('Le principe|How it works'):t('À quoi sert Keycloak ?|What is Keycloak for?')}</h2><p>${intro}</p>${illustration()}
 <div class="box"><strong>${t('Exemple · La boutique d’Alice|Example · Alice’s shop')}</strong><p>${example}</p></div>
 <section id="trace">${detailView(traces[n])}</section>
 <h2>${t('À toi de jouer|Try it yourself')}</h2><p>${lab}</p>
 ${n?'':'<pre>docker run --rm -p 127.0.0.1:8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:26.8.3 start-dev</pre>'}
 <p><b>${t('Résultat attendu|Expected result')}</b> · ${result}</p>
 <hr style="border:1px solid #eef2f8"><h2>Quiz</h2><p>${q}</p>${[a,b].map((s,i)=>btn(s,'check('+i+')',answer===i)).join('')}
 <div id="feedback" aria-live="polite">${answer<0?'':`<p><b>${answer===right?t('Bonne réponse !|Correct!'):t('Essaie encore.|Try again.')}</b> ${why}</p>`}
 ${done.length===9?'<p>✓ '+t('Parcours terminé !|Course complete!')+'</p>':''}
 ${done.includes(n)?'<button class="primary" onclick="go('+ (done.length===9?(n+1)%9:n===8?course.findIndex((_,i)=>!done.includes(i)):n+1)+')">'+t(n===8?'Revoir le parcours|Review course':'Leçon suivante|Next lesson')+'</button>':''}</div></article>`)+`<footer><details><summary>${t('Installer sur mobile|Install on mobile')}</summary><p>${t('Ouvre le site en HTTPS. Sur iPhone, dans Safari, touche Partager puis Sur l’écran d’accueil et active Ouvrir comme app web si proposé. Sur Android, dans Chrome, ouvre le menu puis Ajouter à l’écran d’accueil et Installer. Ouvre l’application une première fois en ligne avant de passer hors connexion. Le fichier HTML local ne permet pas cette installation.|Open the HTTPS site. On iPhone in Safari, tap Share, Add to Home Screen and enable Open as Web App if offered. On Android in Chrome, open the menu, then Add to Home screen and Install. Launch once online before going offline. The local HTML file cannot be installed this way.')}</p></details>${t('Documentation officielle|Official documentation')} · <a href="https://www.keycloak.org/getting-started/getting-started-docker">Docker</a> · <a href="https://www.keycloak.org/docs/latest/server_admin/">${t('Administration|Server administration')}</a><div>@copyright Riadh MNASRI</div></footer>`
 updateMap()
}
function sim(){
 const field=(title,key,value,options)=>'<h2>'+t(title)+'</h2>'+options.map((s,i)=>btn(t(s),key+'='+i+';checked=false;render()',i===value)).join('')
 return '<h1>'+t('Simulateur de client|Client simulator')+'</h1><p>'+t('Choisis une application et configure son accès. Cette simulation locale ne contacte aucun serveur.|Pick an application and configure access. This local simulation contacts no server.')+'</p>'+field('Application','kind',kind,['catalogue-web (SPA)','livraison-service'])+field('Client authentication','auth',auth,['Off','On'])+field('Flux|Flow','flow',flow,['Authorization Code + PKCE','Client Credentials'])+'<p><button class="primary" onclick="checked=true;render()">'+t('Vérifier|Check')+'</button></p>'+(checked?'<div class="box">'+(auth===kind&&flow===kind?t('Correct !|Correct!'):t('À corriger.|Try again.'))+' '+t(kind?'Le service s’authentifie avec Client authentication activé et utilise Client Credentials sans utilisateur.|The service needs Client authentication on and uses Client Credentials without a user.':'La SPA utilise Authorization Code avec PKCE et Client authentication désactivé car elle ne peut pas protéger un secret.|The SPA needs Authorization Code with PKCE and Client authentication off because it cannot protect a secret.')+'</div>':'')
}
render()

if(location.protocol==='https:' && 'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.error)
