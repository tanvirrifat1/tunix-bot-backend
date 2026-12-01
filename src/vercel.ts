import { Request, Response } from 'express';
import mongoose from 'mongoose';

import app from './app';
import config from './config';
import seedAdmin from './DB';
import { errorLogger } from './shared/logger';

// Vercel serverless entry: app.listen() er bodole protiti request e app(req, res).
// Warm instance e DB connection reuse hoy, tai promise cache kore rakhi.
let connection: Promise<void> | null = null;

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET'];

const connectDB = () => {
  if (!connection) {
    connection = mongoose
      .connect(config.database_url as string)
      .then(() => seedAdmin())
      .catch(error => {
        connection = null; // porer request e abar try korbe
        throw error;
      });
  }
  return connection;
};

export default async function handler(req: Request, res: Response) {
  const missing = REQUIRED_ENV.filter(k => !process.env[k]);
  if (missing.length) {
    errorLogger.error(`Missing env: ${missing.join(', ')}`);
    return res.status(503).json({
      success: false,
      message: `Server is not configured. Missing environment variables: ${missing.join(', ')}`,
    });
  }

  try {
    await connectDB();
  } catch (error) {
    errorLogger.error('Failed to connect Database', error);
    return res.status(503).json({
      success: false,
      message: 'Database connection failed',
    });
  }

  return app(req, res);
}
