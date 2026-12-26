---
title: "Install Ocular with Docker – Self-Hosted Deployment Guide"
description: Deploy Ocular v2 with Docker or Compose, keep data on persistent storage, then configure HTTPS, secrets, and safe updates.
outline: deep
---

# Install Ocular with Docker

> [!NOTE]
> Running `v1`? Head over to the [migration guide](./migrating-v1-to-v2.md) to update to `v2`!
>
> Don't want to deploy it yourself?
> Please head over to the [managed deployment](managed.md) page to see the available options for a managed deployment of Ocular.

## Requirements

Install Docker Desktop and use Docker Compose if you want to keep the configuration in a file.
Choose a directory on persistent storage and have a unique admin password ready.

## Quickstart

> [!NOTE]
> Outside of `localhost` ocular by default requires `https` for secure cookie handling.
> It's highly recommended to use `https` in production environments.
> If you know what you're doing, you can also run ocular over plain `http`, see the [using ocular over `http`](#using-ocular-over-http) section for more information.

### Run a single container

Replace the example username and password before running this locally:

::: code-group

```sh [Bash]
docker run \
    --name ocular \
    -p 127.0.0.1:3030:80 \
    -v ./data:/data/genesis \
    -e "GENESIS_JWT_SECRET=$(openssl rand -base64 48)" \
    -e "GENESIS_JWT_TOKEN_EXPIRATION=60" \
    -e 'GENESIS_CREATE_USERS=my-admin-username!:my-very-secure-password' \
    ghcr.io/simonwep/ocular:v2
```

```powershell [PowerShell]
$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$jwtSecret = [Convert]::ToBase64String($bytes)
$rng.Dispose()

docker run `
    --name ocular `
    -p 127.0.0.1:3030:80 `
    -v "${PWD}\data:/data/genesis" `
    -e "GENESIS_JWT_SECRET=$jwtSecret" `
    -e "GENESIS_JWT_TOKEN_EXPIRATION=60" `
    -e 'GENESIS_CREATE_USERS=my-admin-username!:my-very-secure-password' `
    ghcr.io/simonwep/ocular:v2
```

:::

Ocular should then be accessible under `http://localhost:3030` in your browser 🚀
You can now log in with the specified user.

All persistent data is stored under `./data`, mounted at `/data/genesis`.
See [how to back up and restore it](./backup-and-restore.md).

### Use Docker Compose

You can also use docker compose to deploy ocular, here is a minimal example `compose.yml`:

```yml
services:
  ocular:
    image: ghcr.io/simonwep/ocular:v2
    restart: unless-stopped
    volumes:
      - ./data:/data/genesis
    ports:
      - '127.0.0.1:3030:80'
    environment:
      - GENESIS_JWT_TOKEN_EXPIRATION
      - GENESIS_JWT_SECRET
      - GENESIS_CREATE_USERS
```

And a corresponding `.env` file:

```dotenv
# Generate a secret with `openssl rand -base64 48` and paste its output here.
# This must be a string of at least 32 characters.
GENESIS_JWT_SECRET=

# JWT expiration in minutes
GENESIS_JWT_TOKEN_EXPIRATION=60

# Use ! as suffix for the username to indicate that this user should be created as an admin.
# Admins can add, remove and edit users, you can create multiple users by separating them with a comma.
# Comment this out if you already have users created!
GENESIS_CREATE_USERS=my-admin-username!:my-very-secure-password
```

- `GENESIS_JWT_SECRET` should be random and stable across restarts, changing it will log out all users.
- `GENESIS_JWT_TOKEN_EXPIRATION` sets session lifetime in minutes.
- `GENESIS_CREATE_USERS` bootstraps the accounts you specify, after setup admins can add and manage users in the app.

Run `docker compose up -d`, then log in at `http://localhost:3030`.
After editing environment variables, run `docker compose up -d` again to apply them, `docker compose restart` alone does not reload the configuration.

## Set up HTTPS with a reverse proxy

