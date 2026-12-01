import { Request, Response } from 'express';
import mongoose from 'mongoose';

import app from './app';
import config from './config';
import seedAdmin from './DB';
import { errorLogger } from './shared/logger';

// Vercel serverless entry: app.listen() er bodole protiti request e app(req, res).
// Warm instance e DB connection reuse hoy, tai promise cache kore rakhi.
let connection: Promise<void> | null = null;

const connectDB = () => {
  if (!connection) {
    connection = mongoose
      .connect(config.database_url as string)
      .then(() => seedAdmin())
      .catch(error => {
        connection = null; // porer request e abar try korbe
        errorLogger.error('Failed to connect Database', error);
        throw error;
      });
  }
  return connection;
};

export default async function handler(req: Request, res: Response) {
  await connectDB();
  return app(req, res);
}
