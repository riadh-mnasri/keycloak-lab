# Keycloak in nine diagrams

[README](../README.md) · [Français](fr.md) · [English](en.md)

The first image highlights one step. The second shows the complete sequence. The numbered lines trace the full sequence. On the site, select a number to hold a step or press **Play** to follow the flow. These diagrams illustrate exchanges without making live requests.

## 1. One session, two apps

![One session, two apps — step 1](figures/en-1.svg)

1. **Catalogue → Keycloak** — The catalogue redirects Alice to Keycloak to verify her identity.
2. **Keycloak → Catalogue** — After sign-in, the browser returns a code to the catalogue.
3. **Delivery → Keycloak** — The delivery portal redirects the same browser to Keycloak.
4. **Keycloak → Delivery** — Keycloak finds the session and returns a fresh code to the portal without another password prompt if policy allows.

### Two logins, one SSO session

![Two logins, one SSO session](figures/en-sequence-1.svg)

1. **GET /auth** · The browser requests sign-in for catalogue-web. It has no SSO session yet.
2. **SSO session** · Alice signs in at Keycloak. The browser stores a session cookie for the Keycloak domain.
3. **Code A** · The catalogue receives code A via the browser and exchanges it for its own tokens.
4. **GET /auth** · The delivery portal starts a separate request. The browser sends the cookie to Keycloak.
5. **Code B** · If the session and policies allow it, Alice need not sign in again. Code B belongs to the portal. The apps do not share codes.

## 2. Realm boundaries

![Realm boundaries — step 2](figures/en-2.svg)

1. **Alice → boutique** — Alice’s account belongs to boutique. An account with the same name in master would be separate.
2. **Catalogue → boutique** — The catalogue uses the OpenID Connect configuration of the boutique realm.
3. **boutique → Catalogue** — The realm publishes its issuer. The catalogue checks this value in the ID token.

### From realm to public keys

![From realm to public keys](figures/en-sequence-2.svg)

1. **Discovery** · The client reads /realms/boutique/.well-known/openid-configuration from its configured trusted address.
2. **issuer** · Locally the expected issuer is http://localhost:8080/realms/boutique. The path distinguishes this realm from master.
3. **Bearer JWT** · After sign-in the client presents an access token intended for this API.
4. **jwks_uri** · The API obtains public keys from its trusted issuer’s discovery jwks_uri. It can cache them.
5. **kid · iss · aud** · The kid helps select a key. The API also verifies the signature, exact issuer, audience and validity period.

## 3. First sign-in

![First sign-in — step 1](figures/en-3.svg)

1. **Alice → Keycloak** — Alice enters her password on the Keycloak login page.
2. **Keycloak → Profile** — Keycloak verifies her credentials and establishes a session for the account console.
3. **Profile → Alice** — Alice views her profile. Signing in grants no admin role.

### Why use a temporary password?

![Why use a temporary password?](figures/en-sequence-3.svg)

1. **Users › Add user** · In boutique, create alice. A new account alone has no local password.
2. **Temporary: ON** · Exercise variation: in Credentials, set a temporary password for the test account.
3. **Login** · Alice submits her initial password on the Keycloak sign-in page.
4. **UPDATE_PASSWORD** · Keycloak asks Alice to choose a new password before completing sign-in.
5. **New password** · The new password must satisfy realm policy. Alice uses that new value at her next sign-in.

## 4. Who is the client?

![Who is the client? — step 2](figures/en-4.svg)

1. **Alice → Catalogue** — Alice opens the catalogue. She is the person who wants to sign in.
2. **Catalogue → Keycloak** — The catalogue sends client_id=catalogue-web in the sign-in request.
3. **Keycloak → Catalogue** — Keycloak looks up the client and checks the callback against its allowed addresses before redirecting the browser.

### How Keycloak identifies the client

![How Keycloak identifies the client](figures/en-sequence-4.svg)

1. **client_id** · The SPA sends client_id=catalogue-web with response_type=code and scope=openid.
2. **boutique** · Keycloak looks up this Client ID in the realm named in the URL. A matching display name is insufficient.
3. **redirect_uri** · In this lab only http://localhost:3000/callback is registered. The /home path does not match.
4. **302 · code** · After validation and sign-in, the browser follows the redirect to the registered callback.
5. **state** · The callback is part of the SPA. It checks that state matches the original transaction before continuing.

