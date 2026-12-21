# PINKPRINT accounts and social community

## Current private-first release
Local profiles, appearance, journal, goals, plans, vision boards, drafts and AI chat are on the device.
A locally chosen username is not a registered account. Do not collect passwords in local settings or
reuse the private PINKPRINT_ACCESS_TOKEN as a general user login credential.

## Next milestone: managed authentication and private sync
Recommended signup: verified email, unique username, password (managed by an authentication provider),
email verification, password reset, logout and account deletion. Consider a managed auth service such as
Supabase Auth rather than implementing password handling in the app or using the private Worker token.
The owner needs to approve the provider/project and email/recovery configuration before connecting it.

- Store only session material in Android SecureStore; never store plaintext passwords in the app database.
- Keep account-owned records scoped by a server-verified identity. Enforce ownership on every request with
  database row-level permissions and private object storage policies; do not trust a client-provided user ID.
- Migrate existing local content only after the user signs in and explicitly chooses to import it.
- Separate AI authentication from the single-user token: verify users' sessions server-side, rate-limit per user,
  restrict model/usage, and set a spending budget before allowing public signups.
- Test sign-up, verification, password recovery, logout, expiry, deletion, cross-account isolation, and sync conflict handling.
- Make privacy and export controls clear. Default all personal content to private.

## Later milestone: optional social community
Profiles can be made public intentionally; users select which Journey entries, boards, posts and goals they share.
Private journals, AI chats and unpublished content are never public by default.
Add community support spaces, posts, comments, reactions, and consensual direct messaging only after account
isolation and privacy controls work. Include block/mute/report, spam controls, safety moderation, account deletion,
visibility and audience controls, and age-appropriate protections before public launch.
Do not deploy public social features on the present single-token Worker.
