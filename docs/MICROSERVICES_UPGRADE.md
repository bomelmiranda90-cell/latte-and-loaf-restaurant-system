# Module microservices — upgraded architecture
## Proposed add-on (source delivered; real Docker/ERPNext deployment verification pending)
```mermaid
flowchart LR
  subgraph Clients["Authorized team computers over Tailscale"]
    K[Kiosk] 
    P[Cashier POS and demo verifier]
    H[Kitchen]
    C[Pickup]
  end
  K --> G[Kong new gateway :8002]
  P --> G
  H --> G
  C --> G
  G -->|/order-api| O[Order service]
  G -->|/cashier-api| S[Cashier service]
  G -->|/kitchen-api| T[Kitchen service]
  G -->|/pickup-api| U[Pickup service]
  G -->|UI files| W[Static web]
  S -->|Walk-in order HTTP POST| O
  O --> E[Existing Kong :8000]
  S --> E
  T --> E
  U --> E
  E --> F[ERPNext :8080]
  F --> D[(Existing MariaDB)]
```

Each module runs in its own container, exposes HTTP REST, logs independently and implements domain logic. Distinct images can be built and services restarted separately. The browser uses the same UI design; the web container supplies a module-specific API base automatically. No new database is created.

| Service | API prefix | Responsibility |
|---|---|---|
| order-service | /order-api | Menu/rate checks, validates quantities and forces Unpaid/Pending at creation, demo-order status check |
| cashier-service | /cashier-api | Inventory view, order lookup, delegates walk-in order creation to order service, invoice line/amount check, submitted invoice check before releasing Paid |
| kitchen-service | /kitchen-api | Paid order list, limited order details, enforces Pending → Preparing → Ready → Served |
| pickup-service | /pickup-api | Read-only paid queue; returns only identity and state, no item or customer records |
| web | / | Existing HTML/CSS/JS plus runtime config |
| gateway | :8002 | Routes requests to each independent service (existing ERP gateway remains on :8000) |

The routes preserve the original ERP-style path and response body, but restrict operations and enforce module-specific logic. The new service APIs are not unrestricted ERP proxies. They share ERPNext's persistence and do not provide independently owned databases. Authorization and transactions are classroom-only limitations; see START-HERE.md.

## Integration checks (mock ERP)
The supplied test command starts four actual Node service processes plus a local mock ERP and web process. Verified: health, order price and initial state, unpaid rejection, invoice amount guard, duplicate invoice retry without another stock deduction, paid release, invalid kitchen transition rejection, valid transitions, pickup redaction/read-only, static config and Cashier-to-Order HTTP. These are not proof of live deployment. Docker/Kong/live ERP verification remains to be completed on the host.

## Presentation proof
Use real Docker status, API requests and logs as described in START-HERE.md. The earlier architecture and evidence remain historical references of the original deployment on 18 December 2026. The new architecture is not confirmed running until tested.
