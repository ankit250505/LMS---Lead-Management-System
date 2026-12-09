import { Router } from 'express';
import FollowUp from '../models/FollowUp.js';
import { logActivity } from '../models/Activity.js';
import { buildFollowUpFilter, isOverdue } from '../followUpRules.js';

const router = Router();

// All follow-ups across leads: ?when=overdue | today | upcoming | done (default: pending)
router.get('/', async (req, res) => {
  const when = typeof req.query.when === 'string' ? req.query.when : '';
  const items = await FollowUp.find(buildFollowUpFilter(when))
    .sort({ dueDate: when === 'done' ? -1 : 1 })
    .populate('lead', 'name mobile status isDeleted');

  // Follow-ups of deleted leads are hidden
  res.json(
    items
      .filter((item) => item.lead && !item.lead.isDeleted)
      .map((item) => ({ ...item.toObject(), overdue: isOverdue(item) }))
  );
});

router.patch('/:id/done', async (req, res) => {
  const followUp = await FollowUp.findById(req.params.id);
  if (!followUp) return res.status(404).json({ message: 'Follow-up not found' });

  // Completing twice must not write the history twice
  if (!followUp.done) {
    followUp.done = true;
    followUp.completedAt = new Date();
    await followUp.save();
    await logActivity(followUp.lead, 'followup_done', 'Follow-up marked as done');
  }
  res.json({ ...followUp.toObject(), overdue: false });
});

export default router;
