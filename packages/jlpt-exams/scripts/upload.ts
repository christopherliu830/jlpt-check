/**
 * Uploads dist/exercises.json to S3.
 *
 *   EXERCISES_S3_BUCKET=my-bucket [EXERCISES_S3_KEY=exercises.json] yarn workspace @lletter/jlpt-exams upload
 *
 * Credentials and region come from the standard AWS environment (AWS_REGION, AWS_ACCESS_KEY_ID, ...).
 * Set AWS_ENDPOINT_URL_S3 to upload to an S3-compatible host such as Cloudflare R2.
 */
import fs from 'node:fs';
import path from 'node:path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const bucket = process.env.EXERCISES_S3_BUCKET;
const key = process.env.EXERCISES_S3_KEY ?? 'exercises.json';
if (!bucket) {
  console.error('Set EXERCISES_S3_BUCKET to the bucket to upload to.');
  process.exit(1);
}

const file = path.join(__dirname, '..', 'dist', 'exercises.json');
if (!fs.existsSync(file)) {
  console.error(`${file} not found. Run the build script first.`);
  process.exit(1);
}

const client = new S3Client({});
client
  .send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: fs.readFileSync(file),
      ContentType: 'application/json',
      CacheControl: 'public, max-age=300',
    })
  )
  .then(() => console.log(`Uploaded ${file} to s3://${bucket}/${key}`))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
