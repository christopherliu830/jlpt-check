# jlpt-check

JLPT diagnostic test web app.

## Layout

- `packages/jlpt-exams`: the question bank. Questions are written in YAML (`directives.yml`, `exercises/*.yml`) and compiled to a single `dist/exercises.json` by `yarn workspace @lletter/jlpt-exams build`. Types for that JSON live in `src/index.ts`.
- `packages/web`: the Next.js site (pages router, Chakra UI v2).

There is no database. The site reads questions from `exercises.json`, hosted on S3 (or any static host), and writes quiz logs and contact feedback as JSON objects to an S3 bucket.

## Development

Requires Node 20.9+ (22 recommended, see `.nvmrc`). Yarn 4 is committed in `.yarn/releases`, so plain `yarn` works with or without Corepack.

```sh
yarn install
yarn dev        # builds exercises.json, then starts http://localhost:3000
yarn build      # production build of every package
yarn lint
yarn typecheck
```

Locally, with no environment variables set, the site uses the question bank bundled at build time and skips saving logs and feedback.

## Publishing questions

```sh
yarn workspace @lletter/jlpt-exams build
EXERCISES_S3_BUCKET=my-bucket yarn workspace @lletter/jlpt-exams upload
```

The upload uses the standard AWS environment (`AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`; `AWS_ENDPOINT_URL_S3` for S3-compatible hosts such as R2). The object must be publicly readable, or served through CloudFront. Set `EXERCISES_URL` on the site to its URL; the site caches it in memory for five minutes and falls back to the bundled copy if the fetch fails.

## Environment variables (packages/web)

See `packages/web/.env.example`.

| Variable | Purpose |
| --- | --- |
| `EXERCISES_URL` | Public URL of `exercises.json`. Unset: use the bundled copy. |
| `LOGS_S3_BUCKET` | Bucket for quiz logs and feedback. Unset: don't save them. |
| `LOGS_S3_PREFIX` | Key prefix for those objects (default `private/`). Keep it non-public. |
| `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Credentials allowed to `s3:PutObject` there. |
