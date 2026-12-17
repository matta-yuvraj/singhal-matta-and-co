// Form submission for the Home, Contact and Careers forms.
// Posts to the Apps Script web app (apps-script/FormHandler.gs.txt), which saves
// each submission to a Google Sheet, stores résumés in Drive and emails the details.

export const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzLEkXmaK8b-TOBMggG_zzoLdy4Wppk7U4wZ4ZXBnWcTt35raviqzDpjAFS0scP2m5MTg/exec";

/** Submits a form to the Apps Script endpoint. */
export async function sendEnquiry(formEl, formType) {
  if (!SCRIPT_URL || SCRIPT_URL.indexOf("REPLACE_WITH_") === 0) {
    throw new Error(
      "Apps Script URL not set. Open forms.js and follow the setup steps."
    );
  }

  // URL-encoded instead of FormData: keeps it a CORS simple request, since
  // Apps Script doesn't answer preflight requests.
  const body = new URLSearchParams();
  for (const [key, value] of new FormData(formEl).entries()) {
    // Files are sent separately as base64 (Apps Script can't read multipart).
    if (typeof value === "string") body.append(key, value);
  }
  body.append("formType", formType);

  const file = fileFrom(formEl);
  if (file) {
    body.append("resumeName", file.name);
    body.append("resumeMime", file.type || "application/octet-stream");
    body.append("resumeBase64", await toBase64(file));
  }

  let json;
  try {
    const res = await fetch(SCRIPT_URL, { method: "POST", body });
    json = await res.json();
  } catch (err) {
    throw new Error(
      "Could not reach the server. Please check your connection and try again."
    );
  }
  if (!json || !json.success) {
    throw new Error(
      (json && json.message) || "Submission failed. Please try again."
    );
  }
  return true;
}

/** The first file actually chosen in the form, if any. */
function fileFrom(formEl) {
  const input = formEl.querySelector('input[type="file"]');
  return input && input.files && input.files[0] ? input.files[0] : null;
}

/** Reads a File into a base64 string, without the "data:...;base64," prefix. */
function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(new Error("Could not read the selected file. Please try again."));
    reader.onload = () => {
      const result = String(reader.result);
      const comma = result.indexOf(",");
      resolve(comma === -1 ? result : result.slice(comma + 1));
    };
    reader.readAsDataURL(file);
  });
}