For remote access, point your hostname at your HTTPS reverse proxy.
Forward the whole hostname, including API requests, to `http://127.0.0.1:3030` if the proxy runs directly on the same host.
If the proxy is a container on the same Docker network as Ocular, forward to the Ocular service on port `80` instead, it does not need a publicly published port.
See the [nginx example and troubleshooting](./faq.md#how-do-i-configure-nginx).

## Using docker secrets

> [!INFO]
> Docker secrets support requires Ocular v2.3 or later.

If you want to use docker secrets to manage your secrets, you can do so by creating a secret for each environment variable and then referencing them in your `compose.yml` file.

First, docker needs to be initialized in [swarm mode](https://docs.docker.com/reference/cli/docker/swarm/) to use secrets.
You can do this by running the following command:

```sh
docker swarm init
```

To move, for example, all three environment variables to secrets, you can use [`docker secret`](https://docs.docker.com/reference/cli/docker/secret/) to create the secrets:

::: code-group

```sh [Bash]
echo '60' | docker secret create ocular_jwt_token_expiration -
echo 'insert-a-very-long-random-string-here' | docker secret create ocular_jwt_secret -
echo 'my-admin-username!:my-very-secure-password' | docker secret create ocular_create_users -
```

```powershell [PowerShell]
'60' | docker secret create ocular_jwt_token_expiration -
'insert-a-very-long-random-string-here' | docker secret create ocular_jwt_secret -
'my-admin-username!:my-very-secure-password' | docker secret create ocular_create_users -
```

:::

Then, you can reference these secrets in your `compose.yml` file.
Every variable can be passed with the suffix `_FILE` to read the value from a file.

```yml
services:
  ocular:
    image: ghcr.io/simonwep/ocular:v2
    volumes:
      - ./data:/data/genesis
    ports:
      - 3030:80
    environment:
      GENESIS_JWT_TOKEN_EXPIRATION_FILE: /run/secrets/ocular_jwt_token_expiration
      GENESIS_JWT_SECRET_FILE: /run/secrets/ocular_jwt_secret
      GENESIS_CREATE_USERS_FILE: /run/secrets/ocular_create_users
    secrets:
      - ocular_jwt_token_expiration
      - ocular_jwt_secret
      - ocular_create_users
secrets:
  ocular_jwt_token_expiration:
    external: true
  ocular_jwt_secret:
    external: true
  ocular_create_users:
    external: true
```

To deploy ocular with docker secrets, run the following command:

::: code-group

```sh [Bash]
docker stack deploy -c compose.yml ocular
```

```powershell [PowerShell]
docker stack deploy -c compose.yml ocular
```

:::

Ocular should then be accessible under `http://localhost:3030` in your browser 🚀

## Using ocular over `http`

> [!DANGER]
> Using ocular over plain `http` is not recommended for production environments as it transmits your data in plain text.
> Make sure to use `https` in production environments!
> Tools such as [certbot](https://certbot.eff.org/) can help you to set up `https` for free.

By default, ocular sets the session cookie to `Secure` which means it will only be sent over `https` connections.

If you're using ocular over plain `http`, for example in local, trusted networks, you need to set the environment variable `GENESIS_JWT_COOKIE_ALLOW_HTTP` to `true` to disable this behavior.
Although it's highly recommended to use `https` in any other environment than local development.

## Updating to a new version

> [!TIP]
> If you're using the `v2` tag, make sure to check for new versions regularly as it always points to the latest `v2.x.x` release.


Before updating, it's good practice to [take a backup](./backup-and-restore.md) and review the [release notes](https://github.com/simonwep/ocular/releases/latest).
For docker compose, pull the new image and recreate the container:

::: code-group

```sh [Bash]
docker compose pull
docker compose up -d
```

```powershell [PowerShell]
docker compose pull
docker compose up -d
```

:::

For `docker run`, pull the new image, then stop and replace the old container using the same launch options and persistent data mount.
Restarting the old container doesn't switch it to the new image.
Reuse the existing JWT secret if you want current sessions to remain valid.

## Troubleshooting

- **The page doesn't load:** Check the published port and inspect the startup logs with `docker compose logs ocular` or `docker logs ocular` for the named container above.
- **You can reach the page but can't log in remotely:** Verify you're using HTTPS and [check the proxy and session cookie settings](./faq.md#why-cant-i-log-in-remotely).
- **Existing budgets are missing:** Check that the new container uses the same host directory or named volume and that it is mounted at `/data/genesis`.
