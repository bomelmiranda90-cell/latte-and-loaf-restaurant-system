# Final presentation runbook (approximately 10–12 minutes, adapt to instructor)

## Opening (1 minute)
"Good day, Sir. Our project is Latte & Loaf, a restaurant ordering and management system. It connects the kiosk, cashier, kitchen, pickup board, and ERPNext records. We will demonstrate the live system from another computer."

## Infrastructure proof (2 minutes)
- Show host and client side by side, actual hostname and distinct Tailscale IP for each.
- Show host Docker containers and service status (actual output). The 18 December screenshot shows Kong, six Frappe processes, two Redis containers and MariaDB (10 total); capture fresh status on presentation day.
- On client browser, load the frontend from the host's address.
- Open Network panel, show successful REST requests; run `docker logs --tail 30 kong-kong-1` and `docker logs --tail 30 frappe_docker-backend-1` on the host and show actual matching requests where available. Never expose credentials.
- Name verified functional services and what they do. Do not present UI folders as microservices. If actual independent API services are missing, mark that requirement incomplete and resolve before presentation.

## Live demo (5–6 minutes)
1. **Login:** authorized ERPNext Desk login, with credentials hidden. Explain custom kiosk does not have standalone login.
2. **Menu:** choose language, dine-in, two items, show prices and starting stock.
3. **Create order:** Cash, print/show slip and queue number. Show kitchen does not see it yet.
4. **Payment:** load queue in Cashier POS, verify classroom payment, Pay & Send. Show Sales Order Paid and submitted invoice. Explain payment precedes kitchen release by design.
5. **Kitchen:** order appears; Start preparing, Mark ready.
6. **Pickup:** enable voice on Customer Order View and hear the number; click Picked up in Kitchen; the number disappears.
7. **Stock and receipt:** refresh stock, compare before/after, show slip and Sales Invoice.
8. **Cashless demonstration:** create second test order; show Waiting for demo payment and sample QR. In verifier, enter correct test amount, simulate success; kitchen updates without cashier. No real funds move.
9. **Reports:** show ERPNext Sales Invoice transaction history and Stock Balance report.

## Closing (1 minute)
Explain source of truth (ERPNext), queue status polling, payment gate and test-only cashless. Show GitHub README, API dictionary, architecture, manual, database scripts, deployment and real evidence. Be honest about limitations. Demonstrate any new services only after actual deployment passes.

## Presentation assignments (suggested, not development attribution)
- Host presenter: actual service logs, API network calls, architecture and ERPNext.
- Kiosk operator: menu selection and cash order creation.
- Cashier operator: payment and inventory before/after.
- Kitchen operator: preparation and ready/picked-up workflow.
- Customer board operator: voice and queue update.
- Cashless verifier / reporter: simulated payment, receipt, reports and repository walkthrough.

Everyone should rehearse their assigned demonstration so the main developer is not the only person who can explain the software. Actual contributions are documented separately.
