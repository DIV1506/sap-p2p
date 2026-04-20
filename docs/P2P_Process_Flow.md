# P2P Process Flow — VeritasCo Pvt Ltd

## Overview

```
Purchase         Request for      Purchase        Goods           Invoice         Payment
Requisition  →   Quotation    →   Order      →   Receipt    →   Verification →  Processing
(ME51N)          (ME41/ME49)      (ME21N)         (MIGO-101)      (MIRO)          (F110)
```

---

## Step 1: Purchase Requisition (PR)

**T-Code:** ME51N | **Document Type:** NB

| Field | Value |
|---|---|
| Material | RM-STEEL-001 |
| Quantity | 100 KG |
| Plant | VTP1 |
| Storage Location | SL01 |
| Delivery Date | T + 14 days |
| Purchasing Group | VPG1 |

**Release Strategy:**
- R1 — Store Manager (up to INR 50,000)
- R2 — Purchase Manager (above INR 50,000)

---

## Step 2: Request for Quotation (RFQ) — Optional

**T-Code:** ME41 (Create) | ME49 (Price Comparison)

| Vendor | Price/KG | Total | Selected |
|---|---|---|---|
| ABC Supplies | INR 85.00 | INR 8,500 | ✅ Yes |
| XYZ Traders | INR 88.50 | INR 8,850 | No |
| PQR Materials | INR 91.00 | INR 9,100 | No |

---

## Step 3: Purchase Order (PO)

**T-Code:** ME21N | **Document Type:** NB

- Convert PR → PO
- Assign vendor VABC001
- Price: INR 85.00/KG
- GR-Based Invoice Verification: **ON**
- Output: NEU (sent to vendor via email/print)

---

## Step 4: Goods Receipt (GR)

**T-Code:** MIGO | **Movement Type:** 101

- Reference: PO Number
- Quantity received: 100 KG
- Storage Location: SL01
- Stock Type: Unrestricted

**Documents Created:**
- Material Document: 5000XXXXXXX
- Accounting Document: 4900XXXXXXX

---

## Step 5: Invoice Verification (MIRO)

**T-Code:** MIRO | **Transaction:** Invoice

3-Way Match check:
```
PO Qty (100 KG) = GR Qty (100 KG) = Invoice Qty (100 KG)  ✅
PO Price (85.00) ≈ Invoice Price (85.00)  ✅ (within 5% tolerance)
```

**Documents Created:**
- FI Document Type: RE (Invoice Receipt)

---

## Step 6: Payment (F110)

**T-Code:** F110 | **Payment Method:** T (Bank Transfer / NEFT)

- Run Date: Invoice due date (Net 30)
- House Bank: HDFC1
- Payment clears vendor open item in FBL1N

---

## Document Flow (ME23N → PO History)

```
PR  1000012345
 └─ PO  4500000123
      ├─ GR  Mat Doc 5000012345
      │       └─ FI Doc 4900012345
      ├─ Invoice  FI Doc 5100067890
      └─ Payment  FI Doc 1500000456
```
