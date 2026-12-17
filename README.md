# DialDrop

**Share a contact by QR code. No app, no backend, nothing stored.**

Type your contact details into DialDrop, hit **Show QR**, and point someone's
phone camera at the screen. iOS and Android natively pop up "Add Contact" with
your info — the QR encodes a vCard 3.0 string, the same format as the .vcf
download, so the scanner never installs anything and never visits a website.

DialDrop is a 100% static site: no server, no API, no database, no cookies,
no analytics. Your contact data lives only in your browser and in the QR code
(or the share link you choose to send).

## How it works

```
You type a contact  →  DialDrop encodes a vCard 3.0 in a QR  →  scanner's camera
                                                                  ↓
                                   iOS / Android native "Add Contact" prompt
```

- **QR payload**: a vCard 3.0 card (`BEGIN:VCARD` … `END:VCARD`) with CRLF
  line endings, structured `N:` plus `FN:`, labeled `TEL`/`EMAIL`, and proper
  escaping of `\`, `;`, `,` and newlines. Empty fields are skipped.
- **Download .vcf**: a vCard 3.0 file generated entirely client-side via a
  Blob URL — works on any static host.
- **Share link**: the contact is serialized into URL query params
  (`?n=Jane&pn=5551234567&pl=Mobile&em=jane@acme.com…`), so any profile is
  restorable from a plain link. As soon as you edit anything, the address bar
  updates to a link that reproduces the edited profile — copy it and send it.

## Screenshot

![DialDrop screenshot](docs/screenshot.png)

![DialDrop QR display](docs/qr-modal.png)

<!-- TODO: record a demo GIF at docs/demo.gif and uncomment below

![DialDrop demo](docs/demo.gif)

-->

## Features

- Contact form: name, company, job title, multiple labeled phones, multiple
  labeled emails, website, postal address, notes
- Live contact-card preview that updates as you type
- Fullscreen, high-contrast QR display sized for showing from a phone screen,
  with a subtle reveal animation
- One-tap **Download .vcf** (vCard 3.0), **Copy text version**, **Copy link**,
  and **Reset**
- Shareable/restorable profiles via query params — still fully static
- Mobile-first, dark mode by default (with a light-mode toggle)
- PWA-ready: web manifest + basic offline support via a tiny service worker
- Zero backend: deploys to GitHub Pages, Netlify, Cloudflare Pages, nginx…
  anywhere that serves files

## Quick start (local dev)

```bash
git clone https://github.com/LanceAlthouse/dialdrop.git
cd dialdrop
npm install
npm run dev
```

Open <http://localhost:3000>. That's it — no env vars, no config, no account.

Other scripts:

```bash
npm run build        # static export into ./out
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run format       # prettier --write .
```

## Self-hosting

DialDrop builds to a plain static folder. Any static host works:

```bash
npm run build   # produces ./out
```

Then serve `./out` with anything:

```bash
# quick check locally
npx serve out

# nginx
location / {
    root /var/www/dialdrop;
    try_files $uri $uri/ /index.html;
}
```

### GitHub Pages (zero config)

The repo ships with `.github/workflows/nextjs.yml`. Push to `main` and the
workflow builds the static export and deploys it via the official Pages
actions — the site appears at `https://<user>.github.io/dialdrop`.

One-time setup: in the repo settings, set **Pages → Source → GitHub Actions**.

Asset paths are handled automatically: when the workflow deploys a _project_
site, `next.config.ts` adds the repo name as the `basePath`. A
`<user>.github.io` repo or a custom domain needs no basePath.

### Custom domain (e.g. `dialdrop.app`)

1. Add a `CNAME` file to the repo root containing your domain:

   ```
   dialdrop.app
   ```

2. Point DNS at GitHub Pages:
   - `www` (or any subdomain): a `CNAME record` to `<user>.github.io`
   - apex `dialdrop.app`: `A` records to GitHub's published IPs (see
     [their docs](https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site))

3. Push. The presence of the `CNAME` file tells the build to serve from the
   domain root (no basePath), and GitHub will provision HTTPS for you.

> The name **DialDrop** is a trademark of the project owner. Forks and
> derived works are welcome under the AGPL-3.0, but please pick a different
> name for your own deployment.

## Privacy

- Nothing is stored: no localStorage by default, no cookies, no backend.
- Nothing is sent anywhere: the QR, the .vcf, and the share link are all
  generated in your browser.
- The only network requests are for the app's own static assets.

## Formats

| Output     | Format               | Used for                        |
| ---------- | -------------------- | ------------------------------- |
| QR code    | vCard 3.0 (RFC 2426) | Native "Add Contact" on scan    |
| Download   | vCard 3.0 (RFC 2426) | `.vcf` import on any device     |
| Share link | URL query params     | Restoring a profile in DialDrop |

Note: the QR encodes the exact same vCard 3.0 text as the .vcf download —
labels, multiple numbers, organization and job title included — so scanning
and importing a file produce identical contacts.

## Roadmap (v2 — hooks left, not built)

- **Multiple saved profiles** (localStorage) — the contact model is already a
  single serializable object, ready to be stored in a list.
- **Hosted .vcf URLs + edit-after-share** — would need Cloudflare Workers or
  a small server; _future, requires a non-static host_.
- **Scan analytics** — opt-in, privacy-respecting; needs a collector, so also
  _future, requires a non-static host_.
- **NFC alternative** — Web NFC API on Android to tap-to-share a contact.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). All contributions are made under the
Developer Certificate of Origin (DCO) — sign off your commits with
`git commit -s`.

## License

[AGPL-3.0-only](LICENSE) — full text in the `LICENSE` file.

Plain language: DialDrop is free to use, self-host, and modify. If you
distribute modified versions — **or run a modified version as a hosted
service (SaaS)** — your derived version must also be released under the
AGPL-3.0, including its source code.

"DialDrop" is a trademark of the project owner; the license covers the code,
not the name.

## AI Disclosure

This project is created and maintained with assistance from Qwen4.
