> Upgrade: For the new API base use the host on port 8002 plus the module prefix: /order-api, /cashier-api, /kitchen-api, /pickup-api. A GET /health on each prefix shows its process identity. Original ERP-style endpoints below are retained where used, with service-specific validation/restrictions; see [MICROSERVICES_UPGRADE.md](MICROSERVICES_UPGRADE.md).

# API Dictionary – Latte & Loaf

## API convention
Base URL: the team's existing API gateway (`LATTE_CONFIG.API_BASE`, normally HTTP port 8000 on the classroom host). Product images use `FILES_BASE`. The browser uses JSON; Frappe list filters and fields are JSON-encoded query parameters. Document responses normally contain `data`; RPC responses may have `message`. No actual tokens, credentials or private URLs are included here.

The following endpoints are in the delivered source. Verify permission, exact field names and responses against the actual test ERPNext site.

| Method and endpoint | Used by | Purpose / request | Response / relevant data |
|---|---|---|---|
| GET /api/resource/Item | Kiosk, Cashier | Filter enabled sales items; request name/item_code, item_name, item_group, image | Sellable menu records |
| GET /api/resource/Item%20Price | Kiosk, Cashier | Filter Standard Selling, selling=1; request item_code and price_list_rate | Item selling prices |
| GET /api/resource/Bin | Cashier | Filter configured warehouse; request item_code and actual_qty | Available stock by item |
| GET /api/method/frappe.client.get_list | Kiosk | doctype=Sales Order Item, parent=Sales Order; request item_code, qty | Optional best-seller aggregation; menu continues if unavailable |
| POST /api/resource/Sales%20Order | Kiosk, Cashier walk-in | Company/customer, transaction/delivery dates, items, PO metadata, Unpaid, Pending | Created Sales Order name; derives display queue number |
| GET /api/resource/Sales%20Order | Cashier, Kitchen, Customer, Demo verifier | Query by name/date/company/document status/payment state; verifier limits to demo orders | Matching orders; Kitchen and Customer filter Paid only |
| GET /api/resource/Sales%20Order/{name} | All relevant views | Read a specific order | Lines, quantities, rates, metadata, status |
| PUT /api/resource/Sales%20Order/{name} | Cashier, Demo verifier | After submitted invoice, set payment_status=Paid, kitchen_status=Pending | Released order |
| PUT /api/resource/Sales%20Order/{name} | Kitchen | Next kitchen_status only: Preparing, Ready, Served | Updated order |
| GET /api/resource/Sales%20Invoice | Cashier, Demo verifier | Filter po_no=LATTE-LOAF:{Sales Order name}, company, docstatus<2 | Invoice lookup to avoid ordinary retry duplicates |
| POST /api/resource/Sales%20Invoice | Cashier, Demo verifier | is_pos=1, update_stock=1, docstatus=1, items, warehouse, payment rows, discount | Submitted invoice; stock and accounting entries on test site |
| GET /api/resource/Sales%20Invoice/{name} | Demo verifier | Confirm submitted invoice, payment amount and outstanding amount | Invoice status and verification fields |
| GET /api/resource/Mode%20of%20Payment/Demo%20Cashless | Demo verifier | Read the dedicated test payment mode and company account mapping | Test ledger mapping |

## Key fields and state contract
- `Sales Order.name`: persistent document identity. Display code derived by shared queue rule, e.g. A1000 for sequence 1.
- `payment_status`: Unpaid or Paid. Confirm the actual fieldname from Customize Form; source currently expects payment_status.
- `kitchen_status`: Pending, Preparing, Ready, Served. Legacy Done is read as completed but is not written.
- `po_no`: dine-in/take-out, payment preference, discount and the DEMO DIRECT marker for test cashless.
- `docstatus`: 0 draft, 1 submitted, 2 cancelled. Cancelled orders are excluded from active queue.
- `Sales Invoice.po_no`: LATTE-LOAF:{order name}, used for invoice reconciliation.
- `Bin.actual_qty`: quantity at the configured warehouse.

## Illustrative Sales Order body (not credentials or live order data)
```json
{
  "customer": "Walk-in Customer",
  "company": "Latte & Loaf",
  "transaction_date": "<demo-date>",
  "delivery_date": "<demo-date>",
  "po_no": "DINE IN | CASH",
  "payment_status": "Unpaid",
  "kitchen_status": "Pending",
  "items": [{"item_code": "<test-item-code>", "qty": 1, "rate": 100}]
}
```

## Error / behavior
- Non-2xx response: display an error; do not falsely claim success.
- Missing field: match the actual ERPNext fieldname and Select options.
- Insufficient stock or invalid invoice: leave the order Unpaid, and review ERPNext before retrying.
- Network lost: boards show Offline; do not release unconfirmed orders.
- Typical polling period is 4 seconds.
- The custom UI does not implement an independent login API. ERPNext Desk login uses ERPNext's own authentication.
- This is the observed classroom source contract; it is not a production authorization or payment security design.

Reference: https://docs.frappe.io/framework/user/en/api/rest