## 5. Where does the secret stay?

![Where does the secret stay? — step 2](figures/en-5.svg)

1. **SPA → Keycloak** — The browser presents the public Client ID and a PKCE challenge. No permanent secret lives in the SPA.
2. **Service → Keycloak** — Separately, the confidential service authenticates directly to Keycloak over HTTPS with its own secret.
3. **Keycloak → Service** — Keycloak returns the token to the service. Its secret never travels through the browser.

### Two ways to prove identity

![Two ways to prove identity](figures/en-sequence-5.svg)

1. **Client ID + PKCE** · The public client starts a request with its ID and a temporary challenge. The Client ID is visible.
2. **code** · After Alice signs in, the code returns to the SPA through its callback.
3. **code_verifier** · The SPA proves possession of this transaction’s verifier. PKCE does not make it a confidential client.
4. **Secret vault** · In an independent flow, livraison-service reads its own private credential from a server-side vault.
5. **client_secret_basic** · The service can use HTTP Basic over TLS at the token endpoint. The value stays out of the browser and logs.

## 6. The PKCE code journey

![The PKCE code journey — step 2](figures/en-6.svg)

1. **SPA → Keycloak** — The SPA keeps a random verifier and sends its S256 challenge with the sign-in request.
2. **Keycloak → Callback** — After sign-in, Keycloak redirects the browser to /callback with a temporary code and the supplied state.
3. **Callback → SPA** — The callback route belongs to the SPA. It checks state and passes the code to the sign-in logic.
4. **SPA → Keycloak** — The SPA exchanges the code by presenting the original verifier at the token endpoint.
5. **Keycloak → SPA** — Keycloak compares the challenges. If checks pass, it issues tokens.

### PKCE, request by request

![PKCE, request by request](figures/en-sequence-6.svg)

1. **S256** · The SPA generates a random code_verifier and computes code_challenge = BASE64URL(SHA256(ASCII(code_verifier))) without padding.
2. **Redirect** · The SPA keeps the verifier and state for this attempt and navigates to the authorization endpoint.
3. **GET /auth** · The request includes client_id, redirect_uri, response_type=code, scope=openid, state, code_challenge and code_challenge_method=S256.
4. **302 · Location** · After sign-in, Keycloak redirects with code and state. No access token travels in this URL.
5. **/callback** · The SPA compares state to its stored value. A mismatch stops processing.
6. **POST /token** · The form body includes grant_type=authorization_code, code, client_id, redirect_uri and code_verifier.
7. **200 · JSON** · Keycloak checks the single-use code and challenge. A successful response includes access_token and id_token for this OIDC request.

## 7. Three tokens, three jobs

![Three tokens, three jobs — step 2](figures/en-7.svg)

1. **Keycloak → Catalogue** — The catalogue validates the ID token to identify the signed-in person.
2. **Catalogue → API** — The catalogue attaches the access token to the API request. The API validates the token and permissions.
3. **Catalogue → Keycloak** — To renew access, the client presents its refresh token to Keycloak if one was issued.

### Read and renew a token

![Read and renew a token](figures/en-sequence-7.svg)

1. **id_token** · The client validates the ID token. For example, sub identifies Alice at this issuer and aud contains catalogue-web.
2. **access_token** · The client sends Authorization: Bearer … to the API. Example: the audience includes commandes-api.
3. **iss · aud · exp** · The API verifies the signature with a trusted key, issuer, audience and validity period before checking permissions.
4. **refresh_token** · If issued a refresh token, the client can send grant_type=refresh_token to Keycloak. This token never goes to the API.
5. **New tokens** · If the session remains valid, the client receives a new access token and stores the new refresh token if Keycloak rotates it.

## 8. An inherited permission

![An inherited permission — step 2](figures/en-8.svg)

1. **Role → Support** — Assign the commandes-lecture role to the support group.
2. **Support → Alice** — Alice belongs to support. She inherits the role assigned to the group.
3. **Role → Alice** — Check the resulting role in a fresh token with the right scopes, then in the API access rule.

