# PINKPRINT 🩷🐆

**Your life. Your patterns. Your blueprint.**

PINKPRINT is a personal-growth and self-discovery app designed around self-directed change—not a personality makeover. Its visual direction is hot pink and black with a cheetah-print pattern, neon accents, and a bold Y2K feel. The print is a pattern, not a cheetah illustration.

## Current app features

- **Daily affirmation:** a new AI-written affirmation is generated and cached each day when the private backend is connected; an offline daily rotation is available otherwise.
- **My Hustles:** customizable work and income areas with a dedicated AI assistant for career, tattoo practice, Neon Dahlia, freelancing, side hustles, and additional user-created areas.
- **Vision Studio:** touch-drag positioning, 25 font-family choices (13 Android built-ins plus 12 bundled Google Fonts) with live previews and font search, text styling, a 24-color palette, drawing tools, and 97 built-in stickers organized into browsable categories with keyword search.

- **Home:** daily focus, mood check-in, daily reset checklist, XP/levels, and an affirmation.
- **Blueprint:** editable self-discovery prompts and personal life areas.
- **Coach:** guided offline reflection prompts for thinking clearly, planning a next step, confidence, and getting unstuck. This is a local reflection tool, not a connected AI service or therapist.
- **Create Studio:** private journal entries, a touch-editable photo-and-sticker vision board, and locally saved blog drafts.
- **Goals:** add, complete, and delete goals; completion earns XP.
- **Journey:** a timeline assembled from journal entries, completed goals, saved reflections, and vision-board items.
- **Local persistence:** personal content is saved on the device with AsyncStorage. No account or paid service is required for these core features.

## Important scope notes

- Vision Studio includes Android's built-in typefaces plus 12 bundled Google Fonts for decorative styling. The built-in sticker library uses emoji/symbols, and users can also import their own transparent PNG artwork from the device photo library. It supports local photos, text, stickers, drawing, and touch-drag placement. Verify the editor on physical Android devices before release.
- Blog Studio saves drafts locally. WordPress login, media uploads, scheduling, and publishing are not connected.
- Coach guidance is currently offline and template-based. Live AI requires deployment of the authenticated Worker and secure configuration in the app. The repository contains the client and backend implementation, but no live connection is claimed until deployment and device testing succeed.
- Data is stored locally on the device. Uninstalling the app or clearing app storage may erase it; cloud sync and encrypted backup are not implemented.
- This repository is source code, not proof that a new APK has successfully built. A build must complete successfully before an APK can be called ready.

## Run the app

1. Install Node.js 20 or newer.
2. Clone this repository and enter its folder.
3. Run `npm install`.
4. Run `npx expo start`.
5. Open it with Expo Go or a configured Android development environment.

## Android APK

The project uses Expo SDK 54. To produce a release APK locally, generate the native Android project with `npx expo prebuild --platform android`, then run `cd android && ./gradlew assembleRelease` on a machine with the Android build requirements installed. The output is normally `android/app/build/outputs/apk/release/app-release.apk`.

## Before calling it finished

A production-ready release still needs a successful clean build, device testing on the intended Samsung Galaxy Fold, accessibility and small-screen checks, validation of persistence/error handling, a privacy/data-export plan, and implementation or explicit removal of unfinished integrations (AI Coach, photo-based vision boards, and WordPress publishing).


## PinkPrint AI

The Coach tab now includes a real AI chat interface. It requires a deployed authenticated backend; it is intentionally not connected until you configure it. See [AI_SETUP.md](AI_SETUP.md) for Cloudflare Worker deployment, secure secrets, and app connection steps. Never put an OpenAI API key in the mobile app.
