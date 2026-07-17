// ============================================================================
// Singhal Matta & Co. — form submission handler (Google Apps Script, free)
// ----------------------------------------------------------------------------
// ONE-TIME SETUP: see apps-script/FormHandler.gs.txt for the full guide.
// Once deployed as a Web App, paste its /exec URL below.
// ============================================================================

export const SCRIPT_URL = "REPLACE_WITH_YOUR_APPS_SCRIPT_WEB_APP_URL";

// Submits a form's data to the Apps Script endpoint (Sheet + email + Drive
// upload for résumés). formType identifies which form it came from.
export async function sendEnquiry(formEl, formType) {
  if (!SCRIPT_URL || SCRIPT_URL.indexOf("REPLACE_WITH_") === 0) {
    throw new Error("Apps Script URL not set. Open forms.js and follow the setup steps.");
  }
  const data = new FormData(formEl);
  data.append("formType", formType);

  const res = await fetch(SCRIPT_URL, { method: "POST", body: data });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Submission failed. Please try again.");
  return true;
}
