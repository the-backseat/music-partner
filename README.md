<img src="public/icon.svg" width="64" height="64" alt="">

# music-partner

A web app to learn and practise music, guitar first. So far it is an interface prototype with two example songs, and a microphone page that names the note you play and measures the delay.

## Start

Install [Vite+](https://viteplus.dev/guide/), then:

```sh
cp env.example .env
vp install
vp dev
```

To run locally without a Google account, use `DEV_SKIP_AUTH=true vp dev` in place of `vp dev`. This opens the app to anyone who can reach that dev server. It creates no user or session. Production builds ignore the flag.

To test Google sign-in, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`, register `http://localhost:3000/api/auth/callback/google` as a redirect URI in Google Cloud, then restart with `vp dev`. Without credentials, this mode stays on the sign-in page.

Production requires both Google credentials as Worker secrets. To check local settings without requiring them, run `NODE_ENV=development vp exec void env check`.

Stop any server running with the bypass before running browser tests. They reuse the dev server and create temporary Better Auth sessions in local D1 without Google credentials.

- [AGENTS.md](AGENTS.md): the rules, for humans and agents alike
- [docs/adr](docs/adr): the decisions and their reasons

See [Production on Cloudflare](docs/deployment.md) for deployment and recovery.

## Before committing

Install [Betterleaks v2](https://github.com/betterleaks/betterleaks) on your PATH (`brew install betterleaks` on macOS). The pre-commit hook installed by `vp install` runs `vp staged`, then scans staged changes for secrets. It blocks the commit if Betterleaks is missing or finds a secret.
