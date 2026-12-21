# PinkPrint AI setup

The private Cloudflare Worker is deployed at https://pinkprint-api.dejun17.workers.dev.
The repository's server/worker.js handles POST /chat. Its OpenAI API key and PinkPrint
access token remain server secrets; do not put the OpenAI key into the app or GitHub.

## Connect the Android app (v0.3.1)

1. Tap the labeled **Settings** gear in the main header, or **Settings** in Coach.
2. Under **AI Connection**, keep the prefilled deployed backend URL.
3. Enter the same private PINKPRINT_ACCESS_TOKEN used on the Worker.
4. Choose **Save & test connection**. The verified Worker rejects an empty message
   array before contacting OpenAI; this tests token authentication without using
   the AI provider. A custom backend receives only a GET connectivity test.
5. Open Coach and send a test message to check provider key validity and billing.

The access token is stored with Android SecureStore. The app migrates an existing
saved connection when settings are saved. Do not share the token or API key.

## Daily AI reset
The app generates a plan once per local calendar day on opening Home with a
configured connection, using the date and a theme, not private app notes. This
can consume API credits; disable the automatic AI reset in Settings if desired.
Offline guidance rotates daily; saved user entries are not automatically replaced.
The Hustle workspace lets users draft a planning request and review it before
sending any personal details to Coach.

Messages sent to AI are transmitted to your configured backend and its provider.
The Worker does not save messages; chat history is kept on the device. This is a
private-app gate, not a full account or multi-user authentication system.
