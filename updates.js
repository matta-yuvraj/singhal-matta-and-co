// Knowledge Bank updates, read live from a Google Sheet.
// The Sheet is filled by apps-script/KnowledgeBankFetcher.gs.txt, and staff can
// add rows by hand. Columns: Date | Category | Title | Summary | Link
// Categories: GST, Income Tax, Accountancy, FEMA, ROC, ICAI.
// GST, ROC and ICAI have no RSS feed, so those rows are added by hand.

// Google Sheet ID (from the Sheet's URL).
export const SHEET_ID = "1YbgalSC3jfzI0cTnb1CyQGdJv600vOoR_M-V4QGL-4s";

export const CATEGORIES = ["All", "GST", "Income Tax", "Accountancy", "FEMA", "ROC", "ICAI"];

// Returns the Sheet rows, or an empty list if the fetch fails.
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
        // gviz returns dates as "Date(2026,6,17)" in `v`; the formatted text is in `f`.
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

// Fallback when the Sheet can't be read. Keep it empty so the page never shows
// made-up entries.
export const UPDATES = [];
