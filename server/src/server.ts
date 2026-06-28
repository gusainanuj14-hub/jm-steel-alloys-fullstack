import app from './app';
import connectDB from './config/db';
import { env } from './config/env';

const startServer = async (): Promise<void> => {
  await connectDB();

  const server = app.listen(env.PORT, () => {
    console.log(`[Server] Running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    console.log(`[Server] API available at ${env.API_BASE_URL}/api`);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('[UnhandledRejection]', reason);
    server.close(() => process.exit(1));
  });

  process.on('uncaughtException', (err) => {
    console.error('[UncaughtException]', err);
    server.close(() => process.exit(1));
  });
};

startServer();
