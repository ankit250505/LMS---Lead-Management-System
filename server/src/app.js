import express from 'express';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/error.js';

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);

// Everything under /api from here on needs a login
app.use('/api', requireAuth);

app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

export default app;
