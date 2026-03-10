# Healthcheck + Backup/Restore Runbook (M3)

This runbook is for the private Next.js + Convex deployment described in `production-runbook.md`.

---

## 1) Healthcheck cadence

## Daily (5-10 min)

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
sudo systemctl is-active czech-platform-convex.service czech-platform-web.service
curl -fsS http://127.0.0.1:3002 >/dev/null
curl -fsS http://127.0.0.1:3214 >/dev/null
```

If any command fails:
1. inspect logs
2. restart service
3. re-check

```bash
sudo journalctl -u czech-platform-convex.service -n 120 --no-pager
sudo journalctl -u czech-platform-web.service -n 120 --no-pager
sudo systemctl restart czech-platform-convex.service czech-platform-web.service
```

## Weekly

```bash
cd /home/openclaw/.openclaw/workspace/czech-platform
npm run lint
npm run build
```

Also confirm private exposure posture:

```bash
tailscale status
ss -ltnp | grep -E ':3002|:3214|:3215'
```

## Monthly
- Perform restore drill into a temporary folder
- Verify app boots from restored files
- Record restore duration and any failures

---

## 2) Backup scope

Back up at least:
1. Git-tracked repository files
2. `.env.local` (secrets/config)
3. Convex local state directory `.convex/`

Optional (if present in your workflow):
- exported snapshots / ops notes in `docs/`

> Never commit `.env.local` backups to git.

---

## 3) Backup procedure (local tarball)

Create a dated backup:

```bash
cd /home/openclaw/.openclaw/workspace
mkdir -p backups

tar -czf backups/czech-platform-$(date +%F-%H%M).tar.gz \
  czech-platform/.env.local \
  czech-platform/.convex \
  czech-platform/convex \
  czech-platform/src \
  czech-platform/public \
  czech-platform/package.json \
  czech-platform/package-lock.json \
  czech-platform/next.config.ts \
  czech-platform/tsconfig.json \
  czech-platform/docs
```

Verify archive integrity:

```bash
tar -tzf backups/czech-platform-<timestamp>.tar.gz | head
```

Retention recommendation (simple):
- keep 7 daily backups
- keep 4 weekly backups
- prune older files manually or with a small script

---

## 4) Restore procedure

## Restore to a clean directory

```bash
cd /home/openclaw/.openclaw/workspace
mkdir -p restore-test/czech-platform

tar -xzf backups/czech-platform-<timestamp>.tar.gz -C restore-test
```

Install and build:

```bash
cd /home/openclaw/.openclaw/workspace/restore-test/czech-platform
npm ci
npm run build
```

Start services manually (test):

```bash
npx convex dev
# second terminal
npm run start -- --hostname 127.0.0.1 --port 3002
```

Validation:

```bash
curl -I http://127.0.0.1:3002
curl -I http://127.0.0.1:3214
```

If restore is successful, stop test processes and keep notes on what failed/what was slow.

---

## 5) Incident quick actions

## App down
1. `systemctl status` for both services
2. `journalctl` logs
3. restart both services
4. if still failing, rollback to last known good commit and rebuild

## Env/config corruption
1. restore `.env.local` from latest backup
2. restart both services
3. verify curls

## Data/state issue
1. stop services
2. restore `.convex/` from backup
3. restart Convex then web
4. run smoke checks

---

## 6) Operational log template

Keep a short entry per check/incident:
- Date/time
- What was checked
- Result (pass/fail)
- Actions taken
- Current status
