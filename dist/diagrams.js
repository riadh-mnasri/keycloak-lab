// Each step links two actors and describes what moves between them.
const maps=[
['Une session, deux applications|One session, two apps','browser:Catalogue|Catalogue','shield:Keycloak','box:Livraison|Delivery',
'01:Le catalogue redirige Alice vers Keycloak pour vérifier son identité.|The catalogue redirects Alice to Keycloak to verify her identity.',
'10:Après connexion, le navigateur rapporte un code au catalogue.|After sign-in, the browser returns a code to the catalogue.',
'21:Le portail de livraison redirige à son tour le même navigateur vers Keycloak.|The delivery portal redirects the same browser to Keycloak.',
'12:Keycloak retrouve sa session et renvoie un nouveau code au portail sans redemander le mot de passe si la politique le permet.|Keycloak finds the session and returns a fresh code to the portal without another password prompt if policy allows.'],
['Les frontières du realm|Realm boundaries','user:Alice','realm:boutique','browser:Catalogue|Catalogue',
'01:Le compte d’Alice appartient au realm boutique. Un compte du même nom dans master serait distinct.|Alice’s account belongs to boutique. An account with the same name in master would be separate.',
'21:Le catalogue utilise la configuration OpenID Connect du realm boutique.|The catalogue uses the OpenID Connect configuration of the boutique realm.',
'12:Le realm publie son issuer. Le catalogue vérifie cette valeur dans le jeton d’identité.|The realm publishes its issuer. The catalogue checks this value in the ID token.'],
['La première connexion|First sign-in','user:Alice','shield:Keycloak','card:Profil|Profile',
'01:Alice saisit son mot de passe sur la page de connexion de Keycloak.|Alice enters her password on the Keycloak login page.',
'12:Keycloak vérifie ses informations et ouvre une session pour le portail de compte.|Keycloak verifies her credentials and establishes a session for the account console.',
'20:Alice consulte son profil personnel. Cette connexion ne lui accorde aucun rôle administrateur.|Alice views her profile. Signing in grants no admin role.'],
['Qui est le client ?|Who is the client?','user:Alice','browser:Catalogue|Catalogue','shield:Keycloak',
'01:Alice ouvre le catalogue. Elle est la personne qui souhaite se connecter.|Alice opens the catalogue. She is the person who wants to sign in.',
'12:Le catalogue envoie client_id=catalogue-web dans la requête de connexion.|The catalogue sends client_id=catalogue-web in the sign-in request.',
'21:Keycloak retrouve la configuration du client et vérifie que l’adresse de retour est autorisée avant de rediriger le navigateur.|Keycloak looks up the client and checks the callback against its allowed addresses before redirecting the browser.'],
['Où reste le secret ?|Where does the secret stay?','browser:SPA','shield:Keycloak','server:Service',
'01:Le navigateur présente le Client ID public et une empreinte PKCE. Aucun secret permanent dans la SPA.|The browser presents the public Client ID and a PKCE challenge. No permanent secret lives in the SPA.',
'21:Séparément, le service confidentiel s’authentifie directement auprès de Keycloak via HTTPS avec son propre secret.|Separately, the confidential service authenticates directly to Keycloak over HTTPS with its own secret.',
'12:Keycloak renvoie le jeton au service. Le secret du service ne passe jamais par le navigateur.|Keycloak returns the token to the service. Its secret never travels through the browser.'],
['Le voyage du code PKCE|The PKCE code journey','browser:SPA','shield:Keycloak','card:Callback',
'01:La SPA conserve un vérificateur aléatoire et envoie son empreinte S256 avec la demande de connexion.|The SPA keeps a random verifier and sends its S256 challenge with the sign-in request.',
'12:Après connexion, Keycloak redirige le navigateur vers /callback avec un code temporaire et le state reçu.|After sign-in, Keycloak redirects the browser to /callback with a temporary code and the supplied state.',
'20:La route de retour appartient à la SPA. Elle vérifie state et transmet le code à la logique de connexion.|The callback route belongs to the SPA. It checks state and passes the code to the sign-in logic.',
'01:La SPA échange le code en présentant le vérificateur original au point d’accès token.|The SPA exchanges the code by presenting the original verifier at the token endpoint.',
'10:Keycloak compare les empreintes. Si les contrôles réussissent, il délivre les jetons.|Keycloak compares the challenges. If checks pass, it issues tokens.'],
['Trois jetons, trois usages|Three tokens, three jobs','shield:Keycloak','browser:Catalogue|Catalogue','server:API',
'01:Le catalogue vérifie l’ID token reçu pour connaître l’identité de la personne connectée.|The catalogue validates the ID token to identify the signed-in person.',
'12:Le catalogue joint l’access token à la requête API. L’API vérifie le jeton et les droits.|The catalogue attaches the access token to the API request. The API validates the token and permissions.',
'10:Pour renouveler son accès, le client présente le refresh token à Keycloak si celui-ci en a émis un.|To renew access, the client presents its refresh token to Keycloak if one was issued.'],
['Un droit hérité|An inherited permission','key:Rôle|Role','group:Support','user:Alice',
'01:Attribue le rôle commandes-lecture au groupe support.|Assign the commandes-lecture role to the support group.',
'12:Alice appartient à support. Elle hérite du rôle attribué au groupe.|Alice belongs to support. She inherits the role assigned to the group.',
'02:Résultat à vérifier dans un nouveau jeton avec les scopes adaptés, puis dans la règle appliquée par l’API.|Check the resulting role in a fresh token with the right scopes, then in the API access rule.'],
['Un appel sans utilisateur|A call without a user','server:Service','shield:Keycloak','box:API',
'01:Le service s’authentifie auprès du point d’accès token avec grant_type=client_credentials.|The service authenticates at the token endpoint with grant_type=client_credentials.',
'10:Keycloak délivre un access token représentant le compte de service et ses droits effectifs.|Keycloak issues an access token representing the service account and its effective permissions.',
'02:Le service appelle l’API avec ce jeton. L’API contrôle notamment l’audience et le rôle de lecture.|The service calls the API with this token. The API checks the audience and read role among other claims.']]
const icons={
 browser:'M4 6H36V34H4Z M4 14H36 M10 10h1m5 0h1 M14 24l4 4 8-8',
 shield:'M20 3L35 9V19Q34 31 20 37Q6 31 5 19V9Z M13 19l5 5 10-10',
 box:'M4 12L20 4 36 12V29L20 37 4 29Z M4 12L20 20 36 12 M20 20V37 M12 8L28 16V23',
 user:'M12 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M5 35Q6 24 20 24T35 35Z',
 group:'M10 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M3 34Q4 24 16 24T29 34Z M27 9q10 6 0 12 M30 25q7 2 7 9',
 card:'M3 7H37V33H3Z M9 17h8v8H9Z M23 16h8m-8 7h8',
 key:'M21 15a9 9 0 1 0-6 7L28 35H36V27L32 23H28V19Z M11 12h1',
 server:'M4 5H36V17H4Z M4 23H36V35H4Z M10 11h1m-1 18h1 M22 11h8m-8 18h8',
 realm:'M4 12L20 4 36 12 20 20Z M4 20L20 28 36 20 M4 28L20 36 36 28'}
