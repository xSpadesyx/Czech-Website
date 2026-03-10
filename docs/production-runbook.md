# Production Runbook (M3)

Scope: private/small deployment of the Czech platform on a single Linux host over Tailscale.

Stack alignment:
- Web app: Next.js (`npm run build` + `npm run start`)
- Backend: Convex local runtime via `npx convex dev`
- Access: Tailscale tailnet only (no public ingress required)

---

## 1) Required environment variables

Use `.env.local` for both services unless you split into separate files.

Required:
- `CONVEX_DEPLOYMENT`  
  Used by `npx convex dev` to identify deployment state.
- `NEXT_PUBLIC_CONVEX_URL`  
  URL the Next.js app uses to call Convex.
- `NEXT_PUBLIC_CONVEX_SITE_URL`  
  Convex dashboard/site URL.

Recommended app vars:
- `NODE_ENV=production`
- `PORT=3002` (or another internal app port)
- `HOSTNAME=127.0.0.1` (keep local; expose via reverse proxy/Tailscale)

### Example `.env.local`

```dotenv
CONVEX_DEPLOYMENT=anonymous:anonymous-czech-platform
NEXT_PUBLIC_CONVEX_URL=http://127.0.0.1:3214
NEXT_PUBLIC_CONVEX_SITE_URL=http://127.0.0.1:3215
NODE_ENV=production
PORT=3002
HOSTNAME=127.0.0.1
```

> Keep Convex + Next.js bound to loopback and expose only through a private network path.

---

## 2) First-time startup (manual)

From repo root:

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
npm ci
npm run build
```

Start Convex (terminal 1):

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
npx convex dev
```

Start Next.js (terminal 2):

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
npm run start -- --hostname 127.0.0.1 --port 3002
```

Smoke checks:

```bash
curl -I http://127.0.0.1:3002
curl -I http://127.0.0.1:3214
```

---

## 3) Process supervision options

Pick one option only.

## Option A (recommended for this repo): systemd

Simple, native, auto-restart on host reboot.

Create `/etc/systemd/system/czech-platform-convex.service`:

```ini
[Unit]
Description=Czech Platform Convex Runtime
After=network.target

[Service]
Type=simple
WorkingDirectory=/home/openclaw/.openclaw/workspace/czech-platform
Environment=NODE_ENV=production
ExecStart=/usr/bin/env bash -lc 'npx convex dev'
Restart=always
RestartSec=5
User=openclaw

[Install]
WantedBy=multi-user.target
```

Create `/etc/systemd/system/czech-platform-web.service`:

```ini
[Unit]
Description=Czech Platform Next.js Web
After=network.target czech-platform-convex.service
Requires=czech-platform-convex.service

[Service]
Type=simple
WorkingDirectory=/home/openclaw/.openclaw/workspace/czech-platform
Environment=NODE_ENV=production
ExecStart=/usr/bin/env bash -lc 'npm run start -- --hostname 127.0.0.1 --port 3002'
Restart=always
RestartSec=5
User=openclaw

[Install]
WantedBy=multi-user.target
```

Enable:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now czech-platform-convex.service
sudo systemctl enable --now czech-platform-web.service
```

Operate:

```bash
sudo systemctl status czech-platform-convex.service czech-platform-web.service
sudo journalctl -u czech-platform-convex.service -f
sudo journalctl -u czech-platform-web.service -f
sudo systemctl restart czech-platform-convex.service czech-platform-web.service
```

## Option B: pm2

Good if you already use pm2 and want process-level logs/restarts.

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
pm2 start "npx convex dev" --name czech-convex
pm2 start "npm run start -- --hostname 127.0.0.1 --port 3002" --name czech-web
pm2 save
pm2 status
pm2 logs czech-convex
pm2 logs czech-web
```

## Option C: docker-lite (single compose file)

Use only if your host is already Docker-first.

- Keep both services on an internal Docker network.
- Publish only the web port if needed.
- Mount `.env.local` read-only.

This is viable but adds container operational overhead; prefer systemd for fastest recovery.

---

## 4) Tailscale/private access pattern

Goal: no public exposure.

1. Install Tailscale on the host.
2. Keep app listeners on `127.0.0.1` where possible.
3. Expose app via a private reverse proxy or direct Tailscale serve mapping.
4. Restrict access with tailnet ACLs to allowed users/devices.

Validation checks:

```bash
tailscale status
ss -ltnp | grep -E ':3002|:3214|:3215'
```

Expected result:
- Only loopback listeners for app/backend ports unless intentionally proxied.
- Tailnet users can reach the app via approved path.

---

## 5) Update/deploy procedure

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
git pull
npm ci
npm run build
sudo systemctl restart czech-platform-convex.service czech-platform-web.service
```

Post-deploy checks:

```bash
curl -I http://127.0.0.1:3002
sudo systemctl --no-pager --full status czech-platform-convex.service czech-platform-web.service
```

Rollback (simple/reversible):
1. `git checkout <last-known-good-commit>`
2. `npm ci && npm run build`
3. Restart services

---

## 6) Minimal reliability baseline

- Both processes supervised (systemd/pm2)
- Auto-restart enabled
- Health checks run daily (see `docs/healthcheck-backup-restore.md`)
- Backup of repo + env file + Convex state done at least daily
- Restore test run at least monthly
