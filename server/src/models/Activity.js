import mongoose from 'mongoose';

export const ACTIVITY_TYPES = ['created', 'status_change', 'note', 'followup_added', 'followup_done'];

// One row per event in a lead's life. Rows are only ever added, never edited,
// so the history can be trusted as a record of what happened.
const activitySchema = new mongoose.Schema(
  {
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    message: {
      type: String,
      trim: true,
      required: [true, 'Write something first'],
      maxlength: [500, 'Keep it under 500 characters'],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;

// Small helper so routes can record an event in one line
export const logActivity = (lead, type, message) => Activity.create({ lead, type, message });
