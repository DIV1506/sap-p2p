/**
 * STEP 5 — Invoice Verification (Logistics Invoice Verification — LIV)
 * SAP T-Code: MIRO
 *
 * 3-Way Match Verification:
 *   Purchase Order ↔ Goods Receipt ↔ Vendor Invoice
 *
 * Accounting Entry:
 *   GR/IR Clearing A/c (WRX)   Dr
 *        Vendor A/c (Payable)       Cr
 *
 * If price variance exceeds tolerance → Invoice is BLOCKED (use MRBR to release)
 */

const TOLERANCE_PERCENT = 5;   // ±5% price tolerance

/**
 * Post vendor invoice via MIRO
 * @param {object} po         - Purchase Order
 * @param {object} grResult   - Goods Receipt result
 * @param {object} invoice    - Vendor invoice details
 * @returns {object} Invoice posting result
 */
function postInvoice(po, grResult, invoice = {}) {
  const {
    invoiceNumber = `INV-VABC-${Date.now()}`,
    invoiceDate   = today(),
    invoiceQty    = grResult.grQuantity,
    invoicePrice  = po.items[0].net_price,
    invoiceAmount = invoiceQty * invoicePrice
  } = invoice;

  const poItem      = po.items[0];
  const poValue     = poItem.quantity * poItem.net_price;
  const grValue     = grResult.grValue;
  const fiDocNo     = "51" + Math.floor(10000000 + Math.random() * 90000000);

  // ── 3-Way Match Validation ─────────────────────────────────────────────────
  const match = threeWayMatch(poItem, grResult, { invoiceQty, invoicePrice, invoiceAmount });

  if (!match.passed) {
    console.log(`\n⚠️  Invoice BLOCKED — ${match.reason}`);
    console.log(`   Use T-Code MRBR to review and release the blocked invoice.`);
  }

  // ── FI Accounting Document ─────────────────────────────────────────────────
  const accountingDocument = {
    doc_number:     fiDocNo,
    document_type:  "RE",                        // Invoice Receipt
    posting_date:   today(),
    invoice_date:   invoiceDate,
    vendor_code:    po.header.vendor_code,
    reference:      invoiceNumber,
    header_text:    `Invoice for PO ${po.header.po_number}`,
    payment_terms:  po.header.payment_terms,
    due_date:       getDueDate(30),              // Net 30 from invoice date
    line_items: [
      {
        line:        1,
        account:     "191100",
        description: "GR/IR Clearing (WRX)",
        debit:       invoiceAmount,
        credit:      null
      },
      {
        line:        2,
        account:     "160000",
        description: "Vendor Payable",
        debit:       null,
        credit:      invoiceAmount,
        vendor:      po.header.vendor_code
      }
    ]
  };

  // Update PO
  po.invoiced_quantity += invoiceQty;
  if (po.invoiced_quantity >= poItem.quantity) po.status = "INVOICED";

  console.log("\n" + "=".repeat(55));
  console.log("  STEP 5: INVOICE VERIFICATION (MIRO)");
  console.log("=".repeat(55));
  console.log(`  FI Doc No    : ${fiDocNo}`);
  console.log(`  Vendor Inv.  : ${invoiceNumber}`);
  console.log(`  Inv. Date    : ${invoiceDate}`);
  console.log(`  Quantity     : ${invoiceQty} ${poItem.order_unit}`);
  console.log(`  Amount       : INR ${invoiceAmount.toFixed(2)}`);
  console.log(`  Due Date     : ${accountingDocument.due_date}`);
  console.log(`  3-Way Match  : ${match.passed ? "✅ PASSED" : "❌ BLOCKED"}`);
  console.log("\n  Accounting Entry:");
  console.log(`    Dr  191100 (GR/IR Clearing)  INR ${invoiceAmount.toFixed(2)}`);
  console.log(`    Cr  160000 (Vendor Payable)   INR ${invoiceAmount.toFixed(2)}`);
  console.log("=".repeat(55));

  return { accountingDocument, matchResult: match, fiDocNo, invoiceAmount };
}

/**
 * Perform 3-way match between PO, GR, and Invoice
 */
function threeWayMatch(poItem, grResult, invoice) {
  const priceDiff = Math.abs(invoice.invoicePrice - poItem.net_price);
  const priceDiffPct = (priceDiff / poItem.net_price) * 100;
  const qtyMismatch  = invoice.invoiceQty > grResult.grQuantity;

  const result = {
    po:    { qty: poItem.quantity,    price: poItem.net_price,    value: poItem.quantity * poItem.net_price },
    gr:    { qty: grResult.grQuantity, value: grResult.grValue },
    inv:   { qty: invoice.invoiceQty, price: invoice.invoicePrice, value: invoice.invoiceAmount },
    price_diff_pct: priceDiffPct.toFixed(2),
    passed: priceDiffPct <= TOLERANCE_PERCENT && !qtyMismatch,
    reason: null
  };

  if (qtyMismatch)               result.reason = `Invoice qty (${invoice.invoiceQty}) > GR qty (${grResult.grQuantity})`;
  else if (priceDiffPct > TOLERANCE_PERCENT) result.reason = `Price variance ${priceDiffPct.toFixed(2)}% > tolerance ${TOLERANCE_PERCENT}%`;

  return result;
}

function today()             { return new Date().toISOString().split("T")[0]; }
function getDueDate(days)    { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().split("T")[0]; }

module.exports = { postInvoice, threeWayMatch };
