/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL of exercises.json on S3/CloudFront. Defaults to the copy served with the site. */
  readonly VITE_EXERCISES_URL?: string;
  /** Function URL of the records Lambda (packages/api). Unset: logs and feedback aren't sent. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
