# System Manual – Latte & Loaf

## 1. Purpose and user roles
A self-service classroom café system for menu selection, ordering, cashier payment, kitchen coordination, customer pickup, inventory and transaction history. The ERPNext operator manages catalog and test records. The custom views are demonstration screens; they do not have separate account authentication.

## 2. Before operating
Ensure the host is running ERPNext, the API gateway and static frontend. The client computer must reach the host via the team Tailscale network. Confirm a test item has sufficient stock in Stores - L&L, correct selling price, and the configured Sales Order status fields. Confirm the dedicated Demo Cashless Mode of Payment is enabled. Use a test company/site only.

## 3. Kiosk guide
1. Touch to start; choose language and Dine-in or Take-out.
2. Choose menu items and adjust quantity; review the total.
3. Press Place order and select payment type.
4. Cash: select any applicable discount request. Confirm the order. Keep the order slip and queue number.
5. Cashless demo: select GCash or Card as the test preference; choose any demo discount; create a demo payment. A sample non-payment QR, test amount and order number appear. Do not transfer real money.
6. Wait for the separate verifier; Check status requests an update.

## 4. Cashier POS
1. Load the printed order number or full barcode.
2. Confirm items, method, amount and valid discount ID where applicable; cash change is displayed.
3. Press Pay & Send to Kitchen only after classroom payment confirmation.
4. The submitted stock-updating invoice must succeed before order status becomes Paid. A loaded-but-unpaid order stays absent from kitchen.
5. Already-paid orders must not be charged twice. Demo Direct orders belong to the verifier, not the cashier. Review any failure in ERPNext before retrying. Refresh Stock to display updated inventory.

## 5. Demo Cashless Payment Verifier
1. Open Kiosk/demo-payment.html in a separate tab on the client.
2. Select the exact pending demo order and read expected amount.
3. Enter simulated amount. If applicable, simulate verification of discount ID.
4. Simulate successful payment. No real money is transferred.
5. Incorrect amount, simulated failure or an invoice failure leaves order Unpaid.
6. On success, the submitted test invoice reduces test inventory and the order goes directly to kitchen. The kiosk receives confirmation on polling; keep kiosk tab open.
7. Use a single verifier tab. If the test invoice was created but release failed, review and retry release without creating another invoice.

## 6. Kitchen View
Open Kitchen View/index.html. Only Paid, active noncancelled orders should appear. Select Start preparing, then Mark ready, then Picked up. Use the exact same queue number as the kiosk slip. Picked up changes status to Served.

## 7. Customer Order View
Open Customer Order View/customer.html. Choose a browser voice and click Enable voice. The display shows preparing and Ready for pickup; when a new paid order becomes Ready, it calls the number. The order disappears after Served. If the chosen browser voice fails, the embedded offline backup may play. A screen refresh may require the Enable voice click again.

## 8. ERPNext login, reports and inventory
Use an authorized classroom ERPNext account to log into Desk (do not reveal credentials). Before the transaction, note a test item's stock from Cashier or Stock Balance. After payment, refresh the Cashier Stock view or Stock Balance. Open Sales Invoice list and locate the submitted test invoice; show date, total, method and stock update. Show Sales Order document's status and item quantity. These are actual reports/transaction history in ERPNext, not an independently implemented frontend reports module.

## 9. Troubleshooting
| Issue | What to check |
|---|---|
| Menu offline | Host/network connectivity, gateway, correct URL and allowed API routes |
| Field not permitted in query | Actual Sales Order fieldnames, role permissions |
| Item sold out / NegativeStockError | Correct test warehouse and submitted test stock receipt; never enable negative stock to hide an error |
| Unpaid order not shown in Kitchen | Expected until successful verified invoice and Paid status |
| Invoice exists but release failed | Review existing invoice; use retry release, do not collect again |
| Payment verifier cannot find mode | Enable Demo Cashless and its test ledger mapping |
| Picked up validation error | Kitchen status option should be Served |
| No voice | Enable voice, check system volume and available browser voices, try offline backup |

## 10. Closing the demonstration
Mark only collected test orders Served. Save actual evidence with no credentials, tokens or private payment information. If a test transaction needs correction, ask the ERPNext administrator to use the correct controlled accounting process; do not directly delete database rows.
