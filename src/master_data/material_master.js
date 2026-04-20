/**
 * Material Master Data — SAP T-Code: MM01
 * VeritasCo Pvt Ltd | Plant: VTP1
 *
 * Key Views for P2P:
 *   - Basic Data 1 & 2
 *   - Purchasing
 *   - MRP 1 & 2
 *   - Accounting 1
 */

const materialMasterData = {
  // ── Basic Data 1 ───────────────────────────────────────────────────────────
  basic_data: {
    material_number: "RM-STEEL-001",
    description: "Cold Rolled Steel Sheets",
    material_type: "ROH",                 // Raw Material
    material_group: "00107",              // Metals
    base_unit_of_measure: "KG",
    old_material_number: null,
    division: "01",
    gross_weight: 1.0,
    net_weight: 1.0,
    weight_unit: "KG"
  },

  // ── Purchasing View ────────────────────────────────────────────────────────
  purchasing: {
    plant: "VTP1",
    purchasing_group: "VPG1",
    order_unit: "KG",
    variable_po_unit: true,
    info_record_relevant: true,
    source_list_required: false,
    gr_processing_time: 2,               // 2 working days
    planned_delivery_time: 14,           // 14 calendar days
    underdelivery_tolerance: 5,          // ±5%
    overdelivery_tolerance: 5,
    unlimited_overdelivery: false
  },

  // ── MRP (Material Requirements Planning) ──────────────────────────────────
  mrp: {
    mrp_type: "PD",                      // MRP (deterministic)
    mrp_controller: "001",
    reorder_point: 500,                  // KG — triggers auto PR
    safety_stock: 200,                   // KG
    lot_size_procedure: "EX",           // Exact quantity
    minimum_lot_size: 100,
    maximum_lot_size: 10000
  },

  // ── Accounting 1 (Valuation) ───────────────────────────────────────────────
  accounting: {
    valuation_class: "3000",             // Raw Materials
    price_control: "V",                  // Moving Average Price
    moving_average_price: 85.00,
    standard_price: null,
    price_unit: 1,
    currency: "INR"
  }
};

/**
 * Create a material master record (simulation of MM01 data structure)
 * @param {string} materialNumber
 * @returns {object}
 */
function createMaterialMaster(materialNumber = "RM-STEEL-001") {
  const mat = { ...materialMasterData };
  console.log(`\n✅ Material Master Created`);
  console.log(`   Material No  : ${materialNumber}`);
  console.log(`   Description  : ${mat.basic_data.description}`);
  console.log(`   Type         : ${mat.basic_data.material_type}`);
  console.log(`   Val. Class   : ${mat.accounting.valuation_class}`);
  console.log(`   MAP Price    : INR ${mat.accounting.moving_average_price} / ${mat.basic_data.base_unit_of_measure}`);
  return mat;
}

module.exports = { materialMasterData, createMaterialMaster };
