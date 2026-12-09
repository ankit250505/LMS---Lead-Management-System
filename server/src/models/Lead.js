import mongoose from 'mongoose';

export const STATUSES = ['New', 'Contacted', 'Interested', 'Converted', 'Lost'];
export const SOURCES = ['Website', 'Walk-in', 'Referral', 'Social Media', 'Phone Call', 'Advertisement', 'Other'];

// "+91 98765-43210", "098765 43210" and "9876543210" all become "9876543210",
// so the same person cannot be saved twice just by typing the number differently.
export function normalizeMobile(value) {
  if (typeof value !== 'string') return value;
  let digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must be 100 characters or fewer'],
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      set: normalizeMobile,
      match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      // An empty box means "no email", so it is stored as missing, not as ""
      set: (value) => value || undefined,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    course: {
      type: String,
      required: [true, 'Course or service is required'],
      trim: true,
      maxlength: [100, 'Course or service must be 100 characters or fewer'],
    },
    source: {
      type: String,
      required: [true, 'Source is required'],
      enum: { values: SOURCES, message: 'Choose a valid source' },
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Choose a valid status' },
      default: 'New',
    },
    // Deleting only sets this to true, so the lead's history is never lost
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Duplicate detection. Only leads that are not deleted count, so a deleted
// lead's number can be used again.
leadSchema.index({ mobile: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
leadSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false, email: { $type: 'string' } } }
);

export default mongoose.model('Lead', leadSchema);
