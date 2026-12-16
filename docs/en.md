# Keycloak in nine diagrams

[README](../README.md) · [Français](fr.md) · [English](en.md)

Each image highlights one step. The numbered lines trace the full sequence. On the site, select a number to hold a step or press **Play** to follow the flow. These diagrams illustrate exchanges without making live requests.

## 1. One session, two apps

![One session, two apps — step 1](figures/en-1.svg)

1. **Catalogue → Keycloak** — The catalogue redirects Alice to Keycloak to verify her identity.
2. **Keycloak → Catalogue** — After sign-in, the browser returns a code to the catalogue.
3. **Delivery → Keycloak** — The delivery portal redirects the same browser to Keycloak.
4. **Keycloak → Delivery** — Keycloak finds the session and returns a fresh code to the portal without another password prompt if policy allows.

## 2. Realm boundaries

![Realm boundaries — step 2](figures/en-2.svg)

1. **Alice → boutique** — Alice’s account belongs to boutique. An account with the same name in master would be separate.
2. **Catalogue → boutique** — The catalogue uses the OpenID Connect configuration of the boutique realm.
3. **boutique → Catalogue** — The realm publishes its issuer. The catalogue checks this value in the ID token.

## 3. First sign-in

![First sign-in — step 1](figures/en-3.svg)

1. **Alice → Keycloak** — Alice enters her password on the Keycloak login page.
2. **Keycloak → Profile** — Keycloak verifies her credentials and establishes a session for the account console.
3. **Profile → Alice** — Alice views her profile. Signing in grants no admin role.

## 4. Who is the client?

![Who is the client? — step 2](figures/en-4.svg)

1. **Alice → Catalogue** — Alice opens the catalogue. She is the person who wants to sign in.
2. **Catalogue → Keycloak** — The catalogue sends client_id=catalogue-web in the sign-in request.
3. **Keycloak → Catalogue** — Keycloak looks up the client and checks the callback against its allowed addresses before redirecting the browser.

## 5. Where does the secret stay?

![Where does the secret stay? — step 2](figures/en-5.svg)

1. **SPA → Keycloak** — The browser presents the public Client ID and a PKCE challenge. No permanent secret lives in the SPA.
2. **Service → Keycloak** — Separately, the confidential service authenticates directly to Keycloak over HTTPS with its own secret.
3. **Keycloak → Service** — Keycloak returns the token to the service. Its secret never travels through the browser.

## 6. The PKCE code journey

![The PKCE code journey — step 2](figures/en-6.svg)

1. **SPA → Keycloak** — The SPA keeps a random verifier and sends its S256 challenge with the sign-in request.
2. **Keycloak → Callback** — After sign-in, Keycloak redirects the browser to /callback with a temporary code and the supplied state.
3. **Callback → SPA** — The callback route belongs to the SPA. It checks state and passes the code to the sign-in logic.
4. **SPA → Keycloak** — The SPA exchanges the code by presenting the original verifier at the token endpoint.
5. **Keycloak → SPA** — Keycloak compares the challenges. If checks pass, it issues tokens.

## 7. Three tokens, three jobs

![Three tokens, three jobs — step 2](figures/en-7.svg)

1. **Keycloak → Catalogue** — The catalogue validates the ID token to identify the signed-in person.
2. **Catalogue → API** — The catalogue attaches the access token to the API request. The API validates the token and permissions.
3. **Catalogue → Keycloak** — To renew access, the client presents its refresh token to Keycloak if one was issued.

## 8. An inherited permission

![An inherited permission — step 2](figures/en-8.svg)

1. **Role → Support** — Assign the commandes-lecture role to the support group.
2. **Support → Alice** — Alice belongs to support. She inherits the role assigned to the group.
3. **Role → Alice** — Check the resulting role in a fresh token with the right scopes, then in the API access rule.

## 9. A call without a user

![A call without a user — step 3](figures/en-9.svg)

1. **Service → Keycloak** — The service authenticates at the token endpoint with grant_type=client_credentials.
2. **Keycloak → Service** — Keycloak issues an access token representing the service account and its effective permissions.
3. **Service → API** — The service calls the API with this token. The API checks the audience and read role among other claims.

---

@copyright Riadh MNASRI
