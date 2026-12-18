# Latte & Loaf

Restaurant Ordering and Management System

## Project Overview

Latte & Loaf is a classroom restaurant management
system that integrates self-service ordering, cashier
transactions, kitchen operations, customer pickup,
inventory management, and sales reporting.

The system uses four separate business microservices,
Docker, Kong API Gateway, ERPNext, and Tailscale.

## System Features

- Self-service kiosk
- Multilingual menu selection
- Dine-in and takeout orders
- Cashier Point of Sale
- Simulated cash and cashless payments
- PWD and senior citizen discounts
- Kitchen order monitoring
- Customer pickup display with voice announcements
- Inventory management
- Sales invoices and transaction history
- Separate-machine connectivity through Tailscale

## Microservices

| Service | Function |
|---|---|
| Order Service | Menu and order creation |
| Cashier Service | Payment and sales processing |
| Kitchen Service | Kitchen order status management |
| Pickup Service | Customer pickup monitoring |

Each microservice runs in its own Docker container
and communicates through REST APIs.

ERPNext provides centralized inventory, accounting,
and transaction storage.

## Technologies

- HTML, CSS, and JavaScript
- Node.js
- REST API
- Docker and Docker Compose
- Kong API Gateway
- ERPNext and Frappe
- MariaDB
- Redis
- Tailscale

## System Access

Host Dashboard:

http://localhost:8002/

Authorized Client Dashboard:

http://HOST-TAILSCALE-IP:8002/

ERPNext:

http://localhost:8080/

## Documentation

- [Getting Started](START-HERE.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [API Dictionary](docs/API_DICTIONARY.md)
- [System Manual](docs/SYSTEM_MANUAL.md)
- [Database Setup](database/DATABASE_SETUP.md)
- [Deployment Instructions](START-HERE.md)
- [Presentation Runbook](docs/PRESENTATION_RUNBOOK.md)
- [Team Responsibilities](docs/TEAM_RESPONSIBILITIES.md)
- [Deployment Evidence](evidence/)

## Team Members

| Member | Assigned Role |
|---|---|
| Bomel Miranda | Lead Developer and System Administrator |
| Mcdave Sey | Kiosk Representative |
| Suraina Siano | Cashier POS Representative |
| Ryza Vasallo | Kitchen Display Representative |
| Michael Joy Del Mundo | Customer Order View Representative |
| Ehra Nicole Ganaden | UI/UX Design Assistant |

## Deployment Status

The four business microservices, ERPNext integration,
local ordering workflow, and Kong Gateway optimization
have been verified through actual local testing.

Tailscale Serve is configured for authorized remote access.
Final separate-computer testing of the upgraded deployment
is pending verification.

## Disclaimer

This system was developed for academic and classroom
demonstration purposes only.

All payments are simulated. The microservices share
ERPNext storage, and the system is not intended for
production deployment.