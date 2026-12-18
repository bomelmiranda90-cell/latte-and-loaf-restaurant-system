# Latte & Loaf — Deployment Instructions

## Host Computer

The host computer runs the existing ERPNext backend,
Kong API Gateway, Docker containers, and the four
business microservices.

### Requirements

- Docker Desktop
- Existing ERPNext configuration
- Kong API Gateway
- Tailscale
- Internet or network connection

### Start Microservices

Open the project folder in VS Code and run:

```powershell
docker compose -f compose.microservices.yml up -d
docker compose -f compose.microservices.yml ps
```

Open the host dashboard:

http://localhost:8002/

## Enable Client Access

On the host computer, run:

```powershell
tailscale serve --bg --tcp=8002 tcp://127.0.0.1:8002
tailscale serve status
tailscale ip -4
```

On each authorized client computer:

1. Connect to the authorized Tailscale network.
2. Open a web browser.
3. Visit http://HOST-TAILSCALE-IP:8002/
4. Select the assigned restaurant module.

No Docker installation is required on client computers.

## Verify Deployment

```powershell
hostname
tailscale ip -4
docker ps
docker compose -f compose.microservices.yml ps
```

Check actual microservices communication:

```powershell
docker compose -f compose.microservices.yml logs --tail 15 order-service cashier-service kitchen-service pickup-service
```

Check Kong Gateway:

```powershell
docker compose -f compose.microservices.yml logs --tail 20 gateway
```

## Performance Configuration

Both Kong Gateway containers use:

```yaml
KONG_NGINX_WORKER_PROCESSES: "2"
```

This configuration reduces gateway memory consumption
on the host computer.

## Deployment Status

Local microservices deployment, ERPNext communication,
and the complete ordering workflow have been tested.

Tailscale Serve is successfully configured.

Separate-computer testing of the upgraded system
is pending final verification.

## Security

- Allow only authorized Tailscale members.
- Do not expose the classroom system publicly.
- Never upload passwords, API keys, or .env files.
- Use classroom test data and simulated payments only.

For complete setup, troubleshooting, and shutdown
instructions, see START-HERE.md.