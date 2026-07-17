// ============================================================================
// Singhal Matta & Co. — Knowledge Bank updates
// ----------------------------------------------------------------------------
// The Home and Knowledge Bank pages read live rows from the Google Sheet named
// in SHEET_ID, refetched on every page load and every 2 hours while a page is
// left open. The Sheet is filled by the companion Apps Script — see
// apps-script/KnowledgeBankFetcher.gs.txt.
//
// TO PUBLISH AN UPDATE BY HAND, TYPE A ROW INTO THE SHEET.
// Columns: Date | Category | Title | Summary | Link. A hand-typed row displays
// exactly like a fetched one, and this is the only route that should be used —
// GST, ROC and ICAI publish no feed, so those categories are filled this way.
//   date     — "DD Mon YYYY"
//   category — one of: "GST" | "Income Tax" | "Accountancy" | "FEMA" |
//              "ROC" | "ICAI"  (ICAI = guidance notes, AS, SA)
//   title    — one-line headline
//   summary  — 1–2 sentence detail, or the publisher's name for a news item
//   link     — source URL (optional, "" to omit)
//
// ⚠️ UPDATES BELOW IS EMPTY ON PURPOSE — DO NOT REPOPULATE IT.
// It used to hold hand-written sample entries ("GSTR-3B for June 2026 — file by
// 20 July", "DIR-3 KYC for directors — due 30 September"), each linking to
// gst.gov.in or mca.gov.in as though sourced. None of it was real. Because this
// list is returned whenever the Sheet fetch fails, a transient network error
// silently served invented filing deadlines to clients of a chartered
// accountancy firm, indistinguishable from genuine ones — and stale deadlines
// are precisely what a client acts on and gets penalised for.
//
// An empty section is the correct failure mode: it shows nothing rather than
// something false. If you want copy for that state, add it to the page
// template — never to this list.
// ============================================================================

// Paste your Google Sheet ID here (from its URL) to switch on live mode.
export const SHEET_ID = "1YbgalSC3jfzI0cTnb1CyQGdJv600vOoR_M-V4QGL-4s";

export const CATEGORIES = ["All", "GST", "Income Tax", "Accountancy", "FEMA", "ROC", "ICAI"];

// Fetches live rows from the published Google Sheet. Every failure path returns
// UPDATES, which is empty — so a bad fetch renders an empty section rather than
// anything invented. See the warning above before changing that.
export async function getUpdates() {
  if (!SHEET_ID) return UPDATES;
  try {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=Sheet1`;
    const res = await fetch(url);
    const text = await res.text();
    const json = JSON.parse(text.substring(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const rows = json.table.rows || [];
    const live = rows
      .map((r) => {
        const c = r.c || [];
        const val = (i) => (c[i] && c[i].v != null ? String(c[i].v) : "");
        // Sheets parses the fetcher's "17 Jul 2026" into a real date, and gviz
        // then reports that cell's raw value as the string "Date(2026,6,17)" —
        // which is what the page printed. The display text lives in `f`.
        // Only the date column reads `f`: for a link cell `f` can be the
        // anchor's display text rather than its URL.
        const dateVal = () => {
          const cell = c[0];
          if (!cell) return "";
          if (cell.f != null) return String(cell.f);
          return cell.v != null ? String(cell.v) : "";
        };
        return {
          date: dateVal(),
          category: val(1),
          title: val(2),
          summary: val(3),
          link: val(4)
        };
      })
      .filter((u) => u.title);
    return live.length ? live : UPDATES;
  } catch (e) {
    return UPDATES;
  }
}

// Empty by design. Read the warning at the top of this file before adding
// anything here: hand-written entries in this list are served as though they
// were sourced, whenever the Sheet fetch fails. Publish by typing a row into
// the Sheet instead.
export const UPDATES = [];
