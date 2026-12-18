# System Architecture – Latte & Loaf

## Observed deployment (18 December 2026)
The host PowerShell screenshot of `docker ps` shows ten running containers: Kong, six Frappe processes using the same custom ERP image, two Redis containers, and MariaDB. The diagram combines the observed inventory, known client source configuration, and the standard Frappe Docker communication pattern. Internal arrows are the expected architecture, not traced network traffic; confirm the custom deployment using logs and sanitized configuration. Host and separate-client identities must still be documented.

```mermaid
flowchart LR
    subgraph Client["Separate presentation computer(s) – browser (proof pending)"]
        K["Kiosk"]
        P["Cashier POS"]
        D["Demo payment verifier"]
        H["Kitchen display"]
        C["Customer pickup board"]
        U["ERPNext Desk login and reports"]
    end
    subgraph Host["Backend host (Tailscale)"]
        F["Static frontend server :5500 (known source setup)"]
        G["kong-kong-1 :8000"]
        N["frappe_docker-frontend-1 :8080"]
        E["frappe_docker-backend-1"]
        W["frappe_docker-websocket-1"]
        S["frappe_docker-scheduler-1"]
        L["frappe_docker-queue-long-1"]
        Q["frappe_docker-queue-short-1"]
        RC[("frappe_docker-redis-cache-1")]
        RQ[("frappe_docker-redis-queue-1")]
        DB[("frappe_docker-db-1")]
    end
    K & P & D & H & C -->|"HTML, CSS, JS"| F
    K & P & D & H & C -->|"JSON REST API"| G
    G -.->|"expected upstream; verify route"| N
    U --> N
    N -.-> E
    N -.-> W
    E -.-> DB
    E -.-> RC
    E -.-> RQ
    S -.-> RQ
    RQ -.-> L & Q & W
    L & Q -.-> DB
```

Solid arrows show known client design; dashed arrows show expected internal communication requiring confirmation. The browser views use REST polling; the existence of a WebSocket container does not prove that the custom views use it.

## Order state sequence
```mermaid
flowchart TD
  A["Choose menu and create Sales Order"] --> B["Unpaid / Pending"]
  B --> C{"Payment choice"}
  C -->|"Cash"| D["Cashier scans and verifies payment"]
  C -->|"Cashless demo"| E["Sample QR; separate test verifier confirms amount"]
  D --> F["Submit Sales Invoice with Update Stock"]
  E --> F
  F --> G{"Invoice confirmed?"}
  G -->|"No"| B
  G -->|"Yes"| H["Mark Sales Order Paid"]
  H --> I["Kitchen: Pending → Preparing → Ready"]
  I --> J["Pickup board: Ready + voice call"]
  J --> K["Kitchen: Served; pickup number removed"]
```

## Service evidence — observed host inventory
All ten rows below showed Up 2 hours. Only Kong and MariaDB explicitly showed healthy. Published ports are host ports; Redis and database ports are internal/non-published in the supplied output.

| Container | Image | Function | Port / status |
|---|---|---|---|
| kong-kong-1 | kong:3.8 | API gateway | 8000 published; admin 8001 bound to localhost; healthy |
| frappe_docker-frontend-1 | custom-erp:16 | ERPNext web frontend/reverse proxy | 8080 published; running |
| frappe_docker-backend-1 | custom-erp:16 | Frappe application/API | Running |
| frappe_docker-queue-long-1 | custom-erp:16 | Background job worker | Running |
| frappe_docker-queue-short-1 | custom-erp:16 | Background job worker | Running |
| frappe_docker-scheduler-1 | custom-erp:16 | Scheduled jobs | Running |
| frappe_docker-websocket-1 | custom-erp:16 | Real-time event transport | Running |
| frappe_docker-redis-cache-1 | redis:6.2-alpine | Cache | 6379/tcp internal; running |
| frappe_docker-redis-queue-1 | redis:6.2-alpine | Queue and messaging | 6379/tcp internal; running |
| frappe_docker-db-1 | mariadb:11.8 | Persistence | 3306/tcp internal; healthy |

Evidence source: host PowerShell `docker ps` screenshot supplied on 18 December 2026. No separate domain-service container was identifiable in this list; further inspection of the actual custom deployment would be necessary to establish such services. Container status alone is not an end-to-end test.

## Microservices requirement
A multi-container ERPNext deployment is not automatically an independent business-microservice implementation. A gateway, database and cache are infrastructure; the UI folders are not microservices. For the instructor's requirement, demonstrate independently running functional services, their API calls and actual logs. If the host inventory reveals only a modular ERP application and infrastructure, the requirement is not established yet. Add and test genuinely separated domain services or obtain instructor approval of the actual existing architecture; do not claim an unverified result.

## Trust boundaries / classroom limitations
Tailscale provides network connectivity between team devices; it is not an application login. ERPNext Desk handles its actual user authentication. The demo cashier and verifier must only be used with classroom test data. The system does not connect to a personal payment account; a production system needs server-controlled authorization, verified payments and transaction-level idempotency.

Reference for standard Frappe Docker service roles: https://github.com/frappe/frappe_docker/blob/main/docs/01-getting-started/04-single-compose-setup.md
