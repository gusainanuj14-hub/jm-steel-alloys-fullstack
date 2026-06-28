# Deployment Guide — JM Metal & Alloys

This guide covers three deployment paths: local Docker Compose (staging/demo), a single production VM with Docker Compose + Nginx + TLS, and a brief note on splitting services across managed platforms.

---

## 1. Prerequisites

- A server/VM with Docker Engine 24+ and Docker Compose v2 (`docker compose`, not `docker-compose`)
- A domain name pointed at the server's IP (for TLS)
- An SMTP account for outgoing mail (Gmail App Password, SendGrid, Mailgun, SES, etc.)
- Outbound network access from the server (the build step needs to reach npm registries)

---

## 2. Environment Variables

Copy the root example file and fill in real values — **never commit the resulting `.env`**:

```bash
cp .env.example .env
```

At minimum, change before deploying anywhere shared:
- `MONGO_ROOT_PASSWORD`, `MONGO_APP_PASSWORD`
- `JWT_SECRET`, `JWT_REFRESH_SECRET` (use long, random, unrelated strings — e.g. `openssl rand -hex 32`)
- `SMTP_*`, `ADMIN_NOTIFY_EMAIL`
- `CLIENT_URL`, `API_BASE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL` → your real domain, not `localhost`

`server/.env.example` and `client/.env.example` exist for running each service outside Docker (e.g. `npm run dev` locally); the root `.env.example` is what `docker-compose.yml` actually reads.

---

## 3. Local / Staging Deploy (Docker Compose)

```bash
docker compose up --build -d
docker compose exec server npm run seed   # first run only — creates the admin user
docker compose logs -f                     # tail logs across all services
```

Services after startup:
| Service | Internal port | Exposed via Nginx |
|---|---|---|
| `mongo` | 27017 | not exposed publicly |
| `server` | 5000 | `/api/*`, `/uploads/*` |
| `client` | 3000 | everything else |
| `nginx` | 80 / 443 | entrypoint |

Visit `http://your-server-ip/` for the storefront and `http://your-server-ip/admin/login` for the dashboard.

To stop: `docker compose down` (add `-v` to also wipe the Mongo volume — be careful, this deletes all data).

---

## 4. Production VM Deploy with TLS

### 4.1 Get a certificate (Let's Encrypt via Certbot)

```bash
sudo apt install certbot
sudo certbot certonly --standalone -d jmmetalalloys.com -d www.jmmetalalloys.com
```

This writes certs to `/etc/letsencrypt/live/jmmetalalloys.com/`.

### 4.2 Enable the HTTPS server block

In `nginx/nginx.conf`:
1. Uncomment the `return 301 https://$host$request_uri;` line in the HTTP server block.
2. Uncomment the entire `server { listen 443 ssl http2; ... }` block at the bottom and confirm the certificate paths match what Certbot wrote.

### 4.3 Mount the certificates into the Nginx container

Add a volume to the `nginx` service in `docker-compose.yml`:

```yaml
nginx:
  volumes:
    - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    - /etc/letsencrypt:/etc/letsencrypt:ro
```

### 4.4 Bring the stack up

```bash
docker compose up --build -d
docker compose exec server npm run seed
```

### 4.5 Certificate renewal

Certbot certificates expire every 90 days. Add a cron entry (or systemd timer) that renews and reloads Nginx:

```bash
0 3 * * * certbot renew --quiet && docker compose -f /opt/jm-metal-alloys/docker-compose.yml exec nginx nginx -s reload
```

---

## 5. CI/CD (GitHub Actions)

Two workflows are included:

- **`.github/workflows/ci.yml`** — runs on every push/PR to `main`/`develop`: installs deps, type-checks, lints, builds both apps, and validates that both Dockerfiles build successfully. Use this as your required status check before merging.
- **`.github/workflows/cd.yml`** — runs when you push a version tag (`git tag v1.2.0 && git push --tags`). Builds and pushes both images to GitHub Container Registry (`ghcr.io/<owner>/<repo>/server` and `.../client`), then SSHes into your production host and runs `docker compose pull && docker compose up -d`.

### Required GitHub secrets for `cd.yml`
| Secret | Purpose |
|---|---|
| `DEPLOY_HOST` | Production server hostname/IP |
| `DEPLOY_USER` | SSH user with permission to run docker compose |
| `DEPLOY_SSH_KEY` | Private key for that user |
| `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_HOSTNAME`, `NEXT_PUBLIC_SITE_URL` | Baked into the client image at build time |

On the server, `docker-compose.yml` should reference the pushed image tags (`ghcr.io/...:latest`) instead of `build:` once you've moved from "build on the server" to "pull a pre-built image" — swap the `build:` keys for `image:` keys when you're ready to make that switch.

---

## 6. Database Backups

MongoDB data lives in the `mongo_data` named volume. A simple daily backup using `mongodump`:

```bash
docker compose exec mongo mongodump \
  --username "$MONGO_ROOT_USERNAME" --password "$MONGO_ROOT_PASSWORD" \
  --authenticationDatabase admin \
  --archive=/data/db/backup-$(date +%F).gz --gzip
```

Copy the resulting archive out of the container/volume to off-server storage (S3, another disk, etc.) on a schedule — `docker exec` alone does not protect you against the host itself failing.

---

## 7. Uploaded Files

Product images, industry images, testimonial photos, and PDF brochures live in the `server_uploads` named volume (mounted at `/app/uploads` inside the `server` container). Back this volume up the same way as the database — it is not captured by `mongodump`.

---

## 8. Scaling Notes

- The `server` and `client` containers are stateless (uploads aside) and can be scaled horizontally behind Nginx (`docker compose up -d --scale server=3 --scale client=2`) once you add an upstream block with multiple entries in `nginx.conf`.
- For anything beyond a single VM, move `uploads/` to object storage (S3-compatible) and MongoDB to a managed cluster (Atlas) — both are drop-in replacements for the corresponding env vars (`MONGO_URI`, plus swapping the Multer disk storage engine for an S3 adapter in `middleware/upload.ts`).
