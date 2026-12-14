import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/health', (_request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  response.status(200).json({
    status: 'ok',
    message: 'Backend is running.',
    database: databaseConnected ? 'connected' : 'disconnected',
  });
});

export default router;
