/**
 * STEP 4 — Goods Receipt (GR)
 * SAP T-Code: MIGO
 * Movement Type: 101 (GR against Purchase Order)
 *
 * Posting a GR:
 *   - Updates physical stock in the storage location
 *   - Creates a Material Document
 *   - Triggers automatic FI accounting document (via OBYC)
 *
 * Accounting Entry:
 *   Inventory A/c (BSX)    Dr
 *        GR/IR A/c (WRX)        Cr
 */

/**
 * Post a Goods Receipt against a Purchase Order
 * @param {object} po         - Purchase Order document
 * @param {number} grQuantity - Quantity actually received
 * @returns {object} GR result with material doc + accounting doc
 */
function postGoodsReceipt(po, grQuantity = null) {
  const poItem     = po.items[0];
  const qty        = grQuantity ?? poItem.quantity;     // Default: full quantity
  const unitPrice  = poItem.net_price;
  const grValue    = qty * unitPrice;
  const matDocNo   = "50" + Math.floor(10000000 + Math.random() * 90000000);
  const fiDocNo    = "49" + Math.floor(10000000 + Math.random() * 90000000);

  if (qty > poItem.quantity) {
    throw new Error(`GR quantity (${qty}) exceeds PO quantity (${poItem.quantity}). Check overdelivery tolerance.`);
  }

  // ── Material Document ───────────────────────────────────────────────────
  const materialDocument = {
    doc_number:      matDocNo,
    posting_date:    today(),
    document_date:   today(),
    movement_type:   "101",
    reference_po:    po.header.po_number,
    header_text:     `GR for PO ${po.header.po_number}`,
    items: [
      {
        item:             "0001",
        material:         poItem.material,
        plant:            poItem.plant,
        storage_location: poItem.storage_location,
        quantity:         qty,
        unit:             poItem.order_unit,
        movement_type:    "101",
        stock_type:       "Unrestricted",      // or "Quality Inspection" if QM active
        batch:            null
      }
    ]
  };

  // ── FI Accounting Document (automatic via OBYC) ──────────────────────────
  const accountingDocument = {
    doc_number:    fiDocNo,
    reference_mat_doc: matDocNo,
    posting_date:  today(),
    line_items: [
      {
        line:        1,
        account:     "130000",           // Inventory (BSX)
        description: "Raw Material Stock",
        debit:       grValue,
        credit:      null
      },
      {
        line:        2,
        account:     "191100",           // GR/IR Clearing (WRX)
        description: "GR/IR Clearing",
        debit:       null,
        credit:      grValue
      }
    ],
    total_debit:   grValue,
    total_credit:  grValue
  };

  // Update PO status
  po.gr_quantity += qty;
  if (po.gr_quantity >= poItem.quantity) po.status = "GOODS RECEIVED";

  console.log("\n" + "=".repeat(55));
  console.log("  STEP 4: GOODS RECEIPT POSTED");
  console.log("=".repeat(55));
  console.log(`  Material Doc : ${matDocNo}`);
  console.log(`  FI Doc       : ${fiDocNo}`);
  console.log(`  Movement     : 101 (GR against PO)`);
  console.log(`  Material     : ${poItem.material}`);
  console.log(`  Quantity     : ${qty} ${poItem.order_unit}`);
  console.log(`  GR Value     : INR ${grValue.toFixed(2)}`);
  console.log(`  Storage Loc  : ${poItem.storage_location}`);
  console.log("\n  Accounting Entry:");
  console.log(`    Dr  130000 (Inventory)       INR ${grValue.toFixed(2)}`);
  console.log(`    Cr  191100 (GR/IR Clearing)  INR ${grValue.toFixed(2)}`);
  console.log("=".repeat(55));

  return { materialDocument, accountingDocument, grQuantity: qty, grValue };
}

function today() {
  return new Date().toISOString().split("T")[0];
}

module.exports = { postGoodsReceipt };
