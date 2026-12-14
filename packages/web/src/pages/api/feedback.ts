import type { NextApiRequest, NextApiResponse } from 'next';
import { saveRecord } from 'utils/storage';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      await saveRecord('feedback', req.body);
    } catch (err) {
      console.error('Failed to save feedback', err);
      res.status(500).send({});
      return;
    }
  }
  res.status(200).send({});
}
