# Database setup – ERPNext test site

ERPNext manages the database schema and transaction consistency through DocTypes and the REST API. Do not create separate SQL order tables or import a production database dump. Source records live in ERPNext; the web pages don't have a second database.

## Required test configuration (review current records before creating anything)
- Company: Latte & Loaf
- Customer: Walk-in Customer
- Selling Price List: Standard Selling
- Warehouse: Stores - L&L
- Items: enabled, Allow Sales, valid selling price, Maintain Stock where appropriate.
- Sales Order status fields: payment_status Select (Unpaid/Paid, default Unpaid); kitchen_status Select (Pending/Preparing/Ready/Served, default Pending); both Allow on Submit if orders are submitted at kiosk. Verify the exact fieldnames in Customize Form; use existing fields, do not create duplicates. If the site's actual fields have custom_ prefixes, match them in shared/config.js.
- Demo Cashless Mode of Payment: Enabled with test company ledger mapping only.
- ERPNext authorized roles and existing gateway access; no credentials in repository.

## Included scripts
Use only in your own signed-in, authorized TEST ERPNext Desk. Read and review scripts first. They are source documentation for creating test records, not something that must be rerun on a working test dataset.
1. seed-menu.js: creates missing menu products, size variants, prices and photos using the ERPNext API.
2. create-inventory-draft.js: creates a draft test Material Receipt for the base catalog.
3. seed-expanded-menu.js: adds extra demonstration items and creates a draft for new stock.
4. verify-test-setup.js: read-only setup check, prints counts and status options; does not change records.

The scripts rely on the browser's existing signed-in ERPNext session, not embedded credentials. On the installed test site, review existing item codes, prices and receipts before rerunning to avoid duplicates. Never paste code from an untrusted source into the browser console or use these scripts on production. If a new draft receipt is legitimately required, review quantities, costs and warehouse, then a permitted operator submits it via the ERPNext Stock Entry page. Never enable negative stock to bypass an error.

## Schema relationships
Item Group → Item/Item variant → Item Price.
Warehouse + Item → Bin (current quantity).
Sales Order → Sales Order Item; Sales Order uses payment_status and kitchen_status.
Sales Invoice → Sales Invoice Item and Sales Invoice Payment; stock-updating submitted invoices update ERPNext stock ledger and general ledger.
Sales Invoice.po_no uses LATTE-LOAF:{Sales Order name} for reconciliation.
Mode of Payment → company default test account.
