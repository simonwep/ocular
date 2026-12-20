---
title: "Ocular FAQ – Budgeting, Docker, and Reverse Proxies"
description: Get answers about Ocular's budgeting features, JSON exports, backups, HTTPS login, and reverse proxies for the v2 Docker image.
outline: deep
---

# FAQs

These answers apply to the [v2 single-container deployment](./deploy.md), whether you run it directly or through Compose.
The old multi-container configuration is only for [v1 installations](./migrating-v1-to-v2.md).

## How do I start a budget?

Pick a year, group your income and expenses, and enter the amounts you expect each month.
The [quickstart](./quickstart.md) shows where to start and how to review the plan in the dashboard.

## How do I import or export data?

Use **Tools → Export as json file** to download your budget data.
You can import the file later from the same **Tools** menu.
To recover accounts and all server data, use a [full backup](./backup-and-restore.md).

## Why can't I log in remotely?

Use HTTPS outside localhost so your browser sends the secure session cookie.
Check that the reverse proxy serves the entire Ocular app, including API routes, at the same origin.
If this is an isolated test network and you're intentionally using HTTP, see the [HTTP setting and its risks](./deploy.md#using-ocular-over-http).
After editing Compose environment variables, run `docker compose up -d` to recreate the container with the new settings.

## How do I configure nginx?

Here's a basic example for nginx on the Docker host.
Replace the hostname and use certificate paths for your domain.

```nginx
server {
    listen 443 ssl;

    server_name ocular.example.com;
    ssl_certificate /etc/letsencrypt/live/ocular.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ocular.example.com/privkey.pem;

    location / {
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
        proxy_pass http://127.0.0.1:3030;
    }
}

server {
    listen 80;
    server_name ocular.example.com;
    return 301 https://ocular.example.com$request_uri;
}
```

## How do I use Traefik?

On v2, put Traefik and Ocular on a shared Docker network and use a single HTTPS router for the Ocular hostname.
Point its service to port `80` on the Ocular container.
Don't strip `/api` or route it separately; older v1 examples did that because the backend was a separate container.

## Do I need nginx in Compose?

No extra nginx service is needed in the v2 Compose file.
Keep your existing reverse proxy for HTTPS and point it at the Ocular container.

## Which Docker service should my proxy use?

Point it to the single Ocular service.
Use the published host port if your proxy runs directly on the host, or the service name and container port `80` if both containers are on the same Docker network.
See [setting up HTTPS](./deploy.md#set-up-https-with-a-reverse-proxy).
