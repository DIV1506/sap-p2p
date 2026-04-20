/**
 * STEP 3 — Purchase Order (PO)
 * SAP T-Code: ME21N (Create) | ME22N (Change) | ME23N (Display)
 *
 * A PO is the legally binding document sent to the vendor.
 * It is typically created by converting an approved PR.
 */

/**
 * Creates a Purchase Order from a PR
 * @param {object} pr       - Purchase Requisition document
 * @param {object} vendor   - Selected vendor
 * @param {number} price    - Negotiated unit price
 * @returns {object} PO document
 */
function createPurchaseOrder(pr, vendor, price = 85.00) {
  const poNumber = "45" + Math.floor(10000000 + Math.random() * 90000000);
  const qty      = pr.item.quantity;
  const unit     = pr.item.unit;

  const po = {
    // ── Header ─────────────────────────────────────────────────────────────
    header: {
      po_number:          poNumber,
      document_type:      "NB",        // Standard PO
      vendor_code:        vendor.general.vendor_code,
      vendor_name:        vendor.general.name,
      company_code:       "VTC1",
      purchasing_org:     "VPO1",
      purchasing_group:   "VPG1",
      document_date:      today(),
      currency:           "INR",
      payment_terms:      "ZN30",      // Net 30 days
      incoterms:          "EXW",
      supplying_plant:    null,
      reference_pr:       pr.header.pr_number
    },

    // ── Item 10 ─────────────────────────────────────────────────────────────
    items: [
      {
        item_number:       "00010",
        material:          pr.item.material,
        description:       pr.item.description,
        plant:             pr.item.plant,
        storage_location:  pr.item.storage_location,
        quantity:          qty,
        order_unit:        unit,
        net_price:         price,
        price_unit:        1,
        net_value:         qty * price,
        delivery_date:     pr.item.delivery_date,
        goods_receipt:     true,        // GR required
        invoice_receipt:   true,        // IR required
        gr_based_iv:       true,        // GR-Based Invoice Verification
        final_delivery:    false,
        account_assignment: ""
      }
    ],

    // ── Pricing ─────────────────────────────────────────────────────────────
    pricing: {
      gross_price:   qty * price,
      discount:      -(qty * price * 0.02),     // 2% discount
      freight:       500.00,
      net_value:     (qty * price) - (qty * price * 0.02) + 500,
      igst_18pct:    ((qty * price) - (qty * price * 0.02) + 500) * 0.18,
      get total_po_value() {
        return this.net_value + this.igst_18pct;
      }
    },

    // ── Status ──────────────────────────────────────────────────────────────
    status:            "OPEN",
    gr_quantity:       0,
    invoiced_quantity: 0
  };

  console.log("\n" + "=".repeat(55));
  console.log("  STEP 3: PURCHASE ORDER CREATED");
  console.log("=".repeat(55));
  console.log(`  PO Number    : ${poNumber}`);
  console.log(`  Vendor       : ${vendor.general.vendor_code} — ${vendor.general.name}`);
  console.log(`  Material     : ${pr.item.material}`);
  console.log(`  Quantity     : ${qty} ${unit}`);
  console.log(`  Unit Price   : INR ${price.toFixed(2)}`);
  console.log(`  Gross Value  : INR ${(qty * price).toFixed(2)}`);
  console.log(`  Pay Terms    : ${po.header.payment_terms}`);
  console.log("=".repeat(55));

  return po;
}

function today() {
  return new Date().toISOString().split("T")[0];
}

module.exports = { createPurchaseOrder };
