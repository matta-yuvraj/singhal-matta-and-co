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
produced by Vercel's rewrite rules, which a plain file server doesn't apply. To
exercise them locally, use the Vercel CLI instead:

```bash
npx vercel dev
```

## Deploying

Hosted on **Vercel**. There is no build step — `vercel.json` just declares the
rewrites and headers, and the repo is served as static files.

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Import **`yaxtechworks-bot/singhal-matta-and-co`**. Because the repo is private,
   grant the Vercel GitHub app access to it when prompted, or it won't be listed.
3. On the configure screen:
   - **Framework Preset:** `Other`
   - **Build Command:** *empty*
   - **Output Directory:** leave as the repository root
   - **Install Command:** *empty*
4. Click **Deploy**. Every push to `main` redeploys automatically, and pull requests
   get their own preview URL.

## Custom domain

The site is configured for `https://singhalmatta.com` — that domain is hardcoded in
each page's `<link rel="canonical">`, the Open Graph tags, `sitemap.xml` and
`robots.txt`.

1. Project → **Settings → Domains → Add** → `singhalmatta.com`.
2. Vercel shows the DNS records to create at your registrar — typically an `A`
   record for the apex and a `CNAME` for `www`. Use the values Vercel displays.
3. HTTPS is provisioned automatically once DNS resolves.

If you deploy to a **different** domain, search and replace `singhalmatta.com`
across `*.dc.html`, `sitemap.xml` and `robots.txt` — otherwise the canonical tags
will point search engines at a domain you don't serve.

## How the URLs work

Each page keeps its `.dc.html` filename on disk, because `support.js` fetches
`Site-Header.dc.html` and `Site-Footer.dc.html` relative to the page URL — so the
files must stay **flat at the site root** and keep those exact names. The
`<dc-import name="Site-Header">` attribute *is* the filename: `support.js` builds
the URL as `encodeURIComponent(name) + ".dc.html"`. Rename one and you must rename
the other.

No filename contains a space, deliberately — spaces would have to be percent-encoded
in every rewrite destination, which is easy to get subtly wrong.

`vercel.json` maps a tidy path onto each file with a rewrite, so visitors never see
the filename:

| URL | serves |
| --- | --- |
| `/` | `Home.dc.html` |
| `/about` | `About.dc.html` |
| `/services` | `Services.dc.html` |
| `/team` | `Team.dc.html` |
| `/knowledge-bank` | `Knowledge-Bank.dc.html` |
| `/kb-acts`, `/kb-rules`, `/kb-forms`, `/kb-links`, `/kb-utilities`, `/kb-calculators` | the matching `KB-*.dc.html` |
| `/careers` | `Careers.dc.html` |
| `/contact` | `Contact.dc.html` |
| `/disclaimer` | `Disclaimer.dc.html` |

Every clean path is a **single segment** on purpose. A nested path such as
`/kb/acts` would make the browser resolve `./Site-Header.dc.html` against `/kb/`,
and the component fetch would 404.

Unmatched paths serve `404.html`, which Vercel picks up automatically.

## Google Sheets form backend

The enquiry (Home), Contact and Careers forms all call `sendEnquiry()` from
`forms.js`, which posts to a **Google Apps Script Web App**
(`apps-script/FormHandler.gs.txt`). Each submission appends a row to a Google
Sheet, saves any résumé to Drive, and emails the details. It runs on Google's
free tier, with no attachment limits.

### One-time setup

