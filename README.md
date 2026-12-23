# stack-playground

![Deploy](https://github.com/derrikzzz/stack-playground/actions/workflows/deploy.yml/badge.svg)

A playground for trying out different stacks and technologies. It currently contains a small React + TypeScript site with a GitHub Actions CI/CD pipeline (custom composite, JavaScript and Docker actions) that deploys to AWS S3 + CloudFront.

## Stack

- **App:** React 18, TypeScript, Vite, Tailwind CSS v4
- **Lint/format:** oxlint, oxfmt
- **Testing:** Vitest, Testing Library, jsdom
- **Monitoring:** Sentry (enabled only when `VITE_SENTRY_DSN` is set)
- **CI/CD:** GitHub Actions, AWS (S3, CloudFront, OIDC role assumption)
- **Package manager:** pnpm (version pinned in `package.json` → `packageManager`)

## Getting started

Requires Node.js 22 (see `.nvmrc`) and pnpm. With Corepack:

```bash
corepack enable
pnpm install
pnpm dev
```

| Command              | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `pnpm dev`           | Start the Vite dev server                             |
| `pnpm lint`          | Lint with oxlint (`pnpm lint:fix` to auto-fix)        |
| `pnpm format`        | Format with oxfmt (`pnpm format:check` to check only) |
| `pnpm typecheck`     | Type-check with `tsc`                                 |
| `pnpm test`          | Run tests once (writes `test.json`)                   |
| `pnpm test:watch`    | Run tests in watch mode                               |
| `pnpm test:coverage` | Run tests with a coverage report                      |
| `pnpm build`         | Type-check and build to `dist/`                       |

See [TEST_BREAKDOWN.md](TEST_BREAKDOWN.md) for a walkthrough of how the test setup works.

## Project structure

```
stack-playground/
├── .github/
│   ├── actions/
│   │   ├── cached-deps/           # Composite: set up Node + pnpm, install with cached store
│   │   ├── deploy-s3-docker/      # Docker (Python/boto3): upload dist/ to S3 (used by deploy.yml)
│   │   └── deploy-s3-javascript/  # JavaScript: `aws s3 sync` to S3, bundled to dist/index.js
│   ├── workflows/
│   │   ├── pr.yml                 # Lint, typecheck, test, build on pull requests
│   │   └── deploy.yml             # Lint/test → build → deploy to staging
│   └── dependabot.yml
├── public/                        # Static files copied as-is (robots.txt, favicon)
├── src/
│   ├── assets/images/
│   ├── components/                # HelpArea, HelpBox, MainContent, Sidebar
│   ├── test/                      # Tests and Vitest setup
│   ├── types/
│   ├── App.tsx
│   └── main.tsx                   # Entry point, Sentry init
├── index.html
├── pnpm-workspace.yaml            # Workspace: root app + deploy-s3-javascript action
└── vite.config.ts                 # Vite, Tailwind, sitemap and Vitest config
```

## Custom actions

### `cached-deps`

Installs pnpm and Node.js (from `.nvmrc`), restores the pnpm store cache keyed on `pnpm-lock.yaml`, and runs `pnpm install --frozen-lockfile`. Output `used-cache` reports whether the cache was hit.

### `deploy-s3-docker`

Uploads every file in `dist-folder` to the S3 bucket with the right `Content-Type`. Hashed files under `assets/` get a one-year immutable `Cache-Control`; everything else (e.g. `index.html`) gets `no-cache` so new deploys show up immediately.

### `deploy-s3-javascript`

Runs `aws s3 sync` from `dist-folder` to the bucket. Not currently used by the workflows. Its dependencies are bundled into `dist/index.js` with esbuild, so after changing `main.js` run:

```bash
pnpm --filter deploy-s3-javascript build
```

and commit `dist/index.js`. PR checks fail if the bundle is out of date.

## Deployment

Pushes to `main` run `deploy.yml`: lint + typecheck and tests run in parallel, then the site is built and deployed to **staging** — a private S3 bucket served through CloudFront (Origin Access Control) at https://dx51d6ved68dt.cloudfront.net. AWS access uses OIDC — no long-lived keys are stored. There is currently no production environment.

Configuration expected in the repository:

| Name                                 | Type     | Purpose                               |
| ------------------------------------ | -------- | ------------------------------------- |
| `CLOUDFRONT_DISTRIBUTION_ID_STAGING` | Secret   | Staging CloudFront cache invalidation |
| `VITE_SENTRY_DSN`                    | Variable | Optional; enables Sentry in builds    |
