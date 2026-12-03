FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS genesis

ARG TARGETOS
ARG TARGETARCH

ARG OCULAR_BUILD_VERSION
ARG OCULAR_BUILD_SHA
ARG OCULAR_BUILD_DATE

WORKDIR /app
COPY genesis/go.mod genesis/go.sum ./genesis/

RUN go -C genesis mod download

COPY genesis ./genesis

RUN GOOS=$TARGETOS GOARCH=$TARGETARCH go -C genesis build \
  -ldflags "-X github.com/simonwep/genesis/core.Version=${OCULAR_BUILD_VERSION} -X github.com/simonwep/genesis/core.Commit=${OCULAR_BUILD_SHA} -X github.com/simonwep/genesis/core.BuildDate=${OCULAR_BUILD_DATE}" \
  -o genesis

FROM --platform=$BUILDPLATFORM node:26-alpine AS frontend

ARG OCULAR_BUILD_VERSION
ARG OCULAR_BUILD_SHA
ARG OCULAR_BUILD_DATE

# Fixed environment for ocular build
ENV OCULAR_GENESIS_HOST='/api'
ENV OCULAR_BUILD_VERSION=${OCULAR_BUILD_VERSION}
ENV OCULAR_BUILD_SHA=${OCULAR_BUILD_SHA}
ENV OCULAR_BUILD_DATE=${OCULAR_BUILD_DATE}

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml /app/

RUN npm install -g corepack
RUN corepack enable
RUN pnpm install --frozen-lockfile

COPY . /app
RUN pnpm run build

FROM caddy:2.11-alpine

WORKDIR /

# Fixed environment for genesis
ENV GENESIS_DB_PATH='/data/genesis'
ENV GENESIS_GIN_MODE='release'
ENV GENESIS_LOG_MODE='production'
ENV GENESIS_PORT='8080'
ENV GENESIS_BASE_URL='/'
ENV GENESIS_USERNAME_PATTERN='^[\w]{0,32}$'
ENV GENESIS_KEY_PATTERN='^[\w]{0,32}$'
ENV GENESIS_DATA_MAX_SIZE='512'
ENV GENESIS_KEYS_PER_USER='2'
ENV GENESIS_LOGIN_MAX_ATTEMPTS='5'
ENV GENESIS_LOGIN_LOCKOUT_DURATIONS='1m,5m,15m,30m,1h'

COPY --from=genesis /app/genesis/genesis /usr/local/bin/genesis
COPY --from=frontend /app/dist /usr/share/caddy

COPY ./docker/Caddyfile /etc/caddy/Caddyfile
COPY ./docker/entrypoint.sh /entrypoint.sh

RUN chmod +x /entrypoint.sh

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:${GENESIS_PORT}/health || exit 1

ENTRYPOINT ["/entrypoint.sh"]
