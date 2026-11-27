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

## Adding a chain doc

Add the file name to `PAGES` in `scripts/sync-chain-docs.mjs` with its section and order. Files named `x-<module>-spec.md` are picked up automatically.
