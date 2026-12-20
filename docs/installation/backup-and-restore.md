---
title: Back Up and Restore a Self-Hosted Ocular Installation
description: Back up Ocular by taking a snapshot of its Docker data folder and restore it before starting a new container.
---

# Back up and restore Ocular

Your accounts and budgets live in the folder mounted at `/data/genesis`.
If you followed the [Docker guide](./deploy.md), that's `./data` on the host.

## Back up

Take a snapshot of the mounted data folder.
If you use a named volume, [back up that volume](https://docs.docker.com/engine/storage/volumes/#back-up-restore-or-migrate-data-volumes) instead.

It's good practice to keep regular backups and take a fresh one before updating.

## Restore

Copy the snapshot into the folder or volume you plan to use for the new container.
Then start the container with that folder or volume mounted at `/data/genesis`.
