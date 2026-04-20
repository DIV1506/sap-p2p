/**
 * Vendor Master Data — SAP T-Code: XK01
 * VeritasCo Pvt Ltd | Company Code: VTC1
 *
 * Three levels of vendor master:
 *   1. General Data (Client level)
 *   2. Company Code Data (FI)
 *   3. Purchasing Organization Data (MM)
 */

const vendorMasterData = {
  // ── 1. General Data ────────────────────────────────────────────────────────
  general: {
    vendor_code: "VABC001",
    name: "ABC Supplies Pvt Ltd",
    search_term: "ABCSUPP",
    account_group: "LIEF",            // Standard vendor
    address: {
      street: "Plot 12, Industrial Area",
      city: "Pune",
      state: "Maharashtra",
      pin: "411001",
      country: "IN",
      phone: "+91-20-12345678",
      email: "procurement@abcsupplies.in"
    },
    tax: {
      gst_number: "27AABCA1234A1Z5",
      pan_number: "AABCA1234A"
    },
    bank_details: {
      bank_name: "HDFC Bank",
      branch: "Pune Main Branch",
      account_number: "00123456789",
      ifsc_code: "HDFC0001234",
      account_type: "Current"
    }
  },

  // ── 2. Company Code Data (T-Code: FK02) ────────────────────────────────────
  company_code_data: {
    company_code: "VTC1",
    reconciliation_account: "160000",   // Accounts Payable
    payment_terms: "ZN30",              // Net 30 days
    payment_methods: ["C", "T"],        // Cheque, Bank Transfer
    sort_key: "001",
    house_bank: "HDFC1",
    check_double_invoice: true,
    tolerance_group: "VEND"
  },

  // ── 3. Purchasing Organization Data (T-Code: MK02) ────────────────────────
  purchasing_org_data: {
    purchasing_org: "VPO1",
    order_currency: "INR",
    payment_terms: "ZN30",
    incoterms: "EXW",                   // Ex Works
    incoterms_description: "Pune Factory",
    minimum_order_value: 1000.00,
    schema_group_vendor: "Z001",
    pricing_date_category: "5",
    goods_receipt_based_iv: true,       // GR-based Invoice Verification ON
    auto_eval_grset_delivery: false
  }
};

/**
 * Create a vendor master record (simulation of XK01 data structure)
 * @param {string} vendorCode - SAP Vendor Number
 * @returns {object} - Complete vendor master object
 */
function createVendorMaster(vendorCode = "VABC001") {
  const vendor = { ...vendorMasterData, vendor_code: vendorCode };
  console.log(`\n✅ Vendor Master Created`);
  console.log(`   Vendor Code : ${vendorCode}`);
  console.log(`   Name        : ${vendor.general.name}`);
  console.log(`   Recon A/c   : ${vendor.company_code_data.reconciliation_account}`);
  console.log(`   Pay Terms   : ${vendor.company_code_data.payment_terms}`);
  return vendor;
}

module.exports = { vendorMasterData, createVendorMaster };
