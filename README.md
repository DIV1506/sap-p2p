# 🔷 SAP MM — Procure-to-Pay (P2P) Project
### VeritasCo Pvt Ltd | Manufacturing | India

> **Full end-to-end implementation of the Procure-to-Pay cycle in SAP ERP**  
> Covers MM + FI integration with complete configuration, master data, and process documentation.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Company Setup](#company-setup)
- [Organizational Structure](#organizational-structure)
- [Process Flow](#process-flow)
- [T-Code Reference](#t-code-reference)
- [Accounting Entries](#accounting-entries)
- [Configuration Steps](#configuration-steps)
- [File Structure](#file-structure)
- [How to Use](#how-to-use)
- [Testing Scenario](#testing-scenario)

---

## 📌 Project Overview

| Field | Details |
|---|---|
| **Project Title** | Implementation of Procure-to-Pay (P2P) Cycle in SAP MM |
| **Company** | VeritasCo Pvt Ltd |
| **Industry** | Manufacturing |
| **Location** | India |
| **Currency** | INR |
| **SAP Modules** | MM (Materials Management) + FI (Financial Accounting) |

---

## 🏢 Company Setup

```
Company Name  : VeritasCo Pvt Ltd
Company Code  : VTC1
Plant         : VTP1
Storage Loc.  : SL01 (Raw Materials)
Purch. Org    : VPO1
Purch. Group  : VPG1
Currency      : INR
Fiscal Year   : April – March
```

---

## 🏗️ Organizational Structure

```
VTC1 (Company Code — VeritasCo Pvt Ltd)
 └── VTP1 (Plant — Manufacturing Plant)
      └── SL01 (Storage Location — Raw Materials)
           └── VPO1 (Purchasing Organization)
                └── VPG1 (Purchasing Group)
```

---

## 🔄 Process Flow

```
[PR] ──► [RFQ] ──► [PO] ──► [GR] ──► [MIRO] ──► [F110]
 ME51N   ME41    ME21N    MIGO      MIRO       F110
```

| Step | Activity | T-Code | Document |
|------|-----------|--------|----------|
| 1 | Purchase Requisition | ME51N | PR Document |
| 2 | Request for Quotation | ME41 | RFQ Document |
| 3 | Purchase Order | ME21N | PO Document |
| 4 | Goods Receipt | MIGO (101) | Material Document |
| 5 | Invoice Verification | MIRO | FI Invoice |
| 6 | Vendor Payment | F110 | Payment Document |

---

## 📟 T-Code Reference

| T-Code | Description | Module |
|--------|-------------|--------|
| XK01 | Create Vendor Master | MM-FI |
| MM01 | Create Material Master | MM |
| ME11 | Create Purchasing Info Record | MM |
| ME51N | Create Purchase Requisition | MM |
| ME41 | Create Request for Quotation | MM |
| ME49 | Price Comparison List | MM |
| ME21N | Create Purchase Order | MM |
| MIGO | Goods Receipt (MVT 101) | MM |
| MIRO | Enter Incoming Invoice | MM-FI |
| F110 | Automatic Payment Program | FI |
| FBL1N | Vendor Line Items | FI |
| MB52 | Warehouse Stock Report | MM |
| OBYC | Account Determination | MM-FI |
| SPRO | SAP Customizing / IMG | Basis |

---

## 💰 Accounting Entries

### At Goods Receipt (MIGO)
```
Inventory / Stock Account (BSX)    Dr    INR 8,500.00
     GR/IR Clearing Account (WRX)       Cr    INR 8,500.00
```

### At Invoice Posting (MIRO)
```
GR/IR Clearing Account (WRX)       Dr    INR 8,500.00
     Vendor Account (Payable)            Cr    INR 8,500.00
```

### At Payment (F110)
```
Vendor Account (Payable)           Dr    INR 8,500.00
     Bank / Outgoing Payments A/c       Cr    INR 8,500.00
```

---

## ⚙️ Configuration Steps

> Path: **SPRO → SAP Reference IMG**

1. Define Company Code (VTC1)
2. Define Plant (VTP1)
3. Define Storage Location (SL01)
4. Define Purchasing Organization (VPO1)
5. Assign Plant → Company Code
6. Assign Purchasing Org → Company Code
7. Assign Purchasing Org → Plant
8. Define Document Types (NB for PO/PR)
9. Configure Pricing Procedure
10. Configure Account Determination (OBYC)
11. Define Payment Terms (ZN30 — Net 30)
12. Configure Automatic Payment (FBZP)

---

## 📁 File Structure

```
sap-p2p-veritasco/
├── README.md
├── .gitignore
├── config/
│   ├── org_structure.json         # SAP organizational units
│   ├── account_determination.json # OBYC G/L mapping
│   └── pricing_conditions.json    # Condition types & procedure
├── src/
│   ├── master_data/
│   │   ├── vendor_master.json     # Vendor XK01 data
│   │   └── material_master.json   # Material MM01 data
│   └── transactions/
│       ├── purchase_requisition.js
│       ├── purchase_order.js
│       ├── goods_receipt.js
│       ├── invoice_verification.js
│       └── payment_processing.js
├── docs/
│   ├── P2P_Process_Flow.md
│   ├── FI_Integration.md
│   └── Configuration_Guide.md
├── scripts/
│   ├── generate_docx.js           # Generates Word project report
│   └── validate_config.js         # Validates config JSON files
└── tests/
    └── p2p_scenario_test.js       # End-to-end test scenario
```

---

## 🚀 How to Use

### Prerequisites
```bash
node >= 18.x
npm >= 9.x
```

### Install
```bash
git clone https://github.com/your-username/sap-p2p-veritasco.git
cd sap-p2p-veritasco
npm install
```

### Generate Project Report (Word Document)
```bash
node scripts/generate_docx.js
# Output: SAP_P2P_Project_VeritasCo.docx
```

### Validate Configuration
```bash
node scripts/validate_config.js
```

### Run Test Scenario
```bash
node tests/p2p_scenario_test.js
```

---

## 🧪 Testing Scenario

**Business Case:** VeritasCo purchases 100 KG of Cold Rolled Steel (RM-STEEL-001) from ABC Supplies Pvt Ltd

| Document | Number | Amount |
|----------|--------|--------|
| Purchase Requisition | 1000012345 | — |
| Purchase Order | 4500000123 | INR 8,500.00 |
| Goods Receipt | 5000012345 | INR 8,500.00 |
| Invoice (MIRO) | 5100067890 | INR 8,500.00 |
| Payment | 1500000456 | INR 8,500.00 |

---

## 👨‍💻 Author

**VeritasCo Pvt Ltd — SAP Implementation Team**  
Module: SAP MM + FI | Version: ECC 6.0 / S/4HANA

---

*This repository contains the complete documentation and source code for the SAP Procure-to-Pay implementation project.*
