# Spark Dream Docs

Documentation site for Spark Dream, built with [Starlight](https://starlight.astro.build/).

- `src/content/docs/user-guide/` is written here: guides for people using the app.
- `operators/`, `concepts/` and `modules/` are copied from the chain repo's `docs/` at build time by `scripts/sync-chain-docs.mjs` and are not committed. Edit those pages in the chain repo.

## Develop

```bash
npm install
npm run dev      # http://localhost:3008
```

## Build

```bash
npm run build    # static site in dist/
```

The chain repo must be checked out at `../sparkdream`, or point `CHAIN_DOCS_DIR` at its `docs/` directory.

| Variable | Default | Description |
|---|---|---|
| `CHAIN_DOCS_DIR` | `../sparkdream/docs` | Where the chain docs are read from. |
| `CHAIN_REPO_URL` | _(unset)_ | Public base URL of the chain repo's files. When set, links into the chain source point there. Unset, they are shown as plain paths. |
| `DOCS_SITE_URL` | _(unset)_ | Public address of this site, for canonical links and the sitemap. |

## Docker image

The image is the built site behind nginx on port 80. It carries no settings at run time: everything is fixed when it is built.

```bash
# From a release of the chain repo (cloned during the build)
docker build -t sparkdreamnft/docs:v1.0.0 \
  --build-arg CHAIN_REF=v1.1.1 \
  --build-arg CHAIN_REPO_URL=https://github.com/sparkdream/sparkdream/blob/v1.1.1 .

# From a local checkout of the chain repo
docker build -t sparkdream-docs:local --build-context chain=../sparkdream .

docker run --rm -p 8080:80 sparkdream-docs:local   # http://localhost:8080
```

| Build argument | Default | Description |
|---|---|---|
| `CHAIN_REF` | `main` | Tag or branch of the chain repo whose docs are published. Use a release tag for a published image. |
| `CHAIN_REPO_GIT` | the chain repo on GitHub | Where the chain repo is cloned from. |
| `CHAIN_REPO_URL` | _(unset)_ | As above. |
| `DOCS_SITE_URL` | `https://docs.sparkdream.io` | Public address of the site, for canonical links and the sitemap. |

The image is versioned on its own, by `version` in `package.json`, not with the chain: one docs version is built from one chain release's docs.

Docker caches the clone, so a second build of the same branch reuses the first one's docs. Add `--no-cache-filter chain` to fetch the branch again.

## Adding a chain doc

Add the file name to `PAGES` in `scripts/sync-chain-docs.mjs` with its section and order. Files named `x-<module>-spec.md` are picked up automatically.
