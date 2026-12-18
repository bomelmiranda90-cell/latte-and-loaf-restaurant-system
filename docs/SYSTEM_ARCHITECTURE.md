# Latte & Loaf — System Architecture

## 1. System Overview

Latte & Loaf is a restaurant management system
integrating four independently running business
microservices with ERPNext.

The system supports self-service ordering, cashier
transactions, kitchen processing, customer pickup
monitoring, inventory management, and sales reporting.

Docker provides containerized deployment, Kong handles
API routing, and Tailscale provides private connectivity
between authorized computers.

## 2. System Architecture Diagram

```mermaid
flowchart TD
    subgraph CLIENT["Authorized Client Computers"]
        K["Self-Service Kiosk"]
        C["Cashier POS"]
        H["Kitchen Display"]
        P["Customer Pickup"]
    end

    subgraph HOST["Backend Host Computer"]
        TS["Tailscale Serve"]
        G["Microservices Kong Gateway :8002"]
        W["Web Service"]

        O["Order Service"]
        CS["Cashier Service"]
        KS["Kitchen Service"]
        PS["Pickup Service"]

        OG["Original Kong Gateway :8000"]
        ERP["ERPNext / Frappe :8080"]
        DB[("MariaDB Database")]
        R["Redis Cache and Queue"]
        B["Background Workers"]
    end

    K --> TS
    C --> TS
    H --> TS
    P --> TS

    TS --> G

    G --> W
    G -->|/order-api| O
    G -->|/cashier-api| CS
    G -->|/kitchen-api| KS
    G -->|/pickup-api| PS

    CS -->|Walk-in order API| O

    O --> OG
    CS --> OG
    KS --> OG
    PS --> OG

    OG --> ERP
    ERP --> DB
    ERP -.-> R
    R -.-> B
    B -.-> DB
```

The diagram represents the deployed service configuration
and implemented communication paths. The internal Frappe
infrastructure connections are based on the expected
deployment architecture.

The local end-to-end ordering process and gateway
integration have been verified. Remote testing of the
upgraded system is pending final verification.

## 3. Business Microservices

| Microservice | API Route | Responsibility |
|---|---|---|
| Order Service | /order-api | Menu retrieval, order validation, and order creation |
| Cashier Service | /cashier-api | Order lookup, sales invoices, and payment confirmation |
| Kitchen Service | /kitchen-api | Kitchen order processing and status management |
| Pickup Service | /pickup-api | Customer order monitoring and pickup display |

Each business microservice runs in a separate Docker
container, uses its own service image, and produces
individual API logs.

The services can be deployed and restarted separately.

They share the existing ERPNext data source rather than
using four independent databases.

## 4. API Communication

The frontend sends HTTP REST API requests to Kong.

Kong routes requests to the appropriate business
microservice.

The business microservices communicate with ERPNext
through the original Kong Gateway.

The Cashier Service can communicate directly with the
Order Service when creating walk-in orders.

Example API routes:

| Method | Route | Function |
|---|---|---|
| GET | /order-api/health | Order Service health check |
| GET | /cashier-api/health | Cashier Service health check |
| GET | /kitchen-api/health | Kitchen Service health check |
| GET | /pickup-api/health | Pickup Service health check |
| GET | /order-api/api/resource/Item | Retrieve menu items |
| POST | /order-api/api/resource/Sales%20Order | Create customer order |
| POST | /cashier-api/api/resource/Sales%20Invoice | Create sales invoice |
| GET | /kitchen-api/api/resource/Sales%20Order | Retrieve kitchen orders |
| GET | /pickup-api/api/resource/Sales%20Order | Retrieve customer order status |

Actual successful HTTP 200 responses were observed in
the microservices logs during local demonstration.

## 5. Order Processing Workflow

```mermaid
flowchart TD
    A["Customer selects menu items"]
    B["Order Service creates Sales Order"]
    C["Order Number Generated"]
    D["Cashier retrieves order"]
    E["Simulated Payment Confirmation"]
    F["Sales Invoice and Stock Update"]
    G["Kitchen receives paid order"]
    H["Preparing"]
    I["Ready for Pickup"]
    J["Customer Pickup Display"]
    K["Picked Up / Served"]
    L["Transaction History"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
```

