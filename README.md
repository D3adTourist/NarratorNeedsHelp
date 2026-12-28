# NarratorNeedsHelp

A living archive of thoughts, letters, memories, and unfinished sentences.

No moral lessons. No edits. No explanations required.

## Requirements

- Node.js 20.9 or newer
- Yarn 1.22
- For production: PostgreSQL

Local development does not need Docker. If `DATABASE_URL` is unset, the app stores data in `./pgdata` using PGlite. For hosted Postgres, including Supabase, set `DATABASE_URL` to the session pooler URI.

## Setup

```bash
cp .env.example .env.local
```

Set `BETTER_AUTH_SECRET` to a random string of at least 32 characters. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` if you want a moderator account created on boot.

```bash
yarn
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

If you set the example admin values in `.env.local`, sign in at `/account` with `moderator@example.com` and the password from `ADMIN_PASSWORD`, then open `/moderation`.

## Scripts

- `yarn dev` — development server
- `yarn build` — production build
- `yarn start` — serve the production build
- `yarn test` — domain tests
- `yarn lint` — ESLint

## Environment

See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Session signing secret |
| `BETTER_AUTH_URL` | Public site URL |
| `DATABASE_URL` | Hosted PostgreSQL. Required on Netlify and Vercel |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Optional first moderator |

## Content rules

- Community writing is stored as submitted.
- Demonstration fragments are labelled demonstration.
- The two stories from the original project are labelled origin material.
- Anonymous publishing still goes through screening, rate limits, reports, and moderation.

## Deployment

Netlify uses `netlify.toml`. Set `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` in the site environment.

1. Provision PostgreSQL and set `DATABASE_URL`.
2. Set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`.
3. Run `yarn build` and `yarn start`, or deploy the Next.js app to a Node host.

Do not rely on PGlite in production.
