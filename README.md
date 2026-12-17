<div align="center">

# Singhal Matta & Co. — Chartered Accountants

**A full redesign of the website of a New Delhi chartered accountancy firm, established 1973.**

[![Live site](https://img.shields.io/badge/live-singhal--matta--and--co.vercel.app-0B1B2E?style=for-the-badge&logo=vercel)](https://singhal-matta-and-co.vercel.app)
![HTML](https://img.shields.io/badge/HTML-static,_no_build-E34F26?style=flat-square&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Google Apps Script](https://img.shields.io/badge/Google_Apps_Script-backend-4285F4?style=flat-square&logo=google&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-face_detection-0097A7?style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-hosting-000?style=flat-square&logo=vercel)

<img src="docs/screenshots/home.png" alt="Singhal Matta & Co. home page" width="900">

</div>

---

## About the project

Singhal Matta & Co. is a chartered accountancy firm in Lajpat Nagar, New Delhi, serving
companies with international operations, owner-managed businesses and SMEs since 1973. Its old
site ran on a third-party template. This project replaces it with a fast, modern site the firm
fully owns. The site costs **nothing to run**: static hosting on Vercel, with Google Sheets and
Apps Script as the only backend.

Designed and built by **YAX TECH WORKS**.

## Highlights

### 🏛️ A complete firm website, 14 pages
Home, About, Team, Services (with practice areas such as international tax and transfer pricing,
international accounting, and UAE tax filing), Careers, Contact, Disclaimer, and a six-section
**Knowledge Bank**: Acts, Rules, Forms, Links, Utilities and Calculators.

### 🧮 Built-in tax and finance calculators
Six calculators that run entirely in the browser: **GST**, **GST from MRP**, **Income Tax**
(old vs new regime, with the 87A rebate and cess), **TDS**, **HRA exemption** and **Loan EMI**.

<img src="docs/screenshots/calculators.png" alt="Knowledge Bank calculators" width="800">

### 📰 A Knowledge Bank that updates itself
A Google Apps Script job runs every 6 hours. It pulls official RSS feeds (RBI, the Income Tax
portal, PIB Finance) and business headlines into a Google Sheet, and the site reads that Sheet
live.
- News items store **headline only**, credited and linked back to the publisher. No article text
  is copied.
- When the feed fails, the section shows **nothing** rather than sample data. An earlier version
  fell back to invented filing deadlines, which is a real risk on a CA firm's site, so that
  fallback was removed on purpose.
- Staff can publish an update by hand just by typing a row into the Sheet.

### 📨 Enquiry, contact and careers forms with no paid service
All three forms post to a Google Apps Script web app. Each submission becomes a row in a Google
Sheet and triggers an email to the firm. Résumés uploaded through Careers are saved to Google
Drive and linked from the row.

### 📸 Staff attendance with live-selfie face checks
An unlisted `/attendance` page where employees mark attendance from their phone:
- **Live camera only.** A saved photo cannot be uploaded.
- **Face check in the browser** with Google's **MediaPipe** face detector. The selfie is rejected
  unless a full face, forehead to chin, is in frame. This stops photos of walls, plants or a
  cropped forehead.
- **The server stamps the date, day and time** (IST). The browser never sends them, so entries
  can't be backdated.
- **Location** is recorded and written to the Sheet as a clickable Google Maps link.
- Selfies go to a private Drive folder. A shared access code keeps casual visitors out.

### 🔍 SEO and polish
- Clean URLs (`/about`, `/services`, `/kb-calculators`, …) through Vercel rewrites
- **schema.org structured data**: `AccountingService`, `Person`, `FAQPage`, `PostalAddress`
- Open Graph tags, `sitemap.xml`, `robots.txt`, canonical links, a branded 404 page
- Security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`)
- Click-to-WhatsApp button, entrance animations on the founders' photo, fully responsive

<p align="center">
  <img src="docs/screenshots/services.png" alt="Services page" width="640">
  &nbsp;
  <img src="docs/screenshots/mobile.png" alt="Mobile view" width="200">
</p>

## How it works

```
Browser ──► Vercel (static HTML + support.js)
   │            pages are assembled client-side from <dc-import> components
   │            (shared header + footer)
   │
   ├── forms.js ───────────► Apps Script web app ──► Google Sheet + Drive + email
   ├── Attendance page ────► Apps Script web app ──► Google Sheet + private Drive folder
   └── updates.js ◄──────── Google Sheet ◄── Apps Script fetcher (every 6 h, RSS feeds)
```

There is no build step. `support.js` is a small runtime that resolves the custom `<x-dc>`,
`<helmet>` and `<dc-import>` tags the pages are written in, so the header and footer are written
once and shared by every page.

## Tech stack

| Layer | Choice |
| --- | --- |
| Pages | Hand-written static HTML, vanilla JS, no framework or bundler |
| Backend | Google Apps Script web apps (`apps-script/`) |
| Data | Google Sheets (forms, attendance, Knowledge Bank) and Google Drive (résumés, selfies) |
| Face detection | MediaPipe Tasks Vision, BlazeFace short-range model, running in the browser |
| Hosting | Vercel. Every push to `main` deploys |

## Run it locally

The pages fetch their header and footer, so they can't be opened straight from the file system.
Serve the folder instead:

```bash
python3 -m http.server 8765
# open http://localhost:8765/Home.dc.html
```

Clean URLs only work under Vercel's rewrites. To test those, run `npx vercel dev`.

## Repository layout

```
*.dc.html          the 14 pages, plus the Site-Header / Site-Footer components
support.js         runtime that renders the custom tags (needed by every page)
forms.js           form submit logic → Apps Script
updates.js         Knowledge Bank updates, read live from the Sheet
apps-script/       Apps Script backends: forms, attendance, Knowledge Bank fetcher
vercel.json        clean-URL rewrites, security headers, caching
sitemap.xml        robots.txt   404.html   favicon.svg
docs/              DEPLOYMENT.md (full setup guide) and screenshots
```

**Setup, deployment, custom domain and Google Sheets setup are covered step by step in
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).**

---

<sub>Firm name, logo, photos and content belong to Singhal Matta & Co. and are shown here as a
portfolio piece. The code is by YAX TECH WORKS.</sub>
