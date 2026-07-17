// ============================================================================
// Singhal Matta & Co. — form submission handler
// ----------------------------------------------------------------------------
// The Home, Contact and Careers pages all call sendEnquiry() from this file.
// It delegates to Web3Forms (web3forms.js), which is already configured with
// an access key and needs no server to run or maintain.
//
// To switch to the Google Apps Script backend instead — which additionally
// writes every submission to a Google Sheet and saves career résumés to
// Drive — deploy apps-script/FormHandler.gs.txt as a Web App and re-export
// its sendEnquiry from here in place of the line below.
// ============================================================================

export { sendEnquiry, ACCESS_KEY, DELIVER_TO } from "./web3forms.js";
