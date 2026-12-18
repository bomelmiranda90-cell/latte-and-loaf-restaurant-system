# Latte & Loaf — Microservices Deployment Guide

**Classroom demonstration only. This system integrates with the existing ERPNext database and Kong API Gateway. All payments are simulated.**

## 1. Host Machine Setup (Windows)

1. Extract the project folder.
2. Open the `latte-and-loaf-microservices` folder in Visual Studio Code.
3. Start Docker Desktop.
4. Ensure that the existing ERPNext and Kong services are running.
5. Open the VS Code PowerShell terminal.

Run the following commands:

```powershell
docker ps
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose -f compose.microservices.yml up -d --build
docker compose -f compose.microservices.yml ps
```

The microservices use the existing ERPNext database.
No additional database migration or inventory setup is
required for the existing configured environment.

## 2. System Services

| Service | Responsibility |
|---|---|
| Order Service | Menu retrieval and order creation |
| Cashier Service | Payment confirmation and sales invoices |
| Kitchen Service | Order processing and status management |
| Pickup Service | Customer order status and pickup monitoring |
| Kong Gateway | API request routing |
| Web Service | Restaurant system frontend |
| ERPNext | Inventory, sales, and transaction management |

The four business services run in separate Docker
containers and communicate using REST APIs.

## 3. Verify Microservices

Run the following commands in PowerShell:

```powershell
Invoke-RestMethod http://localhost:8002/order-api/health
Invoke-RestMethod http://localhost:8002/cashier-api/health
Invoke-RestMethod http://localhost:8002/kitchen-api/health
Invoke-RestMethod http://localhost:8002/pickup-api/health
```

Verify ERPNext integration:

```powershell
Invoke-RestMethod 'http://localhost:8002/order-api/api/resource/Item?limit_page_length=1'
```

Each microservice must return its own service name.
The ERPNext request must return actual product data.

## 4. System Access

### Host Computer

Main Dashboard:
http://localhost:8002/

ERPNext:
http://localhost:8080/

Original Kong Gateway:
http://localhost:8000/

The Main Dashboard provides access to:

- Self-service Kiosk
- Cashier POS
- Kitchen Display
- Customer Pickup Display
- Simulated Payment Verifier

Visual Studio Code Live Server is not required for
the upgraded microservices deployment.

## 5. Separate-Machine Deployment Using Tailscale

The host computer runs Docker, ERPNext, Kong, and
the four business microservices.

Client computers access the system through a browser
using an authorized Tailscale connection.

The microservices gateway remains bound to localhost
on port 8002.

Enable private access through Tailscale Serve:

```powershell
tailscale serve --bg --tcp=8002 tcp://127.0.0.1:8002
tailscale serve status
tailscale ip -4
```

### Client Access

Open the following URL on an authorized client computer:

http://HOST-TAILSCALE-IP:8002/

Replace HOST-TAILSCALE-IP with the actual Tailscale
IPv4 address of the host computer.

ERPNext port 8080 must also remain accessible to
authorized clients if required for product images,
ERPNext login, and reports.

Requirements:

- Host laptop must remain powered on.
- Docker Desktop must remain running.
- Tailscale must remain connected.
- Client devices must have authorized network access.

Client computers do not need Docker or Visual Studio Code
to use the browser-based modules.

Tailscale Serve has been configured successfully.
Remote testing of the upgraded microservices deployment
on separate computers is pending final verification.

## 6. Complete Order Workflow

1. Open the Self-service Kiosk.
2. Select menu items.
3. Choose a payment method.
4. Confirm the order.
5. Obtain the generated order number.
6. Load the order in Cashier POS.
7. Confirm simulated payment.
8. Send the order to the Kitchen Display.
9. Change the status to Preparing.
10. Change the status to Ready.
11. Verify the order number on the Customer Pickup Display.
12. Mark the order as Picked Up.
13. Review the Sales Invoice and inventory records in ERPNext.

Cashless transactions use simulated payment verification.
No actual financial transactions are required.

## 7. Performance Optimization

Both Kong Gateway containers are configured with
two Nginx worker processes.

```yaml
KONG_NGINX_WORKER_PROCESSES: "2"
```

This configuration reduces memory consumption on
the classroom demonstration host.

### Observed Memory Usage

| Container | Before | After |
|---|---:|---:|
| Original Kong Gateway | 1000 MiB | 185.3 MiB |
| Microservices Gateway | 624.6 MiB | 222.3 MiB |
| Total | 1624.6 MiB | 407.6 MiB |

The combined measured gateway memory usage decreased
by approximately 74.9 percent.

These measurements are based on Docker statistics
captured during actual local testing. Memory usage
may vary depending on workload.

## 8. Evidence and Verification

Run the following commands to demonstrate the host
machine, running containers, and API communication.

```powershell
hostname
tailscale ip -4
docker compose -f compose.microservices.yml ps
```

Microservices logs:

```powershell
docker compose -f compose.microservices.yml logs --tail 15 order-service cashier-service kitchen-service pickup-service
```

Kong Gateway logs:

```powershell
docker compose -f compose.microservices.yml logs --tail 20 gateway
```

Memory usage:

```powershell
docker stats --no-stream kong-kong-1 latte-microservices-gateway-1
```

Keep the following actual evidence in the evidence folder:

- Host machine information
- Separate client machine information
- Running Docker containers
- Microservices health checks
- REST API communication
- Kong Gateway logs
- Inventory before and after transactions
- ERPNext Sales Invoices
- Transaction history
- System demonstration recordings
- Tailscale Serve configuration
- Gateway memory optimization results

Earlier screenshots document the original deployment.
New evidence documents the upgraded microservices system.

## 9. Troubleshooting

If the system cannot connect to ERPNext, check:

```powershell
curl.exe --max-time 20 "http://localhost:8080/api/method/ping"
```

Verify the original Kong Gateway connection:

```powershell
Invoke-RestMethod 'http://localhost:8000/api/resource/Item?limit_page_length=1'
```

Verify the upgraded microservices connection:

```powershell
Invoke-RestMethod 'http://localhost:8002/order-api/api/resource/Item?limit_page_length=1'
```

Review service logs before restarting containers.
Do not repeatedly submit payment or invoice requests
when transaction status is uncertain.

## 10. Stopping the System

To disable remote microservices access:

```powershell
tailscale serve --tcp=8002 off
```

To stop only the upgraded microservices deployment:

```powershell
docker compose -f compose.microservices.yml down
```

The original ERPNext database and its existing
transactions are not managed by this Compose project.

## 11. Security and System Limitations

- Use authorized Tailscale devices only.
- Do not expose the classroom system publicly.
- Do not include passwords, API keys, or access tokens
  in the submission.
- Do not upload the local `.env` file.
- Use `.env.example` as the configuration template.
- All payment transactions are simulated.
- ERPNext provides the existing authentication system.
- The four business microservices share ERPNext as
  their authoritative data source.
- The system is intended for classroom demonstration,
  not production use.
- Independent staff authentication and distributed
  transaction guarantees are not implemented.

## 12. Current Verification Status

| Requirement | Status |
|---|---|
| Four running business microservices | Verified |
| Kong API Gateway routing | Verified |
| ERPNext API integration | Verified |
| Local end-to-end ordering | Verified |
| Cashier payment confirmation | Verified |
| Kitchen status management | Verified |
| Customer pickup monitoring | Verified |
| Gateway memory optimization | Verified |
| Tailscale Serve configuration | Verified |
| Upgraded system on separate computers | Pending final test |

Final remote verification must be completed before
claiming successful separate-machine deployment of
the upgraded system.