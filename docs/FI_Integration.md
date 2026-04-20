# FI Integration — Accounting Entries

## Overview

SAP MM and FI are tightly integrated. Every warehouse movement and invoice posting in MM automatically triggers an accounting document in FI — no manual journal entry is needed.

---

## Automatic Account Determination (OBYC)

Path: `SPRO → MM → Valuation → Account Determination → Configure Automatic Postings`

| Transaction Key | G/L Account | Description | Triggered When |
|---|---|---|---|
| BSX | 130000 | Raw Material Stock | Goods Receipt (MIGO) |
| WRX | 191100 | GR/IR Clearing | GR and Invoice Posting |
| PRD | 281000 | Price Difference | Invoice with variance |
| FR1 | 191200 | Freight Clearing | GR with planned freight |
| KDM | 230000 | Exchange Rate Diff | Foreign currency PO |

---

## Journal Entry Flow

### 1. At Goods Receipt (MIGO — MVT 101)

```
Dr  130000  Raw Material Stock    8,500.00
    Cr  191100  GR/IR Clearing        8,500.00
```

**Effect:** Stock account increases; GR/IR is a temporary clearing account.

---

### 2. At Invoice Posting (MIRO)

```
Dr  191100  GR/IR Clearing        8,500.00
    Cr  160000  Vendor Payable        8,500.00
```

**Effect:** GR/IR is cleared; liability to vendor is created.

---

### 3. At Payment (F110)

```
Dr  160000  Vendor Payable        8,500.00
    Cr  113000  HDFC Bank Account     8,500.00
```

**Effect:** Vendor liability is cleared; cash outflows.

---

## GR/IR Clearing Account

The GR/IR (Goods Receipt / Invoice Receipt) account `191100` acts as a bridge:

```
GR Posted → WRX Credited (liability created)
Invoice Posted → WRX Debited (liability cleared)
```

If GR is posted but invoice is pending → WRX shows a **credit balance** (vendor owes delivery).  
If invoice is posted but GR is pending → WRX shows a **debit balance** (we owe vendor).

Run `MR11` (GR/IR Clearing) at period-end to clear open items.

---

## Payment Terms

| Code | Description | Example |
|---|---|---|
| ZN30 | Net 30 Days | Pay within 30 days of invoice |
| Z001 | 2% 10 Days, Net 30 | 2% discount if paid in 10 days |
| ZN60 | Net 60 Days | Extended payment terms |

---

## Reconciliation Account

Vendor Master (XK01) → Company Code Data → **Reconciliation Account: 160000**

All individual vendor transactions are posted to sub-ledger and rolled up to G/L account 160000 (Accounts Payable).