1. **Create the Sheet.** At [sheets.google.com](https://sheets.google.com) create a
   blank spreadsheet and name it something like *Form Submissions*. Leave the tab
   named `Sheet1` — that name is what `SHEET_NAME` in the script looks for.
2. **Add the header row.** In row 1, one per column:
   `Date | Form | Name | Email | Phone | Subject | Message | Extra | ResumeLink`
3. **Paste the script.** In the Sheet: **Extensions → Apps Script**. Delete the
   starter `function myFunction() {}`, paste the whole of
   `apps-script/FormHandler.gs.txt`, and save.
4. **Deploy it.** **Deploy → New deployment → ⚙️ → Web app**, then set
   **Execute as: Me** and **Who has access: Anyone**. Both matter: *Me* lets the
   script write to your Sheet and Drive, and *Anyone* lets the website post to it.
   Click **Deploy** and approve the permission prompt (the "gtxxxxx has not been
   verified" screen is expected for your own script — **Advanced → Go to … (unsafe)**).
5. **Wire it up.** Copy the **Web app URL** (it ends in `/exec`) and paste it into
   `SCRIPT_URL` at the top of `forms.js`. Commit and push; Vercel redeploys.

Open the `/exec` URL in a browser to check it's live — you should see
`{"ok":true,...}` from the script's `doGet`.

> **Re-deploy after every script edit.** Apps Script serves the last *deployed*
> version, not the saved one. After changing the script use
> **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**, keeping
> the same URL. Editing without redeploying is the usual reason a change appears
> to do nothing.

### How the résumé gets through

Apps Script's `doPost` **cannot read multipart file uploads** — the event object
has no `files` property, only `parameter`, `parameters`, `postData`, `queryString`,
`pathInfo` and `contentLength`. So `forms.js` base64-encodes the file in the
browser and sends it as ordinary text fields (`resumeBase64`, `resumeName`,
`resumeMime`); the script decodes them back into a real Drive file.

The request goes as `application/x-www-form-urlencoded` on purpose. Apps Script
never answers a preflight `OPTIONS`, so the request has to stay a CORS "simple
request" — sending JSON would fail in the browser before it was ever transmitted.

Résumés are saved to a **Career Applications** folder in the Drive of whichever
account owns the script, and are deliberately *not* shared publicly — they're
personal data. If `EMAIL_TO` in the script is a different account from the owner,
share that folder with it once so the links in the emails open.

### Changing the destination

`EMAIL_TO` at the top of `FormHandler.gs.txt` sets where notifications go. Change
it there and redeploy (see the warning above).

`web3forms.js` is the previous backend, kept for reference. Nothing imports it.

## Employee attendance (`/attendance` — low-profile)

An internal register at `/attendance` (`Attendance.dc.html`). Not in the main
navigation — the only link on the whole site is a small "Staff Attendance" line
in the footer's bottom bar, styled to blend in rather than invite clicks from a
client browsing the site. It's absent from the sitemap and robots.txt, and the
page itself carries `noindex, nofollow`, so it stays out of search results
regardless of the footer link.

Employees fill it twice daily (Time In on arrival, Time Out on leaving) with:
name, place/client and a **live selfie** — all required — plus optional remarks.
There is no file input on the
page — the photo can only be captured from the camera stream via getUserMedia, so
a previously clicked photo cannot be attached. The capture is watermarked with
the name and local time, and the camera requires HTTPS (fine on Vercel and on
localhost).

**Every capture passes a face check** (MediaPipe face detector, pinned at
`@mediapipe/tasks-vision@0.10.14`, model from Google's model bucket). It runs
entirely in the employee's browser — the photo never leaves the device for the
check — and the selfie is rejected unless the FULL face is in frame: the face
box must span at least 15% of the frame width, the box and all six regressed
facial keypoints (both eyes, nose, mouth, both ear tragions) must sit inside
the image bounds, and detection confidence must reach 0.7. A forehead-only or
half-cropped face regresses its hidden features outside the frame and fails the
containment check; walls, desks, plants and colleagues far in the background
fail earlier. On rejection the camera stays live and the page says exactly
what to fix. The detector loads from the CDN while the camera
warms up; if it cannot load, capture is blocked (fail-closed) with a
check-your-connection message.

**Anti-fraud model** (see `apps-script/AttendanceHandler.gs.txt` for details):

- The **server stamps date, day and time** in IST. The browser never sends them,
  so entries cannot be backdated or time-shifted.
- An **access code**, stored only in the Apps Script, is required — without it
  nothing is written. Change `ACCESS_CODE` before deploying; never commit it.
- **One row per person per type per day** — a second "Time In" for the same name
  on the same date is rejected.
- All fields are re-validated server-side; the selfie must be a JPEG; values are
  sanitised against spreadsheet formula injection; a hidden honeypot field
  swallows bots; a script lock prevents race-condition duplicates.
- Best-effort **GPS coordinates** are recorded as a clickable Google Maps link
  (or "Not available") — click the Location cell in the sheet to open the spot
  directly. The link is a `=HYPERLINK()` formula the server builds itself from
  parsed, range-checked lat/lng; the client-supplied text is never dropped
  into the formula unvalidated, so a crafted request cannot inject a formula
  via this field. The page discloses to the employee that photo, time and
  location are being recorded.
- Selfies land in a private **"Attendance Selfies"** Drive folder that is never
  publicly shared. Links in the sheet open only for the script owner.

**Honest limits:** the access code is shared, not per-person, so it identifies
"someone from the firm", not which employee; and while the page offers no way to
attach an old photo, a determined technical person could still craft a direct
POST. The server checks make that unattractive, not impossible. The face check
runs client-side, so it binds honest users, not attackers — and it verifies *a*
face is present, not *whose* face it is. For per-employee identity or face
matching you would need real accounts and a paid vision service (a different
architecture).

### Setup

1. Create a **new** Google Sheet. Row 1, columns A–I:
   `Date | Day | Time | Type | Name | Place / Client | Remarks | Selfie | Location`
2. **Extensions → Apps Script**, paste `apps-script/AttendanceHandler.gs.txt`.
3. **Change `ACCESS_CODE`** in the script, then Save.
4. **Deploy → New deployment → Web app**, Execute as **Me**, access **Anyone**.
5. Put the `/exec` URL into `SCRIPT_URL` in `Attendance.dc.html` and push.
6. After any script edit: Manage deployments → ✏️ → New version → Deploy.

## Knowledge Bank updates

`updates.js` renders the regulatory updates on the Home and Knowledge Bank pages.
It reads live rows from the Google Sheet named in `SHEET_ID`, refetched on every
page load and every two hours while a page is left open.

The Sheet is filled by `apps-script/KnowledgeBankFetcher.gs.txt`, which runs on a
time-driven trigger inside Google (currently every 6 hours) and pulls from RBI,
the Income Tax portal, and three newspapers. That script is **not** deployed from
this repo — the copy here is for reference, and the code that actually runs lives
in the Sheet's own Apps Script project. Editing the file here changes nothing
until it is pasted in and re-run.

### Publishing an update by hand

Type a row into the Sheet: `Date | Category | Title | Summary | Link`. It displays
exactly like a fetched one. This is the only route that should be used — **GST, ROC
and ICAI publish no feed** (0 items, 403 and 404 respectively), so those categories
never fill themselves.

### Why `UPDATES` is empty

`updates.js` exports an empty `UPDATES` list and returns it on every failure path.
It previously held hand-written sample entries — "GSTR-3B for June 2026 — file by
20 July", "DIR-3 KYC for directors — due 30 September" — each linking to gst.gov.in
or mca.gov.in as though sourced. None of it was real, and because the list is served
whenever the Sheet fetch fails, a transient network error quietly showed clients
invented filing deadlines under the firm's name.

An empty section is the correct failure mode. Do not repopulate the list; if the
empty state needs copy, put it in the page template.

### News and copyright

Sources in the fetcher marked with a `publisher` store the **headline only**,
credited to the outlet and linked back — what an RSS feed exists for. Their article
text is never copied. The firm's old Webtel site showed a news feed Webtel licensed;
those pages are not scraped, and must not be.

## Layout of the repo

```
*.dc.html            the 14 pages, plus Site-Header / Site-Footer (components)
support.js           the runtime that renders the custom tags — required by every page
forms.js             form entry point; posts to the Apps Script Web App
web3forms.js         previous Web3Forms backend — kept for reference, unused
updates.js           Knowledge Bank updates (static list, or live from a Sheet)
apps-script/         optional Google Apps Script backends (forms, updates fetcher)
vercel.json          clean-URL rewrites, security headers, caching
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