### From group to access check

![From group to access check](figures/en-sequence-8.svg)

1. **support** · In boutique, Alice joins support. This group has the commandes-lecture realm role.
2. **Scope + mapper** · Allowed scopes and the role mapper determine which effective roles appear in the token.
3. **realm_access.roles** · With the usual mapper and appropriate scopes, a fresh access token includes commandes-lecture in realm_access.roles.
4. **GET /commandes** · The catalogue presents the token to an API configured for this audience. Hiding a button does not protect the route.
5. **200 · 401 · 403** · In this example, a missing or invalid token yields 401. A valid token without the role yields 403. With the required rights the read succeeds.

## 9. A call without a user

![A call without a user — step 3](figures/en-9.svg)

1. **Service → Keycloak** — The service authenticates at the token endpoint with grant_type=client_credentials.
2. **Keycloak → Service** — Keycloak issues an access token representing the service account and its effective permissions.
3. **Service → API** — The service calls the API with this token. The API checks the audience and read role among other claims.

### The overnight job

![The overnight job](figures/en-sequence-9.svg)

1. **POST /token** · livraison-service authenticates and sends grant_type=client_credentials. No browser redirect is involved.
2. **Effective roles** · Keycloak considers the service account roles and the roles allowed by the client scopes.
3. **access_token** · The token subject is the service account. By default this flow does not issue a refresh token in Keycloak.
4. **GET /commandes** · The service presents its access token to the API. The API validates the token and read role.
5. **200 · JSON** · The API returns permitted orders. Once the token expires the service can repeat the Client Credentials request.

## Protocols and formats

## OAuth 2.0

**Who can read my orders?**

OAuth 2.0 is an authorization framework. Alice is the resource owner, the catalogue is the client, Keycloak is the authorization server and the API is the resource server. The API decides whether to allow a request. OAuth alone does not define proof of sign-in for the client.

### Authorize a read

![Authorize a read](figures/en-sequence-p0.svg)

1. **commandes.read** · The catalogue requests limited authorization. Alice visits Keycloak in her browser.
2. **code** · After authentication and authorization, the browser returns a single-use code to the catalogue.
3. **code + verifier** · The client submits the code and its PKCE verifier to the token endpoint.
4. **access_token** · The server issues an access token. Granted permissions may be narrower than requested.
5. **Bearer** · The catalogue attaches the token to its HTTPS request. The API checks validity, intended audience and permission to read.

