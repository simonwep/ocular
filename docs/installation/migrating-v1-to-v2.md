---
title: Migrate a Self-Hosted Ocular Installation from v1 to v2
description: Move from the legacy multi-container deployment to Ocular's v2 image while keeping existing users and budgets.
outline: deep
---

# Migrating from v1 to v2

This guide is for the [legacy v1 deployment](../migration/deploy-legacy.md).

1. Stop the old Compose project with `docker compose stop`. Keep its configuration and data available until you've verified the migration.
2. [Back up the existing `./data` directory and configuration](./backup-and-restore.md). Make a separate working copy of the data for v2.
3. Follow the [v2 Docker guide](./deploy.md#quickstart), mounting the working copy at `/data/genesis`. Use your existing accounts rather than setting `GENESIS_CREATE_USERS` again.
4. Log in and verify your accounts, years, and totals. If you need to roll back, start the v1 project with the original v1 data, not the copy opened by v2.
