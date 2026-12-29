# Beaujock Enterprises website

Next.js 16.4.5 (App Router) + Tailwind CSS v4. Bilingual (English `/en`, French `/fr`).

## Run it
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Where things are
- `dictionaries/en.ts`, `dictionaries/fr.ts`: all page text. Edit wording here.
- `app/[lang]/`: pages (home with the Web Presence service, contact). Old `/web-presence` links redirect to home (`next.config.ts`).
- `app/actions.ts`: form validation; `lib/mail.ts`: email delivery (Nodemailer over SMTP).
- `proxy.ts`: sends `/` to `/en` or `/fr` from the visitor's browser language (or their last choice).
- SEO: per-page titles/descriptions, canonical + hreflang, Open Graph image (`public/og.png`), `sitemap.xml`, `robots.txt`, JSON-LD (business, service).
- IndexNow: `public/<key>.txt` holds the key. After each production deploy on Vercel, `.github/workflows/indexnow.yml` runs `scripts/indexnow.mjs`, which sends every sitemap URL to Bing and other IndexNow engines. Run it by hand with `npm run indexnow`.

## Forms
The contact form (`/[lang]/contact`) sends submissions to `WEB_BUILDER_EMAIL`.
Set the `SMTP_*` variables (see `.env.example`) for real delivery. Without `SMTP_HOST`, dev prints the email to the console and production shows an error to the visitor.
