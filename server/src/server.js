import mongoose from 'mongoose';
import app from './app.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;

if (!MONGO_URI || !JWT_SECRET) {
  console.error('Set MONGO_URI and JWT_SECRET in server/.env');
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
console.log('MongoDB connected');

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