Dashboard updates are retrieved through REST polling.
The kitchen and customer pickup screens automatically
request updated order status.

## 6. Network Ports

| Port | Service | Purpose |
|---|---|---|
| 8002 | Microservices Kong Gateway | Restaurant frontend and microservices APIs |
| 8000 | Original Kong Gateway | ERPNext API communication |
| 8001 | Kong Admin API | Local gateway administration |
| 8080 | ERPNext | ERP login, reports, and product files |
| 3306 | MariaDB | Internal database communication |
| 6379 | Redis | Internal caching and background queues |

Port 8002 is locally bound to 127.0.0.1 and can be
accessed by authorized Tailscale clients through
Tailscale Serve.

Internal microservices listen on port 3000 within
their Docker network.

## 7. Docker Container Deployment

The upgraded deployment consists of the following
16 observed running containers:

| Container | Responsibility |
|---|---|
| latte-microservices-order-service-1 | Order processing |
| latte-microservices-cashier-service-1 | Payment and sales invoices |
| latte-microservices-kitchen-service-1 | Kitchen processing |
| latte-microservices-pickup-service-1 | Customer pickup monitoring |
| latte-microservices-web-1 | Frontend web server |
| latte-microservices-gateway-1 | Microservices API Gateway |
| kong-kong-1 | Original ERPNext API Gateway |
| frappe_docker-frontend-1 | ERPNext web frontend |
| frappe_docker-backend-1 | Frappe application backend |
| frappe_docker-queue-long-1 | Long background jobs |
| frappe_docker-queue-short-1 | Short background jobs |
| frappe_docker-scheduler-1 | Scheduled tasks |
| frappe_docker-websocket-1 | Real-time event infrastructure |
| frappe_docker-redis-cache-1 | Cache management |
| frappe_docker-redis-queue-1 | Background job queues |
| frappe_docker-db-1 | Database storage |

The four business microservices are separate from
the supporting infrastructure containers.

## 8. Performance Optimization

Both Kong Gateway containers are configured to use
two Nginx worker processes.

```yaml
KONG_NGINX_WORKER_PROCESSES: "2"
```

Observed combined gateway memory usage decreased
from 1624.6 MiB to 407.6 MiB during local testing.

The measured reduction was approximately 74.9 percent.

This optimization reduces memory pressure while
retaining the existing microservices architecture.

## 9. Separate Computer Deployment

The host computer runs the backend infrastructure
and business microservices.

Authorized client computers access the modules using
their web browsers through Tailscale.

The clients do not need to install Docker or run
the backend containers.

Tailscale Serve configuration has been verified.
The upgraded deployment still requires final testing
from separate client computers.

## 10. Technologies Used

| Technology | Purpose |
|---|---|
| HTML, CSS, JavaScript | Frontend user interface |
| Node.js | Business microservices |
| REST API | HTTP service communication |
| Docker | Application containerization |
| Docker Compose | Service deployment and management |
| Kong Gateway | API routing |
| ERPNext | Inventory and transaction management |
| Frappe Framework | ERP application backend |
| MariaDB | Persistent data storage |
| Redis | Cache and background queues |
| Tailscale | Private remote connectivity |

## 11. Security and Limitations

The system is designed for classroom demonstration.

- Only authorized devices should access the system.
- Payment transactions are simulated.
- Credentials and API keys must not be included in
  submitted source files.
- ERPNext handles its existing user authentication.
- The business microservices do not implement
  independent staff authentication.
- The services use shared ERPNext storage.
- Distributed transaction guarantees are not implemented.

The instructor will determine whether the implemented
service separation meets the course requirements.

## 12. Deployment Verification

| Verification | Status |
|---|---|
| Four separate business services | Verified |
| Running Docker containers | Verified |
| Individual service health endpoints | Verified |
| Kong API routing | Verified |
| ERPNext communication | Verified |
| Local end-to-end ordering | Verified |
| Cashier payment confirmation | Verified |
| Kitchen processing | Verified |
| Customer pickup monitoring | Verified |
| Memory optimization | Verified |
| Tailscale Serve setup | Verified |
| Upgraded deployment on separate computers | Pending |

See START-HERE.md for deployment instructions and
the evidence folder for actual screenshots, logs,
and demonstration recordings.