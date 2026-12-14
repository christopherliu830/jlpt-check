import { randomUUID } from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

let client: S3Client | undefined;

/**
 * Saves `data` as a JSON object at `<LOGS_S3_PREFIX><folder>/<date>/<time>-<uuid>.json` in LOGS_S3_BUCKET.
 *
 * Replaces the Logs and Feedback database tables. Does nothing (apart from a warning) when
 * LOGS_S3_BUCKET is not set, so local development works without AWS credentials.
 * Credentials and region come from the standard AWS environment variables.
 */
export async function saveRecord(folder: 'logs' | 'feedback', data: unknown) {
  const bucket = process.env.LOGS_S3_BUCKET;
  if (!bucket) {
    console.warn(`LOGS_S3_BUCKET is not set; not saving ${folder} record.`);
    return;
  }
  client ??= new S3Client({});

  const now = new Date().toISOString();
  const prefix = process.env.LOGS_S3_PREFIX ?? 'private/';
  const key = `${prefix}${folder}/${now.slice(0, 10)}/${now.slice(11).replace(/[:.]/g, '-')}-${randomUUID()}.json`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: JSON.stringify({ createdAt: now, data }),
      ContentType: 'application/json',
    })
  );
}
