// ============================================================================
// Singhal Matta & Co. — enquiry / contact / careers form delivery
// ----------------------------------------------------------------------------
// All three forms on the website POST to Web3Forms, which emails every
// submission to the address below. There is no server to run or maintain.
//
// ⚠️  ONE-TIME SETUP (required for emails to actually arrive):
//   1. Go to https://web3forms.com
//   2. Enter paritysportsservices@gmail.com and click "Create Access Key".
//   3. Web3Forms emails you an access key (a long code).
//   4. Paste that code between the quotes in ACCESS_KEY below, replacing
//      REPLACE_WITH_YOUR_WEB3FORMS_ACCESS_KEY.
//   5. Save. Done — every form submission now lands in this inbox.
//
// Until step 4 is done the forms will show a friendly error instead of
// sending. Nothing else needs to change.
// ============================================================================

export const ACCESS_KEY = "509ea375-0342-4f4a-acfc-8bb567b6a752";

// Where submissions are emailed. Web3Forms sends to the address the key was
// created with; this is shown for reference.
export const DELIVER_TO = "paritysportsservices@gmail.com";

// Submit a form's data to Web3Forms. Pass the <form> element and a subject
// line that identifies which form it came from. Returns true on success.
export async function sendEnquiry(formEl, subjectLabel) {
  if (!ACCESS_KEY || ACCESS_KEY.indexOf("REPLACE_WITH_") === 0) {
    throw new Error(
      "Web3Forms access key not set. Open web3forms.js and follow the setup steps."
    );
  }
  const data = new FormData(formEl);
  data.append("access_key", ACCESS_KEY);
  data.append("subject", subjectLabel + " — singhalmatta.com");
  data.append("from_name", "Singhal Matta & Co. Website");

  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    body: data,
  });
  const json = await res.json();
  if (!json.success) {
    throw new Error(json.message || "Submission failed. Please try again.");
  }
  return true;
}
