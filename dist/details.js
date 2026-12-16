// Each row contains source/destination, a short label and an annotated trace.
const traces=[
['Deux connexions, une session SSO|Two logins, one SSO session','Catalogue','Keycloak','Livraison|Delivery',
['01','GET /auth','Le navigateur demande une connexion pour catalogue-web. Il ne possède encore aucune session SSO.|The browser requests sign-in for catalogue-web. It has no SSO session yet.'],
['11','Session SSO|SSO session','Alice se connecte chez Keycloak. Le navigateur conserve un cookie de session lié au domaine de Keycloak.|Alice signs in at Keycloak. The browser stores a session cookie for the Keycloak domain.'],
['10','Code A','Le catalogue reçoit le code A via le navigateur et l’échange contre ses propres jetons.|The catalogue receives code A via the browser and exchanges it for its own tokens.'],
['21','GET /auth','Le portail de livraison lance sa propre requête. Le navigateur présente le cookie à Keycloak.|The delivery portal starts a separate request. The browser sends the cookie to Keycloak.'],
['12','Code B','Si la session et les règles le permettent, Alice ne ressaisit rien. Le code B est réservé au portail. Les applications ne partagent pas leurs codes.|If the session and policies allow it, Alice need not sign in again. Code B belongs to the portal. The apps do not share codes.']],
['Du realm aux clés publiques|From realm to public keys','Client','boutique','API',
['01','Discovery','Le client lit /realms/boutique/.well-known/openid-configuration depuis l’adresse de confiance configurée.|The client reads /realms/boutique/.well-known/openid-configuration from its configured trusted address.'],
['10','issuer','En local, l’émetteur attendu est http://localhost:8080/realms/boutique. Le chemin distingue ce realm de master.|Locally the expected issuer is http://localhost:8080/realms/boutique. The path distinguishes this realm from master.'],
['02','Bearer JWT','Après connexion, le client présente à l’API un jeton d’accès prévu pour elle.|After sign-in the client presents an access token intended for this API.'],
['21','jwks_uri','L’API obtient les clés publiques depuis le jwks_uri de la découverte de son émetteur de confiance. Elle peut les mettre en cache.|The API obtains public keys from its trusted issuer’s discovery jwks_uri. It can cache them.'],
['22','kid · iss · aud','Le kid aide à sélectionner la clé. L’API vérifie aussi la signature, l’émetteur exact, l’audience et les dates de validité.|The kid helps select a key. The API also verifies the signature, exact issuer, audience and validity period.']],
['Pourquoi un mot de passe temporaire ?|Why use a temporary password?','Admin','Keycloak','Alice',
['01','Users › Add user','Dans boutique, crée le compte alice. Un compte seul ne définit aucun mot de passe local.|In boutique, create alice. A new account alone has no local password.'],
['01','Temporary: ON','Variante de l’exercice : dans Credentials, définis un mot de passe temporaire pour le compte de test.|Exercise variation: in Credentials, set a temporary password for the test account.'],
['21','Login','Alice présente son mot de passe initial sur la page de connexion de Keycloak.|Alice submits her initial password on the Keycloak sign-in page.'],
['12','UPDATE_PASSWORD','Keycloak demande à Alice de choisir un nouveau mot de passe avant de terminer la connexion.|Keycloak asks Alice to choose a new password before completing sign-in.'],
['21','Nouveau mot de passe|New password','Le nouveau mot de passe doit respecter les règles du realm. À la prochaine connexion, Alice utilise cette nouvelle valeur.|The new password must satisfy realm policy. Alice uses that new value at her next sign-in.']],
['Comment Keycloak choisit le bon client|How Keycloak identifies the client','SPA','Keycloak','Callback',
['01','client_id','La SPA envoie client_id=catalogue-web avec response_type=code et scope=openid.|The SPA sends client_id=catalogue-web with response_type=code and scope=openid.'],
['11','boutique','Keycloak recherche ce Client ID dans le realm indiqué par l’URL. Un nom affiché identique ne suffit pas.|Keycloak looks up this Client ID in the realm named in the URL. A matching display name is insufficient.'],
['11','redirect_uri','Avec la configuration de l’atelier, seule http://localhost:3000/callback est enregistrée. Le chemin /home ne correspond pas.|In this lab only http://localhost:3000/callback is registered. The /home path does not match.'],
['12','302 · code','Après validation et connexion, le navigateur suit la redirection vers le callback enregistré.|After validation and sign-in, the browser follows the redirect to the registered callback.'],
['20','state','La route de retour appartient à la SPA. Elle vérifie que state correspond à la transaction lancée avant de poursuivre.|The callback is part of the SPA. It checks that state matches the original transaction before continuing.']],
['Deux façons de prouver son identité|Two ways to prove identity','SPA','Keycloak','Service',
['01','Client ID + PKCE','Le client public commence une demande avec son identifiant et une empreinte éphémère. Le Client ID est visible.|The public client starts a request with its ID and a temporary challenge. The Client ID is visible.'],
['10','code','Après la connexion d’Alice, le code revient à la SPA via son adresse de retour.|After Alice signs in, the code returns to the SPA through its callback.'],
['01','code_verifier','La SPA prouve qu’elle possède le vérificateur de cette transaction. PKCE ne transforme pas la SPA en client confidentiel.|The SPA proves possession of this transaction’s verifier. PKCE does not make it a confidential client.'],
['22','Coffre de secrets|Secret vault','Dans un flux indépendant, livraison-service lit sa propre valeur confidentielle dans un coffre côté serveur.|In an independent flow, livraison-service reads its own private credential from a server-side vault.'],
['21','client_secret_basic','Le service peut utiliser HTTP Basic sur TLS au point d’accès token. La valeur reste absente du navigateur et des journaux.|The service can use HTTP Basic over TLS at the token endpoint. The value stays out of the browser and logs.']],
['PKCE, requête par requête|PKCE, request by request','SPA','Navigateur|Browser','Keycloak',
['00','S256','La SPA génère un code_verifier aléatoire et calcule code_challenge = BASE64URL(SHA256(ASCII(code_verifier))) sans remplissage.|The SPA generates a random code_verifier and computes code_challenge = BASE64URL(SHA256(ASCII(code_verifier))) without padding.'],
['01','Redirection|Redirect','La SPA conserve le vérificateur et state pour cette tentative, puis lance la navigation vers le point d’autorisation.|The SPA keeps the verifier and state for this attempt and navigates to the authorization endpoint.'],
['12','GET /auth','La demande inclut client_id, redirect_uri, response_type=code, scope=openid, state, code_challenge et code_challenge_method=S256.|The request includes client_id, redirect_uri, response_type=code, scope=openid, state, code_challenge and code_challenge_method=S256.'],
['21','302 · Location','Après la connexion, Keycloak renvoie une redirection avec code et state. Aucun jeton d’accès dans cette URL.|After sign-in, Keycloak redirects with code and state. No access token travels in this URL.'],
['10','/callback','La SPA compare state à la valeur mémorisée. Si les valeurs diffèrent, elle interrompt le traitement.|The SPA compares state to its stored value. A mismatch stops processing.'],
['02','POST /token','Le corps du formulaire contient grant_type=authorization_code, code, client_id, redirect_uri et code_verifier.|The form body includes grant_type=authorization_code, code, client_id, redirect_uri and code_verifier.'],
['20','200 · JSON','Keycloak vérifie le code à usage unique et l’empreinte. Une réponse réussie contient notamment access_token et id_token pour cette demande OIDC.|Keycloak checks the single-use code and challenge. A successful response includes access_token and id_token for this OIDC request.']],
['Lire un jeton et le renouveler|Read and renew a token','Keycloak','Client','API',
['01','id_token','Le client valide l’ID token. Exemple : sub identifie Alice chez cet émetteur et aud contient catalogue-web.|The client validates the ID token. For example, sub identifies Alice at this issuer and aud contains catalogue-web.'],
['12','access_token','Le client envoie Authorization: Bearer … à l’API. Exemple fictif : son audience inclut commandes-api.|The client sends Authorization: Bearer … to the API. Example: the audience includes commandes-api.'],
['22','iss · aud · exp','L’API vérifie la signature avec une clé de confiance, l’émetteur, son audience et la validité temporelle avant les droits.|The API verifies the signature with a trusted key, issuer, audience and validity period before checking permissions.'],
['10','refresh_token','Si un jeton de renouvellement a été délivré, le client peut envoyer grant_type=refresh_token à Keycloak. Ce jeton ne va pas à l’API.|If issued a refresh token, the client can send grant_type=refresh_token to Keycloak. This token never goes to the API.'],
['01','Nouveaux jetons|New tokens','Si la session reste valide, le client reçoit un nouvel access token et conserve le nouveau refresh token si Keycloak le remplace.|If the session remains valid, the client receives a new access token and stores the new refresh token if Keycloak rotates it.']],
['Du groupe au contrôle d’accès|From group to access check','Keycloak','Catalogue','API',
['00','support','Dans boutique, Alice rejoint support. Ce groupe possède le rôle de realm commandes-lecture.|In boutique, Alice joins support. This group has the commandes-lecture realm role.'],
['00','Scope + mapper','Les scopes autorisés et le mapper de rôles déterminent quels rôles effectifs seront inscrits dans le jeton.|Allowed scopes and the role mapper determine which effective roles appear in the token.'],
['01','realm_access.roles','Avec le mapper habituel et les scopes adaptés, un nouveau jeton d’accès contient commandes-lecture dans realm_access.roles.|With the usual mapper and appropriate scopes, a fresh access token includes commandes-lecture in realm_access.roles.'],
['12','GET /commandes','Le catalogue présente le jeton à une API configurée pour cette audience. Masquer un bouton ne protège pas la route.|The catalogue presents the token to an API configured for this audience. Hiding a button does not protect the route.'],
['21','200 · 401 · 403','Dans cet exemple, un jeton absent ou invalide donne 401. Un jeton valide sans le rôle donne 403. Avec les droits requis, la lecture réussit.|In this example, a missing or invalid token yields 401. A valid token without the role yields 403. With the required rights the read succeeds.']],
['Le traitement de nuit|The overnight job','Service','Keycloak','API',
['01','POST /token','livraison-service s’authentifie et envoie grant_type=client_credentials. Aucune redirection du navigateur.|livraison-service authenticates and sends grant_type=client_credentials. No browser redirect is involved.'],
['11','Rôles effectifs|Effective roles','Keycloak tient compte des rôles du compte de service et des rôles autorisés par les scopes du client.|Keycloak considers the service account roles and the roles allowed by the client scopes.'],
['10','access_token','Le sujet du jeton est le compte de service. Par défaut, ce flux ne délivre pas de refresh token dans Keycloak.|The token subject is the service account. By default this flow does not issue a refresh token in Keycloak.'],
['02','GET /commandes','Le service présente son access token à l’API. Celle-ci valide le jeton et le rôle de lecture.|The service presents its access token to the API. The API validates the token and read role.'],
['20','200 · JSON','L’API renvoie les commandes autorisées. À expiration du jeton, le service peut refaire une demande Client Credentials.|The API returns permitted orders. Once the token expires the service can repeat the Client Credentials request.']]]
const protocols=[
['OAuth 2.0','Qui peut lire mes commandes ?|Who can read my orders?',
'OAuth 2.0 encadre l’autorisation. Alice est la propriétaire des ressources, le catalogue est le client, Keycloak le serveur d’autorisation et l’API le serveur de ressources. L’API décide si la demande est permise. OAuth seul ne définit pas la preuve de connexion destinée au client.|OAuth 2.0 is an authorization framework. Alice is the resource owner, the catalogue is the client, Keycloak is the authorization server and the API is the resource server. The API decides whether to allow a request. OAuth alone does not define proof of sign-in for the client.',
'Un scope décrit un accès demandé. Un rôle représente une responsabilité attribuée à une identité. Leur correspondance dépend de la configuration. Ici, commandes.read est un exemple de scope à créer.|A scope describes requested access. A role represents a responsibility assigned to an identity. Their mapping depends on configuration. Here commandes.read is an example scope you would configure.',
'https://www.rfc-editor.org/rfc/rfc6749',
['Autoriser une lecture|Authorize a read','Catalogue','Keycloak','API',
['01','commandes.read','Le catalogue demande une autorisation limitée. Alice passe par Keycloak dans son navigateur.|The catalogue requests limited authorization. Alice visits Keycloak in her browser.'],
['10','code','Après authentification et autorisation, le navigateur rapporte un code à usage unique au catalogue.|After authentication and authorization, the browser returns a single-use code to the catalogue.'],
['01','code + verifier','Le client présente le code et son vérificateur PKCE au point d’accès token.|The client submits the code and its PKCE verifier to the token endpoint.'],
['10','access_token','Le serveur émet un jeton d’accès. Les permissions accordées peuvent être plus restreintes que celles demandées.|The server issues an access token. Granted permissions may be narrower than requested.'],
['02','Bearer','Le catalogue joint le jeton à sa requête HTTPS. L’API vérifie qu’il est valide, lui est destiné et permet la lecture.|The catalogue attaches the token to its HTTPS request. The API checks validity, intended audience and permission to read.']]],
['OpenID Connect','Qui vient de se connecter ?|Who just signed in?',
'OpenID Connect (OIDC) ajoute une couche d’identité à OAuth 2.0. Le client demande le scope openid. Keycloak devient le fournisseur OpenID et renvoie un ID token signé qui décrit la connexion. Le couple iss et sub permet de repérer le compte chez cet émetteur.|OpenID Connect (OIDC) adds an identity layer to OAuth 2.0. The client requests the openid scope. Keycloak acts as the OpenID Provider and returns a signed ID token describing sign-in. The iss and sub pair identifies the account at that issuer.',
'Dans la boutique, l’ID token est destiné au catalogue. Le jeton d’accès est destiné aux ressources autorisées. Utilisez une bibliothèque OIDC pour valider la réponse et gérer la session.|In the shop, the ID token is for the catalogue. The access token is for authorized resources. Use an OIDC library to validate responses and manage the session.',
'https://openid.net/specs/openid-connect-core-1_0.html',
['Se connecter avec OIDC|Sign in with OIDC','SPA','Navigateur|Browser','Keycloak',
['02','Discovery','La SPA découvre les URL et les clés du fournisseur depuis la configuration du realm de confiance.|The SPA discovers provider endpoints and keys from the trusted realm configuration.'],
['01','scope=openid','La SPA lance une demande de code avec PKCE. Dans cet exemple elle génère aussi state et nonce.|The SPA initiates a code request with PKCE. In this example it also generates state and nonce.'],
['12','Login','Keycloak vérifie Alice ou retrouve sa session SSO.|Keycloak authenticates Alice or finds her SSO session.'],
['20','code + state','Le code revient via le navigateur. La SPA vérifie state et échange le code avec son vérificateur PKCE.|The code returns through the browser. The SPA checks state and exchanges the code with its PKCE verifier.'],
['20','id_token','La SPA vérifie la signature, iss, aud, exp et le nonce envoyé. Elle peut ensuite identifier Alice avec iss et sub.|The SPA checks the signature, iss, aud, exp and the nonce it sent. It can then identify Alice by iss and sub.']]],
['SAML 2.0','Comment connecter un portail d’entreprise ?|How do I connect an enterprise portal?',
'SAML 2.0 est une autre voie de connexion fédérée. Dans cet exemple, le portail est le fournisseur de service (SP) et Keycloak le fournisseur d’identité (IdP). Ils échangent des métadonnées pour connaître leurs identifiants, leurs URL et leurs certificats.|SAML 2.0 is another way to federate sign-in. Here the portal is the service provider (SP) and Keycloak is the identity provider (IdP). They exchange metadata containing identifiers, endpoints and certificates.',
'Si un logiciel exige une URL ACS et un Entity ID, vérifiez sa documentation SAML. Une assertion XML décrit ici l’identité et les attributs. Ce parcours ne fournit pas automatiquement un jeton OAuth pour appeler une API.|If software asks for an ACS URL and Entity ID, check its SAML documentation. An XML assertion carries identity and attributes here. This flow does not automatically grant an OAuth token for API calls.',
'https://www.keycloak.org/docs/latest/server_admin/#_saml_clients',
['SSO initié par le portail|Portal-initiated SSO','Portail SP|Portal SP','Navigateur|Browser','Keycloak',
['01','AuthnRequest','Le SP demande une authentification et redirige le navigateur vers l’IdP.|The SP requests authentication and redirects the browser to the IdP.'],
['12','SSO','Le navigateur transmet la demande. Keycloak vérifie la session ou authentifie Alice.|The browser forwards the request. Keycloak checks the session or authenticates Alice.'],
['21','SAMLResponse','Keycloak produit une réponse XML contenant une assertion avec les signatures prévues par la configuration.|Keycloak produces an XML response containing an assertion with the configured signatures.'],
['10','POST ACS','Le navigateur envoie la réponse à l’Assertion Consumer Service, le point de réception du SP.|The browser posts the response to the Assertion Consumer Service, the SP’s receiving endpoint.'],
['00','Session','Le SP vérifie les signatures requises, l’émetteur, l’audience, la destination, les dates et le lien avec sa demande avant de créer sa session.|The SP verifies required signatures, issuer, audience, destination, timestamps and request correlation before creating a session.']]],
['PKCE','Pourquoi ajouter un vérificateur ?|Why add a verifier?',
'PKCE lie le code d’autorisation à la tentative qui l’a lancé. Le client crée une valeur aléatoire par tentative, puis en envoie une empreinte. Seul le vérificateur original permet de satisfaire ce contrôle au moment de l’échange.|PKCE binds the authorization code to the initiating transaction. The client creates a random value for each attempt and sends a challenge. The original verifier is needed to satisfy this check at exchange time.',
'PKCE protège l’échange de code. Dans ce parcours, state relie le retour à la demande du navigateur et nonce relie l’ID token à la demande OIDC. Ces trois valeurs ont des fonctions distinctes.|PKCE protects the code exchange. In this flow, state correlates the browser response to its request and nonce binds the ID token to the OIDC request. These values have distinct jobs.',
'https://www.rfc-editor.org/rfc/rfc7636',traces[5]],
['JWT','Que contient un jeton signé ?|What is inside a signed token?',
'JWT est un format de jeton. Dans la forme signée compacte courante, trois segments séparés par des points représentent l’en-tête, les données et la signature. Un ID token OIDC est un JWT. OAuth 2.0 ne fixe pas un format unique pour les jetons d’accès.|JWT is a token format. In the common signed compact form, three dot-separated segments represent the header, payload and signature. An OIDC ID token is a JWT. OAuth 2.0 does not mandate one access token format.',
'Lire un JWT signé ne nécessite aucune clé. Vérifier sa signature exige une clé de confiance et un algorithme autorisé. La signature protège l’intégrité mais ne rend pas les données confidentielles.|Reading a signed JWT requires no key. Verifying its signature requires a trusted key and an allowed algorithm. Signing protects integrity but does not hide the data.',
'https://www.rfc-editor.org/rfc/rfc7519',
['Valider un JWT signé|Validate a signed JWT','Client','API','Keycloak',
['01','JWT','Le client présente un jeton d’accès signé. Les champs suivants sont des exemples fictifs.|The client presents a signed access token. The following fields are illustrative.'],
['11','Header · kid','L’API contrôle que alg est autorisé et utilise kid pour chercher la clé de signature attendue.|The API checks that alg is allowed and uses kid to find the expected signing key.'],
['12','JWKS','Si nécessaire, elle récupère les clés publiques depuis l’adresse de confiance du realm et les met en cache.|If needed, it retrieves and caches public keys from the trusted realm endpoint.'],
['11','Signature','L’API vérifie la signature sur les deux premiers segments avec la clé publique appropriée pour cette signature asymétrique.|The API verifies the signature over the first two segments with the correct public key for this asymmetric signature.'],
['11','Payload','Elle vérifie notamment iss, aud et exp. Exemple : aud contient commandes-api et exp indique une échéance en secondes Unix.|It checks iss, aud and exp among other claims. For example, aud includes commandes-api and exp is a Unix timestamp in seconds.'],
['10','200 / 401 / 403','La décision finale dépend de la validité du jeton et des permissions nécessaires pour la ressource.|The final decision depends on token validity and the permissions required for the resource.']]],
['LDAP / AD','Où vivent les comptes des salariés ?|Where do employee accounts live?',
'LDAP est un protocole d’accès aux annuaires. Active Directory (AD) est un service d’annuaire qui prend notamment en charge LDAP. Avec la fédération des utilisateurs, Keycloak peut consulter cet annuaire pendant que l’application continue de parler OIDC ou SAML.|LDAP is a directory access protocol. Active Directory (AD) is a directory service that supports LDAP among other protocols. With user federation, Keycloak can consult this directory while the application continues using OIDC or SAML.',
'L’annuaire peut rester la source de référence des comptes. L’importation, la synchronisation et les règles de correspondance des groupes dépendent du fournisseur configuré dans User federation.|The directory can remain the source of truth for accounts. Import, synchronization and group mappings depend on the provider configured in User federation.',
'https://www.keycloak.org/docs/latest/server_admin/#_ldap',
['Connexion avec un annuaire|Directory-backed sign-in','Portail|Portal','Keycloak','LDAP / AD',
['01','OIDC','Le portail redirige Alice vers Keycloak pour la connexion.|The portal redirects Alice to Keycloak for sign-in.'],
['12','Recherche|Search','Dans cet exemple, Keycloak recherche le compte dans l’annuaire sur une connexion protégée par TLS.|Here Keycloak looks up the account in the directory over a TLS-protected connection.'],
['21','Attributs|Attributes','Le fournisseur associe les attributs de l’annuaire aux champs du profil Keycloak selon les mappers configurés.|The provider maps directory attributes to Keycloak profile fields using configured mappers.'],
['12','Bind','Dans ce scénario par mot de passe, Keycloak vérifie les identifiants auprès du serveur LDAP.|In this password-based scenario, Keycloak validates credentials against the LDAP server.'],
['10','Code OIDC|OIDC code','Après validation et éventuelles étapes supplémentaires, Keycloak termine le parcours OIDC. Le portail ne communique jamais directement avec LDAP.|After validation and any extra steps, Keycloak completes the OIDC flow. The portal never talks directly to LDAP.']]]
]
let topic=0,detailStep=0
function sequence(data,l,selected=-1){
 const tr=s=>s.split('|')[l]||s.split('|')[0]
 const xs=[48,180,312],h=54+(data.length-4)*50
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${h}" width="100%" role="img" aria-label="${tr(data[0])}" style="display:block;max-width:510px;margin:auto">
 <rect width="360" height="${h}" rx="14" fill="#101f3c"/>
 ${xs.map((x,i)=>`<path d="M${x} 37V${h-10}" stroke="#516889" stroke-dasharray="3 4"/><rect x="${x-46}" y="7" width="92" height="30" rx="9" fill="${['#81ddff','#c6bdff','#83efd1'][i]}"/><text x="${x}" y="27" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#101f3c">${tr(data[i+1])}</text>`).join('')}
 ${data.slice(4).map(([pair,label],j)=>{
 const a=xs[pair[0]],b=xs[pair[1]],dir=Math.sign(b-a)||1,c=j===selected?'#69f4d4':'#a0caff'
 const path=a===b?`M${a} 25h${a>180?-27:27}v12H${a}`:`M${a} 33H${b}`
 const end=a===b?(a>180?1:-1):dir
 return `<g transform="translate(0 ${44+50*j})">${j===selected?'<rect x="4" width="352" height="48" rx="8" fill="#204666"/>':''}
 <text x="180" y="17" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="14" fill="#fff">${j+1}. ${tr(label)}</text>
 <path d="${path}" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${a}" cy="${a===b?25:33}" r="3" fill="${c}"/>
 <path d="M${b} ${a===b?37:33}l${-8*end} -5v10Z" fill="${c}"/>
 ${j===selected?'<circle class="traveller" r="4" fill="white"><animateMotion dur="2.8s" repeatCount="1" path="'+path+'"/></circle>':''}</g>`
 }).join('')}</svg>`
}
function detailView(data){
 const rows=data.slice(4),s=rows[detailStep]
 return `<h2>${t(data[0])}</h2><p>${t('Choisis une étape pour suivre l’échange simulé.|Pick a step to follow the simulated exchange.')}</p>
 <div class="trace">${sequence(data,lang,detailStep)}
 <div class="steps">${rows.map((r,i)=>`<button aria-pressed="${i===detailStep}" onclick="showStep(${i})">${i+1}</button>`).join('')}</div>
 <div aria-live="polite"><strong>${t(data[1+Number(s[0][0])])} → ${t(data[1+Number(s[0][1])])}</strong><p>${t(s[2])}</p></div></div>`
}
function showStep(i){
 detailStep=i
 const el=$('#trace')
 el.innerHTML=detailView(page===3?protocols[topic][5]:traces[n])
 el.querySelectorAll('button')[i].focus({preventScroll:true})
}
function protocolPage(){
 const [name,question,body,tip,url,data]=protocols[topic]
 return `<article><h1>${t('Les protocoles de Keycloak|Keycloak protocols')}</h1>
 <p>${t('Pour connecter Alice, choisis OpenID Connect ou SAML selon son application. Pour déléguer l’accès à une API, utilise OAuth 2.0. PKCE protège l’échange du code, JWT décrit un format et LDAP relie Keycloak à un annuaire.|Choose OpenID Connect or SAML for Alice’s sign-in, depending on her application. Use OAuth 2.0 to delegate API access. PKCE protects the code exchange, JWT describes a format and LDAP connects Keycloak to a directory.')}</p>
 <div class="topics">${protocols.map(([s],i)=>btn(s,'topic='+i+';detailStep=0;render()',topic===i)).join('')}</div>
 <h2>${t(question)}</h2><p>${t(body)}</p><section id="trace">${detailView(data)}</section>
 <div class="box">${t(tip)}</div><a href="${url}">${t('Documentation officielle|Official documentation')} · ${name}</a></article>`
}
