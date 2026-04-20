/**
 * Validate all JSON configuration files
 * Run: node scripts/validate_config.js
 */

const fs   = require("fs");
const path = require("path");

const configFiles = [
  "../config/org_structure.json",
  "../config/account_determination.json",
  "../config/pricing_conditions.json"
];

let allPassed = true;

console.log("\n🔍 Validating SAP P2P Configuration Files...\n");

configFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  const name     = path.basename(file);
  try {
    const raw    = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    console.log(`  ✅ ${name} — Valid JSON (${Object.keys(parsed).length} keys)`);
  } catch (err) {
    console.log(`  ❌ ${name} — INVALID: ${err.message}`);
    allPassed = false;
  }
});

// ── Org Structure Checks ────────────────────────────────────────────────────
try {
  const orgPath = path.join(__dirname, "../config/org_structure.json");
  const org     = JSON.parse(fs.readFileSync(orgPath, "utf-8"));

  console.log("\n📋 Org Structure Validation:");
  console.log(`   Company Code  : ${org.company_code.code} (${org.company_code.currency})`);
  console.log(`   Plant         : ${org.plant.code} → ${org.plant.assigned_to_company_code}`);
  console.log(`   Purch. Org    : ${org.purchasing_organization.code}`);
  console.log(`   Storage Locs  : ${org.storage_locations.map(s => s.code).join(", ")}`);

  if (org.plant.assigned_to_company_code !== org.company_code.code) {
    console.log("   ❌ Plant not assigned to correct Company Code!");
    allPassed = false;
  } else {
    console.log("   ✅ Plant → Company Code assignment OK");
  }

  if (org.purchasing_organization.assigned_to_company_code !== org.company_code.code) {
    console.log("   ❌ Purchasing Org not assigned to correct Company Code!");
    allPassed = false;
  } else {
    console.log("   ✅ Purchasing Org → Company Code assignment OK");
  }
} catch (e) {
  console.log(`\n❌ Org structure check failed: ${e.message}`);
  allPassed = false;
}

// ── Account Determination Checks ───────────────────────────────────────────
try {
  const acctPath = path.join(__dirname, "../config/account_determination.json");
  const acct     = JSON.parse(fs.readFileSync(acctPath, "utf-8"));
  const requiredKeys = ["BSX", "WRX"];

  console.log("\n📋 Account Determination Validation:");
  requiredKeys.forEach(key => {
    const found = acct.account_keys.find(a => a.key === key);
    if (found) {
      console.log(`   ✅ ${key} (${found.description}) → G/L ${found.gl_account}`);
    } else {
      console.log(`   ❌ Missing required key: ${key}`);
      allPassed = false;
    }
  });
} catch (e) {
  console.log(`\n❌ Account determination check failed: ${e.message}`);
  allPassed = false;
}

// ── Pricing Validation ──────────────────────────────────────────────────────
try {
  const pricePath = path.join(__dirname, "../config/pricing_conditions.json");
  const pricing   = JSON.parse(fs.readFileSync(pricePath, "utf-8"));
  const calc      = pricing.sample_calculation;
  const expected  = Math.round((calc.gross_total + calc.discount_2_percent + calc.freight) * 100) / 100;

  console.log("\n📋 Pricing Calculation Validation:");
  console.log(`   Gross Price  : INR ${calc.gross_total.toFixed(2)}`);
  console.log(`   Discount     : INR ${calc.discount_2_percent.toFixed(2)}`);
  console.log(`   Freight      : INR ${calc.freight.toFixed(2)}`);
  console.log(`   Net Value    : INR ${calc.net_value.toFixed(2)} ${expected === calc.net_value ? "✅" : "❌"}`);
  console.log(`   IGST (18%)   : INR ${calc.igst_18_percent.toFixed(2)}`);
  console.log(`   Invoice Total: INR ${calc.invoice_total.toFixed(2)}`);
} catch (e) {
  console.log(`\n❌ Pricing check failed: ${e.message}`);
  allPassed = false;
}

console.log("\n" + "─".repeat(45));
console.log(allPassed ? "  ✅ ALL VALIDATIONS PASSED" : "  ❌ SOME VALIDATIONS FAILED");
console.log("─".repeat(45) + "\n");
