# Local-only vendor invoice

No dependencies, network calls, persistence, uploads or form submissions. All entered data is held in page memory. There is no homepage link: vendors receive the direct `/invoice/` URL.

Run rule tests: `node --test invoice/model.test.mjs`. Serve the repository with a static HTTP server to preview `/invoice/` (ES modules require HTTP).

## PDF and privacy notes

The Download PDF action validates first, prepares measured Letter pages, then opens the browser print dialog. Choose Save as PDF, Letter, 100% scale and disable browser headers/footers. The document title supplies the suggested filename; the user controls the final filename and save location. Cancelling the dialog does not save a file. The page cannot confirm a successful save and never emails automatically.

The button uses `aria-disabled` while invalid, with a guarded click that explains errors and focuses the first field. This resolves the brief's request for both a disabled download and clickable validation feedback. No PDF is prepared while invalid.

The browser may keep a downloaded PDF or print-job history outside this page. Full payment details are deliberately included in the PDF; protect the downloaded file. A fresh page or reload starts empty. Language and form data are not saved. Do not add analytics, remote fonts or scripts to this route.

Payee-name differences remain warnings, not download blockers. A visible warning containing the payee name is printed inside the payment block for both ACH and Zelle; case, punctuation and repeated whitespace are ignored. Optional US country prefix `1` is accepted for Zelle mobile numbers and the PDF shows the normalized 10-digit number. Optional per-line UPCs preserve leading zeros (8 or 12 digits).

The print layout follows the approved vendor-letterhead mockup, with bilingual labels, invoice metadata, Bill to/vendor contact, repeating shaded item headers, line/unit counts, boxed totals, payment details and a Vendor terms paragraph. The form still requires the confirmation checkbox; signature, title and signature-date fields are no longer used. Every measured Letter page carries the vendor, invoice number, page count and total due. Statement mode uses the same layout with a summary block. All PDF data remains text-only and local.

## Review gates

Owner/CPA review is required before merging. Merging to the Pages source branch publishes the page. Review certification language and payment instructions before publication. Sample QA data must remain fictitious.

Optional deduction (owner 2026-11-22): a checkbox reveals Deduction amount and Reason. The amount must be less than the subtotal; Total due = subtotal - deduction, and the Zelle $500 limit (owner 2026-11-26: back to $500; was $1,000 from 11-22) uses the net total. The PDF shows Subtotal, Less deduction and the reason.

Payment account type (owner 2026-11-23): the vendor must choose Personal account or Business account for the receiving account (ACH or Zelle). There is no default; download is blocked until one is chosen. The PDF prints it in the Remit payment block.

Hidden PDF-save tip (owner 2026-12-23): open the page with `#pdf-tip` (or `#zelle-ok&pdf-tip` together with the Zelle exception) to show an EN/ZH note above Download PDF: choose "Save as PDF" in the print window, not "Microsoft Print to PDF" (that saves the invoice as a picture with no copyable text). The note is on the page only and never prints on the PDF. Send this link only to vendors whose PDFs cannot be copied.
