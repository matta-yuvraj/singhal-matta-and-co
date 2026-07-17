# Singhal Matta & Co. — Website

Marketing site for Singhal Matta & Co., Chartered Accountants, New Delhi (est. 1973).

Static HTML with no build step. Pages are assembled in the browser by `support.js`,
which resolves the custom `<x-dc>`, `<helmet>` and `<dc-import>` tags the pages are
written in.

---

## Running it locally

The site **cannot be opened directly from the filesystem** — `support.js` uses
`fetch()` to pull in the shared header and footer, and `file://` URLs block that.
Serve the folder over HTTP instead:

```bash
python3 -m http.server 8765
```

Then open <http://localhost:8765/Home.dc.html>.

Note that the clean URLs (`/about`, `/services`, …) will **404 locally** — those are
produced by Netlify's rewrite rules, which a plain file server doesn't apply. To
exercise them locally, use the Netlify CLI instead:

```bash
npx netlify-cli dev
```

## Deploying

Hosted on **Netlify**. There is no build command — `netlify.toml` simply publishes
this directory as-is.

1. In Netlify, **Add new site → Import an existing project** and pick this repo.
2. Leave the build command empty and the publish directory as `.` (`netlify.toml`
   already sets this).
3. Deploy. Every push to `main` redeploys automatically.

### Custom domain

The site is configured for `https://singhalmatta.com` — that domain is hardcoded in
each page's `<link rel="canonical">`, the Open Graph tags, `sitemap.xml` and
`robots.txt`. To point it at the domain:

1. Netlify → **Domain management → Add a domain** → `singhalmatta.com`.
2. Follow Netlify's DNS instructions (either delegate the nameservers, or add their
   `A`/`CNAME` records at your registrar).
3. Enable **HTTPS** (Netlify provisions a free Let's Encrypt certificate).

If you deploy to a **different** domain, search and replace `singhalmatta.com`
across `*.dc.html`, `sitemap.xml` and `robots.txt` — otherwise the canonical tags
will point search engines at a domain you don't serve.

## How the URLs work

Each page keeps its `.dc.html` filename on disk, because `support.js` fetches
`Site Header.dc.html` and `Site Footer.dc.html` relative to the page URL — so the
files must stay **flat at the site root** and keep those exact names.

`netlify.toml` maps a tidy path onto each file with a `200` rewrite, so visitors
never see the filename:

| URL | serves |
| --- | --- |
| `/` | `Home.dc.html` |
| `/about` | `About.dc.html` |
| `/services` | `Services.dc.html` |
| `/team` | `Team.dc.html` |
| `/knowledge-bank` | `Knowledge Bank.dc.html` |
| `/kb-acts`, `/kb-rules`, `/kb-forms`, `/kb-links`, `/kb-utilities`, `/kb-calculators` | the matching `KB *.dc.html` |
| `/careers` | `Careers.dc.html` |
| `/contact` | `Contact.dc.html` |
| `/disclaimer` | `Disclaimer.dc.html` |

Every clean path is a **single segment** on purpose. A nested path such as
`/kb/acts` would make the browser resolve `./Site Header.dc.html` against `/kb/`,
and the component fetch would 404.

Anything unmatched serves `404.html`.

## Forms

The enquiry (Home), Contact and Careers forms all call `sendEnquiry()` from
`forms.js`, which delegates to **Web3Forms** (`web3forms.js`). Submissions are
emailed; there is no server to maintain.

> **Known limitation — résumé uploads.** The Careers form has a file input, and
> Web3Forms' free tier does not deliver attachments. Applications will arrive, but
> the attached résumé may not. If that matters, switch to the Google Apps Script
> backend described in `apps-script/FormHandler.gs.txt` — it writes each submission
> to a Google Sheet and saves résumés to Drive. Deploy it as a Web App, then
> re-export its `sendEnquiry` from `forms.js` in place of the Web3Forms line.

To change where mail is delivered, create a new key at
[web3forms.com](https://web3forms.com) against the destination inbox and update
`ACCESS_KEY` in `web3forms.js`.

## Knowledge Bank updates

`updates.js` renders the regulatory updates on the Home and Knowledge Bank pages.

- **Fallback mode (current):** `SHEET_ID` is empty, so the static `UPDATES` list in
  the file is shown. Publish a one-off update by adding an object to the top of it.
- **Live mode:** deploy `apps-script/KnowledgeBankFetcher.gs.txt`, paste your Google
  Sheet ID into `SHEET_ID`, and the pages fetch live rows instead — refreshed on
  each load and every two hours a page is left open.

## Layout of the repo

```
*.dc.html            the 14 pages, plus Site Header / Site Footer (components)
support.js           the runtime that renders the custom tags — required by every page
forms.js             form entry point; delegates to web3forms.js
web3forms.js         Web3Forms delivery + access key
updates.js           Knowledge Bank updates (static list, or live from a Sheet)
apps-script/         optional Google Apps Script backends (forms, updates fetcher)
netlify.toml         publish settings, clean-URL rewrites, security headers, caching
sitemap.xml          submitted to search engines; lists the clean URLs
robots.txt           crawl policy + sitemap pointer
404.html             branded not-found page
favicon.svg          "SM" monogram
uploads/             image assets — currently unreferenced by any page
_ds/                 design-system export — currently unreferenced by any page
```

`_ds/` and `uploads/` are both leftovers from the design phase; nothing in the site
links to them. They're kept for reference and can be deleted without any effect on
the site.
