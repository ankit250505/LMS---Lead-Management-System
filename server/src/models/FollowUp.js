import mongoose from 'mongoose';

const followUpSchema = new mongoose.Schema(
  {
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
    dueDate: {
      type: Date,
      required: [true, 'Choose a follow-up date'],
      cast: 'Enter a valid date',
    },
    note: { type: String, trim: true, maxlength: [300, 'Keep it under 300 characters'] },
    done: { type: Boolean, default: false },
    completedAt: Date,
  },
  { timestamps: true }
);

// "Overdue" is deliberately NOT a stored field. It is worked out from dueDate
// and today's date, so it can never be out of date.
export default mongoose.model('FollowUp', followUpSchema);
