/**
 * Records API for JLPTCheck: an AWS Lambda behind a function URL.
 *
 * POST { "type": "logs" | "feedback", "data": ... } saves `data` as a JSON object at
 * `<RECORDS_PREFIX><type>/<date>/<time>-<uuid>.json` in RECORDS_BUCKET.
 *
 * Configure CORS on the function URL itself (allow the site's origin, POST, content-type).
 */
import { randomUUID } from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { LambdaFunctionURLEvent, LambdaFunctionURLResult } from 'aws-lambda';

const TYPES = ['logs', 'feedback'] as const;
type RecordType = (typeof TYPES)[number];

/** Requests larger than this are rejected. A full quiz log is a few KB. */
const MAX_BODY_BYTES = 64 * 1024;

const s3 = new S3Client({});

export async function handler(event: LambdaFunctionURLEvent): Promise<LambdaFunctionURLResult> {
  if (event.requestContext.http.method !== 'POST') {
    return respond(405, { error: 'Method not allowed' });
  }

  const raw = event.isBase64Encoded ? Buffer.from(event.body ?? '', 'base64').toString('utf-8') : (event.body ?? '');
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
    return respond(413, { error: 'Request too large' });
  }

  let body: { type?: unknown; data?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return respond(400, { error: 'Body must be JSON' });
  }
  if (!TYPES.includes(body.type as RecordType) || body.data === undefined) {
    return respond(400, { error: `Body must be { type: ${TYPES.join(' | ')}, data }` });
  }

  const bucket = process.env.RECORDS_BUCKET;
  if (!bucket) {
    console.error('RECORDS_BUCKET is not set');
    return respond(500, { error: 'Not configured' });
  }

  const now = new Date().toISOString();
  const prefix = process.env.RECORDS_PREFIX ?? 'private/';
  const key = `${prefix}${body.type}/${now.slice(0, 10)}/${now.slice(11).replace(/[:.]/g, '-')}-${randomUUID()}.json`;

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: JSON.stringify({ createdAt: now, data: body.data }),
      ContentType: 'application/json',
    })
  );

  return respond(200, {});
}

function respond(statusCode: number, body: object): LambdaFunctionURLResult {
  return { statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}
