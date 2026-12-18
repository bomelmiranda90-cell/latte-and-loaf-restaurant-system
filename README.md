# Latte & Loaf – Restaurant Ordering and Management System

A classroom restaurant system with a self-service kiosk, cashier POS, kitchen display, customer pickup board, and a **simulated** cashless payment verifier. ERPNext stores catalog, inventory, orders, invoices and order status. The web views communicate through the existing API gateway and refresh status across devices.

## Features
- Menu categories, search, product photos, cart, dine-in/take-out, multilingual kiosk.
- Queue numbers and order slips; cash orders remain unpaid until cashier confirmation.
- Cashless classroom simulation: pending order, sample non-payment QR, separate test verifier, successful test invoice, kitchen release.
- PWD and senior discount selections; cashier verifies cash discount eligibility and the demo verifier simulates an ID check.
- Stock deduction through a submitted stock-updating Sales Invoice; cashier refreshes displayed stock.
- Kitchen workflow: Pending → Preparing → Ready → Served.
- Customer pickup board with selectable browser voice and embedded offline backup.
- ERPNext Desk login and transaction/stock reports. The custom browser views do not currently have an independent login implementation.

## Repository layout
Copy the **latest working project on the team host**, not older versions of the source files. Keep the paths and folder names actually used by your project.

```text
Latte-and-Loaf/
├── Kiosk/                 index.html, app.js, style.css, demo-payment.html
├── Cashier POS/           cashier-index.html, app.js, style.css
├── Kitchen View/          index.html, app.js, style.css
├── Customer Order View/   customer.html, app.js, style.css
├── shared/                config.example.js, order-flow.js, theme.css, cafe-hero.webp
├── database/              setup notes and demonstration seed scripts
├── deployment/            deployment instructions; approved sanitized backend configuration
├── docs/                  API dictionary, architecture, manual, team and presentation
├── evidence/              actual redacted screenshots and deployment logs
├── .gitignore
└── README.md
```

## Getting started
1. Use an existing **test** ERPNext site; configure required fields, Item records/prices, warehouse and test Mode of Payment according to [database setup](database/DATABASE_SETUP.md).
2. Copy `shared/config.example.js` to `shared/config.js` and replace the host/ports/field names with the existing configuration on your team server. Do not include credentials.
3. Start the team's existing ERPNext/Kong stack. Serve the frontend root using VS Code Live Server (port 5500 in the demonstrated setup).
4. Connect a second computer to the team Tailscale network and open the frontend from the host's Tailscale address. See [deployment instructions](deployment/DEPLOYMENT.md).
5. Perform the cash and cashless test journeys in the [system manual](docs/SYSTEM_MANUAL.md).

## Documentation
- [API dictionary](docs/API_DICTIONARY.md)
- [System architecture](docs/SYSTEM_ARCHITECTURE.md)
- [System manual](docs/SYSTEM_MANUAL.md)
- [Presentation and demonstration sequence](docs/PRESENTATION_RUNBOOK.md)
- [Members and actual responsibilities](docs/TEAM_RESPONSIBILITIES.md)
- [Deployment evidence checklist](evidence/PROOF_CHECKLIST.md)

## Technical limitations and evidence status
This is a school demonstration, not a production payment application. The demo QR cannot move money. Do not use the demo verifier with real funds or a live accounting ledger. Frontend checks do not replace server-side authorization; real payment processing requires trusted server-side verification and atomic release/stock handling. Use one verifier tab to avoid simultaneous test submissions.

The host Docker screenshot dated 18 December 2026 shows ten running containers: Kong 3.8, six custom-erp:16 Frappe processes, two Redis 6.2 Alpine containers and MariaDB 11.8. The source implements API calls and synchronized views, but this inventory does not establish independent business-domain microservices. Confirm actual service boundaries, communication, separate-client identity and logs before claiming compliance with the instructor's microservices requirement. Evidence files must come from real deployment tests, not placeholders. No passwords, API keys, access tokens, private account QR codes, real customer records, or production database backups should be committed.

## References
- Frappe REST API: https://docs.frappe.io/framework/user/en/api/rest
- ERPNext Sales Invoice: https://docs.frappe.io/erpnext/sales-invoice
- Docker Compose container status: https://docs.docker.com/reference/cli/docker/compose/ps/