function drawMap(index,language,step,animated=true){
 const tr=s=>s.split('|')[language]||s.split('|')[0]
 const data=maps[index],colors=['#64dcff','#ac9bff','#52e5bd'],x=[98,330,562]
 const [a,b]=data[4+step].slice(0,2).split('').map(Number)
 const dir=Math.sign(b-a),long=Math.abs(a-b)===2
 const path=long?`M${x[a]} 55 Q330 -28 ${x[b]} 55`:`M${x[a]+dir*48} 97 H${x[b]-dir*48}`
 const ink=colors[b]
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 200" role="img" aria-label="${tr(data[0])}" style="display:block;width:100%;height:auto">
 <defs>
 <radialGradient id="night"><stop stop-color="#203968"/><stop offset="1" stop-color="#0b1933"/></radialGradient>
 <pattern id="stars" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1" fill="#809bc8" opacity=".23"/></pattern>
 <marker id="tip" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${ink}"/></marker></defs>
 <rect width="660" height="200" rx="20" fill="url(#night)"/><rect width="660" height="200" rx="20" fill="url(#stars)"/>
 <path d="M145 97H282 M378 97H514" stroke="#7186ac" stroke-width="2" stroke-dasharray="4 7" opacity=".55"/>
 <path d="${path}" fill="none" stroke="${ink}" stroke-width="2.5" marker-end="url(#tip)"/>
 ${animated?`<g><circle r="13" fill="${ink}" opacity=".22"/><circle r="6" fill="${ink}"/><circle r="3" fill="white"/><animateMotion dur="2.6s" repeatCount="indefinite" path="${path}"/></g>`:''}
 ${data.slice(1,4).map((s,i)=>{
 const [icon,label]=s.split(':'),c=colors[i]
 return `<g transform="translate(${x[i]} 97)">
 <circle r="44" fill="${c}" opacity=".09"/>${b===i?`<circle r="46" stroke="${c}" fill="none" opacity=".5">${animated?'<animate attributeName="opacity" values=".18;.75;.18" dur="2.6s" repeatCount="indefinite"/>':''}</circle>`:''}
 <rect x="-32" y="-32" width="64" height="64" rx="19" fill="#122849" stroke="${c}" stroke-width="2"/>
 <path transform="translate(-20 -20)" d="${icons[icon]}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
 <text y="76" font-family="system-ui,sans-serif" font-size="23" font-weight="600" text-anchor="middle" fill="#f3f8ff">${tr(label)}</text></g>`}).join('')}</svg>`
}
let frame=0,playing=false,timer,lessonSeen=-1
function illustration(){
 clearInterval(timer)
 if(lessonSeen!==n){lessonSeen=n;frame=0;playing=!matchMedia('(prefers-reduced-motion: reduce)').matches}
 return '<figure id="diagram" style="margin:24px 0;padding:16px;border:1px solid #d6e1f1;border-radius:20px;background:#f8fbff"></figure>'
}
function updateMap(){
 clearInterval(timer)
 const area=$('#diagram')
 if(!area)return
 const data=maps[n],steps=data.slice(4),total=steps.length
 const labels=data.slice(1,4).map(s=>t(s.split(':')[1]))
 const controls=steps.map((_,i)=>`<button style="min-width:40px;padding:7px" aria-label="${t('Étape|Step')} ${i+1}" aria-pressed="${frame===i}" class="${frame===i?'primary':''}" onclick="selectFrame(${i})">${i+1}</button>`).join('')
 const active=document.activeElement,focus=area.contains(active)?[...area.querySelectorAll('button')].indexOf(active):-1
 const line=steps[frame]
 area.innerHTML=`<strong style="display:block;margin-bottom:12px;font-size:19px">${t(data[0])}</strong>${drawMap(n,lang,frame,playing)}
 <div style="display:flex;flex-wrap:wrap;align-items:center;margin:10px 0">${controls}<button style="margin-left:auto;padding:7px 10px" onclick="playing=!playing;updateMap()">${playing?'Pause':t('Lire|Play')}</button></div>
 <figcaption aria-live="${playing?'off':'polite'}" style="min-height:8em;overflow-wrap:anywhere"><b style="color:#1754b5">${labels[line[0]]} → ${labels[line[1]]}</b><br>${t(line.slice(3))}</figcaption>`
 if(focus>=0)area.querySelectorAll('button')[focus].focus({preventScroll:true})
 if(playing)timer=setInterval(()=>{if(!document.hidden){frame=(frame+1)%total;updateMap()}},8500)
}
function selectFrame(i){playing=false;frame=i;updateMap()}
