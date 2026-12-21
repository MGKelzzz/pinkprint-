# PINKPRINT v0.3.2 private-account beta

The account app points to the existing PINKPRINT Supabase project
(`whxjzifiirhsiduutoyr`). Only the public publishable key is embedded.
No Supabase service key, OpenAI key, private Worker access token or WordPress
credentials are included. The Worker/DNS/WordPress are not modified.

## Before testing real accounts

1. Open the [PINKPRINT dashboard](https://supabase.com/dashboard/project/whxjzifiirhsiduutoyr).
2. Authentication → Sign In / Providers → Email: keep **Confirm email** on.
   Disable anonymous sign-ins; keep email/password authentication enabled.
3. Authentication → Email Templates → Confirm signup:
   use a code instead of a redirect link. Subject: "Verify your PINKPRINT email".
   Body:
   ```html
   <h2>Welcome to PINKPRINT!</h2>
   <p>Use this verification code in the PINKPRINT app:</p>
   <p><strong>{{ .Token }}</strong></p>
   <p>Never share your code. If you didn't request this, ignore this email.</p>
   ```
4. Reset password template. Subject: "Reset your PINKPRINT password".
   Body:
   ```html
   <h2>PINKPRINT password recovery</h2>
   <p>Enter this recovery code in the PINKPRINT app:</p>
   <p><strong>{{ .Token }}</strong></p>
   <p>Never share this code. If you didn't request it, ignore this email.</p>
   ```
   Save each template. These verification and recovery flows do not require a
   deep-link redirect because the user enters the emailed code in the app.
5. Default Supabase email delivery is restricted to project team-member email
   addresses and is rate-limited. Test first with the project owner's email.
   Before broader signups, configure a custom SMTP provider, verify delivery,
   configure abuse protections and rate limits, and review any provider costs.

   Official docs:
   https://supabase.com/docs/guides/auth/auth-email-templates
   https://supabase.com/docs/guides/auth/auth-smtp

## Test in order

- Install the APK as an update; do not uninstall the previous version or erase
  its data if Android rejects the update.
- Select Continue in device-only space: verify original journal, boards, and
  preferences are present. This guest workspace is deliberately not synced.
- Create account with email and a unique 12-character-or-longer password.
- Confirm the emailed code, open Settings → Profile, choose a username, edit
  the profile, optionally select a photo under 5 MB, and press Save private profile.
- Sign out; sign in; verify the same private cloud profile.
- Sign out, use Forgot password, verify the emailed recovery code, choose a new
  password, and sign in again. Do not send anyone passwords or codes.
- With a second authorized beta account, verify separation of all account
  content and integration credentials. Do not create real test accounts
  without the account owner's permission.

## Privacy boundary

An applied Supabase migration creates the private owner-only profile table and
private avatar bucket. Database RLS isolation tests passed in a rollback-only
transaction. Real-device signup, email delivery, recovery and image upload have
not yet been exercised. The app uses managed Auth, stores sessions in Android
SecureStore, and uses immutable user-scoped AsyncStorage/SecureStore keys for
local workspace content. Ordinary journal and board data is in app-private
local storage, not end-to-end encrypted and not cloud synced. Profiles and
avatars are cloud-saved explicitly. No automatic import, public profiles,
community messaging, social posting, or automatic AI-token distribution is
enabled. Device-only content is still accessible to someone using the
unlocked phone who chooses the guest space.

Before public release: complete account deletion/export, authenticated AI
gateway and budget, content privacy and cross-device sync tests, proper APK
release signing and community safety features.
