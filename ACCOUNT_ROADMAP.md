# PINKPRINT private-first accounts and future community

## v0.3.2 account beta
- Managed email/password authentication and verification/recovery codes,
  session stored in SecureStore; email-template setup and device testing still required.
- A private profile with a unique username, display name, bio, interests, goals,
  and private avatar, saved explicitly to Supabase.
- Separate local workspaces per account; the original device-only workspace
  is retained. No automatic transfer or public sharing of its information.
- Read AUTH_SETUP.md for the required email setup and beta test checklist.

## Next milestones
- Account data export and deletion; opt-in, conflict-safe cloud sync and
  explicit import of older device-only content.
- Private per-user AI authentication, quotas, server-side session verification
  and spending cap. Do not distribute or embed the current private Worker token.
- Public release requires production email delivery, abuse controls, Android
  release signing, privacy disclosure, and end-to-end tests.

## Later: optional community
- Selectively share a profile, vision board, journey entry or post.
- Keep journals, AI chat, goals and drafts private by default.
- Add support spaces, comments, reactions, direct messaging with consent,
  blocking/muting/reporting, moderation, privacy controls and abuse safeguards.
