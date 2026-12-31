# BEBC Photobooth

An iPad photo booth. Live at https://juelhaddad.github.io/photobooth/ once deployed.

- **Host settings:** press and hold the booth name on the Welcome screen, then enter your PIN (you choose it the first time).
- **QR codes:** set `SUPABASE_URL` in `src/config/supabase.ts`, then sign in with the booth account in host settings. Never commit a secret or service_role key, or a password.
- **Clear photos:** host settings, "Delete all event photos". Expired links do not delete photos.
- **Deploy:** every push to `main` publishes the site (GitHub: Settings, Pages, Source: GitHub Actions).
- **Run locally:** `npm install`, then `npm run dev`.
