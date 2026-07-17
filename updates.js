// ============================================================================
// Singhal Matta & Co. — Knowledge Bank updates
// ----------------------------------------------------------------------------
// LIVE MODE (auto-refreshing every 2–3 hours, no manual edits needed):
//   1. Set up the companion Google Apps Script — see
//      apps-script/KnowledgeBankFetcher.gs.txt for full instructions.
//   2. Paste your Google Sheet's ID below into SHEET_ID.
//   3. Save. The Home page and Knowledge Bank page now fetch live rows from
//      that Sheet (refetched on every page load, and every 2 hours while a
//      page is left open).
//
// FALLBACK MODE (until SHEET_ID is set, or if the live fetch fails):
// The static UPDATES list below is shown instead. To publish a one-off
// update by hand, add an object to the TOP of that list and save.
//
// Fields:
//   date     — "DD Mon YYYY"
//   category — one of: "GST" | "Income Tax" | "Accountancy" | "FEMA" |
//              "ROC" | "ICAI"  (ICAI = guidance notes, AS, SA)
//   title    — one-line headline
//   summary  — 1–2 sentence detail
//   link     — official source URL (optional, "" to omit)
// ============================================================================

// Paste your Google Sheet ID here (from its URL) to switch on live mode.
export const SHEET_ID = "1YbgalSC3jfzI0cTnb1CyQGdJv600vOoR_M-V4QGL-4s";

export const CATEGORIES = ["All", "GST", "Income Tax", "Accountancy", "FEMA", "ROC", "ICAI"];

// Fetches live rows from the published Google Sheet. Falls back to the
// static UPDATES list (below) if SHEET_ID is unset or the fetch fails.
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

export const UPDATES = [
  {
    date: "15 Jul 2026",
    category: "Income Tax",
    title: "TDS payment for June 2026 quarter — due 15 July",
    summary: "Quarterly TDS certificate (Form 16A) issuance and deposit timelines for Q1 FY 2026-27 fall due. Deductors should reconcile challans with Form 26AS before filing.",
    link: "https://incometaxindia.gov.in"
  },
  {
    date: "14 Jul 2026",
    category: "GST",
    title: "GSTR-3B for June 2026 — file by 20 July",
    summary: "Monthly filers must file GSTR-3B and discharge tax liability by 20 July. Reconcile input tax credit with GSTR-2B before filing to avoid mismatch notices.",
    link: "https://www.gst.gov.in"
  },
  {
    date: "13 Jul 2026",
    category: "ROC",
    title: "DIR-3 KYC for directors — due 30 September",
    summary: "Every person holding a DIN as on 31 March 2026 must complete DIR-3 KYC. Non-filing leads to DIN deactivation and a ₹5,000 fee for reactivation.",
    link: "https://www.mca.gov.in"
  },
  {
    date: "12 Jul 2026",
    category: "ICAI",
    title: "Exposure draft — revised Guidance Note on tax audit u/s 44AB",
    summary: "ICAI has invited comments on the revised Guidance Note on Tax Audit, updating clause-wise guidance for Form 3CD reporting.",
    link: "https://www.icai.org"
  },
  {
    date: "11 Jul 2026",
    category: "FEMA",
    title: "FLA return for FY 2025-26 — due 15 July",
    summary: "Entities that received FDI or made overseas investment must file the annual Foreign Liabilities and Assets return with RBI by 15 July.",
    link: "https://www.rbi.org.in"
  },
  {
    date: "10 Jul 2026",
    category: "GST",
    title: "GSTR-1 for June 2026 filed — check e-invoice reconciliation",
    summary: "Taxpayers should verify that all e-invoices auto-populated in GSTR-1 match books of account; amendments can be made in the next tax period.",
    link: "https://www.gst.gov.in"
  },
  {
    date: "9 Jul 2026",
    category: "Accountancy",
    title: "Ind AS: annual improvements applicable from FY 2026-27",
    summary: "Companies covered under Ind AS should assess the impact of the latest annual improvements notified by MCA on financial statements for the year ahead.",
    link: "https://www.mca.gov.in"
  },
  {
    date: "8 Jul 2026",
    category: "Income Tax",
    title: "ITR filing for AY 2026-27 — non-audit cases due 31 July",
    summary: "Individuals and entities not subject to audit must file income tax returns for AY 2026-27 by 31 July. Verify AIS/TIS data before filing.",
    link: "https://incometaxindia.gov.in"
  },
  {
    date: "7 Jul 2026",
    category: "ICAI",
    title: "SA 600 (Revised) — using the work of another auditor",
    summary: "The revised Standard on Auditing applies to audits of group financial statements; principal auditors should review documentation requirements.",
    link: "https://www.icai.org"
  },
  {
    date: "6 Jul 2026",
    category: "ROC",
    title: "AOC-4 and MGT-7 — plan filings for FY 2025-26 AGM cycle",
    summary: "Companies should schedule board meetings and AGMs so financial statements (AOC-4) and annual returns (MGT-7) are filed within statutory timelines.",
    link: "https://www.mca.gov.in"
  },
  {
    date: "5 Jul 2026",
    category: "FEMA",
    title: "Annual return on overseas direct investment — APR due 31 December",
    summary: "Indian parties with overseas JV/WOS must file the Annual Performance Report; ensure audited financials of the foreign entity are available.",
    link: "https://www.rbi.org.in"
  },
  {
    date: "4 Jul 2026",
    category: "Accountancy",
    title: "CARO 2020 reporting — checklist for FY 2025-26 audits",
    summary: "Auditors should ensure clause-wise CARO reporting is complete, including fixed-asset verification, inventory, and loan-default disclosures.",
    link: "https://www.mca.gov.in"
  },
  {
    date: "3 Jul 2026",
    category: "Income Tax",
    title: "Advance tax — first instalment shortfall interest u/s 234C",
    summary: "Taxpayers who missed the 15 June instalment should compute interest u/s 234C and adjust in the 15 September instalment.",
    link: "https://incometaxindia.gov.in"
  },
  {
    date: "2 Jul 2026",
    category: "GST",
    title: "GST annual return GSTR-9 for FY 2025-26 — start reconciliation early",
    summary: "Begin books-vs-returns reconciliation (GSTR-1, 3B, 2B) now to identify ITC reversals and RCM liabilities well before the 31 December due date.",
    link: "https://www.gst.gov.in"
  }
];
