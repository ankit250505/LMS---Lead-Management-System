import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Operator from '../src/models/Operator.js';

const { MONGO_URI, OPERATOR_EMAIL, OPERATOR_PASSWORD } = process.env;

if (!MONGO_URI || !OPERATOR_EMAIL || !OPERATOR_PASSWORD || OPERATOR_PASSWORD.length < 8) {
  console.error('Set MONGO_URI, OPERATOR_EMAIL and OPERATOR_PASSWORD (8+ characters) in server/.env');
  process.exit(1);
}

await mongoose.connect(MONGO_URI);

// Reuse the existing document, so running this again never adds a second operator
const operator = (await Operator.findOne()) ?? new Operator();
operator.email = OPERATOR_EMAIL;
operator.passwordHash = await bcrypt.hash(OPERATOR_PASSWORD, 12);
await operator.save();

console.log(`Operator ready: ${operator.email}`);
await mongoose.disconnect();