A scope describes requested access. A role represents a responsibility assigned to an identity. Their mapping depends on configuration. Here commandes.read is an example scope you would configure. [Source](https://www.rfc-editor.org/rfc/rfc6749)

## OpenID Connect

**Who just signed in?**

OpenID Connect (OIDC) adds an identity layer to OAuth 2.0. The client requests the openid scope. Keycloak acts as the OpenID Provider and returns a signed ID token describing sign-in. The iss and sub pair identifies the account at that issuer.

### Sign in with OIDC

![Sign in with OIDC](figures/en-sequence-p1.svg)

1. **Discovery** · The SPA discovers provider endpoints and keys from the trusted realm configuration.
2. **scope=openid** · The SPA initiates a code request with PKCE. In this example it also generates state and nonce.
3. **Login** · Keycloak authenticates Alice or finds her SSO session.
4. **code + state** · The code returns through the browser. The SPA checks state and exchanges the code with its PKCE verifier.
5. **id_token** · The SPA checks the signature, iss, aud, exp and the nonce it sent. It can then identify Alice by iss and sub.

In the shop, the ID token is for the catalogue. The access token is for authorized resources. Use an OIDC library to validate responses and manage the session. [Source](https://openid.net/specs/openid-connect-core-1_0.html)

## SAML 2.0

**How do I connect an enterprise portal?**

SAML 2.0 is another way to federate sign-in. Here the portal is the service provider (SP) and Keycloak is the identity provider (IdP). They exchange metadata containing identifiers, endpoints and certificates.

### Portal-initiated SSO

![Portal-initiated SSO](figures/en-sequence-p2.svg)

1. **AuthnRequest** · The SP requests authentication and redirects the browser to the IdP.
2. **SSO** · The browser forwards the request. Keycloak checks the session or authenticates Alice.
3. **SAMLResponse** · Keycloak produces an XML response containing an assertion with the configured signatures.
4. **POST ACS** · The browser posts the response to the Assertion Consumer Service, the SP’s receiving endpoint.
5. **Session** · The SP verifies required signatures, issuer, audience, destination, timestamps and request correlation before creating a session.

If software asks for an ACS URL and Entity ID, check its SAML documentation. An XML assertion carries identity and attributes here. This flow does not automatically grant an OAuth token for API calls. [Source](https://www.keycloak.org/docs/latest/server_admin/#_saml_clients)

## PKCE

**Why add a verifier?**

PKCE binds the authorization code to the initiating transaction. The client creates a random value for each attempt and sends a challenge. The original verifier is needed to satisfy this check at exchange time.

### PKCE, request by request

![PKCE, request by request](figures/en-sequence-p3.svg)

1. **S256** · The SPA generates a random code_verifier and computes code_challenge = BASE64URL(SHA256(ASCII(code_verifier))) without padding.
2. **Redirect** · The SPA keeps the verifier and state for this attempt and navigates to the authorization endpoint.
3. **GET /auth** · The request includes client_id, redirect_uri, response_type=code, scope=openid, state, code_challenge and code_challenge_method=S256.
4. **302 · Location** · After sign-in, Keycloak redirects with code and state. No access token travels in this URL.
5. **/callback** · The SPA compares state to its stored value. A mismatch stops processing.
6. **POST /token** · The form body includes grant_type=authorization_code, code, client_id, redirect_uri and code_verifier.
7. **200 · JSON** · Keycloak checks the single-use code and challenge. A successful response includes access_token and id_token for this OIDC request.

PKCE protects the code exchange. In this flow, state correlates the browser response to its request and nonce binds the ID token to the OIDC request. These values have distinct jobs. [Source](https://www.rfc-editor.org/rfc/rfc7636)

## JWT

**What is inside a signed token?**

JWT is a token format. In the common signed compact form, three dot-separated segments represent the header, payload and signature. An OIDC ID token is a JWT. OAuth 2.0 does not mandate one access token format.

### Validate a signed JWT

![Validate a signed JWT](figures/en-sequence-p4.svg)

1. **JWT** · The client presents a signed access token. The following fields are illustrative.
2. **Header · kid** · The API checks that alg is allowed and uses kid to find the expected signing key.
3. **JWKS** · If needed, it retrieves and caches public keys from the trusted realm endpoint.
4. **Signature** · The API verifies the signature over the first two segments with the correct public key for this asymmetric signature.
5. **Payload** · It checks iss, aud and exp among other claims. For example, aud includes commandes-api and exp is a Unix timestamp in seconds.
6. **200 / 401 / 403** · The final decision depends on token validity and the permissions required for the resource.

Reading a signed JWT requires no key. Verifying its signature requires a trusted key and an allowed algorithm. Signing protects integrity but does not hide the data. [Source](https://www.rfc-editor.org/rfc/rfc7519)

## LDAP / AD

**Where do employee accounts live?**

LDAP is a directory access protocol. Active Directory (AD) is a directory service that supports LDAP among other protocols. With user federation, Keycloak can consult this directory while the application continues using OIDC or SAML.

### Directory-backed sign-in

![Directory-backed sign-in](figures/en-sequence-p5.svg)

1. **OIDC** · The portal redirects Alice to Keycloak for sign-in.
2. **Search** · Here Keycloak looks up the account in the directory over a TLS-protected connection.
3. **Attributes** · The provider maps directory attributes to Keycloak profile fields using configured mappers.
4. **Bind** · In this password-based scenario, Keycloak validates credentials against the LDAP server.
5. **OIDC code** · After validation and any extra steps, Keycloak completes the OIDC flow. The portal never talks directly to LDAP.

The directory can remain the source of truth for accounts. Import, synchronization and group mappings depend on the provider configured in User federation. [Source](https://www.keycloak.org/docs/latest/server_admin/#_ldap)

---

@copyright Riadh MNASRI
