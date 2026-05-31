# Deploying the Skill Market web app

Deploy target: **Vercel**. Static-friendly Next.js app, no DB, no server state apart from the stub telemetry endpoint.

Estimated hand-on time: ~15 minutes including DNS propagation wait.

---

## One-time setup

1. **Vercel account.** https://vercel.com/signup if you don't have one. The Hobby plan is fine.
2. **Vercel CLI.** Install once globally:
   ```bash
   npm i -g vercel
   ```
   (If your system Node is broken on `libicu`, prefix with the nvm path: `PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH" npm i -g vercel`. This installs into the nvm Node's global bin.)
3. **Log in.**
   ```bash
   vercel login
   ```

## Deploying

From the repo root:

```bash
cd web
vercel
```

The CLI walks you through linking a project. Accept defaults except:

- **Project name**: `skill-market` (or whatever subdomain you want on `*.vercel.app`).
- **Root directory**: `./` (Vercel will detect Next.js).
- **Override settings?** No — the defaults work.

This deploys a **preview** to a random URL. Verify it loads.

When happy, promote to production:

```bash
vercel --prod
```

You now have a permanent `https://<project-name>.vercel.app` URL.

## Custom domain

Inside the Vercel dashboard:

1. Project → Settings → Domains → Add.
2. Type your domain, e.g. `skillmarket.dev` (or use a subdomain like `app.yourdomain.com`).
3. Vercel shows you DNS records to set:
   - For an apex domain: an `A` record pointing at `76.76.21.21`.
   - For a subdomain: a `CNAME` pointing at `cname.vercel-dns.com`.
4. Set those at your registrar (Namecheap, Cloudflare, etc.). Wait 5–15 minutes.
5. Vercel auto-provisions Let's Encrypt TLS.

## Environment variables

For Phase 1 the web app reads nothing from env. Phase 2 will add:

- `TELEMETRY_LOG_FILE` (optional, dev-only): appends `/api/telemetry/install` events to this file. **Do not set on Vercel** — serverless functions can't reliably write to disk.

Add Phase-2 envs later via Vercel Dashboard → Settings → Environment Variables.

## Verifying production

After deploy, smoke-check:

```bash
curl -s https://<your-domain>/api/telemetry/install | jq
# → { "ok": true, "hint": "POST install events here." }

curl -s -X POST https://<your-domain>/api/telemetry/install \
  -H "Content-Type: application/json" \
  -d '{"event":"install","pack_id":"smoke","platform":"claude-code","success":true,"ts":"'$(date -u +%FT%TZ)'"}' | jq
# → { "ok": true }
```

Open `https://<your-domain>/packs/code-review-assistant` in a browser — the README and examples should render.

## Updating

```bash
git push  # if connected to GitHub via Vercel integration, this auto-deploys
# OR manual:
cd web && vercel --prod
```

## Rolling back

Vercel keeps every deployment. Dashboard → Deployments → "..." → Promote to Production on an earlier one.
