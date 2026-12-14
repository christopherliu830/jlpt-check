/**
 * Sends a quiz log or feedback message to the records API (packages/api, an AWS Lambda function URL).
 * Set VITE_API_URL at build time. When it isn't set (e.g. local development) nothing is sent.
 */
const API_URL = import.meta.env.VITE_API_URL;

export async function saveRecord(type: 'logs' | 'feedback', data: unknown): Promise<void> {
  if (!API_URL) {
    console.info(`VITE_API_URL is not set; not sending ${type} record.`, data);
    return;
  }
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, data }),
  });
  if (!response.ok) {
    throw new Error(`Saving ${type} failed: ${response.status}`);
  }
}
