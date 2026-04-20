# SAP Configuration Guide — SPRO / IMG

> Path: **SPRO → SAP Reference IMG**

---

## 1. Enterprise Structure

### Define Company Code
`IMG → Enterprise Structure → Definition → Financial Accounting → Define Company Code`
- Code: **VTC1**, Currency: **INR**, Country: **IN**

### Define Plant
`IMG → Enterprise Structure → Definition → Logistics General → Define Plant`
- Code: **VTP1**, Name: VeritasCo Manufacturing Plant

### Define Storage Location
`IMG → Logistics General → Material Master → Organizational Data → Maintain Storage Locations`
- Plant VTP1 → SL01 (Raw Materials), SL02 (Finished Goods)

### Define Purchasing Organization
`IMG → Enterprise Structure → Definition → MM → Maintain Purchasing Organization`
- Code: **VPO1**

---

## 2. Assignment Steps

| Assignment | Menu Path |
|---|---|
| Plant → Company Code | Enterprise Structure → Assignment → Logistics General |
| Purchasing Org → Company Code | Enterprise Structure → Assignment → MM |
| Purchasing Org → Plant | Enterprise Structure → Assignment → MM |

---

## 3. MM Customizing

### Document Types
`IMG → MM → Purchasing → Purchase Order → Define Document Types`
- **NB** — Standard PO (number range: 45xxxxxxxx)
- **NB** — Standard PR (number range: 10xxxxxxxx)

### Number Ranges
`IMG → MM → Purchasing → Define Number Ranges for PO / PR`
- PR: 10 → External, 10000000000 – 19999999999
- PO: 45 → External, 4500000000 – 4599999999

### Pricing Procedure
`IMG → MM → Purchasing → Conditions → Define Calculation Schema`
- Schema: ZVTC01
- Steps: PB00, RA00, FRB1, JIP1 (IGST)

### Release Procedure for PR
`IMG → MM → Purchasing → Purchase Requisition → Release Procedure`
- Characteristics: Value (INR), Material Group
- Strategy Z1: R1 (≤50,000), R2 (>50,000)

### Account Determination (OBYC)
`IMG → MM → Valuation → Account Determination → Configure Automatic Postings`
- BSX → 130000 (Inventory)
- WRX → 191100 (GR/IR Clearing)

### Tolerance Keys (Invoice Verification)
`IMG → MM → Logistics Invoice Verification → Invoice Block → Set Tolerance Limits`
- PP (Price Variance): ±5%
- BD (Form Small Difference): INR 1.00

---

## 4. FI Customizing

### G/L Accounts (FS00)
| Account | Description | Type |
|---|---|---|
| 113000 | HDFC Bank | Bank |
| 130000 | Raw Material Stock | Balance Sheet |
| 160000 | Accounts Payable | Reconciliation |
| 191100 | GR/IR Clearing | Clearing |
| 281000 | Price Difference | P&L |

### Payment Terms (OBB8)
- **ZN30**: Baseline date = Invoice date, Net 30 days

### House Bank (FI12)
- Bank: HDFC1, Bank Key: HDFC0001234
- Account ID: HDFC_CC (Current Account)

### Automatic Payment Program (FBZP)
- Company Code: VTC1
- Payment Methods: T (Bank Transfer), C (Cheque)
- Ranking: House Bank HDFC1, Account HDFC_CC
