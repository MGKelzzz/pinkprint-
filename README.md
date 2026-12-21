# PINKPRINT 🩷

Your personal blueprint: a private, customizable personal-growth and creative studio.

## Version 0.3.1
- Settings gear in the main header; AI connection, profile, appearance, daily controls, privacy.
- Private on-device profile with display name, username preview, photo, bio, interests and goals. This is not a registered account yet.
- Custom accent, main text and solid background colors with a color wheel, hex input, and brightness control; photo background; compact/comfortable layout; optional patterned header.
- AI backend URL prefilled; securely save and test the private access token without an OpenAI call.
- Daily affirmation/theme with focus, priorities, morning movement/self-care and evening suggestions. Once-per-day AI generation when connected and enabled; offline date-based fallbacks. Existing user entries are preserved.
- Home and My Journey, private journal, personal blueprint, goals and reversible challenge-day checklists; XP/levels hidden by default.
- Hustle workspace with custom sections, goals/notes, Journey saving and optional AI Coach planning drafts.
- Vision Studio: collage/photos, drag and positioning, text editing, native font styles, stickers, shapes, expanded color palette and custom hex, finger drawing, brush widths, undo/redo strokes, layer controls and private boards. Eraser paints over drawing strokes. Android font availability depends on device.
- Blog Studio retains local drafts and the existing optional WordPress integration.

## Run and build
Install compatible Node.js (20.19+), run `npm install`, then `npx expo start`.
Run core tests with `node --test tests/core.test.cjs` and check the Android JavaScript bundle with
`npx expo export --platform android`. The GitHub Android APK workflow builds release APKs on main.
The Android application ID remains com.mgkelzzz.pinkprint. Do not uninstall just to upgrade: the existing
data is on the device and uninstalling or clearing storage may erase it. An update requires matching signing certificates.

## AI and privacy
See [AI_SETUP.md](AI_SETUP.md). The private Worker is already deployed; its API key is never placed in the mobile app.
Automatic daily AI generation uses API credits; turn it off in Settings if desired. No private notes are included in the daily generation.
Chat requests go to the configured backend and provider. The access token uses Android SecureStore.
The profile, preferences and personal content are local; there is no cloud backup or real multi-user account system yet.
Real accounts and optional social sharing are a separate security-sensitive milestone. See [ACCOUNT_ROADMAP.md](ACCOUNT_ROADMAP.md).

## Private account beta
See [AUTH_SETUP.md](AUTH_SETUP.md) for email verification and recovery setup, private profile testing, and current privacy boundaries.
