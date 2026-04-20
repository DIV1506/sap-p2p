/**
 * STEP 6 — Automatic Payment Processing
 * SAP T-Code: F110 (Automatic Payment Program) | F-53 (Manual Payment)
 *
 * The F110 program:
 *   1. Selects open vendor invoices due for payment
 *   2. Groups by payment method and bank
 *   3. Creates payment documents in FI
 *   4. Generates payment media (bank file / cheque)
 *
 * Accounting Entry:
 *   Vendor A/c (Payable)       Dr
 *        Bank Account               Cr
 */

/**
 * Run Automatic Payment Program (F110 simulation)
 * @param {object} invoiceResult  - Invoice verification result
 * @param {object} po             - Purchase Order
 * @returns {object} Payment run result
 */
function runPaymentProgram(invoiceResult, po) {
  const { accountingDocument, invoiceAmount } = invoiceResult;
  const payDocNo   = "15" + Math.floor(10000000 + Math.random() * 90000000);
  const runDate    = today();
  const runId      = `VTC1${runDate.replace(/-/g, "")}`;

  // ── F110 Parameters ─────────────────────────────────────────────────────
  const paymentRun = {
    run_date:         runDate,
    identification:   runId,
    company_codes:    ["VTC1"],
    payment_methods:  ["T"],              // T = Bank Transfer
    next_payment_date: today(),
    vendor_from:      "VABC001",
    vendor_to:        "VABC001",

    // ── Proposal ──────────────────────────────────────────────────────────
    proposal: {
      open_items_selected: 1,
      total_amount:        invoiceAmount,
      due_invoices: [
        {
          vendor:         po.header.vendor_code,
          invoice_ref:    accountingDocument.reference,
          invoice_amount: invoiceAmount,
          due_date:       accountingDocument.due_date,
          payment_method: "T",
          house_bank:     "HDFC1"
        }
      ]
    },

    // ── Payment Document ──────────────────────────────────────────────────
    payment_document: {
      doc_number:    payDocNo,
      doc_type:      "ZP",                 // Payment posting
      posting_date:  runDate,
      company_code:  "VTC1",
      vendor:        po.header.vendor_code,
      amount:        invoiceAmount,
      currency:      "INR",
      payment_method: "T",
      house_bank:    "HDFC1",
      bank_account:  "113000",

      // FI Line Items
      line_items: [
        {
          line:        1,
          account:     "160000",             // Vendor Payable
          description: "Vendor Payment",
          debit:       invoiceAmount,
          credit:      null,
          vendor:      po.header.vendor_code
        },
        {
          line:        2,
          account:     "113000",             // Bank Account
          description: "HDFC Bank — Outgoing",
          debit:       null,
          credit:      invoiceAmount
        }
      ]
    },

    // ── Bank Transfer File ─────────────────────────────────────────────────
    payment_media: {
      format:          "NEFT",
      beneficiary:     po.header.vendor_name,
      bank_account:    "00123456789",
      ifsc_code:       "HDFC0001234",
      amount:          invoiceAmount,
      currency:        "INR",
      narration:       `Payment for PO ${po.header.po_number}`,
      transfer_date:   runDate
    },

    status: "COMPLETED"
  };

  console.log("\n" + "=".repeat(55));
  console.log("  STEP 6: PAYMENT PROCESSING (F110)");
  console.log("=".repeat(55));
  console.log(`  Run ID       : ${runId}`);
  console.log(`  Payment Doc  : ${payDocNo}`);
  console.log(`  Vendor       : ${po.header.vendor_code} — ${po.header.vendor_name}`);
  console.log(`  Amount       : INR ${invoiceAmount.toFixed(2)}`);
  console.log(`  Method       : NEFT Bank Transfer`);
  console.log(`  Bank (IFSC)  : HDFC0001234`);
  console.log(`  Status       : ✅ COMPLETED`);
  console.log("\n  Accounting Entry:");
  console.log(`    Dr  160000 (Vendor Payable)   INR ${invoiceAmount.toFixed(2)}`);
  console.log(`    Cr  113000 (HDFC Bank A/c)    INR ${invoiceAmount.toFixed(2)}`);
  console.log("=".repeat(55));

  return paymentRun;
}

function today() {
  return new Date().toISOString().split("T")[0];
}

module.exports = { runPaymentProgram };
