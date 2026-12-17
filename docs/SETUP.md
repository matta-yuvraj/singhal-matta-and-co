# Setup

## Run locally

The pages load the shared header and footer with `fetch()`, so serve the folder
over HTTP instead of opening the files directly:

```bash
python3 -m http.server 8765
# http://localhost:8765/Home.dc.html
```

Clean URLs (`/about`, `/services`, ...) come from the rewrites in `vercel.json`, so
they only work under Vercel. Use `npx vercel dev` to test them locally.

## Deploy (Vercel)

Import the repo on vercel.com with Framework Preset **Other** and no build or
install command. The site is served as static files, and every push to `main`
deploys.

**Custom domain:** add `singhalmatta.com` under Project → Settings → Domains and
create the DNS records Vercel shows. The domain is also written in each page's
canonical and Open Graph tags, `sitemap.xml` and `robots.txt`; update those if
deploying somewhere else.

**URLs:** each clean path maps to a `.dc.html` file in `vercel.json`. Paths are
kept to one segment because the pages fetch `Site-Header.dc.html` and
`Site-Footer.dc.html` relative to the current URL. Unmatched paths serve `404.html`.

## Forms (Home, Contact, Careers)

All three forms call `sendEnquiry()` in `forms.js`, which posts to a Google Apps
Script web app. Each submission is added to a Google Sheet and emailed, and résumés
are saved to a private "Career Applications" folder in Drive.

1. Create a Google Sheet. Keep the tab named `Sheet1` and add this header row:
   `Date | Form | Name | Email | Phone | Subject | Message | Extra | ResumeLink`
2. **Extensions → Apps Script**, paste `apps-script/FormHandler.gs.txt`, set
   `EMAIL_TO`, and save.
3. **Deploy → New deployment → Web app**, execute as **Me**, access **Anyone**,
   and approve the permissions prompt.
4. Put the web app URL (ends in `/exec`) into `SCRIPT_URL` in `forms.js` and push.

After editing a script, redeploy it (Manage deployments → Edit → New version),
otherwise the old version keeps running.

Résumés are sent as base64 text fields because Apps Script can't read multipart
uploads, and the request is URL-encoded so the browser doesn't send a CORS preflight.

## Staff attendance (`/attendance`)

An unlisted page, linked only from the footer and marked `noindex`. Staff mark
Time In and Time Out with their name, place or client, a live selfie and optional
remarks.

- The selfie can only come from the camera; there is no file upload.
- MediaPipe face detection runs in the browser. The photo is rejected unless the
  whole face (box and all six keypoints) is inside the frame.
- Date, day and time are stamped by the server in IST.
- A shared access code is required, and only one entry per person, type and day
  is allowed.
- Location is saved as a Google Maps link. Selfies go to a private Drive folder.

The checks stop casual misuse, not a determined attacker: the access code is shared,
and the face check confirms a face is present, not whose it is.

Setup:

1. Create a Google Sheet with columns A–I:
   `Date | Day | Time | Type | Name | Place / Client | Remarks | Selfie | Location`
2. **Extensions → Apps Script**, paste `apps-script/AttendanceHandler.gs.txt`,
   and change `ACCESS_CODE` (don't commit the real code).
3. Deploy as a web app (execute as **Me**, access **Anyone**).
4. Put the `/exec` URL into `SCRIPT_URL` in `Attendance.dc.html` and push.

## Knowledge Bank updates

`updates.js` reads the updates on the Home and Knowledge Bank pages from the Google
Sheet in `SHEET_ID`, on page load and every 2 hours while a page is open.

`apps-script/KnowledgeBankFetcher.gs.txt` fills the Sheet on a time-driven trigger
(every 6 hours) from RBI, the Income Tax portal and three newspapers. The copy in
this repo is for reference; the running version lives in the Sheet's Apps Script
project. News items store the headline only, credited and linked to the publisher.

GST, ROC and ICAI have no RSS feed, so updates for them are added by typing a row:
`Date | Category | Title | Summary | Link`

If the Sheet can't be read, the section stays empty rather than showing placeholder
entries.
