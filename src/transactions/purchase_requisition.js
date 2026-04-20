/**
 * STEP 1 — Purchase Requisition (PR)
 * SAP T-Code: ME51N (Create) | ME52N (Change) | ME53N (Display)
 *
 * A PR is an internal document requesting procurement of materials/services.
 * It can be created manually or automatically via MRP run.
 */

/**
 * Creates a Purchase Requisition
 * @param {object} params
 * @returns {object} PR document
 */
function createPurchaseRequisition(params = {}) {
  const {
    documentType = "NB",
    material     = "RM-STEEL-001",
    quantity     = 100,
    unit         = "KG",
    plant        = "VTP1",
    storageLoc   = "SL01",
    deliveryDate = getDeliveryDate(14),
    purchGroup   = "VPG1",
    requester    = "STORES_DEPT",
    trackingNo   = "PROD-REQ-2025-001"
  } = params;

  const prNumber = generateDocNumber("10000");

  const pr = {
    // ── Header ─────────────────────────────────────────────────────────────
    header: {
      pr_number:     prNumber,
      document_type: documentType,   // NB = Standard PR
      created_by:    requester,
      created_on:    today(),
      source:        "MANUAL"        // or "MRP" if auto-generated
    },

    // ── Line Item 10 ────────────────────────────────────────────────────────
    item: {
      item_number:     "00010",
      material:        material,
      description:     "Cold Rolled Steel Sheets",
      quantity:        quantity,
      unit:            unit,
      delivery_date:   deliveryDate,
      plant:           plant,
      storage_location: storageLoc,
      purchasing_group: purchGroup,
      account_assignment: "",        // Blank = stock item
      item_category:   "",           // Blank = standard
      tracking_number: trackingNo
    },

    // ── Release (Approval) Strategy ─────────────────────────────────────────
    release: {
      release_strategy: "Z1",
      release_codes:    ["R1", "R2"],   // Store Manager, Purchase Manager
      current_status:   "NOT RELEASED",
      release_indicator: "0"
    },

    status: "CREATED"
  };

  console.log("\n" + "=".repeat(55));
  console.log("  STEP 1: PURCHASE REQUISITION CREATED");
  console.log("=".repeat(55));
  console.log(`  PR Number    : ${prNumber}`);
  console.log(`  Material     : ${material}`);
  console.log(`  Quantity     : ${quantity} ${unit}`);
  console.log(`  Plant        : ${plant} / ${storageLoc}`);
  console.log(`  Delivery By  : ${deliveryDate}`);
  console.log(`  Status       : ${pr.status}`);
  console.log("=".repeat(55));

  return pr;
}

/**
 * Release (approve) a Purchase Requisition
 * @param {object} pr - PR document object
 * @param {string} releaseCode
 * @returns {object} Updated PR
 */
function releasePR(pr, releaseCode = "R2") {
  pr.release.current_status = "RELEASED";
  pr.release.release_indicator = "1";
  pr.status = "RELEASED";
  console.log(`\n✅ PR ${pr.header.pr_number} released by code: ${releaseCode}`);
  return pr;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function today() {
  return new Date().toISOString().split("T")[0];
}

function getDeliveryDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

function generateDocNumber(prefix) {
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}${rand}`;
}

module.exports = { createPurchaseRequisition, releasePR };
