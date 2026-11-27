# The docs site as a static bundle behind nginx on port 80.
#
#   docker build -t sparkdreamnft/docs:v1.0.0 \
#     --build-arg CHAIN_REF=v1.1.1 \
#     --build-arg CHAIN_REPO_URL=https://github.com/sparkdream/sparkdream/blob/v1.1.1 .
#
# The image is versioned on its own (package.json), not with the chain.
#
# Build arguments:
#   CHAIN_REF        tag or branch of the chain repo whose docs/ the site
#                    publishes (default: main). Use a release tag for a
#                    published image, so the pages describe released code.
#   CHAIN_REPO_GIT   where to clone the chain repo from
#   CHAIN_REPO_URL   public base URL of the chain repo's files, for links into
#                    the source (the chain repo's /blob/<ref> address on GitHub).
#                    Empty: those links are shown as plain paths.
#   DOCS_SITE_URL    public address of the site, for canonical links and the
#                    sitemap (default: https://docs.sparkdream.io)
#
# To build from a local checkout of the chain repo instead of cloning, name it
# as the "chain" build context. It replaces the first stage:
#
#   docker build -t sparkdream-docs --build-context chain=../sparkdream .

# The chain repo's docs/, at /docs.
FROM alpine:3.22 AS chain
ARG CHAIN_REPO_GIT=https://github.com/sparkdream/sparkdream.git
ARG CHAIN_REF=main
RUN apk add --no-cache git \
 && git clone --depth 1 --branch "$CHAIN_REF" "$CHAIN_REPO_GIT" /chain \
 && mv /chain/docs /docs \
 && rm -r /chain

FROM node:22-bookworm-slim AS build
WORKDIR /site
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
COPY --from=chain /docs /chain-docs
ARG CHAIN_REPO_URL=
ARG DOCS_SITE_URL=https://docs.sparkdream.io
RUN CHAIN_DOCS_DIR=/chain-docs npm run build

FROM nginx:1.29-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist /usr/share/nginx/html
EXPOSE 80
