import type { NextApiRequest, NextApiResponse } from 'next';
import { saveRecord } from 'utils/storage';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      await saveRecord('logs', req.body);
    } catch (err) {
      console.error('Failed to save quiz log', err);
    }
  }
  res.status(200).send({});
}
