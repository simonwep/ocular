#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

# Build the docker image with the current git version, sha and build date.
ocular_build_version="$(git describe --tags --abbrev=0)"
ocular_build_sha_short="$(git rev-parse --short HEAD)"
ocular_build_date="$(date -u +"%Y-%m-%dT%H:%M:%S+00:00")"

docker build \
  --build-arg "OCULAR_BUILD_VERSION=$ocular_build_version" \
  --build-arg "OCULAR_BUILD_SHA=$ocular_build_sha_short" \
  --build-arg "OCULAR_BUILD_DATE=$ocular_build_date" \
  -t ocular \
  -f docker/Dockerfile \
  .

# Run the container with a random JWT secret and a user created.
jwt_secret="$(openssl rand -base64 48)"

docker run \
  --publish 3030:80 \
  --volume "$REPO_ROOT/genesis/.data:/data/genesis" \
  --env "GENESIS_JWT_SECRET=$jwt_secret" \
  --env "GENESIS_JWT_TOKEN_EXPIRATION=60" \
  --env "GENESIS_CREATE_USERS=admin!:hgEiPCZP" \
  ocular
