/**
 * End-to-End P2P Test Scenario
 * ============================================================
 * Business Case:
 *   VeritasCo Pvt Ltd purchases 100 KG of Cold Rolled Steel
 *   Sheets (RM-STEEL-001) from ABC Supplies Pvt Ltd.
 *
 * Run: node tests/p2p_scenario_test.js
 * ============================================================
 */

const { createVendorMaster }       = require("../src/master_data/vendor_master");
const { createMaterialMaster }     = require("../src/master_data/material_master");
const { createPurchaseRequisition, releasePR } = require("../src/transactions/purchase_requisition");
const { createPurchaseOrder }      = require("../src/transactions/purchase_order");
const { postGoodsReceipt }         = require("../src/transactions/goods_receipt");
const { postInvoice }              = require("../src/transactions/invoice_verification");
const { runPaymentProgram }        = require("../src/transactions/payment_processing");

async function runP2PScenario() {
  console.log("\n" + "█".repeat(55));
  console.log("  SAP P2P SCENARIO — VeritasCo Pvt Ltd");
  console.log("  Procure-to-Pay: Full Cycle Test");
  console.log("█".repeat(55));

  // ── Master Data ────────────────────────────────────────────────────────────
  console.log("\n📋 MASTER DATA SETUP");
  const vendor   = createVendorMaster("VABC001");
  const material = createMaterialMaster("RM-STEEL-001");

  // ── Step 1: Purchase Requisition ──────────────────────────────────────────
  const pr = createPurchaseRequisition({
    material:    "RM-STEEL-001",
    quantity:    100,
    unit:        "KG",
    plant:       "VTP1",
    storageLoc:  "SL01",
    purchGroup:  "VPG1"
  });

  // Release the PR (approval)
  releasePR(pr, "R2");

  // ── Step 2: (RFQ skipped — existing info record used) ─────────────────────
  console.log("\n⏭️  Step 2 (RFQ): Using existing Info Record — Price INR 85.00/KG");

  // ── Step 3: Purchase Order ────────────────────────────────────────────────
  const po = createPurchaseOrder(pr, vendor, 85.00);

  // ── Step 4: Goods Receipt ─────────────────────────────────────────────────
  const grResult = postGoodsReceipt(po, 100);

  // ── Step 5: Invoice Verification ─────────────────────────────────────────
  const invoiceResult = postInvoice(po, grResult, {
    invoiceNumber: "INV-VABC-2025-0042",
    invoiceQty:    100,
    invoicePrice:  85.00
  });

  // ── Step 6: Payment ────────────────────────────────────────────────────────
  const payment = runPaymentProgram(invoiceResult, po);

  // ── Summary ────────────────────────────────────────────────────────────────
  console.log("\n" + "═".repeat(55));
  console.log("  DOCUMENT FLOW SUMMARY");
  console.log("═".repeat(55));
  console.log(`  PR Number     : ${pr.header.pr_number}`);
  console.log(`  PO Number     : ${po.header.po_number}`);
  console.log(`  Material Doc  : ${grResult.materialDocument.doc_number}`);
  console.log(`  Invoice Doc   : ${invoiceResult.fiDocNo}`);
  console.log(`  Payment Doc   : ${payment.payment_document.doc_number}`);
  console.log(`\n  Gross Value   : INR ${(100 * 85).toFixed(2)}`);
  console.log(`  Final Payment : INR ${invoiceResult.invoiceAmount.toFixed(2)}`);
  console.log(`  Vendor        : ${vendor.general.name}`);
  console.log(`  3-Way Match   : ${invoiceResult.matchResult.passed ? "✅ PASSED" : "❌ FAILED"}`);
  console.log(`  Cycle Status  : ✅ COMPLETE`);
  console.log("═".repeat(55));
  console.log("\n🎯 P2P Cycle completed successfully!\n");
}

runP2PScenario().catch(console.error);
