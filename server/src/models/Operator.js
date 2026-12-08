import mongoose from 'mongoose';

// Only one document ever exists here. It is created by the seed script.
const operatorSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Operator', operatorSchema);
