# jlpt-check

JLPT diagnostic test web app.

## Layout

- `packages/jlpt-exams`: the question bank. Questions are written in YAML (`directives.yml`, `exercises/*.yml`) and compiled to one `dist/exercises.json` by `yarn workspace @lletter/jlpt-exams build`. Types for that JSON live in `src/index.ts`.
- `packages/web`: the site. A static React app built with Vite (React Router, Chakra UI v2). No server.
- `packages/api`: an AWS Lambda that saves quiz logs and contact feedback as JSON objects in S3.

There is no database. The site loads `exercises.json` in the browser, picks random questions client-side, and posts logs and feedback to the Lambda.

## Development

Requires Node 22.22+ (see `.nvmrc`). Yarn 4 is committed in `.yarn/releases`, so plain `yarn` works with or without Corepack.

```sh
yarn install
yarn dev        # builds exercises.json, then starts http://localhost:3000
yarn build      # builds every package: packages/web/dist and packages/api/dist
yarn lint
yarn typecheck
```

With no environment variables, the site uses the `exercises.json` served alongside it and doesn't send logs or feedback anywhere (they're printed to the browser console instead).

## Configuration (packages/web)

Vite bakes these in at build time. Put them in `packages/web/.env.local` or the build environment (see `.env.example`).

| Variable | Purpose |
| --- | --- |
| `VITE_EXERCISES_URL` | URL of `exercises.json` on S3/CloudFront, so questions can change without redeploying. Unset: use the copy built into `dist/`. |
| `VITE_API_URL` | Function URL of the records Lambda. Unset: don't send logs or feedback. |

## Deploying

### Site (S3 + CloudFront, or any static host)

```sh
yarn build
aws s3 sync packages/web/dist s3://SITE_BUCKET --delete
aws cloudfront create-invalidation --distribution-id DIST_ID --paths "/*"
```

The app uses client-side routing, so the host must serve `index.html` for unknown paths. In CloudFront, add custom error responses mapping 403 and 404 to `/index.html` with status 200. Cloudflare Pages and Netlify do this automatically for single-page apps.

### Questions

```sh
yarn workspace @lletter/jlpt-exams build
EXERCISES_S3_BUCKET=my-bucket yarn workspace @lletter/jlpt-exams upload
```

Uses the standard AWS environment (`AWS_REGION`, credentials; `AWS_ENDPOINT_URL_S3` for S3-compatible hosts such as R2). The object must be readable by browsers: public, or served through CloudFront, with CORS allowing the site's origin if it's on a different domain. The iOS app can read the same file.

### Records API (Lambda)

1. `yarn workspace @lletter/jlpt-api build`, then zip `packages/api/dist/index.mjs`.
2. Create a Lambda (Node.js 22.x, handler `index.handler`) from that zip. The AWS SDK is provided by the runtime.
3. Set `RECORDS_BUCKET` (and optionally `RECORDS_PREFIX`, default `private/`). Give its role `s3:PutObject` on `arn:aws:s3:::RECORDS_BUCKET/private/*`.
4. Add a function URL with auth type NONE and CORS allowing the site's origin, method POST and header `content-type`.
5. Build the site with `VITE_API_URL` set to that function URL.

Records are written to `private/logs/<date>/...json` and `private/feedback/<date>/...json`. Keep that prefix out of any public bucket policy.
