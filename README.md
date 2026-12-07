# featurator.com

The website and platform for **Featurator**, which creates knowledge graphs and knowledge bases for AI Engines. A
product of [The AI Engines](https://theaiengines.com), by Aitzhan & Company LLC. Next.js 16, hosted on Vercel, code
on GitHub, domain at GoDaddy. It started as a copy of the theaiengines.com site and shares its design and login.

## Pages

| Path | Login | What it is |
| --- | --- | --- |
| `/` | no | Public home page |
| `/login` | no | Log in with an account your administrator created |
| `/privacy`, `/terms` | no | Privacy Policy and Terms of Service |
| `/app` | yes | The platform: Home, Knowledge graphs, Knowledge bases, Account |

The platform uses One AI Platform's look: hairline grid, sidebar with a solid current item, round icon buttons,
Geist, light and dark (the theme button cycles Auto → Light → Dark).

## How hosting fits together

- **GitHub** (`nurrrrx/featurator.com`) holds the code.
- **Vercel** (project `featurator-com`) builds every push. A push to `main` goes live on featurator.com; any other
  branch gets a preview URL.
- **GoDaddy** holds the domain and its DNS: an A record for `featurator.com` and a CNAME for `www`, pointing at Vercel.

## Accounts

There is no sign-up: accounts are by invitation. They live in the `AUTH_USERS` environment variable as a JSON array,
with each password stored only as a scrypt hash. People log in with their username or email. To add someone:

```sh
node scripts/hash-password.mjs --id ana --username ana --email ana@example.com --name "Ana"   # asks for a password, or generates one
```

Add the printed object to `AUTH_USERS` in Vercel (Settings → Environment Variables), then redeploy. Remove an entry to
close an account. Sessions are signed with `AUTH_SECRET` and last 7 days.

The company name, support email and policy date are in `src/lib/site.ts`.

## Run it locally

```sh
cp .env.example .env.local   # then fill in AUTH_SECRET and AUTH_USERS
npm install
npm run dev                  # http://localhost:3000
```
