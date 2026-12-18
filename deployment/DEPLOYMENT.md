# Deployment Guide – classroom separate-machine demonstration

## Known configuration
- Host: machine actually running ERPNext/backend and gateway; verify hostname and IP before presentation.
- Client: a DIFFERENT computer, for example an authorized group member's laptop. It runs a browser only.
- Connectivity: Tailscale, permitted by instructor if separate-machine proof is supplied.
- Frontend static server: port 5500 used in team screenshots.
- API gateway: port 8000 used by the source config.
- ERPNext site/files: port 8080 used in team screenshots.
- Observed host inventory (18 December 2026): Kong 3.8 (port 8000; admin 8001 localhost only), six custom-erp:16 Frappe containers (frontend published 8080), redis:6.2-alpine cache and queue, and mariadb:11.8 database. See the architecture inventory for actual names. Confirm Compose configuration, network routes, exact site version, and startup commands separately. Do not replace the working stack with a guessed Compose file.

## Host
1. Start the existing Docker Desktop/ERPNext setup. Do not stop or recreate live working containers just for the presentation.
2. Open the actual backend Compose project folder. From PowerShell, run `docker compose ps` (if using Compose), or `docker ps` anywhere. Record real names and status.
3. Start VS Code Live Server from the project root; test Kiosk/index.html locally.
4. Use `hostname` and `ipconfig`. For the Tailscale address, run `tailscale ip -4` if available, or view the Tailscale app. Do not publish private machine details unnecessarily.
5. Verify the frontend config points to the backend host using the known working API and files ports and status fields.
6. Allow only authorized members on the private network. Keep admin interfaces, keys and tokens private; do not expose backend ports publicly.

## Client machine
1. Open the authorized Tailscale network on the second laptop.
2. Run `hostname`, optionally `ipconfig` or `tailscale ip -4`; demonstrate that its hostname is distinct from the host's.
3. In its browser, open the following URLs. Replace HOST with the actual backend host Tailscale IP:
   - http://HOST:5500/Kiosk/index.html
   - http://HOST:5500/Cashier%20POS/cashier-index.html
   - http://HOST:5500/Kitchen%20View/index.html
   - http://HOST:5500/Customer%20Order%20View/customer.html
   - http://HOST:5500/Kiosk/demo-payment.html
   - http://HOST:8080 (ERPNext Desk login, if authorized).
4. Test the end-to-end order journey from that client.
5. Open DevTools Network and demonstrate successful REST requests to the host. Show URL/path, method, HTTP status and safe response fields. Do not reveal Authorization/Cookie headers.

## Live service evidence commands
Run these read-only commands in the real HOST PowerShell. Ensure the screenshot is legible; no restart is needed.

```powershell
hostname
tailscale ip -4
docker ps --format "table {{.Names}}	{{.Image}}	{{.Status}}	{{.Ports}}"
docker compose ls
docker logs --tail 30 kong-kong-1
docker logs --tail 30 frappe_docker-frontend-1
docker logs --tail 30 frappe_docker-backend-1
```

To check gateway activity during a new order, in a separate host terminal use:

```powershell
docker logs -f --tail 10 kong-kong-1
```

Create a test order from the client browser, then show the corresponding REST call in its Network panel and any matching log entries. Press Ctrl+C to exit the log viewer without stopping the container. If request logs are not available in Docker stdout, inspect the actual supported log configuration; do not invent logs. Redact secrets and personal information. A container list is evidence of multi-service deployment, not sufficient proof of independent business-domain microservices.

## Preparing source for GitHub
Create a submission copy of the project so you do not alter the working laptop configuration. Add the documentation, approved database setup scripts, the sanitized backend deployment configuration and only redacted evidence. Use a config.example.js plus a local config.js ignored by Git. Never upload an actual .env, passwords, API tokens, personal QR or database backups. If an existing Compose file contains secrets, replace with environment-variable placeholders before committing.

For an empty GitHub **private** repository, use the VS Code source control panel or Git commands from the submission copy:

```powershell
git init
git status
git add README.md docs database deployment evidence shared Kiosk "Cashier POS" "Kitchen View" "Customer Order View" .gitignore
git status
git diff --cached --stat
git commit -m "Add restaurant system final project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/latte-and-loaf.git
git push -u origin main
```

Review every staged file for credentials before commit. Replace YOUR_USERNAME with the actual account. If using an existing repository, inspect git status and git remote -v first rather than overwriting history.
References: https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github and https://docs.docker.com/reference/cli/docker/compose/ps/
